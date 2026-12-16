<script setup>
/** Batang bertumpuk per hari dengan sumbu, legenda, dan tooltip. */
import { computed, ref } from 'vue';

const props = defineProps({
	/** @type {import('vue').PropType<{ label: string, parts: number[] }[]>} */
	data: { type: Array, required: true },
	/** @type {import('vue').PropType<{ label: string, color: string }[]>} */
	series: { type: Array, required: true },
	/** @type {import('vue').PropType<(v: number) => string>} */
	format: { type: Function, default: (v) => String(v) },
	height: { type: Number, default: 200 },
	ariaLabel: { type: String, required: true }
});
const W = 560;
const pad = { t: 10, r: 6, b: 24, l: 44 };
const hover = ref(/** @type {number | null} */ (null));
const totals = computed(() => props.data.map((d) => d.parts.reduce((a, b) => a + b, 0)));
const max = computed(() => {
	const m = Math.max(1, ...totals.value);
	const mag = 10 ** Math.floor(Math.log10(m));
	return Math.ceil((m * 1.05) / mag) * mag;
});
const iw = W - pad.l - pad.r;
const ih = computed(() => props.height - pad.t - pad.b);
const bw = computed(() => (iw / props.data.length) * 0.62);
const cx = (i) => pad.l + (iw / props.data.length) * (i + 0.5);
const y = (v) => pad.t + ih.value - (v / max.value) * ih.value;
const ticks = computed(() => [0, 0.5, 1].map((f) => f * max.value));
const bars = computed(() =>
	props.data.map((d, i) => {
		let acc = 0;
		return d.parts.map((p, k) => {
			const y1 = y(acc + p);
			const h = y(acc) - y1;
			acc += p;
			return { k, x: cx(i) - bw.value / 2, y: y1, h: Math.max(0, h - 1), p };
		});
	})
);
</script>

<template>
	<div class="relative">
		<svg :viewBox="`0 0 ${W} ${height}`" class="h-auto w-full overflow-visible select-none" role="img" :aria-label="ariaLabel" @pointerleave="hover = null">
			<g v-for="tk in ticks" :key="tk">
				<line :x1="pad.l" :x2="W - pad.r" :y1="y(tk)" :y2="y(tk)" stroke="var(--line)" :stroke-dasharray="tk === 0 ? '' : '3 4'" />
				<text :x="pad.l - 6" :y="y(tk)" dy="0.32em" text-anchor="end" class="fill-muted text-[10px]">{{ format(tk) }}</text>
			</g>
			<g v-for="(d, i) in data" :key="d.label" @pointerenter="hover = i" @pointermove="hover = i">
				<rect :x="cx(i) - iw / data.length / 2" :y="pad.t" :width="iw / data.length" :height="ih" fill="transparent" />
				<rect v-for="b in bars[i]" :key="b.k" :x="b.x" :y="b.y" :width="bw" :height="b.h" :rx="b.k === series.length - 1 ? 4 : 1.5" :fill="series[b.k].color" :opacity="hover === null || hover === i ? 1 : 0.45" />
				<text :x="cx(i)" :y="height - 6" text-anchor="middle" class="fill-muted text-[10px]">{{ d.label }}</text>
			</g>
		</svg>
		<div v-if="hover !== null" class="pointer-events-none absolute top-0 z-10 w-40 -translate-x-1/2 rounded-lg border border-line bg-surface px-2.5 py-2 text-xs shadow-md" :style="{ left: `${Math.min(86, Math.max(14, (cx(hover) / W) * 100))}%` }">
			<p class="mb-1 font-semibold text-fg">{{ data[hover].label }}</p>
			<p v-for="(s, k) in series" :key="s.label" class="flex items-center justify-between gap-2 text-muted">
				<span class="flex min-w-0 items-center gap-1.5"><span class="size-2 shrink-0 rounded-full" :style="{ background: s.color }"></span><span class="truncate">{{ s.label }}</span></span>
				<span class="num text-fg">{{ format(data[hover].parts[k]) }}</span>
			</p>
		</div>
		<ul class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
			<li v-for="s in series" :key="s.label" class="flex items-center gap-1.5"><span class="size-2.5 rounded-sm" :style="{ background: s.color }"></span>{{ s.label }}</li>
		</ul>
	</div>
</template>
