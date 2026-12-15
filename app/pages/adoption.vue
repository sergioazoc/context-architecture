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
  <UContainer v-if="page" class="py-12 sm:py-20">
    <div class="mx-auto max-w-3xl">
      <p class="font-mono text-xs uppercase tracking-widest text-muted">{{ page.eyebrow }}</p>
      <h1
        class="mt-4 font-display text-3xl font-[750] tracking-tighter min-[360px]:text-4xl sm:text-5xl"
      >
        {{ page.title }}
      </h1>
      <p class="mt-5 max-w-(--ca-measure) font-serif text-xl leading-relaxed">
        {{ page.definition }}
      </p>
      <ViewToggle v-model="view" class="my-6" />
      <template v-if="view === 'human'">
        <ContentRenderer :value="page" />
        <SubmissionForm :key="locale" class="mt-8" />
      </template>
      <RawSourceView v-else :source="locale === 'es' ? es : en" />
    </div>
  </UContainer>
</template>
