<script setup>
/** Landing = website Dapur Laguna untuk pelanggan. Urutan: panggung 3D imersif, papan menu, paket, cerita, ulasan, tanya jawab, lokasi + reservasi. */
import Nav from './landing/Nav.vue';
import Stage from './landing/Stage.vue';
import MenuBoard from './landing/MenuBoard.vue';
import Paket from './landing/Paket.vue';
import Cerita from './landing/Cerita.vue';
import Ulasan from './landing/Ulasan.vue';
import Faq from './landing/Faq.vue';
import Visit from './landing/Visit.vue';
import Footer from './landing/Footer.vue';
import { t } from '../lib/i18n/index.js';
import { useTitle } from '../lib/utils/head.js';

useTitle(() => `${t('brand.name')}: ${t('landing.title')}`);
</script>

<template>
	<a href="#menu" class="sr-only z-[60] rounded-lg bg-primary text-primary-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-2">{{ t('a11y.skipToContent') }}</a>
	<Nav />
	<main>
		<Stage />
		<MenuBoard />
		<Paket />
		<Cerita />
		<Ulasan />
		<Faq />
		<Visit />
	</main>
	<Footer />
</template>
