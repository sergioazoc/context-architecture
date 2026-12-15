<script setup lang="ts">
import en from '~~/content/en/adoption.md?raw'
import es from '~~/content/es/adoption.md?raw'
const { locale } = useI18n()
const { data: page } = await useAsyncData(
  () => `adoption-${locale.value}`,
  () => queryCollection('docs').path(`/${locale.value}/adoption`).first(),
)
const view = ref<'human' | 'agent'>('human')
useSeoMeta({ title: () => page.value?.title, description: () => page.value?.description })
defineOgImageComponent('NuxtSeoTakumi', {
  title: page.value?.title,
  description: page.value?.description,
})
</script>
<template>
  <UContainer
    v-if="page"
    class="grid gap-8 py-10 md:py-14 lg:gap-16"
    :class="view === 'human' ? 'md:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]' : ''"
  >
    <div class="max-w-(--ca-measure)">
      <p class="flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-muted">
        <span class="h-px w-7 bg-current" />{{ page.eyebrow }}
      </p>
      <h1
        class="mt-4 font-display text-[clamp(2rem,3.8vw,3.25rem)] leading-[1.06] font-[750] tracking-[-0.045em] text-balance"
      >
        {{ page.title }}
      </h1>
      <p class="mt-5 text-lg leading-relaxed">{{ page.definition }}</p>
      <ViewToggle v-model="view" class="mt-6" />
      <DocumentPlate v-if="view === 'human'" kind="adoption" class="mt-8 hidden md:block" />
    </div>
    <div
      v-if="view === 'human'"
      class="border-t border-default md:border-s md:border-t-0 md:ps-8 lg:ps-12"
    >
      <ContentRenderer :value="page" class="text-sm md:[&_p:first-child]:mt-0" />
      <SubmissionForm :key="locale" class="mt-6" />
    </div>
    <RawSourceView v-else :source="locale === 'es' ? es : en" />
  </UContainer>
</template>
