/**
 * Claude Code transcripts.
 *
 * Location: `<config>/projects/<project>/<session>.jsonl`, where `<config>` is
 * `~/.claude` unless `CLAUDE_CONFIG_DIR` moves it. Both are documented.
 *
 * Evidence, per `docs/verifying-an-adapter.md`:
 *   observed  the record shapes below, read off live transcripts
 *   docs      the location, `CLAUDE_CONFIG_DIR`, and the two caveats
 *
 * Two documented caveats shape this file.
 *
 * The transcript is written asynchronously and may lag the conversation, so
 * `current()` must not read it for the turn it is judging. It takes
 * `last_assistant_message` off the payload, which the stop events carry, and
 * only falls back to the file when they do not.
 *
 * The project directory name is not derived here. The documentation says to
 * use the `transcript_path` the hook was given rather than constructing one,
 * and a scan does better by reading each record's own `cwd` than by guessing
 * how a path was flattened into a directory name.
 */

import type { CheckerIo } from "../io.ts";
import { isJudgePrompt } from "../adapters/judge.ts";
import { nodeIo } from "../node-io.ts";
import {
  field,
  latestUserTurnId,
  hasSegment,
  inScope,
  readJsonl,
  withinDays,
  type Availability,
  type ChatReader,
  type ReadOptions,
  type Reply,
} from "./reader.ts";

/** `~/.claude`, or wherever `CLAUDE_CONFIG_DIR` points. */
export function configDir(io: CheckerIo = nodeIo): string {
  const override = io.env["CLAUDE_CONFIG_DIR"];
  return override && override.length ? io.path.resolve(io.cwd, override) : io.path.resolve(io.cwd, io.home ?? "", ".claude");
}

function projectsDir(io: CheckerIo = nodeIo): string {
  return io.path.resolve(configDir(io), "projects");
}

/**
 * Every transcript file, newest first, filtered by age before anything is
 * parsed.
 *
 * The walk recurses, and that is the whole point. A main-loop session is
 * `projects/<project>/<session>.jsonl`, but a subagent writes its own file at
 * `projects/<project>/<session>/subagents/agent-<id>.jsonl`, one to three
 * levels further down. Scanning only the top level found every main-loop reply
 * and no subagent reply at all, and reported that as zero rather than as an
 * error: on this machine it silently dropped 1,845 replies, which are exactly
 * the ones an output style cannot reach and the ones this feature exists to
 * count.
 */
function transcripts(sinceDays: number | undefined, now: number, io: CheckerIo = nodeIo): string[] {
  const root = projectsDir(io);
  if (io.stat(root) === undefined) return [];
  const out: { path: string; mtime: number }[] = [];

  const walk = (dir: string): void => {
    let names: string[] | undefined;
    try {
      names = io.list(dir);
    } catch {
      return;
    }
    for (const name of names ?? []) {
      const path = io.path.resolve(dir, name);
      // A directory entry's own type: a link is neither.
      const kind = io.stat(path)?.kind;
      const entry = { name, isDirectory: () => kind === "directory", isFile: () => kind === "file" };
      if (entry.isDirectory()) {
        // `projects/<project>/memory/` holds auto memory, which is markdown
        // and not a transcript. It is also the one directory the cleanup sweep
        // spares, so it is the one most likely to be large and stale.
        if (entry.name === "memory") continue;
        walk(path);
        continue;
      }
      if (!entry.isFile() || !entry.name.endsWith(".jsonl")) continue;
      let mtime: number;
      try {
        const facts = io.stat(path);
        if (facts === undefined) continue;
        mtime = facts.mtimeMs;
      } catch {
        continue;
      }
      if (sinceDays !== undefined && now - mtime > sinceDays * 24 * 60 * 60 * 1000) continue;
      out.push({ path, mtime });
    }
  };

  walk(root);
  return out.sort((a, b) => b.mtime - a.mtime).map((f) => f.path);
}

/** The text blocks of one assistant record. Thinking and tool calls are not replies. */
function assistantText(record: Record<string, unknown>): string[] {
  if (record["type"] !== "assistant") return [];
  const message = record["message"];
  if (!message || typeof message !== "object") return [];
  const content = (message as Record<string, unknown>)["content"];
  if (!Array.isArray(content)) return [];
  const out: string[] = [];
  for (const block of content) {
    if (!block || typeof block !== "object") continue;
    const b = block as Record<string, unknown>;
    if (b["type"] !== "text") continue;
    if (typeof b["text"] === "string" && b["text"].trim()) out.push(b["text"]);
  }
  return out;
}

/**
 * What a subagent handed back, read off its own transcript.
 *
 * On Claude Code 2.1.294 a subagent ends with a `SubagentHandback` tool call,
 * and SubagentStop then carries no `last_assistant_message`. In three of three
 * live runs on 2026-10-08 the handback was already the last assistant record in
 * `agent_transcript_path` when the event fired. Only the last assistant record
 * counts: an earlier handback, or narration before it, is not the reply.
 */
function subagentHandback(path: string | undefined, io: CheckerIo): string | undefined {
  if (!path) return undefined;
  let last: Record<string, unknown> | undefined;
  readJsonl(path, (record) => {
    if (record["type"] === "assistant") last = record;
  }, io);
  const content = last && (last["message"] as Record<string, unknown> | undefined)?.["content"];
  if (!Array.isArray(content)) return undefined;
  for (const block of content) {
    if (!block || typeof block !== "object") continue;
    const b = block as Record<string, unknown>;
    if (b["type"] !== "tool_use" || b["name"] !== "SubagentHandback") continue;
    const message = (b["input"] as Record<string, unknown> | undefined)?.["message"];
    if (typeof message === "string" && message.trim()) return message;
  }
  return undefined;
}

/**
 * The text of one record, when it is something a person typed.
 *
 * Three kinds of record carry `type: "user"` and only one of them is a
 * question. A tool result is the transcript of a command, a sidechain record
 * belongs to a subagent, and a meta record is the harness talking to itself.
 * Returning any of those as "what the reader asked" would hand the judge a
 * file listing and let it conclude the reader wanted depth.
 */
function typedUserText(record: Record<string, unknown>): string | undefined {
  if (record["type"] !== "user") return undefined;
  if (record["isSidechain"] === true || record["isMeta"] === true) return undefined;
  if (record["toolUseResult"] !== undefined) return undefined;
  const message = record["message"];
  if (!message || typeof message !== "object") return undefined;
  const content = (message as Record<string, unknown>)["content"];
  if (typeof content === "string") return content.trim() || undefined;
  if (!Array.isArray(content)) return undefined;
  const out: string[] = [];
  for (const block of content) {
    if (!block || typeof block !== "object") continue;
    const b = block as Record<string, unknown>;
    if (b["type"] === "tool_result") return undefined;
    if (b["type"] === "text" && typeof b["text"] === "string") out.push(b["text"]);
  }
  return out.join("\n").trim() || undefined;
}

export const claudeCodeChat: ChatReader = {
  id: "claude-code",
  label: "Claude Code",

  available(): Availability {
    if (nodeIo.stat(projectsDir()) === undefined) {
      return {
        ok: false,
        // Two different causes, and the fix differs, so both are named.
        why:
          `no transcripts at ${projectsDir()}. Either none have been written yet, ` +
          "or CLAUDE_CODE_SKIP_PROMPT_HISTORY is set, which turns them off",
      };
    }
    return { ok: true };
  },

  read(options: ReadOptions = {}): Reply[] {
    const now = Date.now();
    const out: Reply[] = [];
    for (const path of transcripts(options.sinceDays, now)) {
      let firstUser = true;
      let judge = false;
      readJsonl(path, (record, line) => {
        if (firstUser) {
          const prompt = typedUserText(record);
          if (prompt) {
            firstUser = false;
            judge = isJudgePrompt(prompt);
          }
        }
        if (judge) return;
        const texts = assistantText(record);
        if (!texts.length) return;
        const cwd = typeof record["cwd"] === "string" ? record["cwd"] : undefined;
        if (!inScope(cwd, options.cwd)) return;
        const at = typeof record["timestamp"] === "string" ? record["timestamp"] : undefined;
        if (!withinDays(at, options.sinceDays, now)) return;
        for (const text of texts) {
          const reply: Reply = {
            text,
            // Two signals, because they do not always agree. `isSidechain` is
            // on the record, and a subagent also gets its own file under a
            // `subagents/` directory. Trusting only the flag would miss a file
            // whose records do not carry it.
            isSubagent: record["isSidechain"] === true || hasSegment(path, "subagents"),
            session: typeof record["sessionId"] === "string" ? record["sessionId"] : "",
            source: path,
            line,
          };
          if (at) reply.at = at;
          out.push(reply);
        }
      });
    }
    return out;
  },

  current(payload: Record<string, unknown>, io: CheckerIo = nodeIo): Reply | null {
    // Documented as the complete final message, and documented as the thing to
    // use instead of the transcript, which lags.
    const text = field(payload, "last_assistant_message") ??
      subagentHandback(field(payload, "agent_transcript_path"), io);
    if (!text) return null;
    const reply: Reply = {
      text,
      // SubagentStop is the event that reaches where an output style cannot.
      isSubagent:
        payload["hook_event_name"] === "SubagentStop" || typeof payload["agent_id"] === "string",
      session: field(payload, "session_id") ?? "",
      // `agent_transcript_path` is the subagent's own file and is present only
      // on SubagentStop. Preferring it means a finding names the transcript the
      // reply is actually in, rather than the parent's.
      source:
        field(payload, "agent_transcript_path") ?? field(payload, "transcript_path") ?? "",
      line: 0,
    };
    return reply;
  },

  turnId(payload: Record<string, unknown>, io: CheckerIo = nodeIo): string | undefined {
    return latestUserTurnId(field(payload, "transcript_path"), (record) => typedUserText(record) !== undefined, io);
  },

  lastAsk(payload: Record<string, unknown>, io: CheckerIo = nodeIo): string | undefined {
    // The parent's transcript, never the subagent's: a subagent is answering
    // an instruction from the model, and the exceptions the judge applies are
    // about what a person asked for.
    const path = field(payload, "transcript_path");
    if (!path) return undefined;
    let latest: string | undefined;
    readJsonl(path, (record) => {
      const text = typedUserText(record);
      if (text) latest = text;
    }, io);
    return latest;
  },
};
