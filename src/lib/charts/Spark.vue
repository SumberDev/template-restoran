<script setup>
/** Garis mini tanpa sumbu untuk KPI dan tabel. */
import { computed, useId } from 'vue';

const props = defineProps({
	/** @type {import('vue').PropType<number[]>} */
	data: { type: Array, required: true },
	color: { type: String, default: 'var(--chart-1)' },
	height: { type: Number, default: 32 },
	ariaLabel: { type: String, default: undefined }
});
const W = 120;
const gid = useId();
const pts = computed(() => {
	const d = props.data;
	const min = Math.min(...d);
	const max = Math.max(...d);
	const span = max - min || 1;
	return d.map((v, i) => [(i / Math.max(1, d.length - 1)) * W, 3 + (1 - (v - min) / span) * (props.height - 6)]);
});
const line = computed(() => pts.value.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' '));
const area = computed(() => `${line.value} L${W},${props.height} L0,${props.height} Z`);
const last = computed(() => pts.value[pts.value.length - 1]);
</script>

<template>
	<svg :viewBox="`0 0 ${W} ${height}`" preserveAspectRatio="none" class="block h-8 w-full overflow-visible" :role="ariaLabel ? 'img' : undefined" :aria-label="ariaLabel" :aria-hidden="ariaLabel ? undefined : 'true'">
		<defs>
			<linearGradient :id="gid" x1="0" x2="0" y1="0" y2="1">
				<stop offset="0%" :stop-color="color" stop-opacity="0.3" />
				<stop offset="100%" :stop-color="color" stop-opacity="0" />
			</linearGradient>
		</defs>
		<path :d="area" :fill="`url(#${gid})`" />
		<path :d="line" fill="none" :stroke="color" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" />
		<circle v-if="last" :cx="last[0]" :cy="last[1]" r="2.5" :fill="color" />
	</svg>
</template>
