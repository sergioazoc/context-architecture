<script setup lang="ts">
import type { ContentTocLink } from '@nuxt/ui'

defineProps<{
  toc?: ContentTocLink[]
  home?: boolean
  /** Hide the TOC (e.g. in agent view, where anchors don't resolve). */
  showToc?: boolean
}>()

const { t } = useI18n({ useScope: 'local' })
</script>

<template>
  <!-- Nuxt UI's grid: centered article, sticky TOC in the right column.
       UContentToc owns the scroll-spy and active highlight (no custom JS). -->
  <UContainer class="pt-6">
    <details
      v-if="!home && showToc !== false && toc?.length"
      class="mb-5 border-b border-default pb-4 font-mono text-xs lg:hidden"
    >
      <summary class="cursor-pointer text-primary">{{ t('title') }}</summary>
      <nav :aria-label="t('title')" class="mt-3 grid gap-2">
        <a v-for="link in toc" :key="link.id" :href="'#' + link.id" class="py-1 hover:underline">{{
          link.text
        }}</a>
      </nav>
    </details>
    <UPage
      :ui="
        showToc !== false && toc?.length
          ? { center: 'min-w-0 lg:col-span-7', right: 'min-w-0 lg:col-span-3' }
          : undefined
      "
    >
      <div class="min-w-0 wrap-anywhere"><slot /></div>

      <template v-if="showToc !== false && toc?.length" #right>
        <UContentToc
          :title="t('title')"
          :links="toc"
          highlight
          :ui="{
            root: [
              !home && 'hidden lg:flex',
              'lg:top-[calc(var(--ui-header-height,4rem)+1rem)] lg:px-0 lg:mx-0',
            ],
            linkText: 'whitespace-normal text-pretty overflow-visible',
            container: 'lg:pt-0',
            title:
              'border-t border-default pt-4 font-mono text-xs uppercase tracking-[0.08em] text-muted',
            link: 'font-mono text-xs',
          }"
        />
      </template>
    </UPage>
  </UContainer>
</template>

<i18n lang="json">
{
  "en": { "title": "On this page" },
  "es": { "title": "En esta página" }
}
</i18n>
