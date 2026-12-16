<script setup>
/** <Badge tone="success">{{ t(kunci) }}</Badge> */
defineProps({
	/** @type {import('vue').PropType<'neutral'|'primary'|'accent'|'success'|'warning'|'danger'|'info'>} */
	tone: { type: String, default: 'neutral' },
	dot: { type: Boolean, default: true }
});

const tones = {
	neutral: 'bg-surface-2 text-muted',
	primary: 'bg-primary-soft text-primary-soft-fg',
	accent: 'bg-accent/20 text-accent-ink',
	success: 'bg-green-100 text-green-900 dark:bg-green-950/60 dark:text-green-300',
	warning: 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300',
	danger: 'bg-red-100 text-red-900 dark:bg-red-950/60 dark:text-red-300',
	info: 'bg-accent/20 text-accent-ink'
};
</script>

<template>
	<span :class="['inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap', tones[tone] ?? tones.neutral]">
		<span v-if="dot" class="size-1.5 rounded-full bg-current" aria-hidden="true"></span>
		<slot />
	</span>
</template>
