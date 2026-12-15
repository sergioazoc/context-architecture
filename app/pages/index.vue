<script setup lang="ts">
import { splitManifesto } from '~/manifesto'
import enRaw from '~~/content/en/index.md?raw'
import esRaw from '~~/content/es/index.md?raw'

const { locale } = useI18n()

const rawByLocale: Record<string, string> = { en: enRaw, es: esRaw }

const { data: page } = await useAsyncData(
  () => `manifesto-${locale.value}`,
  () => queryCollection('docs').path(`/${locale.value}`).first(),
  { watch: [locale] },
)

const view = ref<'human' | 'agent'>('human')
const raw = computed(() => rawByLocale[locale.value] ?? enRaw)
const index = computed(() => page.value && splitManifesto(page.value.body))
const toc = computed(() =>
  (page.value?.body?.toc?.links ?? []).filter((link) => link.id !== index.value?.id),
)

const meta = useSiteMeta()

useHead({
  link: [
    {
      rel: 'preload',
      href: '/fonts/schibsted-grotesk-latin.woff2',
      as: 'font',
      type: 'font/woff2',
      crossorigin: 'anonymous',
    },
  ],
})

// Descriptive, keyword-rich <title> for the home page.
const seoTitle = computed(() =>
  locale.value === 'es'
    ? 'Context Architecture: arquitectura de software para personas y agentes de IA'
    : 'Context Architecture: software architecture for people and AI agents',
)

useSeoMeta({
  title: () => seoTitle.value,
  description: () => page.value?.description,
  ogType: 'article',
  articleAuthor: ['Sergio Azócar'],
  articlePublishedTime: meta.publishedISO,
  articleModifiedTime: meta.modifiedISO,
})

defineOgImageComponent('NuxtSeoTakumi', {
  title: 'Context Architecture',
  description:
    locale.value === 'es'
      ? 'Estructurar codebases para personas y agentes de IA'
      : 'Structuring codebases for people and AI agents',
})

useManifestoSchema(page)
</script>

<template>
  <div>
    <UContainer v-if="page && index">
      <ManifestoHero
        :headline="page.headline ?? page.title"
        :rule="index.rule"
        :anchor="index.id"
      />
      <PrincipleIndex :index="index" :key="locale" />
      <section class="py-10">
        <h2 class="font-display text-xl font-[750] tracking-tighter md:text-2xl">
          {{ page.title }}
        </h2>
        <p class="mt-4 max-w-(--ca-measure)">{{ page.definition }}</p>
        <p class="mt-4 max-w-(--ca-measure) font-mono text-xs text-muted">{{ page.attribution }}</p>
        <ViewToggle v-model="view" class="mt-6" />
      </section>
    </UContainer>
    <DocHero
      v-else
      v-model:view="view"
      :title="page?.title ?? 'Context Architecture'"
      :definition="page?.definition"
      :attribution="page?.attribution"
    />
    <DocShell home :toc="toc" :show-toc="view === 'human'">
      <ContentRenderer v-if="view === 'human' && page" :value="index?.article ?? page" />
      <RawSourceView v-else :source="raw" />
    </DocShell>
  </div>
</template>
