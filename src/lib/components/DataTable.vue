<script setup>
/**
 * Tabel data dengan cari, urut, dan paginasi (sisi klien).
 *
 * <DataTable
 *   :rows="orders"
 *   :columns="[
 *     { key: 'id', label: t(kunci), sortable: true },
 *     { key: 'total', label: t(kunci), sortable: true, align: 'right' },
 *     { key: 'city', label: t(kunci), hideBelow: 'md' }
 *   ]"
 *   :search-keys="['id', 'customer']"
 * >
 *   <template #cell="{ row, col }"> render khusus per kolom </template>
 *   <template #toolbar> filter tambahan </template>
 *   <template #actions="{ row }"> tombol per baris </template>
 * </DataTable>
 *
 * Tanpa slot #cell, isi sel = row[col.key]. Kolom pakai computed(() => [...]) supaya label ikut berganti bahasa.
 * Tabel melebar di dalam wadahnya sendiri (overflow-x-auto), halaman tidak ikut melebar.
 */
import { computed, ref, useSlots } from 'vue';
import { Search, ArrowUp, ArrowDown, ChevronsUpDown, Inbox } from '@lucide/vue';
import Pagination from './Pagination.vue';
import { t } from '../i18n/index.js';

/** @typedef {{ key: string, label: string, sortable?: boolean, align?: 'left'|'right'|'center', hideBelow?: 'sm'|'md'|'lg', class?: string }} Column */

const props = defineProps({
	rows: { type: Array, required: true },
	/** @type {import('vue').PropType<Column[]>} */
	columns: { type: Array, required: true },
	/** @type {import('vue').PropType<string[]>} */
	searchKeys: { type: Array, default: () => [] },
	pageSize: { type: Number, default: 10 },
	searchPlaceholder: { type: String, default: undefined },
	emptyText: { type: String, default: undefined },
	rowKey: { type: String, default: 'id' }
});
const slots = useSlots();

const query = ref('');
const page = ref(1);
const sortKey = ref(/** @type {string | null} */ (null));
const sortDir = ref(/** @type {1 | -1} */ (1));

const filtered = computed(() => {
	const q = query.value.trim().toLowerCase();
	if (!q || props.searchKeys.length === 0) return props.rows;
	return props.rows.filter((r) => props.searchKeys.some((k) => String(r[k] ?? '').toLowerCase().includes(q)));
});

const sorted = computed(() => {
	if (!sortKey.value) return filtered.value;
	const key = sortKey.value;
	const dir = sortDir.value;
	return [...filtered.value].sort((a, b) => {
		const x = a[key];
		const y = b[key];
		if (typeof x === 'number' && typeof y === 'number') return (x - y) * dir;
		return String(x ?? '').localeCompare(String(y ?? ''), 'id') * dir;
	});
});

const visible = computed(() => sorted.value.slice((page.value - 1) * props.pageSize, page.value * props.pageSize));

/** @param {string} key */
function sortBy(key) {
	if (sortKey.value === key) sortDir.value = sortDir.value === 1 ? -1 : 1;
	else {
		sortKey.value = key;
		sortDir.value = 1;
	}
}

const hide = { sm: 'hidden sm:table-cell', md: 'hidden md:table-cell', lg: 'hidden lg:table-cell' };
const alignCls = { left: 'text-left', right: 'text-right', center: 'text-center' };
/** @param {Column} col */
const colCls = (col) => `${col.hideBelow ? hide[col.hideBelow] : ''} ${alignCls[col.align ?? 'left']} ${col.class ?? ''}`;
const hasActions = computed(() => !!slots.actions);
</script>

<template>
	<div class="flex flex-col gap-4">
		<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
			<div v-if="searchKeys.length" class="relative w-full sm:max-w-xs">
				<Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
				<input
					v-model="query"
					type="search"
					:placeholder="searchPlaceholder ?? t('table.search')"
					:aria-label="searchPlaceholder ?? t('table.search')"
					class="h-11 w-full rounded-2xl border border-line bg-surface pr-3 pl-9 text-sm text-fg placeholder:text-muted/70 outline-none focus:border-primary focus:ring-4 focus:ring-primary/15"
					@input="page = 1"
				/>
			</div>
			<div v-if="$slots.toolbar" class="flex flex-wrap items-center gap-2"><slot name="toolbar" /></div>
		</div>

		<div class="relative overflow-x-auto rounded-2xl border border-line bg-surface">
			<table class="w-full min-w-[40rem] border-collapse text-sm">
				<thead>
					<tr class="border-b border-line bg-surface-2 font-display text-[0.8125rem] font-bold text-muted">
						<th
							v-for="col in columns"
							:key="col.key"
							scope="col"
							:class="['px-4 py-3 font-bold whitespace-nowrap first:pl-5 last:pr-5', colCls(col)]"
							:aria-sort="sortKey === col.key ? (sortDir === 1 ? 'ascending' : 'descending') : undefined"
						>
							<button
								v-if="col.sortable"
								type="button"
								class="-my-2 inline-flex min-h-9 items-center gap-1 hover:text-fg"
								@click="sortBy(col.key)"
							>
								{{ col.label }}
								<template v-if="sortKey === col.key">
									<ArrowUp v-if="sortDir === 1" class="size-3.5" aria-hidden="true" />
									<ArrowDown v-else class="size-3.5" aria-hidden="true" />
								</template>
								<ChevronsUpDown v-else class="size-3.5 opacity-50" aria-hidden="true" />
							</button>
							<template v-else>{{ col.label }}</template>
						</th>
						<th v-if="hasActions" scope="col" class="px-4 py-3 pr-5 text-right">
							<span class="sr-only">{{ t('table.actions') }}</span>
						</th>
					</tr>
				</thead>
				<tbody>
					<tr v-for="row in visible" :key="row[rowKey]" class="border-b border-line last:border-b-0 hover:bg-primary-soft/40">
						<td v-for="col in columns" :key="col.key" :class="['px-4 py-3 align-middle first:pl-5 last:pr-5', colCls(col)]">
							<slot name="cell" :row="row" :col="col">{{ row[col.key] }}</slot>
						</td>
						<td v-if="hasActions" class="px-4 py-2 pr-5 text-right whitespace-nowrap"><slot name="actions" :row="row" /></td>
					</tr>
					<tr v-if="visible.length === 0">
						<td :colspan="columns.length + (hasActions ? 1 : 0)" class="px-5 py-12 text-center">
							<Inbox class="mx-auto mb-2 size-8 text-muted/60" aria-hidden="true" />
							<p class="text-sm text-muted">{{ emptyText ?? t('table.empty') }}</p>
						</td>
					</tr>
				</tbody>
			</table>
		</div>

		<Pagination v-model:page="page" :total="sorted.length" :page-size="pageSize" />
	</div>
</template>
