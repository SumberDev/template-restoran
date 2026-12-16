<script setup>
/** Tombol ID/EN. data-testid="lang-toggle" WAJIB dipertahankan (dipakai QA). */
import { i18n, t } from '../i18n/index.js';
</script>

<template>
	<button
		type="button"
		data-testid="lang-toggle"
		class="inline-flex h-10 min-w-10 shrink-0 items-center justify-center gap-1 rounded-xl border border-line bg-surface px-2 font-display text-sm font-extrabold tracking-wide text-fg transition hover:bg-surface-2"
		:aria-label="t('lang.switch')"
		:title="t('lang.switch')"
		@click="i18n.toggle()"
	>
		<span :class="i18n.locale === 'id' ? 'text-primary' : 'text-muted'">ID</span><span class="text-muted">/</span><span :class="i18n.locale === 'en' ? 'text-primary' : 'text-muted'">EN</span>
	</button>
</template>
