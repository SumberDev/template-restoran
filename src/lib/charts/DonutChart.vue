<script setup>
/**
 * Donat SVG + legenda. <DonutChart :data="[{ label: t(kunci), value: 40 }]" :center-label="t(kunci)" :aria-label="t(kunci)" />
 * Warna default diambil dari skala primer & aksen (bukan biru/ungu).
 */
import { computed } from 'vue';

const props = defineProps({
	/** @type {import('vue').PropType<{ label: string, value: number, color?: string }[]>} */
	data: { type: Array, required: true },
	centerLabel: { type: String, default: undefined },
	centerValue: { type: String, default: undefined },
	/** @type {import('vue').PropType<(v: number) => string>} */
	format: { type: Function, default: (v) => String(v) },
	ariaLabel: { type: String, required: true }
});

const palette = [
	'var(--color-primary-500)',
	'var(--color-accent-400)',
	'var(--color-primary-300)',
	'var(--color-accent-600)',
	'var(--color-primary-800)',
	'var(--muted)'
];
const R = 60;
const C = 2 * Math.PI * R;
const total = computed(() => props.data.reduce((s, d) => s + d.value, 0) || 1);
const segments = computed(() => {
	let acc = 0;
	return props.data.map((d, i) => {
		const len = (d.value / total.value) * C;
		const seg = { ...d, i, color: d.color ?? palette[i % palette.length], len, offset: acc };
		acc += len;
		return seg;
	});
});
</script>

<template>
	<div class="flex min-w-0 flex-col items-center gap-5 sm:flex-row xl:flex-col 2xl:flex-row">
		<div class="relative size-40 shrink-0">
			<svg viewBox="0 0 160 160" class="size-full -rotate-90" role="img" :aria-label="ariaLabel">
				<circle cx="80" cy="80" :r="R" fill="none" stroke="var(--surface-2)" stroke-width="18" />
				<circle
					v-for="s in segments"
					:key="s.i"
					cx="80"
					cy="80"
					:r="R"
					fill="none"
					:stroke="s.color"
					stroke-width="18"
					:stroke-dasharray="`${Math.max(0, s.len - 2)} ${C}`"
					:stroke-dashoffset="-s.offset"
				/>
			</svg>
			<div v-if="centerLabel || centerValue" class="absolute inset-0 grid place-content-center text-center">
				<p v-if="centerValue" class="text-xl font-bold text-fg tabular-nums">{{ centerValue }}</p>
				<p v-if="centerLabel" class="text-xs text-muted">{{ centerLabel }}</p>
			</div>
		</div>
		<ul class="grid w-full min-w-0 grid-cols-1 gap-2 text-sm sm:flex-1">
			<li v-for="s in segments" :key="s.i" class="flex items-center justify-between gap-3">
				<span class="flex min-w-0 items-center gap-2">
					<span class="size-2.5 shrink-0 rounded-full" :style="{ background: s.color }"></span>
					<span class="truncate text-fg">{{ s.label }}</span>
				</span>
				<span class="text-muted tabular-nums">{{ format(s.value) }}</span>
			</li>
		</ul>
	</div>
</template>
