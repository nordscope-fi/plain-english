import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { compile, loadDefault } from "../src/rules.ts";
import { agentIds } from "../src/agents/registry.ts";
import { parseCommands } from "../src/shell.ts";

/**
 * End-to-end exit codes, run through the built CLI.
 *
 * These exist because the advisory default shipped broken: `failOn` is a
 * severity THRESHOLD, so setting the default to "warn" made it the strictest
 * setting and a clean-directory run exited 1. Every unit test passed, because
 * none of them ran the binary.
 */
const CLI = resolve(import.meta.dirname, "..", "dist", "cli.js");
let dir: string;

function run(args: string[], config?: string): number {
  if (config !== undefined) writeFileSync(resolve(dir, ".plain-english.yml"), config);
  try {
    execFileSync(process.execPath, [CLI, ...args], { cwd: dir, stdio: "pipe" });
    return 0;
  } catch (e) {
    return (e as { status?: number }).status ?? -1;
  }
}

/** Same run, but the text. NO_COLOR keeps the escape codes out of assertions. */
function stdout(args: string[]): string {
  return execFileSync(process.execPath, [CLI, ...args], {
    cwd: dir,
    encoding: "utf8",
    env: { ...process.env, NO_COLOR: "1" },
  });
}

beforeAll(() => {
  dir = mkdtempSync(resolve(tmpdir(), "pe-exit-"));
  writeFileSync(resolve(dir, "blocking.md"), "We leverage a seamless paradigm shift.\n");
  writeFileSync(resolve(dir, "warning.md"), "The job silently rewrote the config.\n");
  writeFileSync(resolve(dir, "clean.md"), "The cache holds parsed results for an hour.\n");
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("exit codes with no config", () => {
  it("keeps file arguments that follow --show-suppressed", () => {
    expect(stdout(["lint", "--show-suppressed", "blocking.md"])).toContain("leverage");
    expect(stdout(["lint", "--show-suppressed", "blocking.md", "clean.md"])).toContain("leverage");
  });

  it("clean text exits 0", () => {
    expect(run(["lint", "clean.md"])).toBe(0);
  });

  it("blocking findings still exit 0, because the default is advisory", () => {
    expect(run(["lint", "blocking.md"])).toBe(0);
  });

  it("warnings exit 0", () => {
    expect(run(["lint", "warning.md"])).toBe(0);
  });
});

describe("blocking is opt-in", () => {
  const advisory = "version: 1\nextends: default\n";

  it("--fail-on error exits 1 on a blocking finding", () => {
    expect(run(["lint", "blocking.md", "--fail-on", "error"], advisory)).toBe(1);
  });

  it("--fail-on error exits 0 on a warning only", () => {
    expect(run(["lint", "warning.md", "--fail-on", "error"], advisory)).toBe(0);
  });

  it("--fail-on warn exits 1 on a warning", () => {
    expect(run(["lint", "warning.md", "--fail-on", "warn"], advisory)).toBe(1);
  });

  it("--fail-on never exits 0 on a blocking finding", () => {
    expect(run(["lint", "blocking.md", "--fail-on", "never"], advisory)).toBe(0);
  });
});

describe("the declared repository self-lint command", () => {
  it("overrides advisory configuration for errors, while allowing warnings and clean prose", () => {
    const root = resolve(import.meta.dirname, "..");
    const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));
    const commands = parseCommands(pkg.scripts["lint:self"]);
    expect(commands).toHaveLength(1);
    const words = commands[0]!.words.map((word) => word.text);
    expect(words[0]).toBe("node");
    const fixture = resolve(dir, "self-lint");
    mkdirSync(resolve(fixture, "docs"), { recursive: true });
    for (const path of ["README.md", "CONTRIBUTING.md", "SECURITY.md", "CODE_OF_CONDUCT.md", "AGENTS.md"])
      writeFileSync(resolve(fixture, path), "");
    writeFileSync(resolve(fixture, ".plain-english.yml"), "version: 1\nextends: default\nfailOn: never\n");
    const args = [resolve(root, words[1]!), ...words.slice(2)];
    for (const [text, code] of [["We leverage this approach.", 1], ["The cache silently expires.", 0], ["The cache expires hourly.", 0]] as const) {
      writeFileSync(resolve(fixture, "README.md"), text);
      const result = spawnSync(process.execPath, args, { cwd: fixture, encoding: "utf8" });
      expect(result.status, result.stdout + result.stderr).toBe(code);
    }
  });
});

describe("config sets the threshold", () => {
  it("failOn error in config exits 1 without any flag", () => {
    expect(run(["lint", "blocking.md"], "version: 1\nextends: default\nfailOn: error\n")).toBe(1);
  });

  it("an explicit flag overrides the config", () => {
    const strict = "version: 1\nextends: default\nfailOn: error\n";
    expect(run(["lint", "blocking.md", "--fail-on", "never"], strict)).toBe(0);
  });

  it("failOn never in config exits 0", () => {
    expect(run(["lint", "blocking.md"], "version: 1\nextends: default\nfailOn: never\n")).toBe(0);
  });

  it("an invalid failOn is a config error, exit 2", () => {
    expect(run(["lint", "clean.md"], "version: 1\nextends: default\nfailOn: sometimes\n")).toBe(2);
  });
});

describe("other commands", () => {
  it("--version exits 0", () => {
    expect(run(["--version"])).toBe(0);
  });
  it("doctor exits 0", () => {
    expect(run(["doctor"], "version: 1\nextends: default\n")).toBe(0);
  });
  it("a missing path exits 2", () => {
    expect(run(["lint", "nope.md"])).toBe(2);
  });
  it("an unknown command exits 2", () => {
    expect(run(["frobnicate"])).toBe(2);
  });

  it("init names an unknown option and changes nothing", () => {
    const at = resolve(dir, "unknown-init-option");
    mkdirSync(at);
    const result = spawnSync(
      process.execPath,
      [CLI, "init", "--agents", "cursor", "--root", at],
      { encoding: "utf8" },
    );

    expect(result.status).toBe(2);
    expect(result.stderr).toContain("unknown init option '--agents'");
    expect(existsSync(resolve(at, "AGENTS.md"))).toBe(false);
    expect(existsSync(resolve(at, ".claude"))).toBe(false);
  });
});

/**
 * `explain` reached `set.rules` only, so the nine sentence shapes and the two
 * readability rules were unreachable from the CLI while the README said they
 * were listed. Every id in the ruleset must resolve.
 */
describe("explain reaches every collection", () => {
  it("lists every group", () => {
    const out = stdout(["explain"]);
    expect(out).toContain("Words and punctuation");
    expect(out).toContain("Readability");
    expect(out).toContain("Sentence shapes");
    expect(out).toContain("Pattern families");
  });

  it("names every id in the ruleset", () => {
    const out = stdout(["explain"]);
    const set = compile(loadDefault());
    const ids = [
      ...set.rules.map((r) => r.id),
      ...set.readability.map((r) => r.id),
      ...set.structures.map((s) => s.id),
      ...(set.families ?? []).map((family) => `family-${family.id}`),
    ];
    // A floor, not the count. The exact number was 52 and became 62 the first
    // time a rule was added, and bumping it taught nobody anything: the loop
    // below is what asserts the property, and the assertion above it only ever
    // guarded against `ids` arriving empty. A hardcoded total turns every new
    // rule into a failing test that is fixed by editing the expectation, which
    // is the shape of a check that gets edited without being read.
    expect(ids.length).toBeGreaterThan(40);
    expect(new Set(ids).size, "two rules share an id").toBe(ids.length);
    for (const id of ids) expect(out).toContain(id);
  });

  it("explains a readability rule", () => {
    expect(run(["explain", "unglossed-term"])).toBe(0);
    expect(stdout(["explain", "unglossed-term"])).toContain("kind:");
  });

  it("explains a sentence shape", () => {
    expect(run(["explain", "binary-contrast"])).toBe(0);
    expect(stdout(["explain", "binary-contrast"])).toContain("sentence shape");
  });

  it("still explains a word rule", () => {
    const out = stdout(["explain", "leverage"]);
    expect(out).toContain("match:");
    expect(out).toContain("basis:");
    expect(out).toContain("reviewed 2026-09-13");
  });

  it("explains a pattern family", () => {
    expect(stdout(["explain", "family-empty-framing"])).toContain("3 findings from 2 rules across 2 sentences");
  });

  it("an unknown id still exits 2", () => {
    expect(run(["explain", "no-such-rule"])).toBe(2);
  });
});


/**
 * `doctor` has to recognise an install it just performed.
 *
 * It decided ownership by looking for `--agent <id>` inside the config file.
 * That holds for Codex and Vibe, which put the whole command inline, and fails
 * for Claude Code, which writes shim scripts and references only their paths
 * from `.claude/settings.json`. The flag lives in the shim.
 *
 * So the default agent reported "(no plain-english entry)" immediately after a
 * successful `init`, in every release up to 0.11.0. That is the inverse of what
 * this command is for: the comment on `agentReport` says it exists to catch a
 * config that looks perfect while nothing runs, and it produced a config that
 * runs perfectly and looks broken.
 *
 * Run through the built CLI on a real install, because that is what it took to
 * see it. Nothing shorter reproduces it.
 */
describe("doctor recognises an install it just wrote", () => {
  let home: string;

  beforeAll(() => {
    home = mkdtempSync(resolve(tmpdir(), "pe-doctor-"));
  });
  afterAll(() => rmSync(home, { recursive: true, force: true }));

  function installAndReport(agent: string): string {
    const at = mkdtempSync(resolve(home, `${agent}-`));
    execFileSync(process.execPath, [CLI, "init", "--agent", agent, "--root", at], {
      stdio: "pipe",
    });
    const out = execFileSync(process.execPath, [CLI, "doctor"], {
      cwd: at,
      encoding: "utf8",
      env: { ...process.env, NO_COLOR: "1" },
    });
    // The agent's own line, from the `agents` block.
    return out
      .split("\n")
      .filter((l) => l.trim().startsWith(agent + " "))
      .join("\n");
  }

  for (const agent of agentIds()) {
    it(`${agent}: no "(no plain-english entry)" right after init`, () => {
      const line = installAndReport(agent);
      expect(line, `${agent} reported nothing at all`).not.toBe("");
      expect(line).not.toContain("not installed");
      expect(line, `${agent} does not recognise its own install`).not.toContain(
        "no plain-english entry",
      );
    });
  }
  it("still says so when the config is somebody else's hooks only", () => {
    // The point of the check. Widening it until everything reads as installed
    // would remove the warning rather than fix it, and this command exists to
    // catch a config that looks perfect while nothing of ours runs.
    const at = mkdtempSync(resolve(home, "foreign-"));
    mkdirSync(resolve(at, ".claude"), { recursive: true });
    writeFileSync(
      resolve(at, ".claude/settings.json"),
      JSON.stringify({
        hooks: {
          PreToolUse: [
            {
              matcher: "Write|Edit",
              hooks: [{ type: "command", command: "$CLAUDE_PROJECT_DIR/.claude/hooks/other-guard.sh" }],
            },
          ],
        },
      }),
    );
    const out = execFileSync(process.execPath, [CLI, "doctor"], {
      cwd: at,
      encoding: "utf8",
      env: { ...process.env, NO_COLOR: "1" },
    });
    const line = out.split("\n").filter((l) => l.trim().startsWith("claude-code ")).join("\n");
    expect(line).toContain("no plain-english entry");
  });

  it("does not read a TOML file's foreign hooks as ours", () => {
    const at = mkdtempSync(resolve(home, "foreign-toml-"));
    mkdirSync(resolve(at, ".vibe"), { recursive: true });
    writeFileSync(
      resolve(at, ".vibe/hooks.toml"),
      '[[hooks]]\nname = "no-force-push"\ntype = "pre_tool"\nmatch = "bash"\ncommand = "./scripts/no-force-push.sh"\n',
    );
    const out = execFileSync(process.execPath, [CLI, "doctor"], {
      cwd: at,
      encoding: "utf8",
      env: { ...process.env, NO_COLOR: "1" },
    });
    const line = out.split("\n").filter((l) => l.trim().startsWith("vibe ")).join("\n");
    expect(line).toContain("no plain-english entry");
  });

  it("reports and upgrades an old chat timeout without removing foreign hooks", () => {
    const at = mkdtempSync(resolve(home, "stale-timeout-"));
    execFileSync(process.execPath, [CLI, "init", "--agent", "codex", "--root", at], {
      stdio: "pipe",
    });
    const configPath = resolve(at, ".codex/hooks.json");
    const config = JSON.parse(readFileSync(configPath, "utf8"));
    config.hooks.Stop[0].hooks[0].timeout = 10;
    config.hooks.Stop.push({
      matcher: "foreign",
      hooks: [{ type: "command", command: "./foreign.sh", timeout: 5 }],
    });
    writeFileSync(configPath, JSON.stringify(config, null, 2) + "\n");

    const report = execFileSync(process.execPath, [CLI, "doctor"], {
      cwd: at,
      encoding: "utf8",
      env: { ...process.env, NO_COLOR: "1" },
    });
    expect(report).toContain("chat hook timeout is 10s");
    expect(report).toContain("plain-english init --agent codex");

    execFileSync(process.execPath, [CLI, "init", "--agent", "codex", "--root", at], {
      stdio: "pipe",
    });
    const upgraded = JSON.parse(readFileSync(configPath, "utf8"));
    const stop = upgraded.hooks.Stop as Array<{ matcher: string; hooks: Array<Record<string, unknown>> }>;
    expect(stop.find((group) => group.matcher === "*")?.hooks[0]?.timeout).toBe(60);
    expect(stop.find((group) => group.matcher === "foreign")?.hooks[0]?.command).toBe("./foreign.sh");
  });
});

/**
 * Paths on standard input, one per line, and the project folder as a setting.
 * The Claude Code plugin starts the CLI with every argument fixed text, so the
 * Claude directory can read each command in full; what varies arrives here.
 */
describe("lint --paths-from-stdin", () => {
  function lint(input: string, options: { args?: string[]; cwd?: string; project?: string } = {}) {
    return spawnSync(process.execPath, [CLI, "lint", "--paths-from-stdin", "--fail-on", "error", ...(options.args ?? [])], {
      cwd: options.cwd ?? dir,
      input,
      encoding: "utf8",
      env: { ...process.env, NO_COLOR: "1", ...(options.project ? { PLAIN_ENGLISH_CWD: options.project } : {}) },
    });
  }

  it("reads one path per line, keeping spaces and a leading dash", () => {
    writeFileSync(resolve(dir, "my notes.md"), "We leverage a seamless paradigm shift.\n");
    writeFileSync(resolve(dir, "-draft.md"), "We leverage a seamless paradigm shift.\n");
    const result = lint("my notes.md\n-draft.md\nclean.md\n");
    expect(result.status).toBe(1);
    expect(result.stdout).toContain("my notes.md");
    expect(result.stdout).toContain("-draft.md");
  });

  it("passes a clean list", () => {
    expect(lint("clean.md\n").status).toBe(0);
  });

  it("refuses an empty list and a list mixed with path arguments", () => {
    expect(lint("\n").status).toBe(2);
    const mixed = lint("clean.md\n", { args: ["blocking.md"] });
    expect(mixed.status).toBe(2);
    expect(mixed.stderr).toContain("--paths-from-stdin");
  });

  it("runs in the folder PLAIN_ENGLISH_CWD names", () => {
    const elsewhere = mkdtempSync(resolve(tmpdir(), "pe-elsewhere-"));
    try {
      const result = lint("blocking.md\n", { cwd: elsewhere, project: dir });
      expect(result.status).toBe(1);
      expect(result.stdout).toContain("blocking.md");
    } finally {
      rmSync(elsewhere, { recursive: true, force: true });
    }
  });
});
