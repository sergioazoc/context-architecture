<script setup lang="ts">
import type { splitManifesto } from '~/manifesto'
defineProps<{ index: NonNullable<ReturnType<typeof splitManifesto>> }>()
const { t } = useI18n({ useScope: 'local' })
const container = useTemplateRef('container')
const mounted = useMounted()
const expanded = ref(false)
function items() {
  return Array.from(container.value?.querySelectorAll('details') ?? [])
}
function toggleAll() {
  const open = !expanded.value
  for (const item of items()) item.open = open
  expanded.value = open
}
function sync() {
  expanded.value = items().every((item) => item.open)
}
</script>

<template>
  <section :id="index.id" ref="container" class="border-y border-default pb-4">
    <div class="flex items-center justify-between gap-3 pt-8 pb-3">
      <h2 class="font-display text-xl font-[750] tracking-tighter md:text-2xl">{{ t('title') }}</h2>
      <button
        v-if="mounted"
        type="button"
        class="shrink-0 font-mono text-xs text-primary hover:underline"
        @click="toggleAll"
      >
        {{ expanded ? t('close') : t('open') }}
      </button>
    </div>
    <ContentRenderer :value="{ type: 'minimark', value: index.intro }" class="text-sm text-muted" />
    <div v-for="group in index.groups" :key="group.id">
      <h3 :id="group.id" class="pt-5 pb-3 font-mono text-xs uppercase tracking-wide text-muted">
        {{ group.title }}
      </h3>
      <details
        v-for="entry in group.entries"
        :key="entry.number"
        class="group border-t border-default"
        @toggle="sync"
      >
        <summary
          class="flex cursor-pointer list-none items-center gap-3 py-4 font-serif text-base tracking-tight hover:text-primary sm:text-lg"
        >
          <span class="font-mono text-xs text-primary">{{ entry.number }}</span>
          {{ entry.title }}
          <UIcon
            name="i-lucide-plus"
            class="ms-auto size-5 shrink-0 text-primary group-open:rotate-45"
          />
        </summary>
        <ContentRenderer :value="{ type: 'minimark', value: entry.value }" class="pb-3 sm:ps-10" />
        <PrincipleLab v-if="!entry.number.startsWith('01')" :n="Number(entry.number.slice(0, 2))" />
      </details>
    </div>
  </section>
</template>
<i18n lang="json">
{
  "en": {
    "title": "The nine principles",
    "open": "Open all",
    "close": "Close all"
  },
  "es": {
    "title": "Los nueve principios",
    "open": "Abrir todos",
    "close": "Cerrar todos"
  }
}
</i18n>
