<script setup>
/** Halaman 404 (rute catch-all di src/router.js). */
import Button from '../lib/components/Button.vue';
import { t } from '../lib/i18n/index.js';
import { link } from '../lib/utils/paths.js';
import { useTitle } from '../lib/utils/head.js';

const status = 404;
useTitle(() => `${t('error.notFound')} · ${t('brand.name')}`);
</script>

<template>
	<main class="grid min-h-dvh place-items-center px-6 py-16 text-center">
		<div class="max-w-md">
			<p class="text-6xl font-extrabold tracking-tight text-primary tabular-nums">{{ status }}</p>
			<h1 class="mt-4 text-2xl font-bold text-fg">{{ t('error.notFound') }}</h1>
			<p class="mt-2 text-muted">{{ t('error.description') }}</p>
			<div class="mt-8 flex flex-wrap justify-center gap-3">
				<Button :href="link('/')">{{ t('error.home') }}</Button>
				<Button :href="link('/dashboard')" variant="outline">{{ t('nav.dashboard') }}</Button>
			</div>
		</div>
	</main>
</template>
