<script setup>
/** Tombol terang/gelap. data-testid="theme-toggle" WAJIB dipertahankan (dipakai QA). */
import { Sun, Moon } from '@lucide/vue';
import { theme } from '../stores/theme.js';
import { t } from '../i18n/index.js';
</script>

<template>
	<button
		type="button"
		data-testid="theme-toggle"
		class="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-surface text-fg transition hover:bg-surface-2"
		:aria-label="theme.dark ? t('theme.toLight') : t('theme.toDark')"
		:title="theme.dark ? t('theme.toLight') : t('theme.toDark')"
		@click="theme.toggle()"
	>
		<Sun class="size-[18px] dark:hidden" aria-hidden="true" />
		<Moon class="hidden size-[18px] dark:block" aria-hidden="true" />
	</button>
</template>
