<script setup lang="ts">
// Agent view: the raw Markdown source an agent consumes, shared by every
// document page. Owns its own translation (principle 02, Context Lives With Code).
defineProps<{ source: string }>()
const { t } = useI18n({ useScope: 'local' })
</script>

<template>
  <div class="border-t border-default bg-elevated px-4 py-6 sm:px-7">
    <p class="mb-5 border-b border-default pb-4 font-mono text-xs leading-relaxed text-muted">
      {{ t('agentNote') }}
    </p>
    <pre
      class="font-mono text-sm leading-[1.7] whitespace-pre-wrap wrap-anywhere [tab-size:2] text-default"
      >{{ source }}</pre>
  </div>
</template>

<i18n lang="json">
{
  "en": { "agentNote": "Markdown source" },
  "es": { "agentNote": "Fuente en Markdown" }
}
</i18n>
