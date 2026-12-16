<script setup>
/** Peringkat batang horizontal: label kiri, batang, nilai kanan (rata kanan, tabular). */
import { computed } from 'vue';

const props = defineProps({
	/** @type {import('vue').PropType<{ label: string, value: number, hint?: string }[]>} */
	data: { type: Array, required: true },
	/** @type {import('vue').PropType<(v: number) => string>} */
	format: { type: Function, default: (v) => String(v) },
	color: { type: String, default: 'var(--chart-1)' },
	ariaLabel: { type: String, required: true }
});
const max = computed(() => Math.max(1, ...props.data.map((d) => d.value)));
</script>

<template>
	<ol class="grid grid-cols-1 gap-2.5" role="img" :aria-label="ariaLabel">
		<li v-for="(d, i) in data" :key="d.label" class="grid min-w-0 grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3 text-sm" :title="d.hint">
			<span class="truncate text-fg"><span class="num mr-1.5 text-xs text-muted">{{ i + 1 }}</span>{{ d.label }}</span>
			<span class="h-2.5 overflow-hidden rounded-full bg-surface-2"><span class="block h-full rounded-full" :style="{ width: `${(d.value / max) * 100}%`, background: i === 0 ? color : 'var(--chart-2)', opacity: i === 0 ? 1 : 0.85 - i * 0.07 }"></span></span>
			<span class="num min-w-10 text-right font-medium text-fg">{{ format(d.value) }}</span>
		</li>
	</ol>
</template>
