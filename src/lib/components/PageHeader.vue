<script setup>
/** Judul halaman dashboard + aksi. Tanpa deskripsi (dashboard bersih). */
defineProps({ title: { type: String, required: true } });
</script>

<template>
	<div class="mb-5 flex flex-wrap items-center justify-between gap-3">
		<h1 class="min-w-0 font-display text-[1.75rem] leading-tight font-extrabold tracking-tight text-fg sm:text-[2rem]">{{ title }}</h1>
		<div v-if="$slots.actions" class="flex flex-wrap items-center gap-2"><slot name="actions" /></div>
	</div>
</template>
