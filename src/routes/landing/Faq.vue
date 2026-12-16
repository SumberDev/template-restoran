<script setup>
/** Tanya jawab dari pelanggan, akordeon dengan tombol (tinggi animasi lewat grid-rows). */
import { computed, ref } from 'vue';
import { Plus } from '@lucide/vue';
import { t, tm } from '../../lib/i18n/index.js';

const faqs = computed(() => tm('landing.faq.items'));
const open = ref(0);
</script>

<template>
	<section id="tanya" class="scroll-mt-16 bg-surface">
		<div class="mx-auto grid max-w-5xl grid-cols-1 gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.6fr] lg:gap-14 lg:py-24">
			<div>
				<h2 class="font-display text-[2.25rem] leading-[1.02] font-extrabold sm:text-5xl">{{ t('landing.faq.title') }}</h2>
				<p class="mt-4 text-muted">{{ t('landing.faq.sub') }}</p>
			</div>
			<ul class="grid grid-cols-1 gap-2.5">
				<li v-for="(f, i) in faqs" :key="f.q" class="rounded-2xl border border-line bg-page">
					<h3>
						<button :id="`faq-b-${i}`" type="button" class="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-3 text-left font-display text-lg font-bold" :aria-expanded="open === i" :aria-controls="`faq-p-${i}`" @click="open = open === i ? -1 : i">
							<span>{{ f.q }}</span>
							<Plus :class="['size-5 shrink-0 text-primary transition-transform', open === i ? 'rotate-45' : '']" aria-hidden="true" />
						</button>
					</h3>
					<div :id="`faq-p-${i}`" role="region" :aria-labelledby="`faq-b-${i}`" :hidden="open !== i"><p class="px-5 pb-4 text-[0.9375rem] leading-relaxed text-muted">{{ f.a }}</p></div>
				</li>
			</ul>
		</div>
	</section>
</template>
