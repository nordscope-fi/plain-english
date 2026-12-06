import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { parseVerdict } from "../src/adapters/judge.ts";

const CLI = resolve(import.meta.dirname, "../dist/cli.js");
const FINDINGS = [
  { quote: "The first paragraph.", reason: "Lead with the result." },
  { quote: "The second paragraph.", reason: "Explain the decision." },
];
let dir: string;
let bin: string;
let called: string;
beforeEach(() => {
  dir = mkdtempSync(resolve(tmpdir(), "pe-model-lint-"));
  bin = resolve(dir, "bin");
  mkdirSync(bin);
  called = resolve(dir, "called.json");
  writeFileSync(resolve(dir, "draft.md"), "The first paragraph.\n\nThe second paragraph.\n");
  writeFileSync(resolve(dir, ".plain-english.yml"), "version: 1\nextends: default\n");
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

function stub(verdict: unknown = { ok: false, findings: FINDINGS }): void {
  const script = "#!/usr/bin/env node\n" +
    "const fs = require('node:fs');\n" +
    "fs.writeFileSync(" + JSON.stringify(called) + ", JSON.stringify(process.argv.slice(2)));\n" +
    "process.stdout.write(" + JSON.stringify(JSON.stringify(verdict)) + ");\n";
  writeFileSync(resolve(bin, "claude"), script);
  chmodSync(resolve(bin, "claude"), 0o755);
}

function lint(args: string[], input?: string) {
  return spawnSync(process.execPath, [CLI, "lint", ...args, "--format", "json", "--fail-on", "error"], {
    cwd: dir, input, encoding: "utf8",
    env: { ...process.env, PATH: bin + ":" + process.env.PATH, NO_COLOR: "1",
      CLAUDE_CONFIG_DIR: resolve(dir, "empty-claude"), PLAIN_ENGLISH_CHAT_JUDGE: "0" },
  });
}

describe("semantic verdicts", () => {
  it("keeps every quoted finding in one refusal", () => {
    const verdict = parseVerdict(JSON.stringify({ ok: false, findings: FINDINGS }));
    expect(verdict).toMatchObject({ ok: false, findings: FINDINGS });
    expect(verdict?.reason).toContain("Lead with the result.");
    expect(verdict?.reason).toContain("Explain the decision.");
  });

  it("still accepts a one-reason refusal", () => {
    expect(parseVerdict('{"ok":false,"reason":"Lead with the result."}')).toEqual({
      ok: false, reason: "Lead with the result.",
    });
  });
});

describe.skipIf(process.platform === "win32")("opt-in Markdown model lint", () => {
  it("runs local checks alone unless --model is supplied", () => {
    stub();
    expect(lint(["draft.md"]).status).toBe(0);
    expect(existsSync(called)).toBe(false);
  });

  it("reports all model findings at the quoted document positions", () => {
    stub();
    const result = lint(["--model", "draft.md"]);
    expect(result.status, result.stderr).toBe(1);
    const report = JSON.parse(result.stdout);
    expect(report.errorCount).toBe(2);
    expect(report.files[0].findings).toMatchObject([
      { ruleId: "model-shape", match: "The first paragraph.", line: 1, column: 1, message: "Lead with the result." },
      { ruleId: "model-shape", match: "The second paragraph.", line: 3, column: 1, message: "Explain the decision." },
    ]);
  });

  it("supports Markdown on standard input", () => {
    stub();
    const result = lint(["-", "--model"], "The first paragraph.\n\nThe second paragraph.\n");
    expect(result.status, result.stderr).toBe(1);
    expect(JSON.parse(result.stdout).errorCount).toBe(2);
  });

  it("respects the project's explicit local-only setting", () => {
    stub();
    writeFileSync(resolve(dir, ".plain-english.yml"), "version: 1\nextends: default\nmodelChecks: false\n");
    expect(lint(["draft.md", "--model"]).status).toBe(0);
    expect(existsSync(called)).toBe(false);
  });

  it("removes excluded and reference files before any model call", () => {
    stub();
    writeFileSync(resolve(dir, ".plain-english.yml"), "version: 1\nextends: default\nexclude: [draft.md]\n");
    writeFileSync(resolve(dir, "CLAUDE.md"), "The cache expires.\n");
    writeFileSync(resolve(dir, "writing-style.md"), "The cache expires.\n");
    expect(lint([".", "--model"]).status).toBe(0);
    expect(existsSync(called)).toBe(false);
  });

  it("keeps Markdown structure and submits only the selected draft", () => {
    stub({ ok: true });
    writeFileSync(resolve(dir, "draft.md"), "# Result\n\n- **First** text\n- **Second** text\n");
    writeFileSync(resolve(dir, "other.md"), "UNSELECTED_CONTENT");
    expect(lint(["draft.md", "--model"]).status).toBe(0);
    const request = readFileSync(called, "utf8");
    expect(request).toContain("# Result");
    expect(request).toContain("**First**");
    expect(request).not.toContain("UNSELECTED_CONTENT");
    expect(request).not.toContain(dir);
  });

  it.each([{ args: ["--chat", "--agent", "claude-code"] }, { args: ["--source-prose", "draft.md"] }])("refuses unsupported input modes $args", ({ args }) => {
    stub();
    const result = lint([...args, "--model"]);
    expect(result.status).toBe(2);
    expect(result.stderr).toContain("--model");
    expect(existsSync(called)).toBe(false);
  });

  it("drops a model quote missing from the submitted document", () => {
    stub({ ok: false, findings: [{ quote: "Invented passage.", reason: "Explain the decision." }] });
    const result = lint(["draft.md", "--model"]);
    expect(result.status, result.stderr).toBe(0);
    expect(JSON.parse(result.stdout).errorCount).toBe(0);
    expect(result.stderr).toContain("outside the draft");
  });

  it("keeps pattern checks when the model returns no verdict", () => {
    stub("unreadable");
    const result = lint(["draft.md", "--model"]);
    expect(result.status).toBe(0);
    expect(result.stderr).toContain("no usable answer");
  });
});
