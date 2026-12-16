<script setup>
/** Batang vertikal mini. Batang terakhir (atau `highlight`) memakai warna utama. */
import { computed } from 'vue';

const props = defineProps({
	/** @type {import('vue').PropType<{ label: string, value: number }[]>} */
	data: { type: Array, required: true },
	height: { type: Number, default: 44 },
	highlight: { type: Number, default: -1 },
	color: { type: String, default: 'var(--chart-1)' },
	/** @type {import('vue').PropType<(v: number) => string>} */
	format: { type: Function, default: (v) => String(v) },
	ariaLabel: { type: String, required: true }
});
const max = computed(() => Math.max(1, ...props.data.map((d) => d.value)));
const hi = computed(() => (props.highlight >= 0 ? props.highlight : props.data.length - 1));
</script>

<template>
	<div class="flex items-end gap-1" :style="{ height: `${height}px` }" role="img" :aria-label="ariaLabel">
		<div v-for="(d, i) in data" :key="i" class="group relative flex h-full min-w-0 flex-1 items-end" :title="`${d.label}: ${format(d.value)}`">
			<div class="w-full rounded-t-[4px] transition-opacity" :style="{ height: `${Math.max(6, (d.value / max) * 100)}%`, background: i === hi ? color : 'var(--chart-4)', opacity: i === hi ? 1 : 0.55 }"></div>
		</div>
	</div>
</template>
