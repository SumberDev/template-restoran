<script setup>
/** Heatmap baris x kolom (hari x jam). Intensitas = campuran warna utama dengan permukaan. */
import { computed, ref } from 'vue';

const props = defineProps({
	/** @type {import('vue').PropType<string[]>} */
	rows: { type: Array, required: true },
	/** @type {import('vue').PropType<string[]>} */
	cols: { type: Array, required: true },
	/** @type {import('vue').PropType<number[][]>} */
	matrix: { type: Array, required: true },
	unit: { type: String, default: '' },
	ariaLabel: { type: String, required: true }
});
const max = computed(() => Math.max(1, ...props.matrix.flat()));
const min = computed(() => Math.min(...props.matrix.flat()));
const hover = ref(/** @type {{ r: number, c: number } | null} */ (null));
const shade = (v) => `color-mix(in oklab, var(--chart-1) ${Math.round(3 + ((v - min.value) / Math.max(1, max.value - min.value)) ** 1.5 * 97)}%, var(--surface-2))`;
</script>

<template>
	<div class="relative min-w-0" role="img" :aria-label="ariaLabel" @pointerleave="hover = null">
		<div class="grid min-w-0 gap-[3px]" :style="{ gridTemplateColumns: `1.6rem repeat(${cols.length}, minmax(0,1fr))` }">
			<span></span>
			<span v-for="c in cols" :key="c" class="num truncate text-center text-[10px] text-muted">{{ c }}</span>
			<template v-for="(r, ri) in rows" :key="r">
				<span class="flex items-center text-[11px] text-muted">{{ r }}</span>
				<span
					v-for="(c, ci) in cols"
					:key="c"
					class="aspect-square min-h-3 rounded-[4px] ring-1 ring-transparent transition hover:ring-fg/40"
					:style="{ background: shade(matrix[ri][ci]) }"
					:title="`${r}, ${c}: ${matrix[ri][ci]} ${unit}`"
					@pointerenter="hover = { r: ri, c: ci }"
				></span>
			</template>
		</div>
		<p v-if="hover" class="num mt-2 text-xs text-muted">{{ rows[hover.r] }}, {{ cols[hover.c] }}: <b class="font-semibold text-fg">{{ matrix[hover.r][hover.c] }}</b> {{ unit }}</p>
	</div>
</template>
