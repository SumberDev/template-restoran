<script setup>
import { ref } from 'vue';
import { Mail, MailCheck, ArrowLeft, KeyRound } from '@lucide/vue';
import Button from '../../lib/components/Button.vue';
import Input from '../../lib/components/Input.vue';
import { t } from '../../lib/i18n/index.js';
import { link } from '../../lib/utils/paths.js';
import { useTitle } from '../../lib/utils/head.js';

useTitle(() => `${t('auth.forgot.title')} · ${t('brand.name')}`);

const email = ref('');
const sent = ref(false);
const loading = ref(false);
const error = ref('');

async function submit() {
	error.value = /^\S+@\S+\.\S+$/.test(email.value) ? '' : t('validation.email');
	if (error.value) return;
	loading.value = true;
	await new Promise((r) => setTimeout(r, 600));
	loading.value = false;
	sent.value = true;
}
</script>

<template>
	<div v-if="sent" class="text-center">
		<span class="mx-auto grid size-14 place-items-center rounded-2xl bg-accent/20 text-accent-ink">
			<MailCheck class="size-7" aria-hidden="true" />
		</span>
		<h1 class="mt-4 font-display text-2xl font-extrabold tracking-tight text-fg">{{ t('auth.forgot.sentTitle') }}</h1>
		<p class="num mt-2 text-sm break-all text-muted" data-testid="sent-email">{{ email }}</p>
	</div>
	<div v-else>
		<h1 class="font-display text-2xl font-extrabold tracking-tight text-fg">{{ t('auth.forgot.title') }}</h1>
		<form class="mt-5 grid grid-cols-1 gap-4" novalidate @submit.prevent="submit">
			<Input v-model="email" :label="t('form.email')" type="email" :icon="Mail" autocomplete="email" required :error="error || undefined" />
			<Button type="submit" size="lg" block :loading="loading">{{ t('auth.forgot.submit') }}</Button>
		</form>
	</div>

	<div class="mt-5 flex items-start gap-3 rounded-2xl bg-surface-2 p-3.5 text-sm text-fg">
		<KeyRound class="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
		<span>{{ t('auth.forgot.staffNote') }}</span>
	</div>

	<a :href="link('/login')" class="mt-5 inline-flex min-h-10 w-full items-center justify-center gap-1.5 text-sm font-semibold text-muted hover:text-fg">
		<ArrowLeft class="size-4" aria-hidden="true" />
		{{ t('auth.forgot.back') }}
	</a>
</template>
