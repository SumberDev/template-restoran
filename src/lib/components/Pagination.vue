<script setup>
/** <Pagination v-model:page="page" :total="rows.length" :page-size="10" /> */
import { computed, watch } from 'vue';
import { ChevronLeft, ChevronRight } from '@lucide/vue';
import { t } from '../i18n/index.js';

const page = defineModel('page', { type: Number, default: 1 });
const props = defineProps({
	total: { type: Number, required: true },
	pageSize: { type: Number, default: 10 }
});

const pages = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)));
const from = computed(() => (props.total === 0 ? 0 : (page.value - 1) * props.pageSize + 1));
const to = computed(() => Math.min(props.total, page.value * props.pageSize));

/** Nomor halaman ringkas: 1 … 4 5 6 … 12 (key unik: angka atau 'gap-<i>'). */
const items = computed(() => {
	/** @type {{ key: string, page: number | null }[]} */
	const out = [];
	for (let p = 1; p <= pages.value; p++) {
		if (p === 1 || p === pages.value || Math.abs(p - page.value) <= 1) out.push({ key: `p${p}`, page: p });
		else if (out[out.length - 1]?.page !== null) out.push({ key: `gap${p}`, page: null });
	}
	return out;
});

watch(
	pages,
	(n) => {
		if (page.value > n) page.value = n;
	},
	{ immediate: true }
);
</script>

<template>
	<nav class="flex flex-wrap items-center justify-between gap-3" :aria-label="t('table.pagination')">
		<p class="text-sm text-muted">{{ t('table.showing', { from, to, total }) }}</p>
		<div class="flex items-center gap-1">
			<button
				type="button"
				class="grid size-10 place-items-center rounded-xl border border-line text-fg hover:bg-surface-2 disabled:opacity-40"
				:disabled="page <= 1"
				:aria-label="t('table.prev')"
				@click="page = Math.max(1, page - 1)"
			>
				<ChevronLeft class="size-4" aria-hidden="true" />
			</button>
			<template v-for="item in items" :key="item.key">
				<span v-if="item.page === null" class="hidden px-1 text-sm text-muted sm:inline">…</span>
				<button
					v-else
					type="button"
					:class="[
						'hidden h-10 min-w-10 rounded-xl px-2 text-sm font-medium tabular-nums sm:inline-block',
						item.page === page ? 'bg-primary text-primary-fg' : 'text-fg hover:bg-surface-2'
					]"
					:aria-current="item.page === page ? 'page' : undefined"
					@click="page = item.page"
				>
					{{ item.page }}
				</button>
			</template>
			<span class="px-2 text-sm text-muted tabular-nums sm:hidden">{{ page }} / {{ pages }}</span>
			<button
				type="button"
				class="grid size-10 place-items-center rounded-xl border border-line text-fg hover:bg-surface-2 disabled:opacity-40"
				:disabled="page >= pages"
				:aria-label="t('table.next')"
				@click="page = Math.min(pages, page + 1)"
			>
				<ChevronRight class="size-4" aria-hidden="true" />
			</button>
		</div>
	</nav>
</template>
