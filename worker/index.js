const schema = `CREATE TABLE IF NOT EXISTS submissions (
  kind TEXT NOT NULL, email TEXT NOT NULL, locale TEXT NOT NULL,
  company TEXT NOT NULL, website TEXT NOT NULL, example TEXT NOT NULL,
  received_at TEXT DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(kind,email,company)
)`

function parse(body) {
  const fields = new URLSearchParams(body)
  const get = (key) => fields.get(key)?.trim() || ''
  const email = get('email').toLowerCase()
  const locale = get('locale')
  if (!['en', 'es'].includes(locale) || get('consent') !== 'yes' || get('fax')) return
  if (email.length > 254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)) return
  const company = get('company')
  const website = get('website')
  const example = get('example')
  if (!company || company.length > 120 || !example || example.length > 1500) return
  if (/[\r\n]/.test(company) || /[\r\n]/.test(website)) return
  if (website.length > 500 || !URL.canParse(website)) return
  const url = new URL(website)
  if (url.protocol !== 'https:' || url.username || url.password) return
  return ['adoption', email, locale, company, url.href, example]
}

function reply(status, es) {
  const message =
    status === 200
      ? es
        ? 'Recibido. Puedes volver a la página anterior.'
        : 'Received. You can return to the previous page.'
      : es
        ? 'No se pudo enviar. Revisa los datos e intenta de nuevo.'
        : 'Submission failed. Check the fields and try again.'
  return new Response(message, { status, headers: { 'Cache-Control': 'no-store' } })
}

async function readBody(request) {
  const decoder = new TextDecoder()
  let size = 0
  let text = ''
  for await (const chunk of request.body) {
    size += chunk.byteLength
    if (size > 24576) return
    text += decoder.decode(chunk, { stream: true })
  }
  return text + decoder.decode()
}

// The recipient is a Worker secret. Keep form input out of mail headers and logs.
async function notify(env, [, email, locale, company, website, example]) {
  if (!env.ADOPTION_RECIPIENT) {
    console.error('Missing ADOPTION_RECIPIENT. Review submissions in D1.')
    return
  }
  const message = {
    to: env.ADOPTION_RECIPIENT,
    from: { name: 'Context Architecture', email: 'adopcion@mail.context-architecture.dev' },
    subject: 'Context Architecture | Nuevo caso de adopción',
    text: [
      'Caso pendiente de revisión. Confirma los datos con el equipo antes de publicarlos.',
      '',
      'Empresa: ' + company,
      'Sitio: ' + website,
      'Contacto: ' + email,
      'Idioma del formulario: ' + locale,
      '',
      '¿Qué cambió en el repositorio?',
      ...example.split(/\r?\n/).map((line) => '> ' + line),
    ].join('\n'),
  }
  try {
    await env.EMAIL.send(message)
    console.info('Adoption notification accepted by Cloudflare.')
  } catch {
    console.error('Adoption notification failed. Review submissions in D1.')
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request)
    const es = url.searchParams.get('lang') === 'es'
    if (url.pathname !== '/api/adoption') return reply(404, es)
    if (request.method !== 'POST') return reply(405, es)
    if (request.headers.get('Origin') !== url.origin) return reply(403, es)
    if (
      !request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded') ||
      !request.body
    )
      return reply(415, es)
    try {
      const limit = await env.LIMIT.limit({
        key: request.headers.get('CF-Connecting-IP') || 'local',
      })
      if (!limit.success) return reply(429, es)
      const body = await readBody(request)
      if (body === undefined) return reply(413, es)
      const row = parse(body)
      if (!row) return reply(400, es)
      const [, insert] = await env.DB.batch([
        env.DB.prepare(schema),
        env.DB.prepare(
          'INSERT INTO submissions (kind,email,locale,company,website,example) VALUES (?,?,?,?,?,?) ON CONFLICT DO NOTHING',
        ).bind(...row),
      ])
      if (insert.meta.changes === 1) ctx.waitUntil(notify(env, row))
      return reply(200, es)
    } catch {
      return reply(503, es)
    }
  },
}
