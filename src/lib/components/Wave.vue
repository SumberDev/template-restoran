<script setup>
/** Pembatas ombak geometris antar-section. Warna = currentColor (isi dengan warna section SESUDAHNYA). */
defineProps({ flip: { type: Boolean, default: false }, variant: { type: Number, default: 1 } });
</script>

<template>
	<svg :class="['block h-8 w-full sm:h-12', flip ? 'rotate-180' : '']" viewBox="0 0 1440 64" preserveAspectRatio="none" fill="currentColor" aria-hidden="true">
		<path v-if="variant === 1" d="M0 40c60 0 60-24 120-24s60 24 120 24 60-24 120-24 60 24 120 24 60-24 120-24 60 24 120 24 60-24 120-24 60 24 120 24 60-24 120-24 60 24 120 24 60-24 120-24 60 24 120 24V64H0Z" />
		<path v-else d="M0 28c90 0 90 28 180 28s90-28 180-28 90 28 180 28 90-28 180-28 90 28 180 28 90-28 180-28 90 28 180 28 90-28 180-28V64H0Z" />
	</svg>
</template>
