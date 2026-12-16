<script setup>
/** Petak ringkasan kecil untuk strip di atas halaman: label kecil, nilai, dan visual (slot default) berdampingan. */
defineProps({
	label: { type: String, required: true },
	value: { type: String, required: true },
	/** Teks kecil di bawah nilai, mis. delta atau satuan. */
	sub: { type: String, default: undefined },
	/** @type {import('vue').PropType<'up'|'down'|'flat'>} */
	trend: { type: String, default: 'flat' }
});
</script>

<template>
	<div class="flex min-w-0 items-center justify-between gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-4 shadow-[var(--shadow-card)]">
		<div class="min-w-0">
			<p class="truncate text-xs font-medium text-muted">{{ label }}</p>
			<p class="num mt-1 truncate font-display text-2xl leading-none font-extrabold text-fg">{{ value }}</p>
			<p v-if="sub" :class="['num mt-1.5 truncate text-xs font-semibold', trend === 'up' ? 'text-green-800 dark:text-green-300' : trend === 'down' ? 'text-red-800 dark:text-red-300' : 'text-muted']">{{ sub }}</p>
		</div>
		<div class="w-24 shrink-0 sm:w-28"><slot /></div>
	</div>
</template>
