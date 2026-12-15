import { DatabaseSync } from 'node:sqlite'
import { describe, expect, it } from 'vitest'
import worker from '../worker/index.js'

const origin = 'https://example.org'
const contact = { email: 'Reader@example.org', consent: 'yes', locale: 'es' }
const adoption = { ...contact, company: "O'Neil", website: origin, example: 'Refund tests' }

function fixture() {
  const db = new DatabaseSync(':memory:')
  const env = {
    LIMIT: { limit: () => ({ success: true }) },
    DB: {
      prepare(sql: string) {
        const run =
          (...values: string[]) =>
          () =>
            db.prepare(sql).run(...values)
        return Object.assign(run(), { bind: run })
      },
      batch: (queries: (() => void)[]) => queries.forEach((query) => query()),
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
    )
  }
  return { db, send, env }
}

describe('private submissions', () => {
  it('keeps one record per email and company and never returns contact details', async () => {
    const { db, send, env } = fixture()
    for (const fields of [adoption, { ...adoption, email: contact.email.toLowerCase() }]) {
      const response = await send('adoption', fields)
      expect(response.status).toBe(200)
      expect(await response.text()).not.toContain('@')
    }
    expect((await send('book', contact)).status).toBe(404)
    expect(db.prepare('SELECT company FROM submissions ORDER BY company').all()).toEqual([
      { company: adoption.company },
    ])
    expect((await worker.fetch(new Request(origin + '/api/adoption'), env)).status).toBe(405)
    db.close()
  })

  it('rejects invalid and cross-origin requests before storing anything', async () => {
    const { db, send, env } = fixture()
    for (const invalid of [
      { email: 'x' },
      { consent: '' },
      { website: 'javascript:void(0)' },
      { example: ' ' },
      { fax: 'bot' },
    ]) {
      expect((await send('adoption', { ...adoption, ...invalid })).status).toBe(400)
    }
    expect((await send('adoption', adoption, 'https://other.example')).status).toBe(403)
    expect((await send('adoption', { ...contact, other: 'a'.repeat(25000) })).status).toBe(413)
    env.LIMIT.limit = () => ({ success: false })
    expect((await send('adoption', adoption)).status).toBe(429)
    expect(db.prepare('SELECT name FROM sqlite_master').all()).toEqual([])
    db.close()
  })
})
