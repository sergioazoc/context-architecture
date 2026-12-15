<script setup lang="ts">
const { n } = defineProps<{ n: number }>()
const { t } = useI18n({ useScope: 'local' })
const id = useId()
const mounted = useMounted()
const changed = ref(false)
const hatch = `url(#lines-${id})`
const examples = [
  ['AGENTS.md', 'billing/refunds/AGENTS.md'],
  ['money/internal/round.ts', 'money/index.ts'],
  ['billing/refunds/', 'canRefund(payment, amount)'],
  ['package.json', 'pnpm test:refunds'],
  ['refund-limit.md', 'refunds.test.ts + AGENTS.md'],
  ['let amount = 3000', 'const amount = 3000'],
  ['7000 + 3000 = 10000', '7000 + 4000 > 10000'],
  ['refunds.ts', '- refunds.test.ts'],
]
const code = computed(() => examples[n - 2]?.[Number(changed.value)])
</script>
<template>
  <figure
    class="mb-6 grid max-w-3xl items-center gap-x-6 border-y border-dashed border-default py-4 sm:ms-10 sm:grid-cols-[42%_1fr]"
  >
    <svg
      aria-hidden="true"
      viewBox="0 0 300 148"
      class="mx-auto w-full max-w-xs stroke-current font-mono text-primary"
      fill="none"
      stroke-width="1.2"
    >
      <defs>
        <pattern :id="'lines-' + id" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" fill="var(--ca-paper)" stroke="none" />
          <path d="M0 4L4 0" stroke-width=".7" />
        </pattern>
        <g :id="'plate-' + id">
          <path d="M0 0l24 18h76v6H24L0 6Z" :fill="hatch" />
          <path d="M0 0h76l24 18H24Z" fill="var(--ca-paper)" />
          <path d="M17 6h44m-38 5h30" opacity=".65" />
          <ellipse cx="82" cy="12" rx="3" ry="2" />
        </g>
      </defs>
      <path
        d="M7 12h10m-5-5v10M283 136h10m-5-5v10M7 136h10m-5-5v10M283 12h10m-5-5v10"
        stroke-width=".7"
      />
      <g v-if="n === 2">
        <path d="M40 41v68h156M40 70h58" stroke-dasharray="4 3" />
        <use :href="'#plate-' + id" x="69" y="58" />
        <use :href="'#plate-' + id" x="155" y="99" />
        <g
          class="motion-safe:transition-transform motion-safe:duration-700"
          :style="{ transform: changed ? 'translate(144px,64px)' : 'translate(20px,19px)' }"
        >
          <path d="M0 0h72l24 18H24Z" :fill="hatch" />
        </g>
      </g>
      <g v-else-if="n === 3">
        <path d="M149 13h102l31 23v96H180l-31-23Z" stroke-dasharray="3 3" />
        <use :href="'#plate-' + id" x="169" y="32" />
        <use :href="'#plate-' + id" x="133" y="93" />
        <use :href="'#plate-' + id" x="15" y="60" />
        <path d="M102 72h25l44-28h24m-5-5 5 5-5 5" :opacity="changed ? 0.15 : 1" />
        <path
          d="M102 72h25v32h23m-5-5 5 5-5 5"
          :opacity="changed ? 1 : 0.15"
          stroke-width="2"
          class="transition-opacity duration-500"
        />
      </g>
      <g v-else-if="n === 4">
        <use v-for="y in [30, 62, 94]" :key="y" :href="'#plate-' + id" x="29" :y="y" />
        <path d="M97 66l96-44M97 86l96 40" stroke-dasharray="3 3" />
        <circle cx="92" cy="76" r="12" />
        <circle cx="215" cy="74" r="56" fill="var(--ca-paper)" />
        <g class="transition-opacity duration-500" :opacity="changed ? 1 : 0.15">
          <path d="M178 51h74m-65 12h41m-41 12h57m-57 12h48m-57 12h21" stroke-width="3" />
          <path d="M179 60v29" stroke-dasharray="2 2" />
        </g>
      </g>
      <g v-else-if="n === 5">
        <use :href="'#plate-' + id" x="19" y="61" />
        <path d="M106 73h46V32h49m-49 41h49m-49 0v41h49" stroke-dasharray="4 3" />
        <g
          v-for="y in [22, 63, 104]"
          :key="y"
          :opacity="y === 104 && !changed ? 0.15 : 1"
          class="transition-opacity duration-500"
        >
          <rect x="187" :y="y" width="78" height="21" fill="var(--ca-paper)" />
          <path :d="`M195 ${y + 5}l6 5-6 5m10 0h9m5-5h36`" />
        </g>
      </g>
      <g v-else-if="n === 6">
        <path d="M110 77h44V31h65m-65 46h65m-65 0v40h65" stroke-dasharray="3 3" />
        <path
          d="M48 35h44l18 18v63H48Zm44 0v18h18M59 67h40M59 80h32M59 93h40"
          :opacity="changed ? 0.18 : 1"
          class="transition-opacity duration-500"
        />
        <use
          v-for="y in [18, 62, 106]"
          :key="y"
          :href="'#plate-' + id"
          class="motion-safe:transition-transform motion-safe:duration-700"
          :style="{
            transform: changed ? `translate(174px,${y}px)` : 'translate(57px,63px)',
            opacity: changed ? 1 : 0,
          }"
        />
      </g>
      <g v-else-if="n === 7">
        <path d="M28 41h244M28 106h244M150 22v105" stroke-dasharray="3 3" />
        <path d="M123 23h54v102h-54V90h26V57h-26Z" :fill="hatch" />
        <g
          class="motion-safe:transition-transform motion-safe:duration-700"
          :style="{ transform: changed ? 'translateX(151px)' : 'translateX(0)' }"
        >
          <rect
            x="40"
            :y="changed ? 60 : 50"
            width="82"
            :height="changed ? 27 : 47"
            fill="var(--ca-paper)"
          />
          <text x="81" y="78" text-anchor="middle" stroke="none" fill="currentColor">
            {{ changed ? 'const' : 'let' }}
          </text>
        </g>
      </g>
      <g v-else-if="n === 8">
        <path v-for="i in 12" :key="i" :d="`M${i * 22} 87v10`" />
        <rect x="22" y="54" width="154" height="33" :fill="hatch" />
        <rect
          x="176"
          y="54"
          :width="changed ? 88 : 66"
          height="33"
          class="fill-primary/20 transition-all duration-500"
        />
        <path d="M242 23v86M22 46V35h220" stroke-dasharray="3 3" />
        <text x="242" y="124" stroke="none" text-anchor="middle" fill="currentColor">10 000</text>
      </g>
      <g v-else>
        <path d="M27 74h247" stroke-dasharray="4 3" />
        <use :href="'#plate-' + id" x="171" y="62" />
        <path
          d="M137 29l16 11v84l-16-11Z"
          :fill="hatch"
          class="motion-safe:transition-transform motion-safe:duration-500"
          :style="{ transform: changed ? 'translateY(0)' : 'translateY(-60px)' }"
        />
        <use
          :href="'#plate-' + id"
          class="motion-safe:transition-transform motion-safe:duration-500"
          :style="{ transform: changed ? 'translate(31px,62px)' : 'translate(159px,48px)' }"
        />
      </g>
    </svg>
    <figcaption class="text-sm">
      <div aria-live="polite">
        <code class="font-mono text-xs break-all text-primary">{{ code }}</code>
        <p class="my-2 leading-relaxed">{{ t('p' + n + (changed ? 'After' : 'Before')) }}</p>
      </div>
      <button
        v-if="mounted"
        type="button"
        class="min-h-9 font-mono text-xs text-primary underline underline-offset-4"
        @click="changed = !changed"
      >
        {{ changed ? t('reset') : t('p' + n + 'Action') }}
      </button>
    </figcaption>
  </figure>
</template>
<i18n lang="json">
{
  "es": {
    "reset": "Volver al inicio",
    "p2Before": "La regla de devoluciones está en la raíz. También la leen los agentes que trabajan en facturas.",
    "p2Action": "Mover la regla",
    "p2After": "La regla queda junto al código que limita una devolución.",
    "p3Before": "El cálculo de devoluciones importa una función interna de money.",
    "p3Action": "Usar la API pública",
    "p3After": "El import pasa por la entrada pública de money. El módulo puede reorganizar sus archivos internos.",
    "p4Before": "El directorio ubica la operación en el sistema de cobros.",
    "p4Action": "Acercar al código",
    "p4After": "La firma identifica la decisión y los dos datos que necesita.",
    "p5Before": "El agente encuentra los scripts del proyecto en el manifiesto.",
    "p5Action": "Listar los scripts",
    "p5After": "El comando para verificar devoluciones sale del mismo archivo que lo define.",
    "p6Before": "La spec fija el máximo que se puede devolver.",
    "p6Action": "Implementar la spec",
    "p6After": "El cálculo queda en el código, el límite en un test y el comando en AGENTS.md. Se elimina la spec.",
    "p7Before": "El monto nunca se reasigna. La regla prefer-const de lint señala la declaración.",
    "p7Action": "Aplicar la corrección",
    "p7After": "El monto se declara con const. La misma regla detectará la próxima infracción.",
    "p8Before": "Ya se devolvieron 7 000 centavos. La solicitud de 3 000 deja el saldo en cero.",
    "p8Action": "Probar con 4 000",
    "p8After": "La solicitud excede el saldo en 1 000. El test falla si el sistema la acepta.",
    "p9Before": "El agente puede modificar el cálculo de devoluciones.",
    "p9Action": "Intentar borrar el test",
    "p9After": "Los permisos del agente bloquean el borrado. Una persona debe revisar el cambio al test."
  },
  "en": {
    "reset": "Reset",
    "p2Before": "The refund rule lives at the root. Agents working on invoices also read it.",
    "p2Action": "Move the rule",
    "p2After": "The rule now sits beside the code that limits a refund.",
    "p3Before": "The refund calculation imports an internal function from money.",
    "p3Action": "Use the public API",
    "p3After": "The import goes through the public entry point. The money module can reorganize its internal files.",
    "p4Before": "The directory places the operation in the billing system.",
    "p4Action": "Zoom into the code",
    "p4After": "The signature names the decision and both inputs it needs.",
    "p5Before": "The agent finds project scripts in the manifest.",
    "p5Action": "List scripts",
    "p5After": "The command for checking refunds comes from the file that defines it.",
    "p6Before": "The spec sets the maximum refund.",
    "p6Action": "Implement the spec",
    "p6After": "The calculation lives in code, the limit in a test and the command in AGENTS.md. The spec is removed.",
    "p7Before": "The amount is never reassigned. The prefer-const lint rule flags the declaration.",
    "p7Action": "Apply the fix",
    "p7After": "The amount is declared with const. The same rule catches the next violation.",
    "p8Before": "The customer already got 7,000 cents back. A request for 3,000 leaves a zero balance.",
    "p8Action": "Try 4,000",
    "p8After": "The request exceeds the balance by 1,000. The test fails if the system accepts it.",
    "p9Before": "The agent can edit the refund calculation.",
    "p9Action": "Try deleting the test",
    "p9After": "Agent permissions block deletion. A person must review the change to the test."
  }
}
</i18n>
