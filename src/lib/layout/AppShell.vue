<script setup>
/** Kerangka dashboard: sidebar warna brand + navbar + konten. Dipakai untuk rute meta.layout = 'dashboard'. */
import { onBeforeUnmount, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import Sidebar from './Sidebar.vue';
import Navbar from './Navbar.vue';
import { ui } from '../stores/ui.js';
import { t } from '../i18n/index.js';

const route = useRoute();
watch(() => route.fullPath, () => ui.closeMobile());

function onKey(e) {
	if (e.key === 'Escape' && ui.mobileOpen) ui.closeMobile();
}
onMounted(() => window.addEventListener('keydown', onKey));
onBeforeUnmount(() => window.removeEventListener('keydown', onKey));
</script>

<template>
	<a href="#main" class="sr-only z-[60] rounded-lg bg-primary text-primary-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-2">{{ t('a11y.skipToContent') }}</a>
	<div class="flex min-h-dvh bg-brand-side">
		<Sidebar />
		<div class="flex min-w-0 flex-1 flex-col bg-page lg:rounded-l-[2rem]">
			<Navbar />
			<main id="main" class="flex-1 px-4 pt-2 pb-10 sm:px-6 lg:px-8">
				<div class="mx-auto w-full max-w-[88rem]"><slot /></div>
			</main>
		</div>
	</div>
</template>
