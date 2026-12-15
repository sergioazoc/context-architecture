# context-architecture.dev

Context Architecture is a software architecture for the age of AI agents: it structures a repository so
that everything it claims about itself, its structure, its behavior, and who can change it, is legible
to the agent writing the code and to the people who answer for it, and bound to a mechanism that fails
when that claim stops being true. This is its canonical specification site. Introduced by
[Sergio Azócar](https://sergioazocar.com) in October 2025.

This repository is its own first case study. If you arrived here from the manifesto to check whether
the author structures projects the way he argues for, this README and the `AGENTS.md` files are the
answer. The structure is the argument.

## What this is

A small, dense, prerendered specification site. Not a product landing page. It reads as an RFC:
typography, structure, and almost nothing else.

- **Two readers, one source.** Every page can be read as a typeset document (person view) or as the
  raw Markdown an agent consumes (agent view). Both come from the same `.md` file. The site
  demonstrates its own thesis.
- **Static by design.** Fully prerendered (SSG); all content is in the served HTML, with no
  dependency on JavaScript for crawlers and LLMs to read it.

## Apply it

Context Architecture applies both to a repository born legible from the first commit and to one that
already grew without design. To apply it:

- Read the [specification](https://context-architecture.dev) and the
  [step-by-step guide](https://context-architecture.dev/guide).
- Install the agent skill into your tool with one command, `npx skills add sergioazoc/context-architecture`
  (Claude Code, Cursor, Codex, Copilot, and more), or copy
  [`skills/context-architecture/SKILL.md`](./skills/context-architecture/SKILL.md) / fetch the raw file at
  [`context-architecture.dev/skill.md`](https://context-architecture.dev/skill.md). The
  [skill page](https://context-architecture.dev/skill) has per-tool install and update steps.

## Structure

The top level screams what the project _is_, not which framework built it:

```text
content/            # the manifesto: source of truth, one file per locale
  en/  es/          # /, /comparison, /guide, /glossary, /skill, /adoption
app/
  pages/            # one file per route; queries content, renders it
  components/       # layout shell, person/agent toggle, MDC blocks (rule, diagrams)
  composables/      # site metadata, structured data (manifesto + glossary schema)
  app.config.ts     # Nuxt UI theme: palette + prose reading typography
  assets/css/       # design tokens + global base (UI strings live in each component's <i18n>)
skills/             # the distributable skill (context-architecture/SKILL.md)
server/             # one prerendered route: /skill.md serves the raw skill
```

Specs are design-time only (principle 06): written before code, turned into code, tests, and the
relevant `AGENTS.md`, then removed. The site's own spec was already turned into the files above, so
there is no `specs/` directory to keep.

## Develop

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

## Quality

Conventions are codified, not tribal (principle 07). The CSS conventions are machine-checked by
`oxlint` with the `oxlint-tailwindcss` plugin:

```bash
pnpm lint         # oxlint + oxlint-tailwindcss
pnpm typecheck    # vue-tsc
pnpm test         # vitest: the repo's claims about itself, bound
pnpm format       # oxfmt (formats code; Markdown is excluded, it reflows MDC blocks)
pnpm format:check # oxfmt --check (the CI gate that fails on unformatted code)
```

## Build & deploy

Static generation, deployed to Cloudflare Workers as static assets:

```bash
pnpm generate     # prerender to .output/public
pnpm deploy       # generate && wrangler deploy
```

## Adoption

The pages are static. Only form submissions use the Worker in `worker/index.js`.
Run `pnpm cf:preview` to exercise the adoption form with local D1. The Nuxt development
server alone does not provide the submission endpoint.

The DB binding points to the private D1 database context-architecture-submissions.
The first valid submission creates the table. Each email is recorded once per
company. A new row triggers a plain text notification via Cloudflare Email Sending.
Configure the private recipient with `pnpm exec wrangler secret put ADOPTION_RECIPIENT`.
For local simulation set ADOPTION_RECIPIENT in an untracked .env file to a test
address. Duplicate submissions do not trigger mail. If sending fails, the Worker
logs a generic error and the record remains available for manual review in D1.

Review submissions privately in the Cloudflare D1 console. For adoption, use
`SELECT * FROM submissions WHERE kind = 'adoption' ORDER BY received_at DESC`.
Confirm the listing with the contact, verify the URL and add only the approved
company name and link to both `content/en/adoption.md` and `content/es/adoption.md`.
Never commit form data. Delete submissions when review is complete.

## License

- **Manifesto content** (`content/`): [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/),
  see [`LICENSE`](./LICENSE).
- **Code**: MIT.

The nine principles in the manifesto are the author's methodology.
