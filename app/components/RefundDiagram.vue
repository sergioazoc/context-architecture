<script setup lang="ts">
const { t } = useI18n({ useScope: 'local' })
const mounted = useMounted()
const uid = useId()
const hatch = `url(#hatch-${uid})`
const roles = ['controller', 'service', 'model']
const domains = ['refunds', 'invoices', 'charges']
// Each row starts as a technical layer. Moving to domain folders transposes
// the layout, keeping refunds in front of the other tiles during the move.
const files = [
  [1, 0, 2],
  [2, 1, 0],
  [0, 2, 1],
]
  .flatMap((row, role) => row.map((domain, column) => ({ domain, column, role })))
  .sort((a, b) => b.domain - a.domain)
const position = ref(0)
const progress = computed(() => position.value / 100)
const lift = computed(() => Math.sin(Math.PI * progress.value))
const expanded = ref(false)
const dialog = useTemplateRef('dialog')
const opener = useTemplateRef('opener')
const status = computed(() =>
  position.value === 0 ? 'layers' : position.value === 100 ? 'domains' : 'moving',
)
function transform({ domain, column, role }: (typeof files)[number]) {
  const x =
    34 + 111 * (column + (role - column) * progress.value) + lift.value * (domain === 0 ? 24 : -9)
  const y =
    46 + 125 * (role + (domain - role) * progress.value) - lift.value * (domain === 0 ? 36 : 11)
  return `translate(${x} ${y})`
}

let frame = 0
function cancel() {
  cancelAnimationFrame(frame)
}
onBeforeUnmount(cancel)
function move(target: number) {
  cancel()
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    position.value = target
    return
  }
  const from = position.value
  if (from === target) return
  const begin = performance.now()
  function step(now: number) {
    const t = Math.max(0, Math.min(1, (now - begin) / 1200))
    position.value = from + (target - from) * t * t * (3 - 2 * t)
    if (t < 1) frame = requestAnimationFrame(step)
    else position.value = target
  }
  frame = requestAnimationFrame(step)
}
async function enlarge() {
  expanded.value = true
  await nextTick()
  dialog.value?.showModal()
}
async function restore() {
  expanded.value = false
  await nextTick()
  opener.value?.focus({ preventScroll: true })
}
</script>

<template>
  <div class="min-w-0 max-md:border-t max-md:border-default max-md:pt-4">
    <dialog
      ref="dialog"
      class="m-auto w-[94%] max-w-4xl border border-default bg-default p-4 text-default backdrop:bg-black/70 sm:p-8"
      :aria-label="t('title')"
      @close="restore"
    />
    <Teleport :to="dialog ?? 'body'" :disabled="!expanded">
      <figure>
        <div
          class="flex min-h-9 items-center justify-between gap-2 font-mono text-xs tracking-wide text-muted uppercase"
        >
          {{ t('title') }}
          <UButton
            v-if="expanded"
            icon="i-lucide-x"
            variant="ghost"
            :aria-label="t('close')"
            @click="dialog?.close()"
          />
          <button
            v-else-if="mounted"
            ref="opener"
            type="button"
            :aria-label="t('expand')"
            class="grid size-9 place-items-center hover:bg-elevated"
            @click="enlarge"
          >
            <UIcon name="i-lucide-maximize" class="size-4" />
          </button>
        </div>
        <div class="my-3 overflow-auto" :tabindex="expanded ? 0 : undefined">
          <svg
            viewBox="-8 -14 660 430"
            role="img"
            :aria-label="t(status)"
            class="block w-full stroke-current font-mono text-primary"
            :class="{ 'min-w-[540px]': expanded }"
            fill="none"
          >
            <defs>
              <pattern :id="'hatch-' + uid" width="4" height="4" patternUnits="userSpaceOnUse">
                <rect width="4" height="4" fill="var(--ca-paper)" stroke="none" />
                <path d="M0 4L4 0" stroke-width=".8" />
              </pattern>
              <g :id="'tray-' + uid">
                <path d="M0 0l60 48h376v8H60L0 8Z" stroke-width="1.1" :fill="hatch" />
                <path d="M0 0H376L436 48H60Z" stroke-width="1.35" fill="var(--ca-paper)" />
                <ellipse
                  v-for="x in [22, 366, 65, 409]"
                  :key="x"
                  :cx="x"
                  :cy="x === 22 || x === 366 ? 7 : 41"
                  rx="4.2"
                  ry="2.2"
                  :fill="hatch"
                />
                <path
                  v-for="i in 35"
                  :key="i"
                  :d="'M' + (66 + 10 * i) + ' 48' + (i % 5 === 1 ? 'l-6 -4' : 'l-3 -2')"
                  stroke-width=".7"
                />
                <path
                  v-for="x in [34, 145, 256]"
                  :key="x"
                  :d="'M' + x + ' 7h100l39 32h-100Z'"
                  stroke-dasharray="3 2"
                />
              </g>
            </defs>
            <g transform="matrix(1 -.125 0 1 0 0) translate(6 22)">
              <path
                d="M22 22v338M366 22v338M65 48v338M409 48v338"
                stroke-width=".85"
                stroke-dasharray="6 4 1 4"
              />
              <g
                v-for="(role, i) in roles"
                :key="role"
                :transform="'translate(0 ' + (65 + i * 125) + ')'"
              >
                <use :href="'#tray-' + uid" />
                <path d="M430 41h18l18 -18h20" />
                <g stroke="none" fill="currentColor">
                  <text x="470" y="11" font-size="17">
                    {{ position === 100 ? 'billing/' + domains[i] + '/' : role + 's/' }}
                  </text>
                  <text x="470" y="46" class="font-serif" font-size="20">
                    {{ t(position === 100 ? domains[i]! : role) }}
                  </text>
                </g>
              </g>
              <g
                v-for="file in files"
                :key="file.domain + '-' + file.role"
                :transform="transform(file)"
                :opacity="file.domain ? 1 - 0.82 * lift : 1"
              >
                <path d="M0 0L38 32H138V44H38L0 12Z" stroke-width="1.3" :fill="hatch" />
                <path d="M38 32V44H138V32Z" stroke-width="1.1" fill="var(--ca-paper)" />
                <path
                  d="M0 0H100L138 32H38Z"
                  stroke-width="1.35"
                  :fill="file.domain ? 'var(--ca-paper)' : 'currentColor'"
                />
                <text
                  transform="matrix(1 0 1.18 1 0 0)"
                  x="51"
                  y="21"
                  font-size="15"
                  text-anchor="middle"
                  stroke="none"
                  :fill="file.domain ? 'currentColor' : 'var(--ca-paper)'"
                >
                  {{ domains[file.domain] }}
                </text>
                <path
                  v-for="n in file.role + 1"
                  :key="n"
                  :d="'M' + (39 + n * 5) + ' 35v6'"
                  stroke-width="2"
                />
                <text
                  x="132"
                  y="41.5"
                  font-size="11"
                  text-anchor="end"
                  stroke="none"
                  fill="currentColor"
                >
                  {{ roles[file.role] }}
                </text>
              </g>
            </g>
          </svg>
        </div>
        <div v-if="mounted" class="flex items-center gap-3 font-mono text-xs text-primary">
          <button
            id="by-layer"
            type="button"
            class="min-h-9 underline-offset-4 aria-pressed:underline"
            :aria-pressed="position === 0"
            @click="move(0)"
          >
            {{ t('byLayer') }}
          </button>
          <input
            v-model.number="position"
            type="range"
            min="0"
            max="100"
            :aria-label="t('slider')"
            class="min-h-8 min-w-0 flex-1 cursor-ew-resize accent-primary"
            @input="cancel"
          />
          <button
            id="by-domain"
            type="button"
            class="min-h-9 underline-offset-4 aria-pressed:underline"
            :aria-pressed="position === 100"
            @click="move(100)"
          >
            {{ t('byDomain') }}
          </button>
        </div>
        <div v-else class="h-9" aria-hidden="true" />
        <figcaption aria-live="polite" class="mt-2 text-center text-sm text-muted">
          {{ t(status) }}
        </figcaption>
      </figure>
    </Teleport>
  </div>
</template>
<i18n lang="json">
{
  "es": {
    "title": "Fig. 01 / Reembolsos parciales",
    "expand": "Ampliar despiece",
    "close": "Cerrar",
    "byLayer": "Por capa",
    "byDomain": "Por dominio",
    "slider": "Reagrupar los archivos por dominio",
    "layers": "El agente busca los reembolsos en tres carpetas.",
    "domains": "Los tres archivos de reembolso viven en billing/refunds/.",
    "moving": "Los mismos archivos cambian de carpeta.",
    "controller": "Controladores",
    "service": "Servicios",
    "model": "Modelos",
    "refunds": "Reembolsos",
    "invoices": "Facturas",
    "charges": "Cobros"
  },
  "en": {
    "title": "Fig. 01 / Partial refunds",
    "expand": "Enlarge diagram",
    "close": "Close",
    "byLayer": "By layer",
    "byDomain": "By domain",
    "slider": "Regroup files by domain",
    "layers": "The agent looks for refunds in three folders.",
    "domains": "All three refund files live in billing/refunds/.",
    "moving": "The same files move between folders.",
    "controller": "Controllers",
    "service": "Services",
    "model": "Models",
    "refunds": "Refunds",
    "invoices": "Invoices",
    "charges": "Charges"
  }
}
</i18n>
