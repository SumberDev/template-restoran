<script setup>
/** Breadcrumb otomatis dari URL + NAV_LABELS. Bisa juga diisi manual lewat prop `items`. */
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { ChevronRight } from '@lucide/vue';
import { t } from '../i18n/index.js';
import { link } from '../utils/paths.js';
import { NAV_LABELS } from '../config/nav.js';

const props = defineProps({
	/** @type {import('vue').PropType<{ href?: string, label: string }[]>} */
	items: { type: Array, default: undefined }
});
const route = useRoute();

const crumbs = computed(() => {
	if (props.items) return props.items;
	const parts = route.path.split('/').filter(Boolean);
	/** @type {{ href?: string, label: string }[]} */
	const out = [];
	let acc = '';
	for (const part of parts) {
		acc += `/${part}`;
		const key = NAV_LABELS[acc];
		out.push({ href: link(acc), label: key ? t(key) : part });
	}
	return out;
});
</script>

<template>
	<nav :aria-label="t('a11y.breadcrumb')" class="min-w-0">
		<ol class="flex min-w-0 items-center gap-1 text-sm">
			<li v-for="(c, i) in crumbs" :key="i" :class="['flex min-w-0 items-center gap-1', i < crumbs.length - 1 ? 'hidden sm:flex' : '']">
				<ChevronRight v-if="i > 0" class="hidden size-3.5 shrink-0 text-muted sm:block" aria-hidden="true" />
				<span v-if="i === crumbs.length - 1" class="truncate font-semibold text-fg" aria-current="page">{{ c.label }}</span>
				<a v-else :href="c.href" class="truncate text-muted hover:text-fg">{{ c.label }}</a>
			</li>
		</ol>
	</nav>
</template>
