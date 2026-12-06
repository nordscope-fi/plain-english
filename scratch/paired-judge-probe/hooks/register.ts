import type { Register } from 'claude-code'
import fixture from '../fixture.mjs'

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'judgeprobe', description: 'Run one synthetic judge timing probe', argumentHint: '[ready | run]' })
    return next(e)
  })
  on('command.run', { command: 'judgeprobe' }, async ($, e) => {
    if (e.args.trim() === 'ready') return { text: JSON.stringify({ ready: true }) }
    const model = await $.session.model()
    const started = Date.now()
    const reply = await $.model.complete({ model, prompt: fixture.prompt, maxTokens: 512, timeoutMs: 30000 })
    return { text: JSON.stringify({
      route: 'host', model: String(model), elapsedMs: Date.now() - started,
      answered: reply.isAnswered,
      ...(reply.isAnswered ? { verdict: reply.text, usage: { ...reply.usage } } : { unavailable: reply.reason }),
    }) }
  })
}
