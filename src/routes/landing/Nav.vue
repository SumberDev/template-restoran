<script setup>
/** Navbar landing (website restoran untuk pelanggan). Menempel di atas, berisi toggle tema & bahasa, tombol reservasi, dan tautan kecil Masuk untuk staf. */
import { LogIn } from '@lucide/vue';
import Logo from '../../lib/layout/Logo.vue';
import ThemeToggle from '../../lib/layout/ThemeToggle.vue';
import LangToggle from '../../lib/layout/LangToggle.vue';
import Button from '../../lib/components/Button.vue';
import { t } from '../../lib/i18n/index.js';
import { link } from '../../lib/utils/paths.js';

const links = [
	['#menu', 'landing.nav.menu'],
	['#paket', 'landing.nav.paket'],
	['#cerita', 'landing.nav.cerita'],
	['#ulasan', 'landing.nav.ulasan'],
	['#lokasi', 'landing.nav.lokasi']
];
</script>

<template>
	<header class="sticky top-0 z-40 border-b border-line bg-page/90 backdrop-blur-md">
		<div class="mx-auto flex h-16 max-w-[88rem] items-center gap-2 px-3 sm:px-6 lg:px-8">
			<Logo hide-text-below />
			<nav class="mx-6 hidden items-center gap-1 lg:flex" :aria-label="t('landing.nav.label')">
				<a v-for="[href, key] in links" :key="href" :href="href" class="inline-flex h-10 items-center rounded-full px-4 font-display text-[0.9375rem] font-bold text-fg/80 hover:bg-surface-2 hover:text-fg">{{ t(key) }}</a>
			</nav>
			<div class="ml-auto flex items-center gap-1.5">
				<LangToggle />
				<ThemeToggle />
				<Button href="#reservasi" size="md" class="!px-4 sm:!px-5">{{ t('landing.nav.book') }}</Button>
				<a :href="link('/login')" class="inline-flex h-10 items-center gap-1.5 rounded-xl px-2 text-xs font-semibold text-muted hover:text-fg sm:px-3" :aria-label="t('landing.nav.staffLabel')">
					<LogIn class="size-4" aria-hidden="true" /><span class="hidden sm:inline">{{ t('landing.nav.login') }}</span>
				</a>
			</div>
		</div>
	</header>
</template>
