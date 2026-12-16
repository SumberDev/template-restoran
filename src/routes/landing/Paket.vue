<script setup>
/** Paket makan bersama: tiga nota dengan ukuran berbeda (bukan tiga kartu harga sejajar). */
import { computed } from 'vue';
import { Users } from '@lucide/vue';
import Button from '../../lib/components/Button.vue';
import Wave from '../../lib/components/Wave.vue';
import { t, tm } from '../../lib/i18n/index.js';
import { formatRupiah } from '../../lib/utils/format.js';

const pakets = computed(() => tm('landing.paket.items'));
const spans = ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-12'];
const tones = ['bg-primary text-primary-fg', 'bg-surface text-fg', 'bg-sun text-[oklch(0.24_0.05_60)]'];
</script>

<template>
	<section id="paket" class="relative scroll-mt-16 bg-page">
		<Wave class="absolute -top-8 text-page sm:-top-12" variant="2" />
		<div class="mx-auto max-w-6xl px-4 pt-14 pb-16 sm:px-6 sm:pt-20 lg:pb-24">
			<div class="flex flex-wrap items-end justify-between gap-4">
				<h2 class="max-w-xl font-display text-[2.25rem] leading-[1.02] font-extrabold sm:text-5xl">{{ t('landing.paket.title') }}</h2>
				<p class="max-w-sm text-sm text-muted">{{ t('landing.paket.note') }}</p>
			</div>
			<div class="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
				<article v-for="(p, i) in pakets" :key="p.n" :class="['relative flex min-w-0 flex-col overflow-hidden rounded-[1.5rem] border border-line p-6 shadow-[var(--shadow-card)] sm:p-8', spans[i], tones[i]]">
					<div class="flex items-start justify-between gap-3">
						<h3 :class="['font-display font-extrabold', i === 0 ? 'text-3xl sm:text-4xl' : 'text-2xl']">{{ p.n }}</h3>
						<span class="inline-flex items-center gap-1.5 rounded-full bg-black/10 px-3 py-1 text-xs font-bold whitespace-nowrap dark:bg-white/10"><Users class="size-3.5" aria-hidden="true" />{{ p.who }}</span>
					</div>
					<ul :class="['mt-5 grid grid-cols-1', i === 0 ? 'gap-3.5 text-lg sm:text-xl' : 'gap-2.5 text-[0.9375rem]', i === 2 ? 'lg:grid-cols-2 lg:gap-x-10' : '']">
						<li v-for="l in p.lines" :key="l" class="flex items-baseline gap-2"><span class="min-w-0">{{ l }}</span><span class="leader !border-current/50" aria-hidden="true"></span></li>
					</ul>
					<svg v-if="i === 0" class="pointer-events-none absolute -right-6 bottom-16 hidden w-64 opacity-[0.14] sm:block" viewBox="0 0 200 120" fill="currentColor" aria-hidden="true"><path d="M30 100a70 70 0 0 1 140 0Z" /><path d="M0 108c25 0 25 12 50 12s25-12 50-12 25 12 50 12 25-12 50-12v12H0Z" opacity=".7" /></svg>
					<div class="mt-auto flex flex-wrap items-end justify-between gap-3 pt-7">
						<p class="num font-display text-3xl font-extrabold sm:text-4xl">{{ formatRupiah(p.p) }}</p>
						<Button href="#reservasi" :variant="i === 0 ? 'secondary' : i === 1 ? 'primary' : 'outline'" class="!bg-surface !text-fg">{{ t('landing.paket.book') }}</Button>
					</div>
				</article>
			</div>
		</div>
	</section>
</template>
