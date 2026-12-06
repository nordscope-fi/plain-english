import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const plugin = dirname(fileURLToPath(import.meta.url));
const output = resolve(plugin, 'results');
const cwd = resolve(output, 'workspace');
mkdirSync(cwd, { recursive: true });
const fixture = JSON.parse(readFileSync(resolve(plugin, 'fixture.ts'), 'utf8').replace(/^export default /, '').replace(/;\s*$/, ''));
const fixtureHash = createHash('sha256').update(fixture.prompt).digest('hex');
if (fixtureHash !== '05a84c9a380811cba2942d41eca30f89c24c3e88530b80aca391f5286966110e') throw new Error('Synthetic prompt changed. No benchmark was run.');
const common = ['-p', '--tools', '', '--disallowed-tools', '*', '--strict-mcp-config', '--no-session-persistence',
  '--model', 'claude-haiku-5-5', '--max-budget-usd', '0.15', '--output-format', 'json', '--setting-sources', ''];
function launch(args, native = false) {
  const started = Date.now();
  const result = spawnSync('claude', args, { cwd, encoding: 'utf8', timeout: native ? 60000 : 25000,
    env: { ...process.env, CLAUDECODE: '', ...(native ? {} : { PLAIN_ENGLISH_CHAT_JUDGE: '1' }) } });
  if (result.error || result.status !== 0) throw new Error('Claude invocation failed: ' + (result.error?.code ?? result.status) + '\n' + result.stderr.slice(0, 1000));
  const stdout = result.stdout.trim();
  let envelope;
  try { envelope = JSON.parse(stdout); } catch {}
  const text = (envelope?.type === 'result' ? envelope.result : stdout).replace(/^synthetic-judgeprobe: /, '');
  let answer;
  try { answer = JSON.parse(text); } catch {}
  return { elapsedMs: Date.now() - started, answer, text, envelope };
}
if (process.argv.includes('--ready')) {
  const probe = launch([...common, '--plugin-dir', plugin, '/judgeprobe ready'], true);
  if (!probe.answer?.ready) {
    console.log(JSON.stringify({ diagnostic: probe.text, kind: probe.envelope?.type,
      turns: probe.envelope?.num_turns, reportedCostUsd: probe.envelope?.total_cost_usd }));
    throw new Error('Native command did not return its readiness marker. No benchmark was run.');
  }
  writeFileSync(resolve(output, 'ready.json'), JSON.stringify({ ready: true, elapsedMs: probe.elapsedMs }));
  console.log(JSON.stringify({ ready: true, elapsedMs: probe.elapsedMs }));
} else {
  const native = launch([...common, '--plugin-dir', plugin, '/judgeprobe run'], true);
  if (native.answer?.route !== 'host' || !native.answer.answered) throw new Error('Native model call returned no usable measurement.');
  const child = launch([...common, '--safe-mode', '--disable-slash-commands', fixture.prompt]);
  const report = {
    case: fixture.case,
    expectedOk: fixture.expectedOk,
    fixtureHash,
    hostOptions: { timeoutMs: 25000 },
    childTimeoutMs: 25000,
    host: native.answer,
    subprocess: {
      wallMs: child.elapsedMs,
      apiMs: child.envelope?.duration_api_ms ?? null,
      modelUsage: child.envelope?.modelUsage ?? null,
      usage: child.envelope?.usage ?? null,
      reportedCostUsd: child.envelope?.total_cost_usd ?? null,
      verdict: child.envelope?.result ?? child.text,
    },
  };
  writeFileSync(resolve(output, fixture.case + '.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}
