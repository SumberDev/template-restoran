<script setup>
/** Lokasi (peta SVG buatan), jam buka, dan form reservasi demo dengan validasi + toast. Penutup halaman: bukan blok CTA warna penuh. */
import { computed, reactive, ref } from 'vue';
import { MapPin, Phone, Car, MessageCircle, CheckCircle2 } from '@lucide/vue';
import Button from '../../lib/components/Button.vue';
import Input from '../../lib/components/Input.vue';
import Select from '../../lib/components/Select.vue';
import Textarea from '../../lib/components/Textarea.vue';
import Modal from '../../lib/components/Modal.vue';
import Wave from '../../lib/components/Wave.vue';
import { toast } from '../../lib/stores/toast.js';
import { t, tm, i18n } from '../../lib/i18n/index.js';
import { formatDate } from '../../lib/utils/format.js';

const hours = computed(() => tm('landing.visit.hours'));
const form = reactive({ name: '', phone: '', date: '2026-12-20', time: '19.00', guests: 4, note: '' });
const errors = reactive({});
const done = ref(null);
const waOpen = ref(false);
const times = ['11.00', '12.00', '13.00', '18.00', '19.00', '20.00', '21.00'].map((x) => ({ value: x, label: x }));

function submit() {
	for (const k of Object.keys(errors)) delete errors[k];
	if (!form.name.trim()) errors.name = t('validation.required');
	if (!/^08[\d-]{8,14}$/.test(form.phone.trim())) errors.phone = t('validation.phone');
	if (!form.date) errors.date = t('validation.required');
	if (!(Number(form.guests) > 0)) errors.guests = t('validation.positive');
	if (Object.keys(errors).length) return;
	done.value = { name: form.name.trim(), date: form.date, time: form.time, guests: Number(form.guests) };
	toast.success(t('landing.visit.sent', { name: done.value.name }));
}
function again() {
	done.value = null;
	form.name = form.phone = form.note = '';
}
</script>

<template>
	<section id="lokasi" class="relative scroll-mt-16 bg-page">
		<Wave class="absolute -top-8 text-page sm:-top-12" />
		<div class="mx-auto grid max-w-[78rem] grid-cols-1 gap-10 px-4 pt-16 pb-16 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:pt-24 lg:pb-24">
			<div class="min-w-0">
				<h2 class="font-display text-[2.25rem] leading-[1.02] font-extrabold sm:text-5xl">{{ t('landing.visit.title') }}</h2>
				<!-- peta buatan tangan -->
				<div class="mt-6 overflow-hidden rounded-[1.5rem] border border-line bg-surface-2">
					<svg viewBox="0 0 640 380" class="block h-auto w-full" role="img" :aria-label="t('landing.visit.mapLabel')">
						<rect width="640" height="380" fill="var(--surface-2)" />
						<path d="M0 0h640v96c-80 0-80 18-160 18s-80-18-160-18-80 18-160 18-80-18-160-18Z" fill="var(--sea)" />
						<path d="M0 0h640v70c-80 0-80 18-160 18s-80-18-160-18-80 18-160 18-80-18-160-18Z" fill="var(--sea)" opacity=".6" />
						<g stroke="var(--surface)" stroke-width="16" stroke-linecap="round" fill="none"><path d="M0 190h640M90 120v260M300 120v260M520 120v260M0 300h640" /></g>
						<g stroke="var(--line)" stroke-width="2" stroke-dasharray="8 8" fill="none"><path d="M0 190h640M300 120v260" /></g>
						<g fill="var(--line)"><rect x="110" y="140" width="170" height="36" rx="6" /><rect x="320" y="140" width="180" height="36" rx="6" /><rect x="110" y="212" width="170" height="70" rx="6" /><rect x="540" y="140" width="70" height="140" rx="6" /><rect x="320" y="320" width="180" height="44" rx="6" /></g>
						<rect x="320" y="212" width="180" height="70" rx="10" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="3" />
						<g transform="translate(410 214)"><path d="M0-46c-16 0-28 12-28 27 0 20 28 47 28 47s28-27 28-47c0-15-12-27-28-27Z" fill="var(--primary)" /><circle cy="-19" r="10" fill="var(--primary-fg)" /></g>
						<g class="fill-muted text-[13px]" font-family="var(--font-display)" font-weight="700"><text x="24" y="52">{{ t('landing.visit.sea') }}</text><text x="326" y="304" fill="currentColor">{{ t('landing.visit.road') }}</text><text x="120" y="262">{{ t('landing.visit.mapPort') }}</text></g>
					</svg>
				</div>
				<ul class="mt-6 grid grid-cols-1 gap-3 text-[0.9375rem] sm:grid-cols-2">
					<li class="flex gap-3"><MapPin class="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" /><span>{{ t('landing.visit.address') }}</span></li>
					<li class="flex gap-3"><Phone class="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" /><span class="num">{{ t('landing.visit.phone') }}</span></li>
					<li class="flex gap-3 sm:col-span-2"><Car class="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" /><span>{{ t('landing.visit.parking') }}</span></li>
				</ul>
				<dl class="mt-5 rounded-2xl border border-line bg-surface p-5">
					<div v-for="h in hours" :key="h.d" class="flex items-baseline gap-2 py-1.5 text-[0.9375rem]"><dt class="font-display font-bold">{{ h.d }}</dt><span class="leader" aria-hidden="true"></span><dd class="num font-semibold">{{ h.t }}</dd></div>
				</dl>
			</div>

			<div id="reservasi" class="scroll-mt-24 self-start">
				<div class="overflow-hidden rounded-[1.5rem] border border-line bg-surface shadow-[var(--shadow-card)]">
					<div class="bg-primary px-6 py-4 text-primary-fg"><h2 class="font-display text-2xl font-extrabold">{{ t('landing.visit.formTitle') }}</h2></div>
					<div v-if="done" class="p-6 sm:p-8">
						<CheckCircle2 class="size-10 text-green-800 dark:text-green-300" aria-hidden="true" />
						<p class="mt-3 font-display text-2xl font-extrabold">{{ t('landing.visit.doneTitle', { name: done.name }) }}</p>
						<p class="num mt-2 text-lg">{{ formatDate(done.date, 'full', i18n.intl) }}, {{ done.time }}, {{ t('landing.visit.guestsN', { n: done.guests }) }}</p>
						<p class="mt-3 text-sm text-muted">{{ t('landing.visit.doneNote') }}</p>
						<Button class="mt-6" variant="outline" @click="again">{{ t('landing.visit.again') }}</Button>
					</div>
					<form v-else class="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 sm:p-8" novalidate @submit.prevent="submit">
						<Input v-model="form.name" class="sm:col-span-2" :label="t('form.name')" required autocomplete="name" :error="errors.name" />
						<Input v-model="form.phone" class="sm:col-span-2" :label="t('form.phone')" type="tel" inputmode="tel" autocomplete="tel" placeholder="0812-0000-0000" required :error="errors.phone" />
						<Input v-model="form.date" :label="t('landing.visit.date')" type="date" required :error="errors.date" />
						<Select v-model="form.time" :label="t('landing.visit.time')" :options="times" />
						<Input v-model="form.guests" :label="t('landing.visit.guests')" type="number" min="1" max="40" required :error="errors.guests" />
						<Textarea v-model="form.note" class="sm:col-span-2" :label="t('landing.visit.note')" :rows="2" />
						<Button type="submit" size="lg" class="sm:col-span-2">{{ t('landing.visit.submit') }}</Button>
					</form>
				</div>
				<button type="button" class="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-line bg-surface px-4 font-display font-bold hover:bg-surface-2" @click="waOpen = true"><MessageCircle class="size-5 text-accent-ink" aria-hidden="true" />{{ t('landing.visit.wa') }}</button>
			</div>
		</div>

		<Modal v-model:open="waOpen" :title="t('landing.visit.waTitle')" size="sm">
			<p class="text-[0.9375rem]">{{ t('landing.visit.waText') }}</p>
			<p class="num mt-3 font-display text-2xl font-extrabold">{{ t('landing.visit.phone') }}</p>
			<template #footer><Button @click="waOpen = false">{{ t('action.close') }}</Button></template>
		</Modal>
	</section>
</template>
