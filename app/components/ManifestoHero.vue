<script setup lang="ts">
defineProps<{ headline: string; rule: string; anchor: string }>()
const { t, locale } = useI18n({ useScope: 'local' })
const localePath = useLocalePath()
const meta = useSiteMeta()
function month(date: string) {
  return new Intl.DateTimeFormat(locale.value, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(date))
}
</script>
<template>
  <section class="grid items-center gap-8 py-10 md:grid-cols-[45%_1fr] lg:gap-14 lg:py-16">
    <div>
      <p class="font-mono text-xs tracking-wide text-muted uppercase">
        {{ t('published', { date: month(meta.publishedISO) }) }}
      </p>
      <h1
        class="mt-4 max-w-[15ch] font-display text-[clamp(2.15rem,4.65vw,3.65rem)] leading-[1.04] font-[750] tracking-[-0.045em] text-balance"
      >
        {{ headline }}
      </h1>
      <p class="mt-5 max-w-[40ch] text-base leading-relaxed lg:text-lg">{{ rule }}</p>
      <p class="mt-5 font-mono text-xs text-muted">
        {{ t('by') }}
        <a :href="meta.authorUrl" class="text-primary underline underline-offset-4"
          >Sergio Azócar</a
        >
        · {{ t('since', { date: month(meta.introducedISO) }) }}
      </p>
      <div
        class="mt-5 flex flex-wrap gap-5 font-mono text-xs text-primary underline underline-offset-4"
      >
        <a :href="'#' + anchor">{{ t('principles') }}</a>
        <NuxtLink :to="localePath('/adoption')">{{ t('adoption') }}</NuxtLink>
        <a :href="'/raw/' + locale + '.md'">{{ t('raw') }}</a>
      </div>
    </div>
    <RefundDiagram />
  </section>
</template>
<i18n lang="json">
{
  "en": {
    "published": "Specification published {date}",
    "by": "By",
    "since": "Since {date}",
    "principles": "The nine principles",
    "adoption": "Share a use case",
    "raw": "Markdown"
  },
  "es": {
    "published": "Especificación publicada en {date}",
    "by": "Por",
    "since": "Desde {date}",
    "principles": "Los nueve principios",
    "adoption": "Compartir un caso de uso",
    "raw": "Versión Markdown"
  }
}
</i18n>
