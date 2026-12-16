<script setup>
/**
 * Kartu dengan pita header berwarna (motif Dapur Laguna).
 * <Card :title="t(kunci)" tone="coral|teal|sun|plain"><template #actions>...</template> isi </Card>
 */
defineProps({
	title: { type: String, default: undefined },
	/** @type {import('vue').PropType<'coral'|'teal'|'sun'|'plain'>} */
	tone: { type: String, default: 'plain' },
	padded: { type: Boolean, default: true }
});
const bands = {
	coral: 'bg-primary text-primary-fg',
	teal: 'bg-accent text-accent-fg',
	sun: 'bg-sun text-[oklch(0.26_0.05_60)]',
	plain: 'border-b border-line text-fg'
};
</script>

<template>
	<section class="flex min-w-0 flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-card)]">
		<header v-if="title || $slots.actions" :class="['flex min-h-12 flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2', bands[tone]]">
			<h2 v-if="title" class="min-w-0 truncate font-display text-[0.9375rem] font-extrabold tracking-tight">{{ title }}</h2>
			<div v-if="$slots.actions" class="flex shrink-0 items-center gap-2 text-sm"><slot name="actions" /></div>
		</header>
		<div :class="[padded ? 'p-4' : '', 'min-w-0 flex-1']"><slot /></div>
	</section>
</template>
