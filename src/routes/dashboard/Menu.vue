<script setup>
/** Halaman Menu: strip ringkasan, daftar menu (cari, filter kategori, sortir, paginasi), saklar ketersediaan, modal tambah/ubah. */
import { computed, ref } from 'vue';
import { Plus, Pencil, Trash2, Flame, Leaf } from '@lucide/vue';
import PageHeader from '../../lib/components/PageHeader.vue';
import Button from '../../lib/components/Button.vue';
import Badge from '../../lib/components/Badge.vue';
import Card from '../../lib/components/Card.vue';
import Tile from '../../lib/components/Tile.vue';
import Modal from '../../lib/components/Modal.vue';
import Input from '../../lib/components/Input.vue';
import Select from '../../lib/components/Select.vue';
import Checkbox from '../../lib/components/Checkbox.vue';
import DataTable from '../../lib/components/DataTable.vue';
import Segmented from '../../lib/components/Segmented.vue';
import ConfirmDialog from '../../lib/components/ConfirmDialog.vue';
import MiniBars from '../../lib/charts/MiniBars.vue';
import Ring from '../../lib/charts/Ring.vue';
import Spark from '../../lib/charts/Spark.vue';
import HBars from '../../lib/charts/HBars.vue';
import { getMenu, MENU_CATS } from '../../lib/data/resto.js';
import { useCrud } from '../../lib/utils/useCrud.js';
import { toast } from '../../lib/stores/toast.js';
import { formatRupiah, formatRupiahShort } from '../../lib/utils/format.js';
import { t, i18n } from '../../lib/i18n/index.js';
import { useTitle } from '../../lib/utils/head.js';

useTitle(() => `${t('nav.menu')} · ${t('brand.name')}`);

const crud = useCrud(getMenu().map((m) => ({ ...m })), {
	blank: () => ({ name: '', cat: 'nasi', price: 30000, spicy: 0, veg: false, halal: true, available: true, sold: 0 }),
	validate: (f) => ({
		name: !String(f.name).trim() ? 'validation.required' : '',
		price: !(Number(f.price) > 0) ? 'validation.positive' : ''
	}),
	makeId: (rows) => `MN-${String(Math.max(...rows.map((r) => Number(r.id.slice(3)))) + 1).padStart(3, '0')}`,
	label: (r) => r.name
});
const origSave = crud.save;
function save() {
	crud.form.price = Number(crud.form.price);
	crud.form.spicy = Number(crud.form.spicy);
	origSave();
}

const filter = ref('all');
const rows = computed(() => crud.rows.value.filter((r) => filter.value === 'all' || r.cat === filter.value));
const filterOpts = computed(() => [
	{ value: 'all', label: t('action.all'), count: crud.rows.value.length },
	...MENU_CATS.map((c) => ({ value: c, label: t(`cat.${c}`), count: crud.rows.value.filter((r) => r.cat === c).length }))
]);

const columns = computed(() => [
	{ key: 'name', label: t('menu.col.name'), sortable: true },
	{ key: 'cat', label: t('menu.col.cat'), hideBelow: 'md' },
	{ key: 'price', label: t('menu.col.price'), sortable: true, align: 'right' },
	{ key: 'sold', label: t('menu.col.sold'), sortable: true, align: 'right' },
	{ key: 'available', label: t('menu.col.available') }
]);

// Strip ringkasan
const all = computed(() => crud.rows.value);
const perCat = computed(() => MENU_CATS.map((c) => ({ label: t(`cat.${c}`), value: all.value.filter((r) => r.cat === c).length })));
const avgPerCat = computed(() =>
	MENU_CATS.map((c) => {
		const l = all.value.filter((r) => r.cat === c);
		return l.length ? Math.round(l.reduce((s, r) => s + r.price, 0) / l.length) : 0;
	})
);
const avgPrice = computed(() => (all.value.length ? Math.round(all.value.reduce((s, r) => s + r.price, 0) / all.value.length) : 0));
const availCount = computed(() => all.value.filter((r) => r.available).length);
const availShare = computed(() => (all.value.length ? availCount.value / all.value.length : 0));
const top5 = computed(() => [...all.value].sort((a, b) => b.sold - a.sold).slice(0, 5).map((r) => ({ label: r.name, value: r.sold })));

const catOpts = computed(() => MENU_CATS.map((c) => ({ value: c, label: t(`cat.${c}`) })));
const spicyOpts = computed(() => [0, 1, 2, 3].map((n) => ({ value: n, label: t(`menu.spicyLevel.${n}`) })));

function toggle(row) {
	row.available = !row.available;
	toast.success(t(row.available ? 'menu.nowAvailable' : 'menu.nowSoldout', { name: row.name }));
}
</script>

<template>
	<PageHeader :title="t('nav.menu')">
		<template #actions>
			<Button variant="outline" @click="toast.info(t('toast.exportStarted'))">{{ t('action.export') }}</Button>
			<Button data-testid="open-modal" @click="crud.openNew()"><Plus class="size-4" aria-hidden="true" />{{ t('menu.add') }}</Button>
		</template>
	</PageHeader>

	<div class="mb-5 grid grid-cols-1 gap-3 xl:grid-cols-2">
		<div class="grid min-w-0 grid-cols-1 gap-3">
			<Tile :label="t('menu.composition')" :value="String(all.length)" :sub="t('menu.categories', { n: MENU_CATS.length })">
				<MiniBars :data="perCat" :aria-label="t('menu.chart.composition')" :height="40" />
			</Tile>
			<Tile :label="t('menu.avgPrice')" :value="formatRupiahShort(avgPrice, i18n.intl)" :sub="t('menu.avgHint')">
				<Spark :data="avgPerCat" color="var(--chart-2)" :aria-label="t('menu.chart.avgPrice')" />
			</Tile>
			<Tile :label="t('menu.availability')" :value="`${availCount}/${all.length}`" :sub="t('menu.soldoutCount', { n: all.length - availCount })" :trend="all.length - availCount > 2 ? 'down' : 'flat'">
				<div class="flex justify-end"><Ring :value="availShare" :size="64" :stroke="8" :aria-label="t('menu.chart.availability')" color="var(--chart-2)" /></div>
			</Tile>
		</div>
		<Card :title="t('menu.top5')" tone="sun">
			<HBars :data="top5" :aria-label="t('menu.chart.top5')" />
		</Card>
	</div>

	<Card :title="t('menu.listTitle')" tone="coral">
		<DataTable :rows="rows" :columns="columns" :search-keys="['id', 'name']" :page-size="8" :search-placeholder="t('menu.search')">
			<template #toolbar><Segmented v-model="filter" :options="filterOpts" :aria-label="t('menu.filter')" /></template>
			<template #cell="{ row, col }">
				<span v-if="col.key === 'name'" class="block min-w-0">
					<span class="block truncate font-semibold text-fg">{{ row.name }}</span>
					<span class="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted">
						<span v-if="row.spicy > 0" class="inline-flex items-center text-red-800 dark:text-red-300" role="img" :aria-label="t('menu.spicy', { n: row.spicy })" :title="t('menu.spicy', { n: row.spicy })">
							<Flame v-for="n in row.spicy" :key="n" class="size-3.5" aria-hidden="true" />
						</span>
						<span v-if="row.veg" class="inline-flex items-center text-green-800 dark:text-green-300" role="img" :aria-label="t('menu.veg')" :title="t('menu.veg')"><Leaf class="size-3.5" aria-hidden="true" /></span>
						<Badge v-if="row.halal" tone="success" :dot="false">{{ t('menu.halal') }}</Badge>
					</span>
				</span>
				<span v-else-if="col.key === 'cat'" class="whitespace-nowrap">{{ t(`cat.${row.cat}`) }}</span>
				<span v-else-if="col.key === 'price'" class="num whitespace-nowrap font-semibold">{{ formatRupiah(row.price) }}</span>
				<span v-else-if="col.key === 'sold'" class="num">{{ row.sold }}</span>
				<span v-else-if="col.key === 'available'" class="inline-flex items-center gap-2">
					<button
						type="button"
						role="switch"
						:aria-checked="row.available"
						:aria-label="t('menu.toggleAvail', { name: row.name })"
						:class="['relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition after:absolute after:-inset-2 after:content-[\'\']', row.available ? 'bg-primary' : 'bg-line']"
						@click="toggle(row)"
					>
						<span :class="['inline-block size-5 rounded-full bg-white shadow transition', row.available ? 'translate-x-5.5' : 'translate-x-0.5']"></span>
					</button>
					<Badge :tone="row.available ? 'success' : 'danger'">{{ t(row.available ? 'status.available' : 'status.soldout') }}</Badge>
				</span>
				<template v-else>{{ row[col.key] }}</template>
			</template>
			<template #actions="{ row }">
				<div class="flex justify-end gap-1">
					<button type="button" class="grid size-10 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-fg" :aria-label="t('action.edit')" @click="crud.openEdit(row)"><Pencil class="size-[18px]" aria-hidden="true" /></button>
					<button type="button" class="grid size-10 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-red-700 dark:hover:text-red-300" :aria-label="t('action.delete')" @click="crud.askDelete(row)"><Trash2 class="size-[18px]" aria-hidden="true" /></button>
				</div>
			</template>
		</DataTable>
	</Card>

	<Modal v-model:open="crud.modalOpen.value" :title="crud.editing.value ? t('menu.edit') : t('menu.add')">
		<form id="menu-form" class="grid grid-cols-1 gap-4 sm:grid-cols-2" novalidate @submit.prevent="save">
			<Input v-model="crud.form.name" class="sm:col-span-2" :label="t('form.name')" required autocomplete="off" :error="crud.errors.name" />
			<Select v-model="crud.form.cat" :label="t('menu.col.cat')" :options="catOpts" />
			<Input v-model="crud.form.price" :label="t('menu.col.price')" type="number" min="1" step="500" required :error="crud.errors.price" />
			<Select v-model="crud.form.spicy" class="sm:col-span-2" :label="t('menu.spicyLabel')" :options="spicyOpts" />
			<Checkbox v-model="crud.form.veg" :label="t('menu.veg')" />
			<Checkbox v-model="crud.form.halal" :label="t('menu.halal')" />
			<Checkbox v-model="crud.form.available" :label="t('status.available')" />
		</form>
		<template #footer>
			<Button variant="outline" @click="crud.modalOpen.value = false">{{ t('action.cancel') }}</Button>
			<Button type="submit" form="menu-form">{{ t('action.save') }}</Button>
		</template>
	</Modal>

	<ConfirmDialog v-model:open="crud.delOpen.value" :item="crud.delLabel.value" @confirm="crud.confirmDelete()" />
</template>
