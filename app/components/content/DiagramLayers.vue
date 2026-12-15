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
      "description": "What the model sees now",
      "label": "Runtime"
    },
    "operations": {
      "title": "Harness engineering",
      "description": "How the agent operates",
      "label": "Operations"
    },
    "design": {
      "title": "Context Architecture",
      "description": "How the codebase is structured",
      "label": "Design time"
    },
    "caption": "Three disciplines, three layers. Context Architecture is the design-time foundation."
  },
  "es": {
    "runtime": {
      "title": "Context engineering",
      "description": "Qué ve el modelo ahora",
      "label": "Runtime"
    },
    "operations": {
      "title": "Harness engineering",
      "description": "Cómo opera el agente",
      "label": "Operación"
    },
    "design": {
      "title": "Context Architecture",
      "description": "Cómo se estructura el codebase",
      "label": "Diseño"
    },
    "caption": "Tres disciplinas, tres capas. Context Architecture es la base de diseño."
  }
}
</i18n>
