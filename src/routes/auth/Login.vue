<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { Mail, Crown, Banknote, ConciergeBell, ChefHat, ArrowLeftRight, Delete, X } from '@lucide/vue';
import Button from '../../lib/components/Button.vue';
import Input from '../../lib/components/Input.vue';
import { toast } from '../../lib/stores/toast.js';
import { t } from '../../lib/i18n/index.js';
import { link } from '../../lib/utils/paths.js';
import { useTitle } from '../../lib/utils/head.js';

useTitle(() => `${t('auth.login.title')} · ${t('brand.name')}`);
const router = useRouter();

const roles = computed(() => [
	{ id: 'owner', icon: Crown, name: t('auth.role.owner'), desc: t('auth.role.ownerDesc') },
	{ id: 'cashier', icon: Banknote, name: t('auth.role.cashier'), desc: t('auth.role.cashierDesc') },
	{ id: 'waiter', icon: ConciergeBell, name: t('auth.role.waiter'), desc: t('auth.role.waiterDesc') },
	{ id: 'cook', icon: ChefHat, name: t('auth.role.cook'), desc: t('auth.role.cookDesc') }
]);
const role = ref(/** @type {string | null} */ (null));
const current = computed(() => roles.value.find((r) => r.id === role.value));

const email = ref('lanny@dapurlaguna.id');
const password = ref('rahasia123');
const loading = ref(false);
/** @type {Record<string, string>} */
const errors = reactive({});

const pin = ref('');
const PIN_LEN = 6;
const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

function pick(id) {
	role.value = id;
	pin.value = '';
	for (const k of Object.keys(errors)) delete errors[k];
}
function reset() {
	role.value = null;
	pin.value = '';
	loading.value = false;
}

async function finish() {
	loading.value = true;
	await new Promise((r) => setTimeout(r, 600));
	loading.value = false;
	toast.success(t('auth.login.success', { role: current.value?.name ?? '' }));
	router.push('/dashboard');
}

async function submitOwner() {
	for (const k of Object.keys(errors)) delete errors[k];
	if (!/^\S+@\S+\.\S+$/.test(email.value)) errors.email = t('validation.email');
	if (password.value.length < 6) errors.password = t('validation.minPassword', { min: 6 });
	if (Object.keys(errors).length) return;
	await finish();
}

function press(d) {
	if (loading.value || pin.value.length >= PIN_LEN) return;
	pin.value += d;
}
const back = () => {
	if (!loading.value) pin.value = pin.value.slice(0, -1);
};
const clear = () => {
	if (!loading.value) pin.value = '';
};
function onKey(e) {
	if (role.value === 'owner' || !role.value) return;
	if (/^\d$/.test(e.key)) press(e.key);
	else if (e.key === 'Backspace') back();
}
watch(pin, (v) => {
	if (v.length === PIN_LEN) finish();
});
</script>

<template>
	<!-- Langkah 1: pilih peran -->
	<div v-if="!current">
		<h1 class="font-display text-2xl font-extrabold tracking-tight text-fg">{{ t('auth.login.title') }}</h1>
		<p class="mt-1 text-sm font-medium text-muted">{{ t('auth.login.pickRole') }}</p>
		<ul class="mt-5 grid grid-cols-2 gap-3">
			<li v-for="r in roles" :key="r.id" class="flex">
				<button
					type="button"
					:data-testid="`role-${r.id}`"
					class="group flex min-h-32 w-full flex-col items-start gap-2 rounded-2xl border border-line bg-surface-2 p-3.5 text-left transition hover:-translate-y-0.5 hover:border-primary hover:bg-primary-soft focus-visible:border-primary"
					@click="pick(r.id)"
				>
					<span class="grid size-10 place-items-center rounded-xl bg-primary text-primary-fg">
						<component :is="r.icon" class="size-5" aria-hidden="true" />
					</span>
					<span class="font-display text-base leading-tight font-extrabold text-fg">{{ r.name }}</span>
					<span class="text-xs leading-snug text-muted group-hover:text-primary-soft-fg">{{ r.desc }}</span>
				</button>
			</li>
		</ul>
		<p class="mt-6 text-center text-sm text-muted">
			{{ t('auth.login.noAccount') }}
			<a :href="link('/register')" class="font-semibold text-primary underline-offset-2 hover:underline">{{ t('auth.login.register') }}</a>
		</p>
	</div>

	<!-- Langkah 2 -->
	<div v-else @keydown="onKey">
		<div class="flex items-center justify-between gap-3">
			<div class="flex min-w-0 items-center gap-3">
				<span class="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-primary-fg">
					<component :is="current.icon" class="size-5" aria-hidden="true" />
				</span>
				<div class="min-w-0">
					<h1 class="truncate font-display text-xl leading-tight font-extrabold tracking-tight text-fg">{{ current.name }}</h1>
					<p class="truncate text-xs text-muted">{{ role === 'owner' ? t('auth.login.ownerHint') : t('auth.login.pinHint') }}</p>
				</div>
			</div>
			<Button variant="outline" size="sm" data-testid="change-role" @click="reset">
				<ArrowLeftRight class="size-4" aria-hidden="true" />
				{{ t('auth.login.change') }}
			</Button>
		</div>

		<form v-if="role === 'owner'" class="mt-6 grid grid-cols-1 gap-4" novalidate @submit.prevent="submitOwner">
			<Input v-model="email" :label="t('form.email')" type="email" :icon="Mail" autocomplete="email" required :error="errors.email" />
			<Input v-model="password" :label="t('form.password')" type="password" autocomplete="current-password" required :error="errors.password" />
			<div class="text-right">
				<a :href="link('/forgot-password')" class="text-sm font-semibold text-primary underline-offset-2 hover:underline">{{ t('auth.login.forgot') }}</a>
			</div>
			<Button type="submit" size="lg" block :loading="loading">{{ t('auth.login.submit') }}</Button>
		</form>

		<div v-else class="mt-6">
			<div class="flex justify-center gap-3" role="img" :aria-label="t('auth.pin.filled', { n: pin.length, total: PIN_LEN })">
				<span
					v-for="i in PIN_LEN"
					:key="i"
					:class="['size-4 rounded-full border-2 transition', i <= pin.length ? 'border-primary bg-primary scale-110' : 'border-line bg-surface-2']"
				></span>
			</div>
			<p class="mt-3 h-5 text-center text-sm font-medium text-muted" aria-live="polite">{{ loading ? t('auth.pin.checking') : t('auth.pin.label') }}</p>
			<div class="mx-auto mt-3 grid max-w-72 grid-cols-3 gap-2.5">
				<button
					v-for="k in keys"
					:key="k"
					type="button"
					:disabled="loading"
					:aria-label="t('auth.pin.key', { n: k })"
					class="num h-14 rounded-2xl border border-line bg-surface-2 font-display text-xl font-extrabold text-fg transition hover:bg-primary-soft active:translate-y-px disabled:opacity-50"
					@click="press(k)"
				>{{ k }}</button>
				<button
					type="button"
					:disabled="loading"
					:aria-label="t('auth.pin.clear')"
					class="grid h-14 place-items-center rounded-2xl border border-line bg-surface text-muted transition hover:bg-surface-2 hover:text-fg disabled:opacity-50"
					@click="clear"
				><X class="size-5" aria-hidden="true" /></button>
				<button
					type="button"
					:disabled="loading"
					:aria-label="t('auth.pin.key', { n: 0 })"
					class="num h-14 rounded-2xl border border-line bg-surface-2 font-display text-xl font-extrabold text-fg transition hover:bg-primary-soft active:translate-y-px disabled:opacity-50"
					@click="press('0')"
				>0</button>
				<button
					type="button"
					:disabled="loading"
					:aria-label="t('auth.pin.delete')"
					class="grid h-14 place-items-center rounded-2xl border border-line bg-surface text-muted transition hover:bg-surface-2 hover:text-fg disabled:opacity-50"
					@click="back"
				><Delete class="size-5" aria-hidden="true" /></button>
			</div>
			<p class="mt-4 text-center text-xs text-muted">{{ t('auth.login.pinForgot') }}</p>
		</div>
	</div>
</template>
