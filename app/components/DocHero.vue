<script setup lang="ts">
import type { ContentTocLink } from '@nuxt/ui'
defineProps<{
  eyebrow?: string
  title: string
  definition?: string
  attribution?: string
  kind?: 'guide' | 'comparison' | 'glossary' | 'skill'
  links?: ContentTocLink[]
}>()
const view = defineModel<'human' | 'agent'>('view', { default: 'human' })
</script>
<template>
  <UContainer>
    <section
      class="grid items-center gap-8 border-b border-default py-10 lg:gap-16 lg:py-14"
      :class="kind && view === 'human' ? 'md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]' : ''"
    >
      <div class="max-w-(--ca-measure)">
        <p
          v-if="eyebrow"
          class="flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-muted"
        >
          <span class="h-px w-7 bg-current" />{{ eyebrow }}
        </p>
        <h1
          class="mt-4 font-display text-[clamp(2rem,3.8vw,3.25rem)] leading-[1.06] font-[750] tracking-[-0.045em] text-balance"
        >
          {{ title }}
        </h1>
        <p v-if="definition" class="mt-5 max-w-[60ch] leading-relaxed text-pretty">
          {{ definition }}
        </p>
        <p v-if="attribution" class="mt-5 font-mono text-xs text-muted">{{ attribution }}</p>
        <ViewToggle v-model="view" class="mt-7" />
      </div>
      <DocumentPlate v-if="kind && view === 'human'" :key="eyebrow" :kind="kind" :links="links" />
    </section>
  </UContainer>
</template>
