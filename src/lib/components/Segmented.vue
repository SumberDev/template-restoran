<script setup>
/** Pilihan satu dari banyak berbentuk chip (pengganti Select untuk filter cepat). */
const model = defineModel({ type: [String, Number], default: '' });
defineProps({
	/** @type {import('vue').PropType<{ value: string|number, label: string, count?: number }[]>} */
	options: { type: Array, required: true },
	ariaLabel: { type: String, required: true }
});
</script>

<template>
	<div class="flex flex-wrap gap-1.5" role="group" :aria-label="ariaLabel">
		<button
			v-for="o in options"
			:key="o.value"
			type="button"
			:aria-pressed="model === o.value"
			:class="[
				'inline-flex h-10 items-center gap-1.5 rounded-full px-4 font-display text-sm font-bold transition',
				model === o.value ? 'btn-coral bg-primary text-primary-fg' : 'border border-line bg-surface text-fg hover:bg-surface-2'
			]"
			@click="model = o.value"
		>
			{{ o.label }}<span v-if="o.count !== undefined" class="num text-xs">{{ o.count }}</span>
		</button>
	</div>
</template>
