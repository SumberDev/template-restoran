<script setup>
/**
 * Grafik garis/area SVG ringan (tanpa library). Responsif lewat viewBox.
 * <LineChart :data="[{ label: 'Jan', value: 120 }, ...]" :format="formatRupiahShort" :aria-label="t(kunci)" />
 * Warna dari token: --primary (garis) dan --accent (seri kedua, opsional `compare`).
 */
import { computed, ref, useId } from 'vue';

const props = defineProps({
	/** @type {import('vue').PropType<{ label: string, value: number }[]>} */
	data: { type: Array, required: true },
	/** @type {import('vue').PropType<{ label: string, value: number }[]>} */
	compare: { type: Array, default: undefined },
	/** @type {import('vue').PropType<(v: number) => string>} */
	format: { type: Function, default: (v) => String(v) },
	height: { type: Number, default: 240 },
	ariaLabel: { type: String, required: true }
});

const W = 640;
const pad = { t: 16, r: 12, b: 28, l: 56 };
const fillId = `${useId()}-fill`;

const hover = ref(/** @type {number | null} */ (null));

const max = computed(() => {
	const all = [...props.data, ...(props.compare ?? [])].map((d) => d.value);
	const m = Math.max(1, ...all);
	const mag = 10 ** Math.floor(Math.log10(m));
	return Math.ceil((m * 1.1) / mag) * mag;
});
const innerW = W - pad.l - pad.r;
const innerH = computed(() => props.height - pad.t - pad.b);
/** @param {number} i @param {number} n */
const x = (i, n) => pad.l + (n <= 1 ? innerW / 2 : (i / (n - 1)) * innerW);
/** @param {number} v */
const y = (v) => pad.t + innerH.value - (v / max.value) * innerH.value;

/** @param {{ value: number }[]} series */
function path(series) {
	return series.map((d, i) => `${i ? 'L' : 'M'}${x(i, series.length).toFixed(1)},${y(d.value).toFixed(1)}`).join(' ');
}
const line = computed(() => path(props.data));
const comparePath = computed(() => (props.compare ? path(props.compare) : ''));
const area = computed(() => {
	const n = props.data.length;
	return `${line.value} L${x(n - 1, n).toFixed(1)},${pad.t + innerH.value} L${x(0, n).toFixed(1)},${pad.t + innerH.value} Z`;
});
const ticks = computed(() => [0, 0.25, 0.5, 0.75, 1].map((f) => f * max.value));
const labels = computed(() =>
	props.data
		.map((d, i) => ({ ...d, i }))
		.filter((d) => props.data.length <= 12 || d.i % Math.ceil(props.data.length / 12) === 0)
);

/** @param {PointerEvent} e */
function onMove(e) {
	const svg = /** @type {SVGSVGElement} */ (e.currentTarget);
	const rect = svg.getBoundingClientRect();
	const px = ((e.clientX - rect.left) / rect.width) * W;
	const i = Math.round(((px - pad.l) / innerW) * (props.data.length - 1));
	hover.value = Math.min(props.data.length - 1, Math.max(0, i));
}
</script>

<template>
	<div class="relative">
		<svg
			:viewBox="`0 0 ${W} ${height}`"
			class="h-auto w-full overflow-visible select-none"
			role="img"
			:aria-label="ariaLabel"
			@pointermove="onMove"
			@pointerleave="hover = null"
		>
			<defs>
				<linearGradient :id="fillId" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0%" stop-color="var(--primary)" stop-opacity="0.28" />
					<stop offset="100%" stop-color="var(--primary)" stop-opacity="0" />
				</linearGradient>
			</defs>
			<g v-for="(tick, i) in ticks" :key="i">
				<line :x1="pad.l" :x2="W - pad.r" :y1="y(tick)" :y2="y(tick)" stroke="var(--line)" :stroke-dasharray="tick === 0 ? '' : '3 4'" />
				<text :x="pad.l - 8" :y="y(tick)" dy="0.32em" text-anchor="end" class="fill-muted text-[11px]">{{ format(tick) }}</text>
			</g>
			<text v-for="d in labels" :key="d.i" :x="x(d.i, data.length)" :y="height - 8" text-anchor="middle" class="fill-muted text-[11px]">
				{{ d.label }}
			</text>
			<path :d="area" :fill="`url(#${fillId})`" />
			<path v-if="compare" :d="comparePath" fill="none" stroke="var(--accent)" stroke-width="2" stroke-dasharray="5 5" stroke-linecap="round" />
			<path :d="line" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
			<template v-if="hover != null">
				<line :x1="x(hover, data.length)" :x2="x(hover, data.length)" :y1="pad.t" :y2="pad.t + innerH" stroke="var(--muted)" stroke-opacity="0.4" />
				<circle :cx="x(hover, data.length)" :cy="y(data[hover].value)" r="5" fill="var(--surface)" stroke="var(--primary)" stroke-width="2.5" />
			</template>
		</svg>
		<div
			v-if="hover != null"
			class="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs shadow-md"
			:style="{ left: `${(x(hover, data.length) / W) * 100}%` }"
		>
			<p class="text-muted">{{ data[hover].label }}</p>
			<p class="font-semibold text-fg tabular-nums">{{ format(data[hover].value) }}</p>
			<p v-if="compare?.[hover]" class="text-muted tabular-nums">{{ format(compare[hover].value) }}</p>
		</div>
	</div>
</template>
