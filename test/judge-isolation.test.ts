import { afterEach, describe, expect, it, vi } from "vitest";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { byId } from "../src/agents/registry.ts";
import { claudeCodeChat } from "../src/chat/claude-code.ts";
import { hookCheck } from "../src/hook-check.ts";
import { runJudge } from "../src/adapters/judge.ts";
import { nodeIo } from "../src/node-io.ts";
import { compile, loadDefault } from "../src/rules.ts";
import { renderPrompts } from "../src/render.ts";

const dirs: string[] = [];
afterEach(() => {
  vi.unstubAllEnvs();
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("judge session isolation", () => {
  it("marks the prompt sent to a standalone judge", () => {
    expect(runJudge("A synthetic reply.", {
      prompt: "Check this draft: $ARGUMENTS",
      command: process.execPath,
      args: ["-e", 'process.stdout.write(JSON.stringify({ok: process.argv[1].startsWith("PLAIN_ENGLISH_CHAT_JUDGE\\n")}));'],
      env: {},
    })).toEqual({ ok: true });
  });

  it.each(["chat", "docs"] as const)("skips the %s hook inside a standalone judge", (channel) => {
    const dir = mkdtempSync(resolve(tmpdir(), "pe-judge-hook-"));
    dirs.push(dir);
    writeFileSync(resolve(dir, ".plain-english.yml"), "version: 1\nextends: default\nfailOn: error\nmodelChecks: false\n");
    const result = hookCheck({
      channel,
      profile: byId("claude-code")!,
      reader: claudeCodeChat,
      payload: {
        cwd: dir,
        hook_event_name: channel === "chat" ? "Stop" : "PreToolUse",
        last_assistant_message: "Great question! Let's delve into it.",
        tool_name: "Write",
        tool_input: { file_path: resolve(dir, "note.md"), content: "We delve into it." },
      },
      io: { ...nodeIo, env: { ...nodeIo.env, PLAIN_ENGLISH_CHAT_JUDGE: "1" } },
    });
    expect(result).toEqual({ stdout: "", exitCode: 0 });
  });

  it.each([
    "PLAIN_ENGLISH_CHAT_JUDGE\nJudge this reply.",
    renderPrompts(compile(loadDefault()))["chat"]!.replace("$ARGUMENTS", "A synthetic reply."),
    renderPrompts(compile(loadDefault()))["chat-readable"]!.replace("$ARGUMENTS", "A synthetic reply."),
    renderPrompts(compile(loadDefault()))["docs"]!.replace("$ARGUMENTS", "A synthetic document."),
  ])("excludes a standalone judge transcript from the chat report", (prompt) => {
    const home = mkdtempSync(resolve(tmpdir(), "pe-judge-transcripts-"));
    dirs.push(home);
    vi.stubEnv("CLAUDE_CONFIG_DIR", home);
    const project = resolve(home, "projects", "synthetic");
    mkdirSync(project, { recursive: true });
    const assistant = (text: string) => ({
      type: "assistant", cwd: "/synthetic", sessionId: text,
      message: { role: "assistant", content: [{ type: "text", text }] },
    });
    writeFileSync(resolve(project, "judge.jsonl"), [
      { type: "user", message: { role: "user", content: prompt } },
      assistant('{"ok": true}'),
    ].map((record) => JSON.stringify(record)).join("\n"));
    writeFileSync(resolve(project, "human.jsonl"), [
      { type: "user", message: { role: "user", content: "Explain the judge prompt." } },
      assistant("The reply a person saw."),
      { type: "user", message: { role: "user", content: prompt } },
      assistant("The prompt can be discussed in a normal conversation."),
    ].map((record) => JSON.stringify(record)).join("\n"));
    expect(claudeCodeChat.read().map((reply) => reply.text)).toEqual([
      "The reply a person saw.",
      "The prompt can be discussed in a normal conversation.",
    ]);
  });
});
