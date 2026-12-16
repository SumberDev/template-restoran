<script setup>
/**
 * Tata letak auth "pantai": langit, matahari setengah lingkaran di cakrawala, ombak berlapis,
 * dan kartu tiket terpusat dengan pita header koral. Dipakai untuk rute dengan meta.layout = 'auth'.
 */
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { ArrowLeft, Ticket } from '@lucide/vue';
import Logo from '../../lib/layout/Logo.vue';
import ThemeToggle from '../../lib/layout/ThemeToggle.vue';
import LangToggle from '../../lib/layout/LangToggle.vue';
import { t } from '../../lib/i18n/index.js';
import { link } from '../../lib/utils/paths.js';

const route = useRoute();
const band = computed(() => {
	const map = {
		login: t('auth.band.login'),
		register: t('auth.band.register'),
		'forgot-password': t('auth.band.forgot')
	};
	return map[String(route.name)] ?? t('auth.band.login');
});
</script>

<template>
	<div class="relative isolate flex min-h-dvh flex-col overflow-hidden bg-[linear-gradient(to_bottom,var(--sky-1),var(--sky-2))]">
		<!-- Matahari dan ombak -->
		<div class="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
			<div class="absolute bottom-24 left-1/2 aspect-[2/1] w-[min(64rem,190vw)] -translate-x-1/2 rounded-t-full bg-sun/25 dark:bg-sun/15"></div>
			<div class="absolute bottom-24 left-1/2 aspect-[2/1] w-[min(44rem,140vw)] -translate-x-1/2 rounded-t-full bg-sun/45 dark:bg-sun/25"></div>
			<div class="absolute bottom-24 left-1/2 aspect-[2/1] w-[min(26rem,86vw)] -translate-x-1/2 rounded-t-full bg-sun dark:opacity-80"></div>
			<svg class="absolute inset-x-0 bottom-0 h-56 w-full" viewBox="0 0 1440 224" preserveAspectRatio="none">
				<path class="fill-[var(--sea)]" d="M0 70c120 30 240 30 360 0s240-30 360 0 240 30 360 0 240-30 360 0v154H0Z" />
				<path class="fill-[color-mix(in_oklab,var(--accent)_45%,var(--sea))]" d="M0 110c120-30 240-30 360 0s240 30 360 0 240-30 360 0 240 30 360 0v114H0Z" />
				<path class="fill-[color-mix(in_oklab,var(--accent)_70%,var(--sea))]" d="M0 150c120 28 240 28 360 0s240-28 360 0 240 28 360 0 240-28 360 0v74H0Z" />
				<path class="fill-[color-mix(in_oklab,var(--primary)_55%,var(--sky-2))]" d="M0 188c120-20 240-20 360 0s240 20 360 0 240-20 360 0 240 20 360 0v36H0Z" />
			</svg>
		</div>

		<header class="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 py-4 sm:px-8">
			<Logo />
			<div class="flex items-center gap-2">
				<a
					:href="link('/')"
					class="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-surface px-2.5 text-sm font-medium text-fg transition hover:bg-surface-2 max-sm:w-10 max-sm:justify-center max-sm:px-0"
				>
					<ArrowLeft class="size-4" aria-hidden="true" />
					<span class="max-sm:sr-only">{{ t('auth.back') }}</span>
				</a>
				<LangToggle />
				<ThemeToggle />
			</div>
		</header>

		<main id="main" class="mx-auto flex w-full max-w-[28rem] flex-1 flex-col justify-center px-4 pt-2 pb-10">
			<div class="overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-card)]">
				<div class="flex items-center justify-between gap-3 bg-primary px-5 py-3 text-primary-fg">
					<p class="flex min-w-0 items-center gap-2 font-display text-sm font-extrabold tracking-wide uppercase">
						<Ticket class="size-4 shrink-0" aria-hidden="true" />
						<span class="truncate">{{ band }}</span>
					</p>
					<span class="num shrink-0 font-display text-xs font-bold opacity-90" data-i18n-ignore>&#8470; 0015</span>
				</div>
				<div class="mx-5 border-t-2 border-dashed border-line"></div>
				<div class="p-5 sm:p-6"><slot /></div>
			</div>
			<p class="mx-auto mt-4 w-fit max-w-full rounded-full bg-surface/90 px-3.5 py-1.5 text-center text-xs text-muted shadow-[var(--shadow-card)]">{{ t('auth.demoNote') }}</p>
		</main>
	</div>
</template>
