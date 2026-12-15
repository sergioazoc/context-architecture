<script setup lang="ts">
const { t } = useI18n({ useScope: 'local' })
const layers = ['runtime', 'operations', 'design'] as const
</script>
<template>
  <figure class="my-10">
    <div
      v-for="(layer, i) in layers"
      :key="layer"
      class="group grid grid-cols-[28%_1fr] items-center gap-4 border-t border-default py-4 sm:grid-cols-[25%_1fr_auto]"
    >
      <svg
        aria-hidden="true"
        class="w-full stroke-current text-primary"
        viewBox="0 0 174 80"
        fill="none"
        stroke-width="1"
      >
        <path d="M9 7v46M132 7v45M41 27v48M164 27v48" stroke-dasharray="2 3" />
        <g v-for="k in [2, 1, 0]" :key="k" :transform="`translate(9 ${5 + k * 21})`">
          <g
            class="transition-transform duration-500"
            :class="k === i ? 'group-hover:-translate-y-1' : 'opacity-40'"
          >
            <path d="M0 0h123l32 20H32Z" :class="k === i ? 'fill-current' : 'fill-default'" />
            <path d="M0 0v4l32 20h123v-4M32 20v4" />
            <path v-if="k === i" d="M32 7h40m-30 6h63" stroke="var(--ca-paper)" />
          </g>
        </g>
      </svg>
      <div>
        <div class="font-display text-base font-bold tracking-tight sm:text-lg">
          {{ t(layer + '.title') }}
        </div>
        <div class="text-sm">{{ t(layer + '.description') }}</div>
      </div>
      <div class="hidden font-mono text-xs uppercase text-muted sm:block">
        {{ t(layer + '.label') }}
      </div>
    </div>
    <figcaption class="border-t border-default pt-4 font-mono text-xs text-muted">
      {{ t('caption') }}
    </figcaption>
  </figure>
</template>
<i18n lang="json">
{
  "en": {
    "runtime": {
      "title": "Context engineering",
      "description": "Which information the model receives",
      "label": "Context"
    },
    "operations": {
      "title": "Harness engineering",
      "description": "How the agent acts and gets feedback",
      "label": "Operations"
    },
    "design": {
      "title": "Context Architecture",
      "description": "How the repository makes its rules verifiable",
      "label": "Repository"
    },
    "caption": "One lint rule can guide an agent and enforce a repository constraint."
  },
  "es": {
    "runtime": {
      "title": "Context engineering",
      "description": "Qué información recibe el modelo",
      "label": "Contexto"
    },
    "operations": {
      "title": "Harness engineering",
      "description": "Cómo actúa el agente y recibe feedback",
      "label": "Operación"
    },
    "design": {
      "title": "Context Architecture",
      "description": "Cómo se verifican las reglas del repositorio",
      "label": "Repositorio"
    },
    "caption": "Una regla de lint puede orientar al agente y hacer cumplir una restricción del repositorio."
  }
}
</i18n>
