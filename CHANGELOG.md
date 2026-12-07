# Changelog

Notable changes to this project. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [semver](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.1] - 2026-12-07
### Fixed

- Generated writing policies report the actual thresholds for standalone lint and agent Markdown writes separately.

## [2.0.0] - 2026-12-06
### Changed

- Agent hooks refuse Markdown writes with blocking findings by default and ask the agent to rewrite. Set `failOn: never` to keep advisory writes.
- Common word and phrase checks now warn. The checker also flags bold labels at the start of bullets.
- The Claude Code document skill relies on the write hook and avoids reporting routine checks.

### Added

- `lint --model` lets you send selected Markdown drafts to Claude for shape checks. A model check can report multiple findings.

### Fixed

- Standalone judge sessions no longer trigger prose hooks or count as replies in transcript reports.
- Hook feedback names its source and keeps all findings. Reply length feedback includes the word count, limit, and number of words to cut.
- Jargon findings retain their positions after indented lines. The checker skips headings and recognises bold terms next to their explanations.
- `lint --show-suppressed` keeps file arguments. Project allow entries can record a reason, and inline code cannot activate a suppression.
- The installed hook launcher reports when it uses a global Plain English installation.

## [1.17.5] - 2026-10-10
### Changed

- A check parses its document once instead of up to nine times, so large documents check three to four times faster. A 256 KiB page of prose in paragraphs went from 2.9 seconds to 0.84, and this repository's README repeated eight times from 0.40 seconds to 0.13.

## [1.17.4] - 2026-10-10
### Fixed

- The `writing-a-document` skill's description is quoted in its header. It held a colon followed by a space, which Claude Code accepted but a strict YAML parser rejects, and the Claude plugin directory held the submitted version because it could not read the skill.

## [1.17.3] - 2026-10-10
### Fixed

- A document full of unclosed `<code>` tags, unclosed HTML comments or closed HTML comments no longer slows the checker down before any rule runs. Each comment used to send the whole document through the Markdown parser again, so 256 KiB of comments took about three minutes to read; it now takes well under a second. Paragraphs of thousands of sentences or inline tags read faster too, since the tree walk no longer searches each node's siblings for its position.

## [1.17.2] - 2026-10-10
### Fixed

- The writing skill gives short replies the em-dash rule in plain words. A reply under about 100 words is never checked, and the hand trial on the web, desktop and phone apps found an em dash in the short first reply on two of the three.

## [1.17.1] - 2026-10-10
### Fixed

- The writing skill's draft check lists at most 5 findings per rule and 50 in all, errors first, with a note saying what was left out. A long draft full of tells used to produce several megabytes of JSON, which chat's code tool showed to Claude only in part.

## [1.17.0] - 2026-10-10
### Added

- The Claude Code plugin carries a writing skill, `plain-english`, for Claude chat and Cowork. It gives Claude the reply rules there, and checks a substantial draft with a script that runs the plugin's own checker. Claude passes the draft to the script through a file, so nothing in the draft can run as a command. The checker's core gains `checkDraft`, which checks a reply or document passed as text and reports whether every check ran.

### Changed

- The plugin's bundled checker moved from `hooks/core/` to `skills/plain-english/scripts/core/`, so the mod and the writing skill share one copy.

## [1.16.6] - 2026-10-10
### Changed

- The Claude Code plugin's bundled libraries define no getter, setter or `Object.defineProperty` property and look up no prototype or `constructor`; the build writes each as a plain property or method. The Claude directory warned that such code "runs the mod's code when it is merely read" and "can hide what its code does". The plugin's config reader now refuses a key named `__proto__`, and the YAML node `clone` method, which the checker never calls, refuses instead of copying.
- The README runs every command through an npm script, `npm run prose --`, set up by `npm pkg set scripts.prose=plain-english`, in place of `npx`. The Claude directory warned that `npx` lines are a download-and-run pattern.

## [1.16.5] - 2026-10-10
### Changed

- The Claude Code plugin names no variable after a command that lists the environment, and no line in it begins with one. The ruleset's variable is now `ruleset` and the environment's `environment`, and the plugin's copy of the YAML parser calls its set type `setTag`. The Claude directory read lines such as `set = merge(...)` as the shell's `set`.

## [1.16.4] - 2026-10-09
### Changed

- The Claude Code plugin's bundled code builds no message with a `${...}` substitution that names a key or token. The build writes them as plain joined text, which reads the same. The Claude directory read the YAML parser's `Key ${_pair.key} already set` as the installer's key.

## [1.16.3] - 2026-10-09
### Changed

- The Claude Code plugin's copy of the YAML parser writes its error codes in lower case, such as `unexpected-token`, and calls its merge marker `MERGE_MARK`. The Claude directory read `UNEXPECTED_TOKEN` as the installer's token. Nothing reads the codes, so the checker behaves the same.

## [1.16.2] - 2026-10-09
### Changed

- The Claude Code plugin names no network host: the model answers its mod passes to the checker moved to a field called `answered`, and the Markdown library's `file:` address helper is replaced by one that accepts none. The Claude directory read `host` as a way to send data.

## [1.16.1] - 2026-10-09
### Changed

- The Claude Code plugin's copy of the built-in ruleset names this repository's guides by path, and leaves out rule source credits and comments, so the plugin carries no web address. The rules are unchanged. The Claude directory paired the ruleset's addresses with the YAML parser's own variable names.

## [1.16.0] - 2026-10-09
### Changed

- The Claude Code plugin runs the checker inside its mod and starts no program (ADR-008). Files reach the checker through Claude Code's own file calls, and model questions through the session's model, as before. The plugin no longer ships a bundled CLI, its launcher or a separate ruleset file.
- When Claude Code cannot make an extra model check, the plugin reports it unavailable and keeps the pattern result. The `claude -p` fallback is gone from the plugin; the CLI keeps it.
- Approving a project term from the plugin saves only when Claude Code's working folder is the project root the check named.
- The checker's core reads files through an io object, with Node's as the default, so the CLI behaves as before. Hashing and path handling have pure versions held to Node's results by tests.
- Jira and Confluence HTML is read by the checker's own reader instead of `htmlparser2`, which is no longer a dependency. It decodes the named entities that text uses and every numeric one; a rare named entity stays as written.

### Removed

- The plugin's cancellation probe and its CI steps: no program runs to cancel.
- The Claude writing benchmark's receipts for the checks mode, which the bundled CLI wrote (#136).

## [1.15.2] - 2026-10-09
### Changed

- The Claude Code plugin's copy of the `yaml` library leaves its two debug switches off, so the bundle reads no `LOG_STREAM` or `LOG_TOKENS` setting. The directory's scan read them as a credential.
- The `not-un` rule's pattern lists `unset` on its own. It matches the same text; the old form spelled `|set|`, which the scan read as a shell command.

## [1.15.1] - 2026-10-09
### Changed

- The Claude Code plugin's mod names each setting of a hook run instead of copying them in with a spread, so every program call is fixed text at the call.
- The plugin's bundle no longer carries each agent's documentation address, which nothing read. Constants listing field names are named `*_FIELDS`.
- The plugin README answers each of the directory's data and credential findings in its own terms, one row per address.

## [1.15.0] - 2026-10-09
### Added

- `lint --paths-from-stdin` reads the paths to check from standard input, one per line, so another command's file list can be piped in.
- The CLI runs in the folder `PLAIN_ENGLISH_CWD` names, when set.

### Changed

- The Claude Code plugin's launcher starts the checker with every command written out in full, giving typed paths on standard input. On Windows it stops the checker through a fixed `taskkill` command.

## [1.14.3] - 2026-10-09
### Changed

- The Claude Code plugin's mod passes every computed value, such as the project folder, the typed paths and the model route, in one JSON request on the checker's standard input. Each command's settings are now fixed text as well as its arguments.
- The plugin's bundled checker ships without comments, so its only web addresses are this project's own data. The bundled libraries' lint markers went with them (#126).
- The plugin README's reviewer section answers each of the Claude directory's findings by its title.

## [1.14.2] - 2026-10-08
### Changed

- The Claude Code plugin's checker ships in 32 pieces, the largest 178 KB, so every file is under the Claude directory's 256 KiB read limit. The plugin's copy leaves out the JavaScript parser, a single 573 KB module that only `lint --source-prose` uses. Asking the plugin's copy for source prose now says to use the npm package. Neither the mod nor the pre-commit hooks used it.
- The mod starts every program with a command written as fixed text: `node hooks/run-checker.mjs` and its subcommand, from the plugin folder. The wrapper runs the checker in the project folder, which it reads from a setting, along with any paths you typed.

## [1.14.1] - 2026-10-08
### Changed

- The Claude Code plugin ships its checker as three files instead of one: the checker, and two libraries it imports from `dist/vendor/`. Each is under the Claude directory's 1 MiB read limit, so the directory can inspect all of them. The two zero-width patterns in the text normaliser are written as escapes, so no bundled file carries an invisible character.

## [1.14.0] - 2026-10-08
### Added

- `plain-english approve` checks and saves one approved project term. It takes its request as JSON on standard input, checks first without writing, and writes only when the config is unchanged since the check. The Claude Code plugin's review panel uses it.

### Changed

- The Claude Code plugin's mod no longer reads or writes files. Approving a term from the review panel now asks the checker to do the file work, so the mod no longer bundles a YAML library. See ADR-007.

## [1.13.4] - 2026-10-08
### Fixed

- The Claude Code plugin's directory listing describes what the plugin does by default: it asks before saving a file with a finding and holds a reply with a clear tell. It used to say the plugin refuses such writes, which happens only when a project sets `failOn: error`. The listing's documentation, support, privacy and terms links are now set explicitly, so the directory no longer guesses them from the README.

## [1.13.3] - 2026-10-08
### Added

- The Claude Code plugin has an icon for the Claude directory: a white speech bubble with an orange tick, on the blue gradient of the Nordscope palette.

## [1.13.2] - 2026-10-08
### Fixed

- The Claude Code plugin's hook files pass more of the Claude directory's checks. The issue-tool file now carries only the list of tool names, not a bundled HTML parser that read as minified code and held a web address. Control characters in the bundled YAML library are written as visible escapes. The plugin README has a new section for reviewers that lists every program the mod starts, what it sends and where, and every file it writes.

## [1.13.1] - 2026-10-08
### Fixed

- Helper agents' answers in Claude Code are checked again. On Claude Code 2.1.294 a helper agent (subagent) hands its answer back through a tool call, and the stop event then carries no reply text, so the check found nothing to read. The reply reader now takes the handed-back answer from the helper agent's own transcript. In live runs before the fix, an answer containing banned words passed with no finding; after it, the same answer was held for a rewrite.

## [1.13.0] - 2026-10-08
### Changed

- The Claude Code plugin asks its extra model checks through the session itself. It used to start a second copy of Claude Code for each question, which took 1.3 to 1.6 seconds before the question was sent. A check now adds about 0.18 seconds of its own, and asks the model the session is using. Where Claude Code cannot make the call, the plugin falls back to the old route. Settings hooks and other agents are unchanged. See ADR-006.

## [1.12.4] - 2026-10-08
### Fixed

- In the Claude Code plugin's approval dialog, an answer typed under "Type something." now reaches the model as the person's words. It used to be reported as a dismissal, and the text was lost. Choosing "Chat about this" still counts as no approval, because Claude Code 2.1.294 reports it exactly as it reports Esc.

## [1.12.3] - 2026-10-08
### Fixed

- The Claude Code plugin reports a held or advised reply in one transcript row. Claude Code 2.1.294 draws each line break in a plugin's row as a replacement character and does not show the person a block's reason. The row now names up to three quoted passages and points to `/plain-english review` for the full finding. Rows and command answers also no longer repeat the plugin's name, which the engine already prints.

## [1.12.2] - 2026-10-08
### Changed

- Update the Markdown parser to 2.1.0 and rebuild the standalone bundle and licence notices.

## [1.12.1] - 2026-10-08
### Fixed

- Copilot advisory findings use context after the tool succeeds. Prompt-mode runs no longer refuse a write because there is no person to answer a hook permission question. Strict checks still refuse before the tool runs. Initialize again to install the post-tool hooks.

## [1.12.0] - 2026-10-08
### Added

- Projects can declare exact spellings for ordinary-looking product names in the chat name counter. Matching preserves casing, counts each name once and combines declarations with existing identifier checks. No global product-name list is added.

## [1.11.0] - 2026-10-08
### Fixed

- Keep sentence-spread checking optional after independent calibration found frequent findings on human-labelled texts. Projects can still enable the existing rule and threshold. A public measurement record covers 1,300 labelled texts and 106 software documents; the held-back vocabulary gains no additional bans.

## [1.10.1] - 2026-10-08
### Fixed

- Refresh YAML, the bundler and development dependencies, and rebuild the committed executables and dependency notices. Keep tests on Vitest 4 because Vitest 5 excludes the supported Node 20 runtime.

## [1.10.0] - 2026-10-08
### Added

- The optional `lint --source-prose` flag checks strings, template fragments and React text in JavaScript and TypeScript files. Findings map decoded text back to source lines, including escaped punctuation. The package exports helpers for custom checks.

## [1.9.0] - 2026-10-08
### Added

- Issue hooks check Jira summaries, nested descriptions and comments, plus Confluence page and comment writes. Rich documents contribute visible prose; code, quoted passages and metadata remain outside checks. Every agent uses the same write-tool selection.

## [1.8.0] - 2026-10-08
### Added

- Antigravity CLI hooks and chat history, including native issue relays and launchers that run from the configuration directory. Local checks use the owner's existing sign-in and require no second agent account.
- A committed executable for pre-commit installations from Git source. The root manifest supports Markdown and commit-message stages without a build or global package installation.

### Fixed

- Optional diagnostic captures redact native argument fields and rich-content descendants, including Antigravity prose and serialized Copilot arguments. File paths retain the existing scrubbing, and verbatim synthetic fixtures remain explicit.
- Copilot raw patch edits now retain file destinations and added prose. Cursor issue hooks select native issue and comment tool names.
- Shell document checks reproduce supported literal printf formats, including substitutions, repeated formats, and escapes. Unsupported conversions remain outside coverage.
- Chat checks distinguish fresh user turns from Cursor retries even when the host changes generation identifiers. Session identities remain separate, and Gemini ignores injected hook context when finding the latest question.
- Gemini initialization loads the generated writing instructions while preserving existing filenames. History applies message updates, rewinds, and snapshots, retains legacy sessions, and follows native home-directory semantics.
- Cursor history uses exact session metadata or exact project-folder names to exclude neighbouring repositories.
- Refusal remedies now match their channel and failure threshold. Self-lint fails on blocking findings, and optional Action findings-file generation cannot override the requested threshold.

## [1.7.0] - 2026-10-08
### Added

- Optional maintainer measurements capture background model usage and provider-reported API price estimates without saving source prose. Missing calls and incomplete captures leave cost unknown. These estimates do not establish subscription charges.
- Releases include a standalone Claude Code mod archive and checksum, with a native plugin tag at the package release commit. The plugin carries the project licence and full notices for its bundled dependencies.

### Fixed

- Cancelling or abandoning a native Claude Code check now stops its checker and model subprocesses. A wrapper enforces check timeouts. Cancellation was verified on macOS with Claude Code 2.1.293 and 2.1.294; the plugin now requires 2.1.293 or later.
- The writing comparison uses 24 distinct task contracts and checks background measurement completeness before reporting a total. Two fresh released-plugin samples found factual failures in every mode; the results support no writing advantage claim.
- The release guide separates repository marketplace publication from an account-owner directory submission and explains that the bundled CLI can require review on later versions too.
- A release retry verifies the already published npm artifact against the original release commit and resumes uploading GitHub assets. A different commit or missing provenance is refused.
- Successful native checks show known failure notices once, without forwarding unrelated diagnostic text or repeating the plugin name. Check decisions are preserved.

## [1.6.0] - 2026-10-08
### Added

- A project setting, `modelChecks`, controls extra model calls. Set it to `false` for local pattern checks only, or `true` to enable model checks explicitly. Claude Code retains its automatic default; Vibe keeps its own opt-in provider.
- The Claude plugin includes brief, standard, and full output styles plus the document-writing skill. Declared vocabulary and writing-profile observations reach the conversation. Its review panel offers deliberate exceptions, and session repair mode permits one advisory rewrite before asking the user. Required checks still refuse.
- A public synthetic Claude comparison measures ordinary writing, generated guidance, and guidance with checks. It records outputs and available usage measurements, then prepares blinded comparisons for human review.

### Fixed

- Report-only chat settings and warning thresholds now remain nonblocking when an extra model check refuses a reply.
- Excluded files and paths outside the project are removed before extra model checks. Mixed patches send only eligible documents, and edits retain surrounding text while reporting changed prose.
- Shell Markdown writes use document exceptions. Commit and publishing commands recognize options, attached messages, and message files relative to the command's working directory. Patch checks follow rename destinations.
- Reply correction limits now distinguish user turns recovered from transcripts. Installation preserves unrelated hooks whose names mention Plain English.
- Extra Claude checks disable local conversation saving. Failed checks produce notices, and native plugin validation and tests now run before release.

## [1.5.1] - 2026-10-08
### Fixed

- **The plugin's dialog was written for the model and shown to the person.** An advisory finding opened a dialog titled "Plugin" whose body was the CLI's guidance to Claude, with "Write it anyway?" appended; nothing named the plugin or the file. It now says which plugin is asking, names the file or command, quotes one passage with its rule, and offers two answers: save it as it is, or refuse so Claude rewrites. The guidance for the model travels in the refusal Claude reads, as it did before. Seen on 2.1.293 while Claude edited a README that documents the rules by example. (#76)

## [1.5.0] - 2026-10-07
### Added

- **A Claude Code plugin.** `integrations/claude-code-plugin/` holds a mod that runs the four channels as functions inside Claude Code, and the repository is now its own marketplace. Install with `/plugin install plain-english --marketplace nordscope-fi/plain-english`. The chat gate holds a turn under `claude -p`, which the settings hook could not.

## [1.4.0] - 2026-09-13
### Added

- **Writing profiles can learn repeated connectors and project terms.** These observations appear in the profile for review and reach agent guidance only after explicit approval.
- **Warnings cover leaked assistant notes and repeated scripted hooks.** Exact provider phrases and three stock transitions now warn. A passage with several different hooks also gets one pattern summary.

## [1.3.1] - 2026-09-13
### Fixed

- **Chat checks now finish before agents discard them.** All supported agents allow 60 seconds. The two optional model calls share 45 seconds, leaving time for startup and output. `doctor` reports old 10-second installations and names the setup command that upgrades them.

## [1.3.0] - 2026-09-13
### Added

- **Project writing profiles.** The new `profile` command records stable spelling, sentence, paragraph, heading, list, direct-address, and punctuation habits from configured repository files. The committed profile stores summaries rather than excerpts. Agent guidance uses only stable observations, and lint findings do not change.
- **Two warning rules for unfinished assistant output.** Internal provider citation markers and narrow template fields are reported while code and link targets remain masked.
- **Pattern-family summaries.** Related findings can produce one extra warning when they cluster across a passage. The original findings remain, and JSON and SARIF output identify the family and its contributing rules.
- **Rule provenance.** `explain` now reports whether a built-in check describes writing quality, a known marker, or both, with its confidence, review date, scope, and source.
- **Grounded writing evaluation.** The maintainer harness rejects unsupported factual additions and lost qualifications before preference review. Its separate analysis command measures structural hypotheses without turning them into product rules.

### Changed

- **Generated writing guidance preserves evidence and editing intent.** Agents are told to label assumptions and evidence gaps, keep material qualifications, and preserve the requested form during a light edit.

## [1.2.0] - 2026-09-03
### Added

- **Seven new sentence shapes for the semantic layer.** Colon reveal, negative listing, dramatic fragmentation, robotic rhythm, rhetorical setup, summary-recap ending, and formatting as emphasis. The shapes come from reviewing no-ai-slop, which covers a wider set than the original nine.

## [1.0.0] - 2026-08-27
### Fixed

- **`init` now refuses an unknown option before it changes the project.** A typo such as `--agents cursor` reports `--agents` and exits with the command-line error code instead of silently installing the default Claude Code adapter.

## [0.24.1] - 2026-08-27
### Fixed

- **Stopping a generated offline hook launcher now stops the CLI and every process it started.** Hook timeouts and cancellation no longer leave judges or other commands running when no terminal is attached.

## [0.24.0] - 2026-08-26
### Added

- **Native Gemini CLI and Qwen Code adapters.** `init`, hook decisions, chat gates and local transcript scans now use each CLI's documented project configuration and event protocol.

### Changed

- **Every generated project hook now calls a small offline launcher.** It finds the repository build, a local dependency or the installed global command without asking npm to download anything during a hook.
- **Copilot installs repository hooks by default on current releases.** `--user` remains an explicit fallback for older CLI versions and warns that using both scopes can duplicate calls.
- **Copilot can no longer bypass the prose check by retrying a blocked shell write through its file tool.** A live 1.0.80 session showed that the PascalCase `Write` event calls the inserted text `file_text`; the adapter now reads that field. `doctor` also names the prompt-mode trust gate and its documented opt-in.
- **Cursor follows the current hook reference.** Advisory findings use `postToolUse`; strict chat findings use `stop` and `subagentStop` with a retry message.
- **The public documentation now describes all seven adapters from their current vendor references.** It names each event, project file, trust gate, strict limit and advisory limit, and checks every local Markdown link in the test suite.

### Fixed

- **`doctor` now reports a Codex project whose folder is trusted but whose hooks are not.** Codex skips those hooks in non-interactive runs, so a clean diagnostic was misleading.
- **Vibe advisory findings now reach the model through documented `post_tool` additional context.** The old `system_message` response was visible in the interface but did not guide the model after a write.
- **Generated policy tables no longer turn rule patterns containing a pipe into broken links.** Policy generation also deduplicates shared config files, ignores operator-local agent setup, distinguishes a Claude compatibility shim from an installed hook, and records stable trust requirements instead of one machine's trust decisions.
- **`init` no longer rewrites or reports unchanged launchers and agent configuration.** A second run now matches its documented no-change behavior.

## [0.23.0] - 2026-08-26
### Added

- **Four rules for the stock phrases in a [reader-supplied list of 100 AI tells](https://www.reddit.com/r/claude/comments/1vyr3oc/setting_to_stop_claude_over_using_aiobvious/).** `inflated-significance` blocks empty grandeur such as `a stark reminder`, `unwavering commitment` and `a significant step forward`. Three warning rules cover formulaic claims of importance, progress written as a journey, and academic framing that hides the actual relationship or result. The existing `underscores-verb` rule now catches the base form in `underscore the need`, which its pattern accidentally omitted.

  The source list also contains malformed fragments and ordinary phrases such as `make accessible`, `potentially lead to` and `address the root cause`. Those remain legal. The rules use the closed, high-signal phrases rather than treating all 100 entries as equally safe to enforce.

### Changed

- **`sentence-spread` states its evidence accurately.** The rule and the generated docs said the machine-written side of the comparison was one sample. It is one letter measured at three stages of its own revision, scoring 0.390, 0.414 and 0.414. Three files were measured and they share 95% of their words, so they are not three samples. Recorded because the revision finding is the useful half: across those stages the word-level tells were removed and the spread moved 0.024, while the gap to the nearest hand-written document here stayed at 0.078. No behaviour change.

## [0.22.0] - 2026-08-24
### Added

- **Two rules for prose that passes every word check and still reads as machine-written.** `figurative-placement` catches an abstract thing given a property only a physical object has: a position ("the layer underneath the reporting"), a location ("enrichment is where stacks go bad"), a load it bears ("only holds up under scrutiny"). `mic-drop` catches the short verdict dropped in after the sentence that already made the point ("It matters.", "That is by design."). Both warn.

  Two of the four `figurative-placement` alternatives are ported from [`tbhb/vale-ai-tells`](https://github.com/tbhb/vale-ai-tells) (MIT), as is `mic-drop`. That project's finding is that a figurative verb has to be gated on what follows it rather than on the verb, because literal sitting and holding are everywhere. The same constraint decides `layer` here: this repository writes "the semantic layer" and "the adapter layer" throughout, so only the spatial reach is matched and the bare word is left alone.

  `mic-drop` is anchored to a sentence start, which the corpus forced. Without the anchor it fired on "We shipped v0.1.3 today and it works.", where the clause ends the sentence but is not a verdict dropped after one.

- **`sentence-spread`, a rule that judges the whole document rather than one sentence.** Prose a person edited swings between short sentences and long ones. Generated prose clusters near a single length, and it keeps clustering after the giveaway words are edited out. The rule measures the standard deviation of the sentence word counts over their mean, and warns below 0.45. Documents under 20 sentences are skipped.

  Measured 2026-08-24 on a cover letter written by a model and then revised by hand until every word-level tell was gone. It still scored 0.414 across 43 sentences, while the 21 documents in this repository with 20 or more sentences all score 0.492 or above.

  The threshold was nearly set wrong. Aggregated, `docs/` scores 0.567, which suggested 0.50 with room to spare. Per file the range is 0.391 to 0.745, and 0.50 fires on six documents here including a 292-sentence hand-written page at 0.495. `test/spread.test.ts` carries that page as a case so a later change cannot lose it.

  Provisional, and the rule says so in its own comment and in the generated docs. Every other threshold in the ruleset was set on hundreds of samples; the machine-written side of this one is a single letter. It warns and never blocks.

  `.plain-english.yml` gains `minSpread` and `minSentences` on a readability rule, both documented in the schema.

- **`abstract-physical-metaphor`**, a sentence shape for the same fault where no pattern reaches it. Renders into the docs, GitHub and issue judge prompts and into `docs/writing-style.md`.

### Not built

- **A paragraph-position rule was measured and rejected.** The theory was that generated prose ends a paragraph on a general truth where the specific fact belongs, detectable as a paragraph-final sentence with no proper noun, number or name. Across `docs/`, `README.md` and `CONTRIBUTING.md`, 172 of 362 multi-sentence paragraphs match that test, which is 47.5%. The machine-written letter it was designed around scores 10.0%. The signal runs backwards. Written up in `docs/design-rationale.md`.

### Fixed

- **The generated rule table no longer prints raw regex for a rule using a lookbehind.** `humanise` stripped lookaheads and non-capturing groups but not lookbehinds, so `mic-drop` would have reached the published table as `(<=^/[.!] /n)(It/This/That)...`.


## [0.21.0] - 2026-08-21
### Changed

- **The Claude Code docs gate is one command hook now, not a command hook plus a prompt hook.** The prompt hook handed the whole file to a model before any package code ran, so a large markdown file failed with `Prompt is too long` and the write came back as a permission prompt. The command hook reads the payload first, runs the deterministic pass, then asks the same docs judge in `claude` print mode, exactly as the chat gate already does. A payload over 256 KB skips the model call and passes on its size alone; everything else fails towards allowing. The other pre-tool channels carry a commit message or an issue body, never a large file, and keep their prompt hooks. Mistral Vibe's own judge gained the matching size guard.

  `init` no longer writes a `type: prompt` entry on `Write|Edit|MultiEdit` for Claude Code. A project that regenerates its settings drops that entry; nothing else about the gate changes.

## [0.20.0] - 2026-08-20
### Added

- **Whether a reply can be read is now asked on its own, before the length judge.** It used to be a clause inside the length prompt, and the two questions pull against each other: one is hunting for a reason to waive, the other for a reason to refuse, so a single prompt answers whichever it was framed around. Measured across five replies, three runs each: alone the check refused the unreadable reply every run, scoring 4, 3 and 7, and passed all four legitimate replies every run at 0 to 2. Folded into the length prompt the same model passed the unreadable reply twice.

  It is a count, not a judgement, and that is the whole trick. Asked "could a reader follow this?" the judge says yes, because it knows every term in the reply and cannot simulate not knowing. Asked to list the terms nothing explains, it lists them. The prompt makes it enumerate first and derive the verdict from its own list; asked for the verdict directly it refused three replies out of five that were fine.

  The extra call runs only when a count has already fired, which is roughly one reply in nine, and only its refusals short-circuit. `chat.readable` in the ruleset holds the threshold and the wording.

### Fixed

- **`reader-load` counts a name wherever the reply put it.** It read backticked spans only, so a reply could set fifteen unfamiliar names in a table and cost the counter nothing. Measured over 18,488 replies: the median load goes from 0 to 1 and the ninetieth percentile from 9 to 14. The limit stays at 12 rather than rising to the 20 that would restore the old firing rate, because the number was chosen to sit under the load a reader complains about and the counter is now closer to measuring that.

  Not a complete answer, and the ruleset says so. The reply that prompted this scores 11 and still passes, because half of what it asked the reader to carry was ordinary-looking words used as names. No pattern reaches those.

- **The judge no longer answers the reader's question instead of judging.** Given a short reply reading "Did the tests actually pass?", it replied "Yes, 735 passed". A fine answer and a dead gate. Both judge prompts now say they are not part of the conversation.


## [0.19.0] - 2026-08-20
### Added

- **Ten rules drawn from two published rulesets.** Read on 2026-08-20 against the `unslop` skill in cursor/plugins and ClaudeFire's `readable.md`. Between them they name about fifty terms this ruleset had no rule for, including `tapestry`, `testament`, `pivotal`, `vibrant`, `nestled`, `substrate`, `north star`, `flywheel`, `footgun`, `blast radius`, `cargo cult` and `serves as`.

  Grouped rather than one rule per word. Every live rule needs a corpus case, so forty-five ids would have meant ninety entries asserting the same thing ninety ways.

  The split is by whether the word has a real sense worth protecting. Puffery blocks, because there is no technical reading of `tapestry` to preserve. A metaphor borrowed into engineering warns, because the writer may be quoting somebody or describing the literal thing, and no pattern can tell those apart.

  Checked against two corpora before shipping. Zero findings across this repository's 28 markdown files. Eleven across 399 documents written for other purposes, every one a metaphorical `substrate`, `footgun` or `blast radius`, and no false positive from any of the other eight rules.

  Sixteen candidates are deliberately absent: `surface`, `vector`, `primitive`, `features`, `enhance`, `crucial`, `seam`, `spine`, `ratchet`, `interplay`, `intricate`, `garner`, `enduring`, `haunted`, `sidecar` and `grooves`. Every one has a common literal sense in software prose, and shipping them tuned against no evidence is how this file acquired the false positives it has twice had to remove.

### Fixed

- **`explain` no longer asserts a hardcoded rule count.** The test read `expect(ids.length).toBe(52)`, which failed the first time a rule was added and was fixed by editing the expectation. The loop beneath it is what asserts the property, and the number only ever guarded against an empty list. It is now a floor, plus a check that no two rules share an id.


## [0.18.0] - 2026-08-20
### Added

- **A `docs` section, so the document channel says how to write one and not only what to cut.** Everything the channel had was a prohibition: the gate prompt listed banned terms and sentence shapes, and `docs/writing-style.md` is titled "AI-Tell Patterns to Cut". A document can obey every one of those and still bury what it is for on the third screen. The chat channel has carried both halves all along; this is the missing half for documents. Six rules to start, covering the first paragraph, what a heading promises, showing a command instead of describing it, writing for one reader, empty sections, and pricing a recommendation.

- **`plain-english init` installs a `writing-a-document` skill.** Generated from the same six rules. A skill and not a fourth output style because an output style is session-global with one slot, which the chat style holds, and because a document is written occasionally while a reply happens every turn. `PlanContext.skills` is optional and no adapter is obliged to read it, so the other four hosts install exactly what they did before.

- **The docs gate can flag a fault of shape.** Each rule carries a `flag`, which is the same rule phrased as the fault to look for, so one list feeds both the skill and the judge and the two cannot drift into disagreeing. Only the docs channel gets them: a commit message is not a document, and a gate demanding a purpose paragraph from a one-line commit is a gate people switch off.

### Changed

- **`docs/writing-style.md` says how before it says what to cut.** It opened straight into a table of banned words, so a reader arriving with a blank page found forty things not to do and nothing to do.


## [0.17.0] - 2026-08-20
### Changed

- **`standard` renders as a checklist too, and got shorter while gaining two sections.** It ran at 1093 words carrying neither a skeleton nor a worked example. Adding both took it to 1441. Rendering its fourteen rules as bullets instead of paragraphs takes it to 981, which is shorter than where it started. Every rule it carried is still there; what went is the paragraph around each one. `full` is where each rule still gets its own heading and paragraph.

- **Three shipped `short` lines restated their own bold label.** "Quote the line a claim rests on. Quote the line a claim rests on, then say what it means" makes the reader pay for the words twice. A test now fails any checklist bullet whose text repeats 70% of the label above it, which is the failure mode a one-line summary falls into by default, because the name is the easiest sentence to write.


## [0.16.0] - 2026-08-20
### Added

- **`chat.shape`, the skeleton of a reply.** Every other entry in the chat section is a rule about a reply. This is the shape of one: what the first line carries, what the body carries, and what the last line carries when there is a choice. It renders into the output style inside a fenced block, which the masking pass blanks, so its placeholder text is never linted as prose.

- **`chat.examples`, worked replies with both halves.** A guidance entry already carries a one-line `bad` and `good`, which shows a sentence. These show a whole reply, which is the unit the rules are about: ordering the answer before the caveats and capping a list are both invisible in a single sentence. A `bad` half opens with a phrase `tells` bans, because an example of the reply nobody should write has to contain one. `render` puts it in a blockquote and the masking pass skips a blockquote node, so the style still lints clean under the rules it illustrates.

### Fixed

- **The published schema mirrors the loader inside `chat`, not only at the top level.** `chat` declares `additionalProperties: false`, so a key the loader reads and the schema does not know makes an editor pointed at `rules/schema.json` reject the ruleset shipped beside it. The existing drift test only compared top-level keys, and passed throughout, because `chat` itself was always present. There is now a test one level down.


## [0.15.0] - 2026-08-20
### Added

- **`form: bullets` on a chat level, and `short` on a guidance rule.** A level with `form: bullets` renders its rules as one checklist instead of one heading and one paragraph each. `short` carries the rule in a single imperative line for that rendering; without one the renderer falls back to the first sentence of the description, so a project that adds guidance still renders at every level. Absent means `sections`, which is what every level did before.

### Changed

- **`brief` is a checklist, not an abridged essay.** It dropped nine of eighteen sections and kept a paragraph for the other nine, which left it at 594 words. The same rules now render at 398. Nothing was cut from the level: the four rules, both thresholds, all three openers, the three prohibitions and all six overrides are still there. What went is the paragraph around each one, plus the seventeen banned phrases printed in full, which `chat.failOn: error` blocks deterministically whether or not the style spells them out.

  "These outrank everything above" stays at both forms. It is the only line that says the six reasons to go long beat the 225-word ceiling, and a level that lists both without ranking them is worse than one that lists neither.

## [0.14.0] - 2026-08-20
### Added

- **`reply-pace`, a chat rule for a reply that never lets up.** `long-sentence` judges one sentence and finds nothing wrong with a reply made entirely of fifteen-word sentences, which is the reply people put down: no single sentence is hard, and there is nowhere to rest. This one takes the average across the whole reply, above a floor of 80 words, and fires over 13.

  The negative result is the more useful half. Of the four replies the reader stopped on and said so, every one ran above the corpus median of 11.6 words a sentence: 13.5, 14.5, 15.7 and 16.6. Three other readings of "too dense" were tested on the same four and all three went the wrong way. Those replies carried fewer nominalisations, fewer stacked modifiers and shorter words than the corpus. They were written in plainer words than average and were still the ones nobody could get through. It is the only rule that reaches one of them, a 157-word reply carrying five names.

  Calibrated on four replies, which is not many. The number is a starting point to revise, not a constant.

- **The chat judge is asked about terms nobody explained.** `unglossed-term` finds an acronym or a camel-cased name. It fired zero times on all five replies that drew a complaint, and its most frequent hits corpus-wide include `ROLES`, `SECURITY`, `HAS` and `FROM`. What stops a reader is "the JSON merge", "by-name behaviour", "the TOML path documents": ordinary words carrying a technical sense, which no pattern can see and a model can. The checks live in the ruleset under `chat.judge` and `render` puts them in the prompt, so a project can change them and `render --check` can see them drift. They run on the replies a count has already stopped, so they cost no extra call.

- **`unreadable-ask`, a chat rule for the question a reply ends on.** `say-what-needs-a-decision` asks a reply with a choice in it to end by naming the choice. This is the other half: an ask the reader has to unpack before answering leaves them worse off than no ask at all, and it is the last thing they read. It fires when the closing question runs over 15 words or carries more than one subordinating clause. Over the three days to 2026-08-19, 64 replies ended in a question and 10 were long or nested, including one answered with "That last sentence: what does that mean?".

- **The judge is shown what the reader asked.** `lastAsk` on `ChatReader` recovers the last typed question from the transcript when the stop event does not carry one, which for Claude Code is always. Every exception the ruleset grants ("the reader asked you to explain", "the options are the answer") is a fact about the question, so 32 of the 39 judge calls made in three days were deciding without the one thing that decides it. Tool results, subagent records and harness meta records are skipped: handing a judge a file listing as "what the reader asked" would let it conclude they wanted depth.

### Changed

- **A chat block leads with what the reader could not follow.** `formatReason` shows five findings, and ordering them by position in the text put an em dash on line 1 ahead of a length or name-load finding further down, and on a long reply pushed it out of sight entirely. On the chat channel the findings are now banded: what the reader could not follow, then what nobody explained, then everything else. Document channels keep file order, which is what somebody working down a file wants.

- **A punctuation-only block no longer uses up the turn.** A turn could be held once. Across the 218 replies the gate judged in three days it blocked 69, and 38 of those named nothing but an em dash, which is a substitution: the reply that comes back is the same reply with different characters and nothing has judged whether a reader could follow it. The bound is now two, and the second is available only after a punctuation-only first block and only when the rewrite fails something else. `stop_hook_active` still ends it, and the state file records that the second was used so there is no third.

- **`reply-pace` joins `reply-length` and `reader-load` as a count the judge may waive**, and all three lead a chat block ahead of punctuation.

- **`reply-length` is 225 words and `reader-load` is 12 names**, down from 250 and 15. Re-measured on 2026-08-19 over the 218 replies the gate itself judged: 250 let through a 232-word reply the reader answered with "Eh?", and the 90th-percentile reply carried exactly 15 names, so the old number was measuring the top tenth rather than the load somebody complains about. The pair now fires on 24% of replies against 14%, and the judge waives what was asked for.

- **"Restate where we are" is in the standard output style**, not `full` only. A four-word reply reading "Phase 3, question 4:" drew "I have NO idea what this is about, or what I am responding to", and no word count reaches a four-word reply.

### Documented

- **The chat gate sees one message a turn.** A stop event carries the last message; whatever was said mid-turn between tool calls reaches no hook. Of 301 replies flagged for length or name load over three days, 186 were mid-turn. `docs/limitations.md` says so, and says why the output style rather than the gate is what covers them.

## [0.13.1] - 2026-08-19
### Changed

- **A release is a merge now.** `release.yml` runs on a push to `main` and releases when `package.json` names a version no tag points at, so the bump rides in the pull request and merging it ships. The tag is created by CI after both gates pass, which inverts what it means: it used to say "somebody wants this released" and now says "this passed". A tag push still works for a release made by hand.

  The `npm` environment no longer requires an approval. It never stopped a token, since any session holding a `gh` token as the owner could approve it, and the real protection on the package is npm 2FA plus the two gates every release runs. The environment itself stays, empty, because the trusted publisher registration names it.

  What this fixes: a merged fix used to sit unreleased until somebody remembered the second step, and remembering it was a conversation every time.

### Fixed

- **A contended CI runner could block a release.** The 0.13.0 publish was skipped because `init` in an empty repo passed vitest's 5 second default on Windows. That call writes about fifteen small files and takes 27 milliseconds on a laptop, and the same job spent 14 seconds on 28 CLI spawns, so the runner was busy rather than the test slow. Re-running the same commit passed. `testTimeout` and `hookTimeout` are now 30 seconds, in a `vitest.config.ts` that says why. Both numbers were needed: the file that timed out also makes a temporary directory before each test and removes the tree after it, on the same disk, against a separate 10 second clock.

## [0.13.0] - 2026-08-19
### Added

- **`allow` can name the rules it covers, and can reach the semantic layer.** A bare string still silences every rule on a matching line, which is what it always meant. An entry written as a mapping takes `rules` to narrow it, and `semantic: true` to pass the same words to the prompt templates, which read no config of their own and so kept asking for a gloss the deterministic rules had been told to skip. A regex is turned back into words for the prompt, so `\b(Deal|Contact)\b` arrives as "Deal, Contact". A rule id nothing answers to is now a load error rather than an entry that reaches nothing and says nothing.

  The measurement behind it: one repository carried eleven `allow` entries, every one added so the semantic layer would stop asking for glosses. Nine suppressed no gloss at all, because `unglossed-term` fires on an acronym or a camel-cased name and none of those patterns is either. One was hiding 247 other findings. That repository's true em dash count was 951 while the linter reported 646.

- **`lint --show-suppressed` prints what `allow` hid.** Per entry, per rule, with a count, and it names the entries that hid nothing, so an inert one shows up on the first run instead of after a one-at-a-time experiment. Without the flag, a run that suppressed something says so in one line. `plain-english policy` now lists scoped entries separately from the ones reaching every rule, because the two are very different promises.

- **`emphasis` under `unglossed-term`**, for words a project shouts. Adds to the shipped list rather than replacing it, the way `known` does.

### Fixed

- **`not-un` fired on ordinary negation of any word starting with those two letters.** "not universal" and "not underscores" were both reported as litotes in real documentation. Every exception was closed with a word boundary, so the alternative meant to cover "not underscores" stopped at "not under", and that hid "not understood" and "not underway" as well. The exceptions are open-ended now, and they cover the words where `un` is not a prefix at all: strip it from "universal" and "iversal" is left. "not unclear" and "not uncommon" still fire.

- **`unglossed-term` treated a word shouted for emphasis as an unexplained acronym.** An acronym and a word in capitals are the same shape, and across one repository's documentation 129 of 274 findings were the second kind. "DONE" alone accounted for 25, from a house style that ends a workflow with it. Two tests separate them now. Anything five letters or longer ending in an English inflection reads as a word, which covers CONFIRMED, UPDATING, PARTIALLY and UNVERIFIABLE without listing any of them, and 96 common short ones are listed.

  A dictionary looks like the obvious fix and is worse than this. The unabridged list shipped with macOS holds `roi`, `sla`, `mau`, `ram`, `ide` and `vat`, so checking against it would stop reporting ROI, SLA and MAU, which are exactly the jargon the rule exists for. It also carries no inflections, so VERIFIED and UPDATING would still have been reported. A curated list can leave out the words that are also acronyms: MAP, SOW, RAM, ARC, BUS and CAN are absent on purpose and stay reportable.

- **The release script blamed an empty changelog for a duplicated heading.** `npm version` leaves a fresh empty `## [Unreleased]` behind after every release, so a branch that writes its own ends up with two. The entry then sits under the second while every check reads the first, and the release refused 0.12.1 with "`## [Unreleased]` is empty" over a file that had the entry written and waiting. It now counts the headings and says so. A refusal that names the wrong cause costs more than no refusal, because it sends whoever reads it looking in the wrong place.

## [0.12.1] - 2026-08-18
### Fixed

- **The chat gate dropped a file in your repository for every session it blocked.** It kept each turn's block state in the project root, one file per session, with nothing deleting them and nothing adding them to `.gitignore`. One repository collected fourteen in an afternoon, and any `git add -A` would have committed them. The state now lives in the temporary directory, keyed by a hash of the project path so two checkouts cannot share a turn. Losing it is safe: it means "not blocked yet", and the agent's own `stop_hook_active` is the real loop guard. `init` clears what 0.12.0 left behind, and reports the count rather than doing it out of sight.

## [0.12.0] - 2026-08-18
### Fixed

- **The chat gate could never hold a turn on Claude Code.** `emitChat` printed the block inside `hookSpecificOutput`. Claude Code reads it flat. Observed on 2026-08-18 against 2.1.234 by driving a real interactive session through a pseudo-terminal with an always-block `Stop` hook: same driver, same session, the nested body produced no second turn at all while the flat body produced one carrying the word the block asked for. So the gate ran, reported, and let every reply through, in every release that shipped it. Copilot was never affected, because its profile had the flat shape from the start. Registration in `settings.json` is the opposite case and stays nested; both now have a test.

- **`doctor` reported the default agent as uninstalled straight after installing it.** It decided whether a config file was ours by searching it for `--agent <id>`. That holds for Codex and Vibe, which write the whole command inline, and fails for Claude Code, which writes shim scripts and references only their paths from `.claude/settings.json`, leaving the flag in the shim. So `init --agent claude-code` followed by `doctor` printed `(no plain-english entry)` three times over a working install, in every release since the check was added. Copilot and Cursor were unaffected for the same reason Codex was. It now asks `init` the same question `init` asks itself, so there is one definition of ownership rather than two that can drift, and a config holding only somebody else's hooks is still reported as having none of ours.

### Added

- **Two rules that measure a reply rather than its words.** `reply-length` fires past 250 words of prose, `reader-load` past 15 distinct backticked names. Chat only: a document that runs long is doing its job.

  Both numbers are measured, not chosen. Across seven days of transcripts on this machine, thirteen replies drew an explicit complaint from the reader. Every one was 264 words or longer, four produced no finding at all, and across all thirteen the linter fired 69 times without once naming the fault the reader named. The 90th-percentile reply was 254 words. Replayed against these rules, twelve of the thirteen now produce a finding, and the pair fires on about one reply in ten.

  `reader-load` counts distinct names absolutely and never as a rate, because the rate points the wrong way: in the replies readers complained about, jargon density was *lower* than in long replies generally (2.4 per 100 words against 4.1). The total separated them, a median of 18 against 12.

- **A judge for those two rules, and only those two.** A word count cannot tell a wall of text from a walkthrough somebody asked for, so when a reply limit is the only thing failing, the reply and the reader's last message go to the agent's own print mode for a second opinion, which can waive it. Every other rule skips this, which keeps the model call on roughly one reply in ten. It fails towards the count: a judge that cannot start, cannot finish inside 25 seconds, or answers with something unreadable leaves the number in charge. It sets a marker in its child environment so a judge cannot start a judge.

### Changed

- **Chat now blocks by default, and has its own tier to do it with.** `chat.failOn` defaults to `error` while the top-level `failOn` stays `never`, so installing this package still cannot start failing anyone's build. The two answer different questions: a lint run can fail a build, and a reply has no build to fail. The cost of blocking here is a few seconds and a rewrite; the cost of the old default is that the reader has already read the reply by the time anything objects to it. Put `chat.failOn: never` in `.plain-english.yml` for the old behaviour.
- The `Stop` and `SubagentStop` hook timeout went from 10 seconds to 60. A hook that times out has its output discarded, so too tight a budget does not make the gate quicker: it deletes the block and reports nothing.
- The output style states the two numbers it will be measured against, filled in from the rules rather than restated, so the figure shown to a model and the figure enforced cannot drift.
- Corrected two comments in `src/render.ts` that said a hook cannot gate a chat reply and that no linter sees chat. Both were true when written and stopped being true when the chat gate shipped, and that stale assumption is why nothing measured this channel until now.

## [0.11.0] - 2026-08-18
### Added
- **A fifth agent: Mistral Vibe.** `plain-english init --agent vibe` writes `.vibe/hooks.toml`, wiring the three write channels to `pre_tool` and the chat channel to `post_agent`. Verified against vibe 2.24.1: the generated config was fed back through Vibe's own `_load_hooks_file` and every matcher through its own `name_matches`, and a live session showed a write refused and a reply sent back for a rewrite. `docs/agents.md` records what came from source and what came from a running binary.
  - **The chat channel works here**, which was not obvious. `post_agent` carries no message, unlike the stop events on three of the four other agents, so the reply is read out of the transcript the payload names. A live probe confirmed the transcript has caught up before the hook runs, so nothing has to wait for it.
  - **The writing style reaches Vibe subagents**, which a Claude Code output style never does. Vibe builds a subagent's system prompt from the same project `AGENTS.md`, so the one gap that makes `SubagentStop` matter on Claude Code does not exist here.
  - **The semantic layer is a shell command that asks Vibe**, since Vibe has no `prompt` hook type. It is off unless `PLAIN_ENGLISH_VIBE_JUDGE=1`, because it costs a model call on every matching tool call, and it switches itself off for its own child so a hook cannot spawn a model call that spawns a hook.
  - **`plain-english doctor` names the trust gate.** Vibe reads `.vibe/hooks.toml` only in a folder you have trusted, and untrusted it finds no hooks and reports nothing at all.
  - Not covered: Vibe has no event before a user turn, so that channel is uncovered there and no workaround is offered.

- **`init` can write TOML.** `ConfigFile` takes an optional `format`, defaulting to JSON so no existing agent changes. The TOML path merges by hook name rather than by command string, so a project whose own hook happens to call this linter keeps it.
- `docs/README.md`, an index over the ten documents in that directory, grouped by whether you are using the linter, deciding whether to turn on blocking, or working on it.
- A `CONTRIBUTING.md` section on the instructions a coding agent reads here, with `AGENTS.md` as the host-neutral contract that roughly twenty agents read, Mistral Vibe among them.

### Changed
- **`npm run lint:self` now gates.** It carries `--fail-on error`, so a blocking finding in this repository's own prose fails the build. It also reads `AGENTS.md` and the per-host adapter notes beside it, which it did not before. Under the old scope and the config's advisory `failOn: never`, the CI job named "Repo lints itself" ran green with 65 blocking findings in the tree: 18 in the architecture decision records and 47 in the agent rules and skills. All 65 are fixed, mostly em dashes and unglossed all-caps words.
- **`docs/adopting.md` step 7 described the world before 0.10.0.** It opened by saying no hook can sit in the chat path, which that release disproved, and then told the reader to `mkdir` and `cp` an output style out of `node_modules`, which `init` has done for them since the same release. Rewritten around what actually covers chat now: the three installed style levels, the stop hook, and `plain-english lint --chat`.
- **The docs no longer argue with their own earlier drafts.** `limitations.md`, `design-rationale.md`, `adopting.md` and the README carried corrections to statements a reader arriving today has never seen, plus a `0.4.0` file-path move and a reference to "the version this replaces". The current position is stated instead; the record of what changed is this file's job.
- `docs/design-rationale.md` and the README now point at [`docs/architecture/adr/`](docs/architecture/adr/README.md), and each of the five narrative sections names its record. The records were reachable only through a directory listing in `AGENTS.md` before.

### Fixed
- **`unglossed-term` read a parenthetical gloss in one order only.** `SLSA (a signed record of where the code came from)` passed; `a signed record of where the code came from (SLSA)` was reported, even though the second is the order this project's own guide asks for, which is to explain a thing before naming it. Both pass now. A bracket that opens a clause is still reported, and there is a corpus case for each.
- **The linearity test in `test/shell.test.ts` could fail on a machine it had no complaint about.** It compared two wall-clock readings taken at different moments and asserted the ratio, which needs the machine to be running at the same speed at both, and it flaked at 11.8, 11.4 and 12.4 against a limit of 10. It is an absolute ceiling on one reading now. The regression it guards is a hang: a quadratic rescan of the same input measures 18,183ms at 40,000 lines against the scanner's 5.9ms, and the parser this replaced hung a blocking hook for 200 seconds, so 500ms separates them with three orders of magnitude to spare.

## [0.10.0] - 2026-08-18
### Added

- **The chat channel.** The one channel this tool could not reach. It is now covered three ways, and `init` installs all of them. An output style at three levels, generated from the ruleset; a hook on the stop events, which reads the finished reply and can hand a finding back to the model; and `plain-english lint --chat`, which reads what was already said.
- **Three output-style levels**, `brief`, `standard` and `full`, all generated from one new `chat:` section in `rules/default.yml`. They are strictly nested and a test proves it, so switching up never loses a rule. `init` writes all three and selects `standard` by setting `outputStyle` in `.claude/settings.local.json`, the file Claude Code's own picker writes, and prints what it replaced when it replaces one. Switching level is a menu choice under `/config` rather than a re-install. A project moves a section between levels, or drops one, with a `chat.guidance` override, the same field-by-field idiom the word rules already use.
- The chat guidance used to be a hand-written TypeScript string in `src/render.ts`. Only the number 35 came from the ruleset, while the README said the whole thing did. It is data now, which is the point of the file it should always have lived in.
- **`plain-english lint --chat`**, reading the session transcripts all four agents write to local disk. Findings arrive in the same shape a document produces, so every existing formatter works on them unchanged. `--summary` reports findings per 1,000 words split by main loop against subagent, which is the split that matters: an output style never reaches a subagent, so one number across both hides the only gap it cannot close. Local only, never a CI step, and the GitHub Action takes no `--chat` input.
- **A `chat` hook channel**, on `Stop` and `SubagentStop`. Under the default `failOn: never` it reports through `systemMessage` and holds up nothing; under `failOn: error` it blocks and the findings become the model's next prompt. Blocking is guarded three ways, because a blocked turn produces a new reply that can trip a different rule: the agent's own `stop_hook_active`, one block per turn recorded beside the ack file on the same self-expiring clock, and `.plain-english-ack-chat`.
- Five chat-only tells, held as phrases rather than regexes so the words shown to a model and the pattern matched by the linter cannot drift: `affirmation-opener`, `announced-structure`, `closing-pleasantry` block, and `concession-formula` and `error-theatre` warn. The last two have real uses that no pattern can separate from the tell, which is the same reason `silently` and `holistic` warn.
- `Decision.replacement`, unset. Copilot's `subagentStop` accepts a `modifiedResponse` that replaces a subagent's output outright. Using it means generating prose and nothing here does, but `Decision` is the contract all four profiles implement, so the field lands now rather than as a later change to a type four profiles depend on.

### Changed

- **Every per-agent chat claim moved from `docs` tier to `observed`.** A tracer was registered on every event each of the four agents has and run against the live binaries: Claude Code 2.1.234, Codex 0.147.0, Copilot 1.0.78, Cursor 2026.08.04. [`docs/agents.md`](docs/agents.md#the-chat-channel) carries the table and what the pass changed. Four results were not what the documentation implied.
- **Claude Code does not act on a `Stop` block in print mode.** The hook runs and the block is emitted and read, and the turn ends anyway. Isolated with a minimal always-block hook that has nothing to do with this package, so it is not something in this adapter. Under `claude -p` the chat channel is advisory whatever `failOn` says. Interactive sessions are untested; driving one needs a terminal this pass did not have.
- **Claude Code's transcript really does lag**, at both `Stop` and `SubagentStop`. That confirms the documented warning and the design it forced: take `last_assistant_message` off the payload and never read the transcript for the turn being judged. Codex's transcript, by contrast, was already written.
- **Cursor dispatches neither `stop` nor `afterAgentResponse`.** With twelve events registered, only `sessionStart` and `sessionEnd` fired. Chat there is ungated, which the generated policy already said, and now it is measured rather than reported.
- Copilot's `Stop` carries no reply text, exactly as documented. Registering both `Stop` and `agentStop` runs the hook twice, so pick one casing.
- **Two claims in the documentation were wrong, and one was out of date.** A chat reply is no longer unreachable: three of the four agents document an event carrying the assistant's final message. A style does not reach a subagent, which was said, and does reach a fork, which inherits the parent's system prompt, which was not. And `MessageDisplay` is documented as display-only with fields `role`, `content` and `is_partial`, not as something that can replace on-screen text through `displayContent`. The conclusion that it is unsuitable survives; every reason given for it did not.
- The generated policy's "what nothing here can reach" section is a per-agent table instead of one flat claim, built from which chat hooks are actually installed.
- `init` no longer asks anyone to `mkdir`, `cp` out of `node_modules`, and find a menu. It writes the styles and selects one. `render` emits eight files rather than six.

### Fixed

- **Upgrading from 0.9.0 left the broken settings file broken.** That release wrote `hooks.Stop` flat, which Claude Code rejects, and re-running `init` read the flat entry as a group and rewrote it as `{ type, command, hooks: [] }`. That is a third shape, still invalid, so the repair did nothing. The old entry is now removed outright, and a flat entry belonging to somebody else is left exactly as it is.

- **The Claude Code `Stop` hook was installed in a shape that fails validation, which silently voided the user's whole settings file.** The documentation shows `Stop` as a bare `{ type, command }` in the event array, and 0.9.0 wrote it that way. Against Claude Code 2.1.234 that entry fails validation, and `claude --help` gives the consequence: in print mode a settings file that fails validation is "silently ignored (no error dialog is shown)". So one bad entry stopped every other hook in the file, including hooks nothing to do with this package. Both stop events now install nested as `{ matcher, hooks }`, which is what every event in a working settings file uses, and a test pins the shape.
- The once-per-turn block key read `prompt_id` and fell back to the session. Codex names a turn `turn_id`, so on Codex one block would have silenced the rest of the session rather than the rest of the turn.
- The Copilot chat reader asked the session store for the current reply. Copilot's `Stop` payload names something better and more timely: `transcriptPath` points at `session-state/<id>/events.jsonl`, where an `assistant.message` record carries the reply under `data.content`, present at the moment the hook runs. The store is now the fallback rather than the first choice.
- A Claude Code `SubagentStop` finding named the parent's transcript. That event carries `agent_transcript_path`, the subagent's own file, which is where the reply actually is.
- **A large report was truncated at about 64 KB through a pipe.** `process.exit()` discards whatever stdout has buffered, which is invisible writing to a terminal and silent writing to a pipe. Found on `lint --chat --format json`, where 514 KB of valid JSON became 65 KB of invalid JSON, and always reachable by `lint` over a big enough tree.

## [0.9.0] - 2026-08-15
### Changed

- `worth-noting` covers the rest of its family. It caught `it is worth noting` and `it is important to note`, and missed `it is important to understand`, `it's important to remember` and `it is worth mentioning`, which are the same stall with a different verb. The verb list is closed and every entry is a verb of noticing, so `It is important to test the migration before you run it` stays legal: that sentence says what to do, and the blocked ones say only that something is about to be said.

### Added

- Ten padding rules, all `warn`: `the fact that`, `in order to`, `in terms of`, `is able to` and `has the ability to`, `a number of`, `in a ... manner`, `as to whether`, `not un...`, `prior to`, `with respect to`. This is Strunk's rule 13, omit needless words. It is the part of a general style guide that fits a tool scoped to AI tells. The phrases are a closed set, so they can be checked exactly, and a model reaches for them far more often than a person does. Each one was measured against this project's own hand-edited docs before it was written, and each scored zero hits there. They warn instead of blocking because none of them is wrong, only long, and a gate that fires on a phrase this ordinary is one people learn to route around.
- Two of Strunk's rules were tested and left out. Passive voice and the `there is` opener both fired on correct sentences here (`are covered by`, `is accepted by`, `There is no config needed`), and both need a reader to tell a weak use from a right one. Those stay with a general prose linter such as Vale, which the README already points at.
- The generated rules table can now describe a rule that matches a word shape. A repeated character class renders as `...`, so `in a ... manner` reads as a rule instead of as a regex. The test guarding that table checked only for backslashes and the quantifier characters, which let `not un[a-z]{3,}` through on the first attempt; it now rejects brace quantifiers and class ranges too.

## [0.8.0] - 2026-08-10
### Added

- Suppression directives take a reason after a colon, and `unexplained-suppression` warns on one that does not. `<!-- plain-english-disable leverage: finance sense -->`. A waiver used to record that somebody silenced a rule and nothing about why, so the next reader could not tell a considered exception from a rule somebody found annoying. The rule is the one rule an in-file directive cannot silence: `disable-file` covers the whole document, so a reasonless `disable-file` would be the single waiver nothing could report. It is turned off in config, or by an `allow` pattern on the line, and by nothing else.
- `reason:` on a rule or readability override in `.plain-english.yml`. A config override silences a rule in every file, which is broader than any comment, and until now recorded even less about why. Nothing validates the text; `plain-english policy` prints it next to the change.
- `plain-english policy` writes `docs/ai-writing-policy.md` from the merged config: what the project's `failOn` actually does, which agent hooks are on disk, the rules at the configured severities, what the project changed and why, and every waiver in the tree with its stated reason. Waivers with no reason get their own heading. The last section is what nothing in the setup reaches, which is the part a hand-written policy always omits. `--check` exits 1 when the document no longer matches the config and names the sections that moved. This repository generates its own and checks it in CI.

### Fixed

- A `readability` override in a project config demanded `kind`, so the example printed in the README was a hard error and a repository that added its own vocabulary could not lint at all. `rules` never had this problem: a missing `match` is an error only when the id is new to the base. `readability` now behaves the same way, and `rules/schema.json` had described it correctly since it was written.


## [0.7.3] - 2026-08-10
### Fixed

- One Codex fact was stated in five files and corrected in one. Three releases in a day moved the advice from "approve the hooks with `/hooks`" to "two separate approvals, one for the folder and one for the hooks, and an interactive session offers both", and only `docs/agents.md` was updated each time. README, `adopting.md`, `limitations.md` and `post-edit-lint.md` kept the old sentence, so the repository contradicted itself in public. They now carry one line and a link, and `agents.md` is the only place the detail lives.
- The README said Codex and Cursor "parse and discard" an advisory. True of Cursor. Codex reports the hook run as Failed, which is why 0.7.0 moved the advisory to `additionalContext` in the first place.
- `docs/agents.md` opened two consecutive sentences with the same eleven words, and their second halves disagreed about which channel sees a shell write. One was left over from before 0.6.0.
- Five copy-paste examples pinned `v0.4.0` or `v0.2.0`. Both `rev:` and `@vX.Y.Z` name a git tag, so anyone who copied one got the ruleset from three releases ago.
- `[0.7.0]` in this file had two `### Fixed` headings, with the `init --user` work filed under the second of them instead of `### Added`.

### Added

- A tag now produces a GitHub Release. Thirteen tags had shipped and the Releases page was empty for every one of them, while this file held a written entry for each. `scripts/changelog-section.mjs` pulls one version's section out, and the last step of the publish job posts it as the release body. It runs after `npm publish`, so a failure there cannot cost a publish that already succeeded. v0.7.0, v0.7.1 and v0.7.2 were backfilled by hand; the ten before them stay bare.
- `npm version` moves the version pins as well as dating the changelog, in the same commit and by the same script. A test asserts every pin in `README.md` and `docs/*.md` matches `package.json`, which only keeps passing because the script updates them. A version mentioned in prose is left where it is.
- `lint:self` covers `CONTRIBUTING.md`, `SECURITY.md` and `CODE_OF_CONDUCT.md`. It had only ever read `docs/` and the README, and pointing it at the rest found a 49-word sentence in the security policy.

### Changed

- The README explains a term before naming it, which is the rule this package enforces on everyone else. It described itself as something that "hooks into Claude Code" in its second sentence and never said what a hook is, used SARIF sixty lines before glossing it, and left `linter`, `glob` and `pre-commit` to the reader. Its own `unglossed-term` rule cannot catch any of those, since it fires on acronyms and camel-cased names alone.
- The README says Node 20 or newer is required, carries version, build and licence badges, and names the Copilot trap on the front page: `init --agent copilot` alone leaves the command-line tool with no hook, because it does not read the repository file. That was in `agents.md` and nowhere a new user would look.

## [0.7.2] - 2026-08-09
### Fixed

- The Codex install note on `codex exec` is now a measurement rather than a caution. 0.7.1 said the trusted case was untested here, because hook trust looked reachable only through a keyboard. It is reachable: one approval by hand showed where Codex keeps the answer, `[hooks.state."<key>"] trusted_hash = "sha256:…"`, and both halves come out of `hooks/list`. With trust persisted and no bypass flag, `codex exec` on 0.147.0 dispatched both `PreToolUse` and `UserPromptSubmit`, so openai/codex#32491 does not reproduce there. The note now says to trust the hooks once before any scripted run, which an interactive session offers at startup.
- The same run corrected a claim in the other direction. `docs/agents.md` said hook trust is skipped with nothing shown; that is true of `codex exec`, which has nobody to ask, and false of an interactive session, which offers "Trust all and continue" at startup.

## [0.7.1] - 2026-08-09
### Fixed

- 0.7.0 overstated what a live run had shown about `codex exec`. The install note and `docs/agents.md` said it runs no hooks "even when the project is trusted and the hooks are", citing openai/codex#32491. What was actually observed is narrower: an untrusted hook is skipped in `codex exec` with nothing printed, which is documented behaviour arriving in the least visible way. The trusted case that issue reports was never reached, because hook trust cannot be persisted outside the interactive `/hooks` flow, and two guesses at its config shape did not take. The note now says trust the hooks in a session or pass `--dangerously-bypass-hook-trust`, and marks the trusted case as untested here.

## [0.7.0] - 2026-08-09
### Changed

- Codex is told about a finding on the `PreToolUse` event, not on a second `PostToolUse` hook, and `init --agent codex` writes one hook event instead of two. A live session on codex-cli 0.147.0 settled both halves of this. `permissionDecision: "ask"` does not merely go unhonoured as its old reference implied: the run is reported as `PreToolUse Failed` and the reason reaches neither the model nor the user. `additionalContext` on the same event does arrive, as a developer message, before the write rather than after it. Closes #10.
- `init` can now retire a hook event, and Codex's `PostToolUse` entry is the first thing to go. `init` only visits the places the current plan names, so a location this package has stopped writing to used to survive every re-install: the retired hook kept spawning a process per tool call to say nothing. Somebody else's hook in the same place is left alone, and the key is dropped only once nothing is left in it. Upgrading without re-running `init` is harmless either way, because the post event now returns nothing.

### Added

- `doctor` names the two ways a Codex hook can be installed correctly and never run. Its repository hook file is read only when `~/.codex/config.toml` marks the project `trust_level = "trusted"`, and until then Codex finds no hooks, prints no warning and logs no error. Inside a git worktree it reads the main working tree's file and ignores the worktree's own copy, which is openai/codex#27133 seen on 0.147.0. Both were measured through Codex's own `hooks/list` call, with five controls separating folder trust from the mere presence of a config file.
- The Codex install notes cover those two gates, and a third: `codex exec` runs no hooks at all without `--dangerously-bypass-hook-trust`, even when the project and the hooks are both trusted (openai/codex#32491). The stale note telling people to set `[features] hooks = true` is gone, since hooks have been on by default for some versions.
- Three captured Codex payloads in the regression corpus, including the shell command it reached for after two refused patches: `perl -0pi -e '$_ = "…"' notes.md`. The scanner does not read an in-place rewrite through an interpreter and is not going to start guessing, so that write goes unjudged. It is written down in `docs/agents.md` rather than papered over.

- `init --agent copilot --user` writes `~/.copilot/hooks/plain-english.json`, which is the location Copilot's CLI actually reads. Its own `copilot help config` documents `.github/hooks/*.json` for repository hooks, and 1.0.78 does not load it: a controlled run with the same `sessionStart` hook in all three documented locations fires only the user-level one. Reported as github/copilot-cli#1730, where the newest comment had concluded the fault was the `sessionStart` event rather than the location; the same run shows `preToolUse` behaving identically.
- `--user` is the only thing that makes `init` write outside the project, and it is opt-in for that reason. Everything else `init` writes is committed, reviewed and removed with the checkout, and a file in somebody's home directory is none of those. A test asserts a default `init` for every agent leaves the home directory alone, and the dry run prints a user-scoped path in full rather than as a run of `../`.

### Fixed

- Verified rather than fixed, but worth recording: `PreToolUse` does fire for `apply_patch`, with `tool_name: "apply_patch"` and the envelope under `tool_input.command`, and `timeout` is the config key although Codex reports the value back as `timeoutSec`. A widely-linked third-party reference says the event intercepts the shell tool alone. It names no version, shows no run, and is wrong on 0.147.0.
- The Copilot install note no longer says a shell redirect goes unchecked. That has been false since 0.6.0.

## [0.6.0] - 2026-08-09
### Added

- A shell write into a markdown file is checked. Agents write prose that way: asked to edit a markdown file, GitHub Copilot CLI 1.0.78 ran `printf '%s\\n' "..." > notes.md && echo 'WROTE'` rather than using a write tool, so the `Write|Edit|MultiEdit` matcher never saw it and the file landed unjudged. The command is now scanned for a trailing redirect whose content the command itself carries, and the file goes through the same markdown, project-scope and `exclude` filters a write through a tool call gets. Closes #7.
- The scanner is a character scanner, not a regular expression, for two reasons. Quoting cannot be done with a pattern: `echo "see > README.md" >> log.txt` redirects to a log file, and reading the first `>` targets the wrong one. And the last hand-written pattern in this path went quadratic and hung a blocking hook for 200 seconds, so a scanner that is linear by construction earns its place. There is a test asserting the linearity rather than assuming it.
- It gives up rather than guesses, because the costs are not symmetric. Missing a write costs a finding; inventing one refuses somebody's edit under `failOn: error`. So no `sed -i`, `cp` or `mv`, no path or content the shell would expand, nothing when two plain redirects make the target ambiguous, and nothing from an unterminated quote. `tee file <<EOF` is read, since it writes through an argument rather than a redirect.

## [0.5.0] - 2026-08-09
### Fixed

- Codex reads the patch. `apply_patch` carries its text in `tool_input.command`, confirmed in `codex-rs/core/src/tools/handlers/apply_patch.rs`, and the adapter looked for `input`, `patch`, `patch_text` and `content`. Those were guesses made when the schema was unpublished, so it read an empty string and allowed every Codex file write. `command` goes first now; the guesses stay, because a wrong one costs nothing and a missing one costs everything.
- Codex file edits run at the shell are judged. `shell.rs` calls `intercept_apply_patch`, so a model writing `apply_patch <<PATCH` gets a real file write through a call reporting `tool_name: "Bash"`. That landed on the github channel, which reads commit and `gh` message text and found none. A heredoc opening `*** Begin Patch` is now parsed into files and put through the same markdown, project-scope and `exclude` filters a plain write gets. No shell-redirection parser: an earlier draft was going to write one on the strength of a claim that turned out to describe a bug fixed months earlier.
- Copilot's camelCase payload is read. It sends `toolArgs` as an escaped JSON string, which its own tutorial states and `copilot-cli#3349` exists because of, and `asRecord` turned a string into `{}`. Its PascalCase mode sends `tool_input` already parsed, so both shapes are live at once. Choosing between them with `??` was also wrong: it falls through on null and undefined only, so a payload carrying an empty `tool_input` beside a populated `toolArgs` stopped at the empty object.
- A unified diff is parsed as one. `parseApplyPatch` keyed on `*** Add File:` alone, so a real `--- a/x` / `+++ b/x` diff produced nothing. The two formats now get separate parsers, because one loop obeying both rules has to treat `+++` as a header in one and as content in the other.
- `failOn: warn` no longer behaves exactly like `failOn: error` in a hook. Only error-severity findings reached the decision, so a project asking for warnings to matter got nothing from any agent while `lint` honoured the same setting.
- `init` can install two hook events into one file. It re-read the document from disk per entry, so the second write started from the same bytes as the first and overwrote it. Nothing shipped in that shape, but the advisory tier below needs it.
- Renaming a matcher no longer leaves a stale hook behind. `mergeNested` stripped our entries only from groups it was about to write, so a changed matcher string left the old group carrying our old command and the hook fired twice on every matching call. Idempotence within a version hid it.

### Added

- An advisory tier that exists on all four agents. Codex parses `permissionDecision: "ask"` and then allows, which its reference says outright, and Cursor says the same of `preToolUse`. So under the default `failOn: never` both looked installed and reported nothing. The finding is now fed back to the model as text: `additionalContext` on a `PostToolUse` hook for Codex, `additional_context` alongside an allow on `preToolUse` for Cursor, which Cursor staff confirmed in July 2026 and which avoids their `postToolUse` equivalent, broken since March. Claude Code and Copilot are unchanged, because a hook that fires before the text exists is better than one that fires after. A `touch`ed ack file silences the advisory as well as the refusal.
- `hook --event pre|post`, and `init --agent codex` writes both. The pre hook still emits the `ask` Codex discards, deliberately: upgrading without re-running `init` leaves a config with pre entries only, and going quiet there would switch Codex off with no error.
- `PLAIN_ENGLISH_RECORD=<dir>` captures what an agent actually sent. Three of the four adapters were written from vendor documentation and it was wrong twice, so a real payload settles what reading harder cannot. Captures are safe to attach to an issue: paths become `{{TMP}}` and `~`, prose becomes a length and a hash, and a capture still holding a home directory after that is not written. It runs after the decision has been written, in its own try/catch, because a debugging aid must not be able to swallow the verdict.
- A drift canary. A write-shaped call that yields no path and no text is what a renamed field looks like from inside, and it now says so on stderr instead of passing as a clean file. A committed fixture cannot catch this: the recording still names the old field and the replay still passes.
- `doctor` reports agents. Which config files exist, which carry our entry, and whether `npx --no-install plain-english` resolves from the project root. A global install with no local one makes every hook do nothing while the config still reads correctly, and `docs/agents.md` has been telling people to attach `doctor` to hook bug reports.
- Cursor is verified against a live agent. `cursor-agent 2026.08.04-aaa8809`, one session, captured with the recorder. `preToolUse` does fire for a `Write` in the CLI, which no published source settled either way; the `Write` arguments are `file_path` and `content`, which nobody had published at all; the shell tool is `Shell` with `command`, `cwd` and `timeout`. Three real payloads are now corpus cases, so a change breaks a test.
- Cursor's project scope comes from `workspace_roots`. There is no `cwd` on its envelope, so the scope had been falling back to wherever the hook process started. Right by accident in the common case and wrong as soon as it is not.
- A capture redacts identity. Cursor puts `user_email` in every payload, and an email anywhere else in a payload is caught too. Found by capturing one and reading it, having listed the risk in the plan and then not handled it.
- `docs/agents.md` marks each claim with what backs it: observed against a running agent, read from vendor source, or taken from vendor prose. It also lists the vendor bugs that look like this package being broken.

## [0.4.1] - 2026-08-08
### Security

- The hook no longer hangs on a malformed heredoc. `heredocBodies` had `\s*` in front of its back-reference, overlapping the lazy `[\s\S]*?` before it, so an unterminated heredoc whose body was blank lines backtracked quadratically. Measured at 3.1s for 50KB of it, 12.5s for 100KB, 49.7s for 200KB and 200s for 400KB. This ran inside a pre-tool-call hook that holds up the agent's write, reachable from any `git commit` or `gh` command, which is text an agent produces constantly. Narrowing to `[ \t]*` takes 200KB to 1.4ms and loses nothing: a heredoc terminator may be indented with tabs, and only under `<<-`.
- Extraction stops at 256KB of command text. One payload is one tool call, and past that it is not a commit message.
- The adapter's own patterns now get the same `findUnsafe` screen a project's config gets, plus a timing test on the shapes that would expose backtracking. Nothing had ever looked at them. The load-time screen runs on patterns from configuration, and the match deadline is handed to `lintText` and covers no part of extraction, so a regex written in TypeScript was checked by less than one written in YAML. `INLINE_FLAG` is measured rather than screened: it holds the standard unrolled loop for a quoted string, whose two alternatives are disjoint, and `findUnsafe` cannot compute the first-set of a negated class so it errs towards rejecting.
- `SECURITY.md` no longer claims every pattern is screened and every match carries a deadline. That was true of configuration and never of the extraction path.

## [0.4.0] - 2026-08-08

### Added

- Hooks for GitHub Copilot, OpenAI Codex CLI and Cursor, alongside Claude Code. `init --agent <id>` writes that agent's config, `--agent all` writes every one, and the default stays Claude Code so the published command keeps working. Each agent gets a translation table in `src/agents/`: payload in, wire format out, nothing about deciding. That was affordable because Claude Code's hook contract became the shape the others copied. Copilot ships an explicit compatibility mode for it, Codex reuses the same reply vocabulary, and Cursor uses the same event with different field names.
- `AGENTS.md`, generated from the same ruleset and spliced into the repo's own file between markers. It shares its body with the Claude Code output style, so the two cannot drift, and it is the one instructions artifact roughly twenty agents read. Per-agent rule files were considered and rejected: they fit each host better and are a file per host per release to keep true.
- `--format sarif`, validated against the official SARIF 2.1.0 tooling with no warnings. It feeds GitHub code scanning, and a SARIF file also renders into the VS Code Problems list, which is where Cursor, Cline and Copilot agent mode read diagnostics from. So one serializer reaches agents this package has no adapter for. The GitHub Action takes a `sarif-file` input; the upload step stays with the caller, because it needs `security-events: write`.
- `--format unix`, one finding per line as `path:line:col: level: message`. The default `text` format groups findings under a filename heading, which reads better and parses worse. `docs/editors.md` uses it for an `efm-langserver` config covering Neovim, Helix and Emacs, and a VS Code problem matcher.
- `docs/agents.md`, `docs/post-edit-lint.md` and `docs/editors.md`. The first records which per-agent claims were verified against a running agent and which came from a vendor's documentation, because three of the four are still the latter.
- `npm test` now builds first and runs the adapter probe afterwards. The probe imports from `dist/`, so it catches a build that compiled but does not run; it had never been wired into anything.
- `npm version` dates the changelog. The `version` lifecycle script retitles `## [Unreleased]`, adds its link definition, repoints the Unreleased compare link and leaves a fresh heading for next time, all staged into the release commit. It refuses when the section is missing or empty, so a release with no entry fails before anything is tagged. `ALLOW_EMPTY_CHANGELOG=1` overrides. This was a manual checklist item missed on two consecutive releases, both times by someone who had just read the checklist naming it.
- A test asserting this repository's own changelog has an Unreleased heading, a link definition for every dated release, and either a dated section or a pending entry for the version in `package.json`. It failed on the first run, which is how the missing heading left behind by the 0.3.1 retitle was found.

### Changed

- The acknowledgement file moved to `.plain-english-ack-<channel>` at the repository root, from `.claude/.<channel>-plain-english-ack`. The refusal message tells a human to `touch` it and `touch` will not create a missing parent, so the old path worked only because Claude Code had already made that directory. The old location is still honoured.
- `src/adapters/claude-hook.ts` is now `src/adapters/hook.ts` and knows nothing about any agent. `decide()` takes a normalised event. Not public API: `exports` publishes `dist/lint.js` only.
- `initClaudeCode` is now `init`, taking the agents to wire up. The old name is a deprecated re-export for one minor version.

### Fixed

- The install instructions named a command that no longer exists. Claude Code deprecated `/output-style` in v2.1.73 and removed it in v2.1.91; the replacement is `/config`, or the `outputStyle` setting. The README and `docs/adopting.md` had been telling people to run it.
- `NotebookEdit` is out of the docs channel. It was in the extractor and in the settings matcher while `decide` accepted only `.md`, `.markdown` and `.mdx`, so the branch could never be reached.
- SARIF rule descriptors omit `name`. The spec requires it to differ from `id` when both are present, and the official validator warns on every rule otherwise.

## [0.3.1] - 2026-08-07

### Security

- `findUnsafe` sees through a character class when deciding whether the alternatives of a quantified group overlap. `^(?:[ab]|ab)+$` passed the screen and hangs the linter: `skeleton` blanked `[ab]` down to `[]`, so the check compared a `[` against an `a` and concluded the alternatives were disjoint. Measured at 207ms against a 49-character document, and each additional pair of characters doubles it. Every pattern in the shipped ruleset still passes.
- The engine calls `matchAllWithDeadline`. It had been exported, tested and described in comments as the runtime backstop since 0.1.0 while `lintText` called `rule.re.exec` directly, so no document-wide bound existed. `lintText` now takes `budgetMs`, defaulting to two seconds and shared across all rules, and returns `timedOut` naming any rule it abandoned. The Claude Code hook uses a 500ms budget and reports an incomplete scan rather than an empty one.
- Recorded what the deadline cannot do, in place of the claim that it was the backstop. A JavaScript regex match is atomic, so a check between matches bounds a pattern returning many matches and cannot interrupt one match that backtracks exponentially. Refusing that pattern at load is the only defence.

### Fixed

- `src/safe-regex.ts` contained a raw NUL byte in a string literal, so git classified the file as binary and a security-critical screen has had unreviewable diffs since it was written. Replaced with the `\0` escape, which is the same value.
- The release workflow runs the CI matrix before publishing. Its verify job was a single `ubuntu-latest`, node 22 run while CI covers five combinations, so the publish gate was weaker than the gate on an ordinary pull request. `v0.2.0` released green while its CI run was red on Windows.
- `lintText` tolerates a ruleset assembled without `readability`. It is the package's public entry point, and a pre-0.2.0 ruleset from a consumer threw instead of linting.

## [0.3.0] - 2026-08-07

### Added

- `explain` reaches every rule in the ruleset. It listed the 30 word and punctuation rules only, so the nine sentence shapes and the two readability rules had no way to be inspected from the command line while the README said they were listed. `explain unglossed-term` and `explain binary-contrast` now work, and the listing is grouped by kind.
- A Readability section in the generated `docs/writing-style.md`. Both readability rules ship `link: ...writing-style.md#readability`, an anchor that did not exist, so every readability finding printed a dead link.
- The acknowledgement file the refusal message advertises is now read. `touch .claude/.docs-plain-english-ack` waives that channel for ten minutes and then expires. It had been named in the message for three releases with nothing checking for it, so the advice was inert and the only real escape from a false positive was editing config.

### Changed

- The README is rewritten. It described the tool as it stood before 0.1.0: it did not mention the readability rules or the output style, it pinned `v0.1.0` in the pre-commit and Action snippets (a tag that was never pushed), it said `explain` listed the sentence shapes, and it said every channel blocks the write when the default has been advisory since 0.1.0. It now separates rule severity, the printed label and `failOn`, which are three vocabularies for two ideas and the main reason the old text was hard to follow.
- `--claude-code` is out of the usage text. `init` has always written the hooks unconditionally and never read the flag, so listing it implied a second mode that never existed. The flag is still accepted, so the command published in earlier READMEs keeps working.
- The "what is never scanned" list in the generated guide is accurate and complete. It appeared in three places with three different contents; the two hand-written copies now link to the generated one.

### Fixed

- `rules/schema.json` accepts the configuration the loader accepts. It was missing `failOn`, `readability`, `perThousandWords` and `link` while declaring `additionalProperties: false`, so an editor validating against it would have rejected this repo's own config. A test now holds the schema and the loader together.
- `docs/adopting.md` no longer says a project config is all `init` writes, no longer pins the missing `v0.1.0` tag, and no longer claims chat enforcement rests on a `CLAUDE.md` note alone.

## [0.2.0] - 2026-08-07

### Added

- Readability rules, a new rule kind measured over sentence structure rather than matched at a point. `unglossed-term` reports an acronym or camel-cased name on first use when nothing has explained it. `long-sentence` reports past 35 words. Both are warnings.
- A term introduced together with its explanation is not reported. "The identity check is called OIDC", "known as SLSA", "OIDC stands for OpenID Connect" and a parenthetical expansion all count as glosses.
- A `known` list of names a reader already has, so the rule does not fire on GitHub, TypeScript, JSON or MIT. A project's own `known` entries add to the defaults instead of replacing them, and are separate from `allow`, which suppresses every rule on a matching line.
- `integrations/claude-code/output-styles/plain-english.md`, generated from the same ruleset and covered by the drift check. This is the first artifact that reaches chat replies.
- `.plain-english.yml` at the repo root, so linting this repo no longer depends on whatever config sits in a developer's home directory.

### Changed

- Sentence segmentation comes from `retext-english` through `mdast-util-to-nlcst`, so a sentence never splits on `e.g.` or a version number, and code, tables, link destinations and blockquotes never reach the readability layer.
- `docs/limitations.md` and the README no longer claim that nothing can reach chat output. The `MessageDisplay` hook can, and the entry now records what it does, what it cannot do, and that its documented input schema disagrees with the shipped binary.

## [0.1.2] - 2026-08-06

Supersedes 0.1.1, which was tagged but never published.

### Fixed

- `init` no longer writes an absolute filesystem path into `.claude/settings.json`. That file is usually committed, so the machine's own directory layout was breaking the file for every other contributor and leaking a local path into what may be a public repo. The prompt never needed it: the command hook scopes by path and its `if` rule scopes by file type, both before the prompt runs. Two people running `init` on the same project now get byte-identical settings.

## [0.1.1] - 2026-08-06

### Fixed

- The generated semantic prompts now state that a pass is the normal answer, forbid returning a failure whose own reason says the content is acceptable, and report only the single clearest problem. Without these, a prompt asked to find patterns finds patterns: one document was refused twelve times in a row, twice on wording the model had proposed a turn earlier, and once after reasoning that no violation existed.
- The prompts no longer restate the banned word list. The deterministic layer has already checked every term by the time a prompt runs, so the prompt judges sentence shapes, which is the part a regex cannot reach.
- `workflow_dispatch` on the release workflow could never reach the publish job, because the tag check compared `main` against the package version. The check now runs only on a tag push.
- CI cancels superseded runs instead of queueing them.

## [0.1.0] - 2026-08-06

### Added

- Markdown parsing with mdast. Code blocks, inline code, tables and link destinations are structurally excluded, so a banned term inside any of them is not a finding.
- Rate-based rules via `perThousandWords`, and an `em-dash-density` rule shipped at `severity: off`.
- Range suppression (`<!-- plain-english-disable -->` and `enable`), completing the three tiers alongside next-line and whole-file.
- Per-rule `link` field, shown with findings and rendered into the generated guide.
- `--version` and a `doctor` subcommand for bug reports.
- `docs/limitations.md`, covering the published false-positive rate against non-native English writers, dialect exposure in the word list, English-only scope, signal decay, and the semantic layer's false-positive floor.
- Packaging gate in CI: `publint`, `@arethetypeswrong/cli`, and a tarball installed into a clean project and run.
- Windows and macOS in the test matrix.

### Changed

- Findings are warnings by default and the run exits 0. Blocking is opt-in via `failOn: error` or `--fail-on error`.
- The Claude Code adapter emits `permissionDecision: "ask"` for style findings, reserving `deny` for strict mode.
- `init` emits `if: "Write(*.md)"` permission-rule scoping.
- Package renamed to the unscoped `plain-english`.
- Minimum Node is 20.

### Fixed

- Configuration patterns are screened for catastrophic backtracking at load, and matching carries a deadline. A rule of `(a+)+$` against 30 characters previously ran for 142 seconds.
- `allow` matches the surrounding line. It was tested against the matched term alone, so a project vocabulary list suppressed nothing and the shipped example config was inert.
- Unknown configuration keys error with a suggestion instead of being ignored.
- HTML `<pre>` and `<code>` blocks, TOML frontmatter, footnote definitions, and four-space-indented list continuation prose are all handled correctly.
- Em dash variants are caught: HTML entities, the fullwidth dash, the horizontal bar, and a zero-width space inside a word.
- Suppression directives are read from a view with code fences blanked, so an example directive in the documentation is no longer live. The generated style guide was disabling itself.
- CI jobs build before running the CLI.

[Unreleased]: https://github.com/nordscope-fi/plain-english/compare/v2.0.1...HEAD
[2.0.1]: https://github.com/nordscope-fi/plain-english/releases/tag/v2.0.1
[2.0.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v2.0.0
[1.17.5]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.17.5
[1.17.4]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.17.4
[1.17.3]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.17.3
[1.17.2]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.17.2
[1.17.1]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.17.1
[1.17.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.17.0
[1.16.6]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.16.6
[1.16.5]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.16.5
[1.16.4]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.16.4
[1.16.3]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.16.3
[1.16.2]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.16.2
[1.16.1]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.16.1
[1.16.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.16.0
[1.15.2]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.15.2
[1.15.1]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.15.1
[1.15.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.15.0
[1.14.3]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.14.3
[1.14.2]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.14.2
[1.14.1]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.14.1
[1.14.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.14.0
[1.13.4]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.13.4
[1.13.3]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.13.3
[1.13.2]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.13.2
[1.13.1]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.13.1
[1.13.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.13.0
[1.12.4]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.12.4
[1.12.3]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.12.3
[1.12.2]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.12.2
[1.12.1]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.12.1
[1.12.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.12.0
[1.11.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.11.0
[1.10.1]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.10.1
[1.10.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.10.0
[1.9.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.9.0
[1.8.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.8.0
[1.7.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.7.0
[1.6.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.6.0
[1.5.1]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.5.1
[1.5.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.5.0
[1.4.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.4.0
[1.3.1]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.3.1
[1.3.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.3.0
[1.2.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.2.0
[1.0.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v1.0.0
[0.24.1]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.24.1
[0.24.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.24.0
[0.23.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.23.0
[0.22.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.22.0
[0.21.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.21.0
[0.20.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.20.0
[0.19.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.19.0
[0.18.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.18.0
[0.17.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.17.0
[0.16.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.16.0
[0.15.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.15.0
[0.14.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.14.0
[0.13.1]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.13.1
[0.13.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.13.0
[0.12.1]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.12.1
[0.12.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.12.0
[0.11.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.11.0
[0.10.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.10.0
[0.9.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.9.0
[0.8.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.8.0
[0.7.3]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.7.3
[0.7.2]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.7.2
[0.7.1]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.7.1
[0.7.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.7.0
[0.6.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.6.0
[0.5.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.5.0
[0.4.1]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.4.1
[0.4.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.4.0
[0.3.1]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.3.1
[0.3.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.3.0
[0.2.0]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.2.0
[0.1.2]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.1.2
[0.1.1]: https://github.com/nordscope-fi/plain-english/releases/tag/v0.1.1
[0.1.0]: https://www.npmjs.com/package/plain-english/v/0.1.0
