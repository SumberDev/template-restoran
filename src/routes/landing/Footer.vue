<script setup>
/** Footer website restoran: alamat, kontak, jam, media sosial (teks), tautan Masuk staf, kredit kecil. */
import Logo from '../../lib/layout/Logo.vue';
import { t } from '../../lib/i18n/index.js';
import { link } from '../../lib/utils/paths.js';
</script>

<template>
	<footer class="bg-brand-side text-brand-side-fg">
		<div class="mx-auto grid max-w-[78rem] grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
			<div class="min-w-0"><Logo on-brand /><p class="mt-4 max-w-xs text-sm text-brand-side-fg">{{ t('landing.footer.tag') }}</p></div>
			<div class="text-sm"><p class="font-display text-base font-extrabold">{{ t('landing.footer.visit') }}</p><p class="mt-2 text-brand-side-fg">{{ t('landing.visit.address') }}</p></div>
			<div class="text-sm"><p class="font-display text-base font-extrabold">{{ t('landing.footer.contact') }}</p><p class="num mt-2 text-brand-side-fg">{{ t('landing.visit.phone') }}</p><p class="mt-1 text-brand-side-fg">{{ t('landing.footer.social') }}</p></div>
			<div class="text-sm"><p class="font-display text-base font-extrabold">{{ t('landing.footer.hours') }}</p><p class="num mt-2 text-brand-side-fg">{{ t('landing.footer.hoursText') }}</p></div>
		</div>
		<div class="border-t border-white/20">
			<div class="mx-auto flex max-w-[78rem] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-4 text-xs text-brand-side-fg sm:px-6">
				<p>{{ t('landing.footer.rights') }}</p>
				<p class="flex flex-wrap items-center gap-x-5">
					<a :href="link('/login')" class="inline-flex min-h-8 items-center underline-offset-4 hover:underline">{{ t('landing.footer.staff') }}</a>
					<a href="https://sumberdev.com" class="inline-flex min-h-8 items-center underline-offset-4 hover:underline" rel="noopener" target="_blank">{{ t('landing.footer.credit') }}</a>
				</p>
			</div>
		</div>
	</footer>
</template>
