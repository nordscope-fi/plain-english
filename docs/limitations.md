<!-- plain-english-disable-file: quotes the register this tool flags, at length -->

# Limitations

What this tool gets wrong, and who it gets wrong for. Read this before turning on blocking.

## It checks English only

Every rule is an English word or an English sentence shape. A contributor writing in a second language gets no help from it and carries all of its friction.

## It penalises the register non-native speakers are trained into

This is the sharpest criticism of the whole category, and it is quantified.

Liang, Yuksekgonul, Mao, Wu and Zou tested seven widely used AI-text detectors against 91 TOEFL essays written by non-native English speakers and 88 essays by US eighth-graders ([*Patterns*, 2023](https://arxiv.org/pdf/2304.02819)). The US essays were classified accurately. The TOEFL essays drew a **61.3% average false-positive rate**. All seven detectors unanimously misflagged 19.8% of them, and at least one detector flagged 97.8%.

The mechanism matters: detectors key on restricted lexical diversity and simpler word choice, which is what both non-native writers and language models produce. Enriching the same TOEFL essays with ChatGPT dropped the false-positive rate to 11.6%, so the tools rewarded using the thing they claimed to detect.

This tool is a word-list linter and not a statistical detector, so the numbers do not transfer directly. The exposure is the same in kind. Formal, structured, high-register English is what many non-native professional writers are taught, and it is also what reads as machine-written to these rules.

Most word rules report warnings. The standalone `plain-english lint` command
reports findings and exits 0 by default. Agent hooks that can block Markdown
writes refuse error findings by default so the agent can rewrite. If your
team wants to review those findings before enforcing them, set `failOn: never`
for advisory document checks. [Adoption guide](adopting.md#3-write-a-project-config)

## "delve" is somebody's ordinary vocabulary

`delve` is the most-cited AI tell, and it is also ordinary Nigerian business English. The annotation workforce that shaped the current generation of models is substantially Nigerian, which is a leading explanation for why the word turns up so often in model output ([Racism and Technology Center](https://racismandtechnology.center/2024/04/29/racist-technology-in-action-outsourced-labour-in-nigeria-is-shaping-ai-english/), [BusinessDay NG](https://businessday.ng/technology/article/online-uproar-over-nigerian-english-flagged-as-chatgpt-ish/)).

Flagging it means flagging a regional dialect feature. That is worth knowing about the rule you are running.

## The em dash rule

The shipped default blocks every em dash. This is a deliberate choice, and the argument against it is weaker than it first appears.

The case for a rate-based rule instead of a ban runs like this. Some published comparisons put GPT-4.1 at roughly 10.6 em dashes per 1,000 words against a cited human baseline of 3.23, and conclude that the gap is in the density and not the presence. On that reading, a rule that blocks at one has a false-positive rate on genuine human prose.

The problem is the baseline. 3.23 per 1,000 words comes from professionally edited writing: books, journalism, long-form essays, where the em dash is a normal typographic device that copy editors keep and typesetters render properly. That is not the register this tool runs against. In ordinary workplace writing, commit messages, internal docs, tickets and technical documentation, the base rate is near zero. Most people writing that material have never reached for an em dash in their lives, partly because no common keyboard layout has one. A baseline measured on published prose does not describe the population a repository linter sees.

Two further points support the ban in that setting:

- The character usually cannot be typed by accident. Getting a true em dash into a commit message takes a deliberate keystroke sequence, an editor that does smart substitution, or a paste. In a corpus where the human rate is near zero, presence carries most of the signal a rate would.
- A threshold adds a way to miss. Three em dashes in a 500-word internal doc is well under any per-thousand threshold and still reads as machine-written to anyone who knows the register.

The honest caveats, so this is not overstated:

- Wikipedia's editors have walked the signal back in their own talk archive ("that was one model at one particular point in time"), and model vendors now suppress em dashes, so the discriminating power of this rule falls over time even as its false-positive rate stays flat.
- Some people do use em dashes heavily by hand, and this rule will annoy them. Anyone editing published-register prose should switch to the rate-based rule.

**If your writing sits in a register where em dashes are genuinely common**, switch the rules in your config:

```yaml
rules:
  - id: em-dash
    severity: off
  - id: em-dash-density
    severity: warn
```

## A word list is descriptive, not prescriptive

The canonical source for these patterns says so directly:

> The list is descriptive, not prescriptive; it consists of observations, not rules.

> None of these signs prove AI authorship on their own. They're most useful as a combined signal, not a single tripwire.

A tool that fires on a single token match is the single-tripwire application that source warns against. Treat a finding as a prompt to reread the sentence.

## Words with a real technical sense

Several rules match words that are ordinary vocabulary in some field: `leverage` in finance, `mechanical` in engineering, `silently` in systems programming, `holistic` in medicine. Each carries exceptions, and the ones with the widest legitimate use are warnings rather than blocks. Exceptions cannot be exhaustive. If a rule is wrong for your domain, lower it in config and open an issue with the sentence.

## The signal is a moving target

These rules describe how models wrote in 2024 and 2025. Vendors actively suppress known tells, so a rule keyed to a specific tic decays. Expect maintenance.

## What reaches chat, and what it costs

Three things reach a chat reply, with very different strengths, and it is worth being precise about which is which.

**An output style** shapes the reply before it exists. Claude Code appends it to the system prompt and restates it each turn, which makes it the strongest lever on wording and still an instruction that can be ignored. Three levels ship, at `integrations/claude-code/output-styles/`, and `plain-english init` installs all three and selects one. Everywhere else the same guidance arrives through the `AGENTS.md` section, which is loaded once at session start rather than restated per turn, and is weaker again.

Two mechanics catch people out. A style is part of the system prompt, which Claude Code reads once at session start, so installing one changes nothing until `/clear` or a new session. And project styles load from every `.claude/output-styles/` between the working directory and the repository root, with the one closest to the working directory winning, which decides behaviour in a monorepo.

A style reaches the main conversation and a **fork**, which inherits the parent's full system prompt. It does not reach a **subagent**, which runs its own.

**A stop hook** reads the finished reply and can hand a finding back to the model, which then writes again. That is weaker than a refused write, since the words already exist, and much stronger than a prompt, since something measures them. `plain-english init` installs it on the events below. Chat uses its own threshold, `chat.failOn`, which defaults to `error`. Set it to `never` to report findings without blocking a reply. The top-level `failOn` controls document and message writes.

| Agent | Completed-turn source | Main loop | Subagents | Evidence |
|---|---|---|---|---|
| Claude Code | `Stop`, `SubagentStop` (`last_assistant_message`) | yes | yes | observed |
| Codex | `Stop`, `SubagentStop` (`last_assistant_message`) | yes | yes | main loop observed; subagent docs |
| GitHub Copilot | `Stop` names an event stream; `subagentStop` carries the reply | yes | yes | main loop observed; subagent docs |
| Cursor | `stop`, `subagentStop` name a transcript | interactive | unverified | interactive main loop observed; no-tool print controls omitted Stop |
| Mistral Vibe | `post_agent` names `transcript_path` | yes | agent-wide event | observed |
| Gemini CLI | `AfterAgent` carries `prompt_response` | source | vendor event | source; live access unavailable |
| Google Antigravity CLI | `Stop` names a transcript | yes | unverified | main-loop rewrite observed; print retains initial reply |
| Qwen Code | `Stop`, `SubagentStop` carry or name the reply | yes | unverified | isolated main-loop retry observed |

The distinction in the last column matters. A documented event can still be missing from
a particular build, as Cursor's older command-line tool demonstrated.
[`agents.md`](agents.md#the-chat-channel) carries versions, payload details and the
remaining live-verification gaps.

**One limitation is worth reading before you set `failOn: error`.** Claude Code runs the
hook in print mode and does not act on the block: the turn ends anyway. An interactive
session does retry when the hook returns the documented flat block body. Under
`claude -p`, treat the chat channel as advisory whatever `failOn` says.

Blocking a reply can loop: the model rewrites, the rewrite trips another rule, and it blocks again. Three guards stop that. `stop_hook_active`, which Claude Code and Copilot both document and which says the current turn already exists because a hook blocked the last one. A temporary state file keyed on the user turn, when the payload or transcript supplies one, and expiring after ten minutes. And `.plain-english-ack-chat`, which waives the channel like any other.

Cursor retry generations share their active user turn. Fresh requests use the
native generation or a retained user record. Gemini uses native IDs or retained
user records too. When neither is available, identical questions cannot be
distinguished and share the temporary retry allowance.

The bound is two blocks a turn, and the second one is narrow. A block that named nothing but a dash is asking for a substitution, so the reply that comes back is the same reply with different characters, and nothing has yet judged whether a reader could follow it. Across the 218 replies the gate judged in the three days to 2026-08-19 it blocked 69, and 38 of those said nothing but that. So the second block is available only after a punctuation-only first one, and only when the rewrite fails something else. The state file records that it has been used, which is what stops a third.

### The gate sees one message a turn

A stop event fires when a turn ends, and it carries the last message. Whatever the model said earlier in the same turn, in the gaps between tool calls, is not in the payload, and no hook fires on it.

That is most of what a reader reads. Of the 301 replies `lint --chat` flagged for length or name load over the three days to 2026-08-19, 186 were said mid-turn and 115 were the last word of one.

Nothing here can close that. There is no per-message hook, and `MessageDisplay` is display-only for the reasons just below. So the division of labour is real rather than tidy: the output style shapes what gets said mid-turn, the stop hook judges the last word, and `lint --chat` is the only thing that measures both.

**`plain-english lint --chat`** reads what was already said. Every agent writes its sessions to local disk, so this is the one thing here that measures rather than instructs, and the number it produces is the reason the stop hook exists at all. It splits findings by main loop against subagent, because an output style never reaches a subagent and a single number across both hides exactly the gap worth knowing about.

It is local only, and that is not squeamishness. A transcript holds whatever passed through a tool: file contents, command output, pasted text, and, per Claude Code's own documentation, a credential that an environment file or a command happened to print. Copilot's documentation adds that its sessions sync to the user's GitHub account by default. Nothing here belongs in CI, and the GitHub Action takes no `--chat` input. How far back a scan can see is bounded by each agent's own retention, which for Claude Code is the `cleanupPeriodDays` setting.

### Why `MessageDisplay` is not the place to judge a reply

Claude Code's `MessageDisplay` event is display-only. Hook output does not modify the displayed text, blocking with exit 2 has no effect, its fields are `role`, `content` and `is_partial`, and its timeout is ten seconds rather than the usual default.

It is a monitoring event, and a monitoring event that fires per streamed chunk is a worse place to judge a reply than a stop event that fires once with the whole thing.

## What each agent cannot reach

The deterministic rules run identically everywhere. The rest does not.

Extra model checks assess sentence shapes a pattern cannot judge. Claude Code enables them by default.
Antigravity runs local checks only. Vibe remains opt-in; other agents require `modelChecks: true` and an installed Claude CLI.
`modelChecks: false` disables extra calls in the updated shared hooks.
Older settings-hook installations must rerun `init` to remove independent model hooks.
Model calls send prose through the configured provider and use the operator's account.
Claude checks disable local session persistence and automatic project customization loading. Vibe and providers keep their normal storage policies. Vibe custom profiles and administrator settings can still add their own context.
Excluded prose is removed before these calls. Missing tools, timeouts, and unreadable model results leave pattern checks in force and produce a notice.


All eight profiles install a completed-turn hook, but the table above is deliberately not
a claim that every retry has been observed. `lint --chat` is the reliable after-the-fact
measurement when a vendor event is absent or changes shape.

Vendor gates matter before you rely on a refusal. Non-interactive Copilot sessions
cannot answer `ask`; the adapter uses post-tool context for advice instead. Project hooks
require vendor trust in Copilot, Codex, Cursor, Vibe, Gemini and Qwen. Codex adds a
second approval for the exact hook definition. [`agents.md`](agents.md) explains each
gate and records whether the supporting evidence is observed, source or documentation.

## The semantic layer has a false-positive floor

The optional prompt-based layer asks a model to find sentence shapes. Asked to find something, it will find something. While this repository was being written, that layer refused one README twelve times, twice flagging wording it had itself proposed one turn earlier, and once concluding in writing that no violation existed before refusing anyway.

Three mitigations are built into the generated prompts: they state that a clean verdict is the common case, they require the offending substring to be quoted verbatim and the finding dropped when it cannot be located, and they put the scope check first. None of them reduces the floor to zero. Anything catchable deterministically belongs in `rules/default.yml`, where it is testable.
