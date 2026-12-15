import { DatabaseSync } from 'node:sqlite'
import { describe, expect, it, vi } from 'vitest'
import worker from '../worker/index.js'

const origin = 'https://example.org'
const contact = { email: 'Reader@example.org', consent: 'yes', locale: 'es' }
const adoption = { ...contact, company: "O'Neil", website: origin, example: 'Refund tests' }

function fixture() {
  const db = new DatabaseSync(':memory:')
  const pending: Promise<void>[] = []
  const env = {
    ADOPTION_RECIPIENT: 'owner@example.org',
    EMAIL: { send: vi.fn().mockResolvedValue({ messageId: 'example' }) },
    LIMIT: { limit: () => ({ success: true }) },
    DB: {
      prepare(sql: string) {
        const run =
          (...values: string[]) =>
          () =>
            db.prepare(sql).run(...values)
        return Object.assign(run(), { bind: run })
      },
      batch: (queries: (() => void)[]) => queries.map((query) => ({ meta: query() })),
    },
  }
  function send(path: string, fields: Record<string, string>, from = origin) {
    return worker.fetch(
      new Request(origin + '/api/' + path, {
        method: 'POST',
        headers: { Origin: from },
        body: new URLSearchParams(fields),
      }),
      env,
      { waitUntil: (promise: Promise<void>) => pending.push(promise) },
    )
  }
  return { db, send, env, pending }
}

describe('private submissions', () => {
  it('keeps one record per email and company and never returns contact details', async () => {
    const { db, send, env } = fixture()
    for (const fields of [adoption, { ...adoption, email: contact.email.toLowerCase() }]) {
      const response = await send('adoption', fields)
      expect(response.status).toBe(200)
      expect(await response.text()).not.toContain('@')
    }
    expect(env.EMAIL.send).toHaveBeenCalledTimes(1)
    expect(env.EMAIL.send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: env.ADOPTION_RECIPIENT,
        text: expect.stringContaining(adoption.example),
      }),
    )
    expect((await send('book', contact)).status).toBe(404)
    expect(db.prepare('SELECT company FROM submissions ORDER BY company').all()).toEqual([
      { company: adoption.company },
    ])
    expect((await worker.fetch(new Request(origin + '/api/adoption'), env)).status).toBe(405)
    db.close()
  })

  it('preserves a submitted case if mail delivery fails', async () => {
    const { db, send, env, pending } = fixture()
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      env.EMAIL.send.mockRejectedValueOnce(new Error(contact.email))
      expect((await send('adoption', adoption)).status).toBe(200)
      await Promise.all(pending)
      expect(log).toHaveBeenCalledWith('Adoption notification failed. Review submissions in D1.')
      expect(db.prepare('SELECT count(*) AS n FROM submissions').get()).toEqual({ n: 1 })
    } finally {
      log.mockRestore()
      db.close()
    }
  })

  it('rejects invalid and cross-origin requests before storing anything', async () => {
    const { db, send, env } = fixture()
    for (const invalid of [
      { email: 'x' },
      { consent: '' },
      { website: 'javascript:void(0)' },
      { example: ' ' },
      { fax: 'bot' },
      { company: 'Test\nContacto: other@example.org' },
    ]) {
      expect((await send('adoption', { ...adoption, ...invalid })).status).toBe(400)
    }
    expect((await send('adoption', adoption, 'https://other.example')).status).toBe(403)
    expect((await send('adoption', { ...contact, other: 'a'.repeat(25000) })).status).toBe(413)
    env.LIMIT.limit = () => ({ success: false })
    expect((await send('adoption', adoption)).status).toBe(429)
    expect(env.EMAIL.send).not.toHaveBeenCalled()
    expect(db.prepare('SELECT name FROM sqlite_master').all()).toEqual([])
    db.close()
  })
})
