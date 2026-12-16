<script setup>
/** Ulasan pelanggan: satu catatan bergulir (bukan tiga kartu sejajar), ditulis seperti kertas catatan di samping foto meja. */
import { computed, ref } from 'vue';
import { ChevronLeft, ChevronRight } from '@lucide/vue';
import Photo from '../../lib/components/Photo.vue';
import { t, tm } from '../../lib/i18n/index.js';

const items = computed(() => tm('landing.reviews.items'));
const i = ref(0);
const cur = computed(() => items.value[i.value] ?? items.value[0]);
const go = (d) => (i.value = (i.value + d + items.value.length) % items.value.length);
</script>

<template>
	<section id="ulasan" class="scroll-mt-16 overflow-hidden bg-page">
		<div class="mx-auto grid max-w-5xl grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-[16rem_1fr] md:gap-14 lg:py-24">
			<div class="mx-auto w-full max-w-[14rem] md:max-w-none">
				<div class="aspect-[3/4] -rotate-2 overflow-hidden rounded-[1.5rem] border-[6px] border-surface shadow-[var(--shadow-card)]"><Photo name="foto-10" :alt="t('landing.photo.lilin')" :width="853" :height="1280" sizes="256px" /></div>
			</div>
			<div class="min-w-0">
				<h2 class="font-display text-[2rem] leading-none font-extrabold sm:text-4xl">{{ t('landing.reviews.title') }}</h2>
				<figure :key="i" class="relative mt-6 rotate-[0.6deg] rounded-xl border-2 border-dashed border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8" aria-live="polite">
					<span class="absolute -top-3 left-8 h-6 w-20 -rotate-3 rounded-sm bg-sun/80" aria-hidden="true"></span>
					<blockquote class="font-display text-[1.375rem] leading-snug font-bold text-fg sm:text-[1.75rem]">{{ cur.q }}</blockquote>
					<figcaption class="mt-5 text-sm text-muted"><span class="font-bold text-fg">{{ cur.n }}</span>, {{ cur.c }}</figcaption>
				</figure>
				<div class="mt-5 flex items-center gap-3">
					<button type="button" class="grid size-11 place-items-center rounded-full border border-line bg-surface hover:bg-surface-2" :aria-label="t('landing.reviews.prev')" @click="go(-1)"><ChevronLeft class="size-5" aria-hidden="true" /></button>
					<button type="button" class="grid size-11 place-items-center rounded-full border border-line bg-surface hover:bg-surface-2" :aria-label="t('landing.reviews.next')" @click="go(1)"><ChevronRight class="size-5" aria-hidden="true" /></button>
					<span class="num text-sm text-muted">{{ i + 1 }} / {{ items.length }}</span>
				</div>
			</div>
		</div>
	</section>
</template>
