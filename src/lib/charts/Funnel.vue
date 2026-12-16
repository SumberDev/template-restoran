<script setup>
/** Corong bertahap: tiap langkah satu batang dengan persentase dari langkah pertama. */
import { computed } from 'vue';

const props = defineProps({
	/** @type {import('vue').PropType<{ label: string, value: number }[]>} */
	data: { type: Array, required: true },
	ariaLabel: { type: String, required: true }
});
const top = computed(() => props.data[0]?.value || 1);
</script>

<template>
	<ol class="grid grid-cols-1 gap-2" role="img" :aria-label="ariaLabel">
		<li v-for="(d, i) in data" :key="d.label" class="grid grid-cols-[minmax(0,6.5rem)_1fr_2.75rem] items-center gap-3 text-sm">
			<span class="truncate text-muted">{{ d.label }}</span>
			<span class="relative block h-8">
				<span class="absolute inset-y-0 left-0 flex items-center rounded-lg px-2.5" :style="{ width: `${Math.max(18, (d.value / top) * 100)}%`, background: `var(--chart-${(i % 4) + 1})` }">
					<span class="num text-xs font-bold text-[oklch(0.2_0.04_27)]">{{ d.value }}</span>
				</span>
			</span>
			<span class="num text-right text-xs text-muted">{{ Math.round((d.value / top) * 100) }}%</span>
		</li>
	</ol>
</template>
