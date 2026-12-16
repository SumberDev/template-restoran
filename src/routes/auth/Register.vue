<script setup>
import { computed, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { Mail, Store, MapPin, Armchair, User, Clock, ArrowLeft, ArrowRight } from '@lucide/vue';
import Button from '../../lib/components/Button.vue';
import Input from '../../lib/components/Input.vue';
import Checkbox from '../../lib/components/Checkbox.vue';
import { toast } from '../../lib/stores/toast.js';
import { t } from '../../lib/i18n/index.js';
import { link } from '../../lib/utils/paths.js';
import { useTitle } from '../../lib/utils/head.js';

useTitle(() => `${t('auth.reg.title')} · ${t('brand.name')}`);
const router = useRouter();

const step = ref(0);
const loading = ref(false);
const form = reactive({ name: '', city: '', tables: 12, owner: '', email: '', password: '', open: '10:00', close: '22:00', agree: false });
/** @type {Record<string, string>} */
const errors = reactive({});

const steps = computed(() => [t('auth.reg.step1'), t('auth.reg.step2'), t('auth.reg.step3')]);
const heading = computed(() => [t('auth.reg.h1'), t('auth.reg.h2'), t('auth.reg.h3')][step.value]);

function validate() {
	for (const k of Object.keys(errors)) delete errors[k];
	const req = (k) => {
		if (!String(form[k]).trim()) errors[k] = t('validation.required');
	};
	if (step.value === 0) {
		req('name');
		req('city');
		if (!(Number(form.tables) >= 1)) errors.tables = t('validation.positive');
	} else if (step.value === 1) {
		req('owner');
		if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = t('validation.email');
		if (form.password.length < 6) errors.password = t('validation.minPassword', { min: 6 });
	} else {
		req('open');
		req('close');
		if (form.open && form.close && form.close <= form.open) errors.close = t('auth.reg.timeOrder');
		if (!form.agree) errors.agree = t('auth.reg.agreeRequired');
	}
	return Object.keys(errors).length === 0;
}

async function next() {
	if (!validate()) return;
	if (step.value < 2) {
		step.value++;
		return;
	}
	loading.value = true;
	await new Promise((r) => setTimeout(r, 700));
	loading.value = false;
	toast.success(t('auth.reg.success', { name: form.name }));
	router.push('/dashboard');
}
function prev() {
	for (const k of Object.keys(errors)) delete errors[k];
	step.value = Math.max(0, step.value - 1);
}
</script>

<template>
	<!-- Indikator langkah: ombak, matahari terbit, matahari penuh -->
	<ol class="flex items-start" :aria-label="t('auth.reg.stepsLabel')">
		<template v-for="(label, i) in steps" :key="label">
			<li v-if="i > 0" class="mt-5 h-3 min-w-0 flex-1" aria-hidden="true">
				<svg viewBox="0 0 60 12" preserveAspectRatio="none" class="h-3 w-full" fill="none">
					<path
						d="M0 6c5 0 5-4 10-4s5 8 10 8 5-8 10-8 5 8 10 8 5-8 10-8 5 4 10 4"
						:stroke="i <= step ? 'var(--primary)' : 'var(--line)'"
						stroke-width="2.5"
						stroke-linecap="round"
						vector-effect="non-scaling-stroke"
					/>
				</svg>
			</li>
			<li class="flex w-16 shrink-0 flex-col items-center gap-1.5" :aria-current="i === step ? 'step' : undefined">
				<svg viewBox="0 0 44 44" class="size-12" fill="none" aria-hidden="true">
					<template v-if="i < step">
						<circle cx="22" cy="22" r="10" fill="var(--sun)" />
						<path d="M22 4v5M22 35v5M4 22h5M35 22h5M9.3 9.3l3.5 3.5M31.2 31.2l3.5 3.5M9.3 34.7l3.5-3.5M31.2 12.8l3.5-3.5" stroke="var(--sun)" stroke-width="2.5" stroke-linecap="round" />
						<path d="M17.5 22.5l3 3 6-6.5" stroke="oklch(0.3 0.06 60)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
					</template>
					<template v-else-if="i === step">
						<path d="M8 28a14 14 0 0 1 28 0Z" fill="var(--primary)" />
						<path d="M22 6v4M9.5 12l2.8 2.8M34.5 12l-2.8 2.8M3 24h3M38 24h3" stroke="var(--primary)" stroke-width="2.5" stroke-linecap="round" />
						<path d="M4 33c4 0 4 3 9 3s5-3 9-3 5 3 9 3 5-3 9-3" stroke="var(--primary)" stroke-width="2.5" stroke-linecap="round" />
					</template>
					<template v-else>
						<path d="M4 18c4 0 4 3 9 3s5-3 9-3 5 3 9 3 5-3 9-3" stroke="var(--muted)" stroke-width="2.5" stroke-linecap="round" />
						<path d="M4 29c4 0 4 3 9 3s5-3 9-3 5 3 9 3 5-3 9-3" stroke="var(--muted)" stroke-width="2.5" stroke-linecap="round" opacity=".6" />
					</template>
				</svg>
				<span :class="['max-w-full truncate text-xs', i === step ? 'font-bold text-fg' : 'text-muted']">{{ label }}</span>
			</li>
		</template>
	</ol>

	<h1 class="mt-5 font-display text-2xl font-extrabold tracking-tight text-fg">{{ heading }}</h1>

	<form class="mt-5 grid grid-cols-1 gap-4" novalidate @submit.prevent="next">
		<template v-if="step === 0">
			<Input v-model="form.name" :label="t('auth.reg.restaurant')" :placeholder="t('auth.reg.restaurantPh')" :icon="Store" autocomplete="organization" required :error="errors.name" />
			<Input v-model="form.city" :label="t('auth.reg.city')" :placeholder="t('auth.reg.cityPh')" :icon="MapPin" autocomplete="address-level2" required :error="errors.city" />
			<Input v-model="form.tables" :label="t('auth.reg.tables')" type="number" min="1" :icon="Armchair" required :error="errors.tables" />
		</template>
		<template v-else-if="step === 1">
			<Input v-model="form.owner" :label="t('auth.reg.owner')" :icon="User" autocomplete="name" required :error="errors.owner" />
			<Input v-model="form.email" :label="t('form.email')" type="email" :icon="Mail" autocomplete="email" required :error="errors.email" />
			<Input v-model="form.password" :label="t('form.password')" type="password" autocomplete="new-password" required :error="errors.password" />
		</template>
		<template v-else>
			<div class="grid grid-cols-2 gap-3">
				<Input v-model="form.open" :label="t('auth.reg.open')" type="time" :icon="Clock" required :error="errors.open" />
				<Input v-model="form.close" :label="t('auth.reg.close')" type="time" :icon="Clock" required :error="errors.close" />
			</div>
			<div>
				<Checkbox v-model="form.agree" :label="t('auth.reg.agree')" />
				<p v-if="errors.agree" class="mt-1 text-xs text-red-600 dark:text-red-400">{{ errors.agree }}</p>
			</div>
		</template>

		<div class="mt-1 flex gap-3">
			<Button v-if="step > 0" variant="outline" size="lg" class="shrink-0" :disabled="loading" @click="prev">
				<ArrowLeft class="size-4" aria-hidden="true" />
				{{ t('auth.reg.back') }}
			</Button>
			<Button type="submit" size="lg" class="flex-1" :loading="loading">
				{{ step < 2 ? t('auth.reg.next') : t('auth.reg.finish') }}
				<ArrowRight v-if="step < 2" class="size-4" aria-hidden="true" />
			</Button>
		</div>
	</form>

	<p class="mt-6 text-center text-sm text-muted">
		{{ t('auth.reg.haveAccount') }}
		<a :href="link('/login')" class="font-semibold text-primary underline-offset-2 hover:underline">{{ t('auth.reg.login') }}</a>
	</p>
</template>
