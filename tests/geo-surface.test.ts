import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { read, ROOT } from './repo'
import { PAGES, enPath, esPath } from '../app/site-routes'

// The GEO surface is a set of claims the site makes about how it is served and
// what it allows. Bind the ones that live in files: the agent-facing artifacts
// declare a charset, the sitemap redirect points at the index, and the built
// robots.txt states the content signals (so a dashboard default that flipped
// ai-train, or a lost header, fails here).
describe('the GEO surface holds', () => {
  const headers = read('public/_headers')

  it('every agent-facing artifact declares a charset in _headers', () => {
    for (const block of [
      '/skill.md\n  Content-Type: text/markdown; charset=utf-8',
      '/raw/*\n  Content-Type: text/markdown; charset=utf-8',
      '/llms.txt\n  Content-Type: text/plain; charset=utf-8',
      '/llms-full.txt\n  Content-Type: text/plain; charset=utf-8',
    ]) {
      expect(headers, `_headers must declare ${block.split('\n')[0]}`).toContain(block)
    }
  })

  it('the sitemap redirect points at the index', () => {
    expect(read('public/_redirects')).toMatch(/\/sitemap\.xml\s+\/sitemap_index\.xml\s+301/)
  })
})

const OUT = join(ROOT, '.output/public')
describe.skipIf(!existsSync(OUT))('the built robots.txt states the content signals', () => {
  it('declares search, ai-input, and ai-train, and blocks nothing', () => {
    const txt = read('.output/public/robots.txt')
    expect(txt).toContain('Content-Signal: search=yes, ai-input=yes, ai-train=yes')
    expect(txt, 'robots.txt must not disallow everything').not.toMatch(/^Disallow: \/$/m)
  })
})

const routes = PAGES.flatMap((page) => [enPath(page), esPath(page)])

describe.skipIf(!existsSync(OUT))('prerendered Open Graph images', () => {
  it.each(routes)('%s points to a 1200 x 630 PNG matching its metadata', (route) => {
    const html = readFileSync(join(OUT, route, 'index.html'), 'utf8')
    const meta = (property: string) => {
      const tags = html.match(/<meta\b[^>]*>/g) ?? []
      const matches = tags.filter((tag) => tag.includes(`property="${property}"`))
      expect(matches, property).toHaveLength(1)
      return matches[0].match(/content="([^"]+)"/)?.[1] ?? ''
    }

    const image = new URL(meta('og:image'))
    expect(image.origin).toBe('https://context-architecture.dev')
    expect(image.pathname).toMatch(/\.png$/)
    expect(meta('og:image:type')).toBe('image/png')

    // The PNG signature and IHDR chunk precede the two big-endian dimensions.
    const png = readFileSync(join(OUT, image.pathname))
    expect(png.subarray(0, 16).toString('hex')).toBe('89504e470d0a1a0a0000000d49484452')
    const width = png.readUInt32BE(16)
    const height = png.readUInt32BE(20)
    expect([width, height]).toEqual([1200, 630])
    expect(meta('og:image:width')).toBe(String(width))
    expect(meta('og:image:height')).toBe(String(height))
  })
})
