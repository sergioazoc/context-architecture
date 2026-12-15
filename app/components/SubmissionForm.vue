<script setup lang="ts">
const { t, locale } = useI18n({ useScope: 'local' })
const endpoint = computed(() => `/api/adoption?lang=${locale.value}`)
const state = ref<'idle' | 'pending' | 'sent' | 'error' | 'limit'>('idle')
async function submit(event: SubmitEvent) {
  if (state.value === 'pending') return
  const form = event.currentTarget as HTMLFormElement
  const body = new URLSearchParams()
  new FormData(form).forEach((value, key) => body.set(key, String(value)))
  state.value = 'pending'
  try {
    const response = await fetch(endpoint.value, {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(15000),
    })
    state.value =
      response.status === 429
        ? 'limit'
        : response.ok && response.headers.get('content-type')?.startsWith('text/plain')
          ? 'sent'
          : 'error'
  } catch {
    state.value = 'error'
  }
}
</script>
<template>
  <div class="max-w-xl border-t border-default pt-5 text-sm">
    <form
      v-if="state !== 'sent'"
      method="post"
      :action="endpoint"
      class="grid gap-4"
      @submit.prevent="submit"
    >
      <input type="hidden" name="locale" :value="locale" />
      <input hidden tabindex="-1" autocomplete="off" name="fax" aria-hidden="true" />
      <label class="grid gap-2 font-mono text-xs"
        >{{ t('company')
        }}<UInput
          size="lg"
          class="font-serif"
          name="company"
          required
          maxlength="120"
          autocomplete="organization"
      /></label>
      <label class="grid gap-2 font-mono text-xs"
        >{{ t('website')
        }}<UInput
          size="lg"
          class="font-serif"
          name="website"
          type="url"
          pattern="https://.+"
          placeholder="https://"
          required
          maxlength="500"
          autocomplete="url"
      /></label>
      <label class="grid gap-2 font-mono text-xs"
        >{{ t('example')
        }}<UTextarea
          size="lg"
          class="font-serif"
          name="example"
          required
          maxlength="1500"
          :rows="4"
      /></label>
      <label class="grid gap-2 font-mono text-xs"
        >{{ t('email')
        }}<UInput
          size="lg"
          class="font-serif"
          name="email"
          type="email"
          autocomplete="email"
          maxlength="254"
          required
      /></label>
      <label class="flex items-start gap-2"
        ><input
          class="mt-1 size-4 shrink-0 accent-primary"
          type="checkbox"
          name="consent"
          value="yes"
          required
        />{{ t('adoption') }}</label
      >
      <UButton
        class="justify-self-start font-mono text-xs"
        size="lg"
        type="submit"
        color="neutral"
        :loading="state === 'pending'"
        >{{ t('send') }}</UButton
      >
    </form>
    <p
      role="status"
      class="font-medium"
      :class="{ 'mt-3': state === 'error' || state === 'limit' }"
    >
      {{
        state === 'sent' ? t('received') : state === 'error' || state === 'limit' ? t(state) : ''
      }}
    </p>
  </div>
</template>
<i18n lang="json">
{
  "en": {
    "company": "Company",
    "website": "Public website (https://)",
    "example": "What changed in the repository?",
    "email": "Email",
    "adoption": "I can speak for this company and agree to be contacted to confirm the listing.",
    "send": "Submit for review",
    "received": "Submission received for review. Nothing has been published.",
    "error": "Could not save your submission. Check the fields and try again.",
    "limit": "Too many attempts. Try again in a minute."
  },
  "es": {
    "company": "Empresa",
    "website": "Sitio público (https://)",
    "example": "¿Qué cambió en el repositorio?",
    "email": "Correo electrónico",
    "adoption": "Puedo representar a esta empresa y acepto que me contacten para confirmar la publicación.",
    "send": "Enviar a revisión",
    "received": "Caso recibido para revisión. Todavía no se ha publicado nada.",
    "error": "No se pudo guardar el envío. Revisa los datos e inténtalo de nuevo.",
    "limit": "Demasiados intentos. Vuelve a probar en un minuto."
  }
}
</i18n>
