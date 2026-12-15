<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

// Nuxt UI's UHeader owns the sticky shell, the container width, and
// --ui-header-height. We fill the wordmark (left), the page nav (center), and
// the controls (right): locale switch + color mode. The toggle opens the same
// nav as a vertical menu on mobile (the `#body` slot).
const { t } = useI18n({ useScope: 'local' })
const { locale, locales } = useI18n()
const switchLocalePath = useSwitchLocalePath()
const localePath = useLocalePath()
const route = useRoute()

const availableLocales = computed(() => locales.value.filter((l) => l.code !== locale.value))

// When switching locale on a page anchored to a section (#some-heading), the
// heading slug differs per language, so the raw hash would land nowhere on the
// translated page. The pages are kept in heading parity, so we map the anchor by
// its position in each locale's table of contents. Without a hash, i18n keeps
// the scroll position. An unmatched anchor falls back to the page URL.
type TocLink = { id: string; children?: TocLink[] }
const flattenTocIds = (links: TocLink[] = []): string[] =>
  links.flatMap((l) => [l.id, ...flattenTocIds(l.children ?? [])])

async function onLocaleSwitch(event: MouseEvent, code: typeof locale.value) {
  // Let modified clicks (open in new tab) and the current locale fall through.
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  if (code === locale.value) return

  // switchLocalePath preserves the current hash as-is; strip it so we can append
  // the translated slug instead of stacking two hashes.
  const base = (switchLocalePath(code) || '').split('#')[0]
  if (!base) return
  if (!route.hash) {
    // Let i18n keep the offset while translated text reflows. Otherwise the
    // browser can move the viewport to follow a different line on mobile.
    const root = document.documentElement
    root.classList.add('[overflow-anchor:none]')
    try {
      await navigateTo(base)
      await nextTick()
      await new Promise((resolve) => requestAnimationFrame(resolve))
    } finally {
      root.classList.remove('[overflow-anchor:none]')
    }
    return
  }

  // The content path uses the file name (e.g. /es/guide), not the localized
  // route slug (/es/guia); derive it from the route name (e.g. "guide___es").
  const pageName = String(route.name ?? 'index').split('___')[0] || 'index'
  const pathFor = (c: string) => (pageName === 'index' ? `/${c}` : `/${c}/${pageName}`)

  try {
    const [current, destination] = await Promise.all([
      queryCollection('docs').path(pathFor(locale.value)).first(),
      queryCollection('docs').path(pathFor(code)).first(),
    ])
    const currentIds = flattenTocIds((current?.body?.toc?.links ?? []) as TocLink[])
    const destinationIds = flattenTocIds((destination?.body?.toc?.links ?? []) as TocLink[])
    const index = currentIds.indexOf(route.hash.slice(1))
    const targetId = index >= 0 ? destinationIds[index] : undefined
    await navigateTo(targetId ? `${base}#${targetId}` : base)
  } catch {
    await navigateTo(base)
  }
}

// The internal pages, surfaced in the navbar so a reader knows they exist.
const links = computed<NavigationMenuItem[]>(() => [
  { label: t('nav.principles'), to: localePath('/') + '#' + t('nav.anchor') },
  { label: t('nav.guide'), to: localePath('/guide') },
  { label: t('nav.comparison'), to: localePath('/comparison') },
  { label: t('nav.glossary'), to: localePath('/glossary') },
  { label: t('nav.adoption'), to: localePath('/adoption') },
  { label: t('nav.skill'), to: localePath('/skill') },
])
</script>

<template>
  <UHeader :ui="{ root: 'bg-default/85 backdrop-blur-sm' }">
    <template #left>
      <NuxtLink
        :to="localePath('/')"
        class="flex items-center gap-[0.46em] font-display text-[clamp(0.95rem,2vw,1.5rem)] font-[750] tracking-[-0.04em] whitespace-nowrap text-default no-underline"
      >
        <svg
          viewBox="0 0 100 100"
          class="size-[1.3em] fill-current text-primary"
          aria-hidden="true"
        >
          <path
            d="M6 90Q6 27 60 6V32Q30 46 30 76Z M38 90Q38 36 94 23V48Q62 57 62 76Z M70 90Q70 60 94 57V76Z"
          />
        </svg>
        Context Architecture
      </NuxtLink>
    </template>

    <UNavigationMenu
      :aria-label="t('nav.label')"
      :items="links"
      variant="link"
      color="neutral"
      :ui="{ link: 'font-mono text-xs' }"
    />

    <template #right>
      <ul class="flex items-center font-mono text-xs">
        <li v-for="l in availableLocales" :key="l.code">
          <a
            :href="switchLocalePath(l.code)"
            class="inline-flex min-h-6 min-w-6 items-center justify-center text-muted uppercase no-underline transition-colors hover:text-default"
            :lang="l.code"
            @click="onLocaleSwitch($event, l.code)"
          >
            {{ l.code }}
          </a>
        </li>
      </ul>

      <UButton
        class="hidden xl:inline-flex"
        to="https://github.com/sergioazoc/context-architecture"
        target="_blank"
        rel="noopener"
        icon="i-lucide-star"
        :label="t('nav.star')"
        color="neutral"
        variant="outline"
        size="xs"
        :ui="{ base: 'font-mono text-xs text-muted hover:text-default' }"
      />

      <UColorModeButton :ui="{ base: 'text-muted hover:text-default' }" />
    </template>

    <template #body>
      <UNavigationMenu
        :aria-label="t('nav.label')"
        :items="links"
        orientation="vertical"
        variant="link"
        color="neutral"
        :ui="{ link: 'font-mono text-sm' }"
      />
    </template>
  </UHeader>
</template>

<i18n lang="json">
{
  "en": {
    "nav": {
      "label": "Main navigation",
      "principles": "Principles",
      "anchor": "the-principles",
      "guide": "Guide",
      "adoption": "Adoption",
      "comparison": "Comparison",
      "glossary": "Glossary",
      "skill": "Skill",
      "star": "Star"
    }
  },
  "es": {
    "nav": {
      "label": "Navegación principal",
      "principles": "Principios",
      "anchor": "los-principios",
      "guide": "Guía",
      "adoption": "Adopción",
      "comparison": "Comparación",
      "glossary": "Glosario",
      "skill": "Skill",
      "star": "Star"
    }
  }
}
</i18n>
