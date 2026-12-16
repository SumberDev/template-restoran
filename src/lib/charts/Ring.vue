<script setup>
/** Cincin progres / gauge. Isi tengah lewat slot default. */
import { computed } from 'vue';

const props = defineProps({
	/** 0 sampai 1 */
	value: { type: Number, required: true },
	size: { type: Number, default: 96 },
	stroke: { type: Number, default: 10 },
	color: { type: String, default: 'var(--chart-1)' },
	/** Busur setengah (gauge) */
	half: { type: Boolean, default: false },
	ariaLabel: { type: String, required: true }
});
const r = computed(() => (props.size - props.stroke) / 2);
const c = computed(() => 2 * Math.PI * r.value);
const arc = computed(() => (props.half ? c.value / 2 : c.value));
const v = computed(() => Math.min(1, Math.max(0, props.value)));
</script>

<template>
	<div class="relative shrink-0" :style="{ width: `${size}px`, height: `${half ? size / 2 + stroke : size}px` }">
		<svg :viewBox="`0 0 ${size} ${half ? size / 2 + stroke : size}`" class="size-full overflow-visible" role="img" :aria-label="ariaLabel">
			<g :transform="half ? `rotate(180 ${size / 2} ${size / 2})` : `rotate(-90 ${size / 2} ${size / 2})`">
				<circle :cx="size / 2" :cy="size / 2" :r="r" fill="none" stroke="var(--surface-2)" :stroke-width="stroke" stroke-linecap="round" :stroke-dasharray="`${arc} ${c}`" />
				<circle :cx="size / 2" :cy="size / 2" :r="r" fill="none" :stroke="color" :stroke-width="stroke" stroke-linecap="round" :stroke-dasharray="`${arc * v} ${c}`" />
			</g>
		</svg>
		<div class="absolute inset-0 grid place-content-center text-center" :class="half ? 'pt-6' : ''"><slot /></div>
	</div>
</template>
