<script setup lang="ts">
import type { ContentTocLink } from '@nuxt/ui'
const { kind, links = [] } = defineProps<{
  kind: 'guide' | 'comparison' | 'skill' | 'glossary' | 'adoption' | 'error'
  links?: ContentTocLink[]
}>()
const { t } = useI18n({ useScope: 'local' })
const uid = useId()
const hatch = `url(#etch-${uid})`
const active = ref(-1)
const mounted = useMounted()
const query = ref('')
const shortcuts = computed(() => {
  if (kind === 'guide') return links.filter((link) => /^Path [AB]:/.test(link.text))
  if (kind === 'skill') return links.slice(1, 4)
  if (kind === 'comparison') return links.slice(0, 2)
  if (kind === 'glossary')
    return links
      .slice(0, -1)
      .filter((link) => link.text.toLowerCase().includes(query.value.trim().toLowerCase()))
      .sort((a, b) => a.text.localeCompare(b.text))
  return []
})
function lift(i: number) {
  return active.value === i ? 'translateY(-9px)' : 'translateY(0)'
}
</script>

<template>
  <div class="w-full min-w-0 text-primary">
    <svg
      viewBox="0 0 410 232"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      stroke-width="1.1"
      class="mx-auto w-full max-w-md"
      :class="kind === 'glossary' ? 'hidden max-h-44 md:block' : 'max-h-48 md:max-h-64'"
    >
      <defs>
        <pattern :id="'etch-' + uid" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" stroke="none" fill="var(--ca-paper)" />
          <path d="M0 4L4 0" stroke-width=".8" />
        </pattern>
        <g :id="'tray-' + uid">
          <path d="M0 0l66 47h178v10H66L0 10Z" :fill="hatch" />
          <path d="M0 0h178l66 47H66Z" fill="var(--ca-paper)" stroke-width="1.5" />
          <path d="M20 6h153l47 34H67Z" stroke-width=".6" />
          <path d="M66 47v10m9-10v10m160-10v10" />
          <ellipse
            v-for="x in [83, 222]"
            :key="x"
            :cx="x"
            cy="51.8"
            rx="2.6"
            ry="2.1"
            fill="var(--ca-paper)"
          />
        </g>
        <g :id="'file-' + uid">
          <path d="M0 0h76l40 29H40Z" fill="var(--ca-paper)" />
          <path d="M20 6h29m-22 5h48m-40 5h44m-37 5h21" stroke-width="1.4" />
        </g>
        <g :id="'folder-' + uid">
          <path d="M0 0h48l8 7h91v94H0Z" fill="var(--ca-paper)" />
          <path d="M10 13h30m-30 9h92m-92 7h60m-60 7h113" stroke-width=".8" />
          <path d="M132 15h7v7h-7Z" :fill="hatch" />
        </g>
      </defs>
      <g stroke-width=".7">
        <path d="M6 13h14M13 6v14M390 13h14M397 6v14M6 219h14m-7-7v14m377-7h14m-7-7v14" />
        <path opacity=".5" stroke-dasharray="2 5" d="M13 27v178M397 27v178M27 13h356M27 219h356" />
        <path v-for="i in 11" :key="i" :d="`M${55 + 25 * i} 216v6`" opacity=".6" />
      </g>
      <g v-if="kind === 'guide'">
        <path
          d="M53 37v94l80 58h192m-105-155v94l83 61M99 96v46l80 57m98-102v44l80 57"
          stroke-dasharray="4 4"
          opacity=".65"
        />
        <use :href="'#tray-' + uid" x="93" y="144" />
        <path d="M104 98v25l55 39h42m83-63v38l-32 25h-34m-7-7v15" stroke-width="1.6" />
        <g v-for="(x, i) in [38, 210]" :key="x" :transform="`translate(${x} 48) scale(.65)`">
          <g class="transition-transform duration-500" :style="{ transform: lift(i) }">
            <use :href="'#tray-' + uid" />
            <use
              v-for="k in i ? 4 : 1"
              :key="k"
              :href="'#file-' + uid"
              :x="43 + k * 3"
              :y="10 - k * 10"
            />
            <text x="173" y="32" stroke="none" fill="currentColor" font-size="20" class="font-mono">
              {{ i ? 'B' : 'A' }}
            </text>
          </g>
        </g>
      </g>
      <g v-else-if="kind === 'comparison'">
        <path
          d="M72 20v145l66 47V56M250 20v144l66 48V59M42 43h315M42 104h315M42 165h315"
          stroke-dasharray="4 5"
          opacity=".6"
        />
        <g v-for="i in [2, 1, 0]" :key="i" :transform="`translate(72 ${30 + i * 59})`">
          <g
            class="transition-transform duration-500"
            :style="{
              transform:
                active === 0
                  ? `translateY(${(i - 1) * 12}px)`
                  : active === 1 && i === 2
                    ? 'translateX(22px)'
                    : 'none',
            }"
          >
            <use :href="'#tray-' + uid" />
            <use v-if="i === 0" :href="'#file-' + uid" x="62" y="8" />
            <g v-if="i === 1">
              <path d="M52 15h72l25 17h41m-67-17h43" stroke-width="2" />
              <ellipse
                v-for="x in [59, 120, 164]"
                :key="x"
                :cx="x"
                cy="15"
                rx="10"
                ry="5"
                :fill="hatch"
              />
            </g>
            <path
              v-if="i === 2"
              d="M47 12h36l26 20H73ZM94 12h36l26 20h-36ZM141 12h26l26 20h-26Z"
              :fill="hatch"
            />
          </g>
        </g>
      </g>
      <g v-else-if="kind === 'glossary'">
        <path d="M72 22v122l83 60h190M220 20v113l92 68" stroke-dasharray="4 4" />
        <use :href="'#tray-' + uid" x="83" y="145" />
        <g v-for="i in 7" :key="i" :transform="`translate(${65 + i * 14} ${28 + i * 10})`">
          <use
            :href="'#folder-' + uid"
            class="transition-transform duration-500"
            :style="{ transform: query && i === 7 ? 'translateY(-45px)' : lift(i - 1) }"
          />
        </g>
        <path d="M149 152h177v39H149Z" :fill="hatch" />
        <rect x="203" y="163" width="68" height="17" fill="var(--ca-paper)" />
        <path d="M216 171h42" />
      </g>
      <g v-else-if="kind === 'skill'">
        <path d="M77 29v139M255 32v129M143 72v137M321 77v134M51 115h303" stroke-dasharray="3 5" />
        <use :href="'#tray-' + uid" x="77" y="146" />
        <g
          class="transition-transform duration-500"
          :style="{ transform: active === 0 ? 'translateY(52px)' : lift(2) }"
        >
          <use
            v-for="y in [64, 57, 50]"
            :key="y"
            :href="'#file-' + uid"
            :transform="`translate(104 ${y}) scale(1.62)`"
          />
        </g>
        <g class="transition-transform duration-500" :style="{ transform: lift(1) }">
          <path d="M75 104h181l65 47H141Z" :fill="hatch" />
          <path d="M90 109h162l51 37H141Z" fill="var(--ca-paper)" />
          <path v-for="k in 9" :key="k" :d="`M${105 + k * 15} 118l24 18h8l-24-18Z`" :fill="hatch" />
        </g>
      </g>
      <g v-else-if="kind === 'adoption'">
        <path d="M78 32v131M256 42v118M144 81v126M322 84v123" stroke-dasharray="3 5" />
        <use :href="'#tray-' + uid" x="78" y="146" />
        <use :href="'#file-' + uid" transform="translate(113 120) scale(1.6)" />
        <path d="M82 40h171l65 47H147Z" fill="var(--ca-paper)" />
        <path
          d="M82 40l148 31 23-31M147 87l33-26m138 26-92-16M147 87v6h171v-6M82 40v6l65 47"
          stroke-width="1.5"
        />
        <path d="M210 96v33m-7-7 7 7 7-7" />
      </g>
      <g v-else>
        <path
          d="M79 33h178l66 47H145ZM79 33v105M257 33v105M145 80v105M323 80v105"
          stroke-dasharray="4 5"
        />
        <use :href="'#tray-' + uid" x="79" y="138" />
        <path d="M78 88h178l66 47H144Z" stroke-dasharray="4 5" />
      </g>
    </svg>
    <template v-if="kind === 'glossary'">
      <UInput
        v-if="mounted"
        v-model="query"
        type="search"
        icon="i-lucide-search"
        :aria-label="t('search')"
        :placeholder="t('search')"
        class="my-3 w-full font-mono"
        @keydown.enter.prevent="shortcuts[0] && navigateTo('#' + shortcuts[0].id)"
      />
      <p v-if="!shortcuts.length" role="status" class="font-mono text-xs">{{ t('empty') }}</p>
    </template>
    <nav
      v-if="shortcuts.length"
      :aria-label="t('jump')"
      class="mt-2 font-mono text-xs"
      :class="
        kind === 'glossary' ? 'grid grid-cols-2 gap-x-4 wrap-anywhere' : 'border-b border-default'
      "
    >
      <a
        v-for="(link, i) in shortcuts"
        :key="link.id"
        :href="'#' + link.id"
        class="flex min-h-9 items-center justify-between gap-2 py-1.5 hover:underline"
        :class="kind === 'glossary' ? '' : 'border-t border-default'"
        @mouseenter="active = i"
        @mouseleave="active = -1"
        @focus="active = i"
        @blur="active = -1"
      >
        {{ link.text }} <UIcon name="i-lucide-arrow-down-right" class="size-3.5 shrink-0" />
      </a>
    </nav>
  </div>
</template>
<i18n lang="json">
{
  "en": { "search": "Find a term", "empty": "No matching terms.", "jump": "Jump to a section" },
  "es": {
    "search": "Buscar un término",
    "empty": "No hay términos que coincidan.",
    "jump": "Ir a una sección"
  }
}
</i18n>
