<script setup>
/** Logo Dapur Laguna: matahari setengah lingkaran di atas ombak. */
import { t } from '../i18n/index.js';
import { link } from '../utils/paths.js';

defineProps({
	href: { type: String, default: () => link('/') },
	/** Tampilan di atas latar brand (sidebar): warna putih */
	onBrand: { type: Boolean, default: false },
	hideTextBelow: { type: Boolean, default: false }
});
</script>

<template>
	<a :href="href" :class="['flex min-w-0 items-center gap-2.5 font-display font-extrabold tracking-tight', onBrand ? 'text-brand-side-fg' : 'text-fg']">
		<span :class="['grid size-10 shrink-0 place-items-center rounded-[14px]', onBrand ? 'bg-white/15' : 'btn-coral bg-primary text-primary-fg']">
			<svg viewBox="0 0 32 32" class="size-7" fill="none" aria-hidden="true">
				<path d="M7 17a9 9 0 0 1 18 0Z" fill="currentColor" />
				<path d="M16 4.5v3M6.8 8.3l2.1 2.1M25.2 8.3l-2.1 2.1M3.5 15.5h3M25.5 15.5h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
				<path d="M3 21.5c2.2 0 2.2 1.8 4.4 1.8s2.2-1.8 4.4-1.8 2.2 1.8 4.4 1.8 2.2-1.8 4.4-1.8 2.2 1.8 4.4 1.8 2.2-1.8 4.4-1.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
				<path d="M3 26.5c2.2 0 2.2 1.8 4.4 1.8s2.2-1.8 4.4-1.8 2.2 1.8 4.4 1.8 2.2-1.8 4.4-1.8 2.2 1.8 4.4 1.8 2.2-1.8 4.4-1.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity=".55" />
			</svg>
		</span>
		<span :class="['truncate text-xl leading-none', hideTextBelow ? 'max-[430px]:sr-only' : '']">{{ t('brand.name') }}</span>
	</a>
</template>
