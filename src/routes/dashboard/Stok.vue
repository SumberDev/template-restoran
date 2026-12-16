<script setup>
/** Halaman Stok Dapur: strip ringkasan, daftar bahan (cari, filter status, sortir, paginasi), catat belanja, modal tambah/ubah. */
import { computed, reactive, ref } from 'vue';
import { Plus, Pencil, Trash2, ShoppingBasket } from '@lucide/vue';
import PageHeader from '../../lib/components/PageHeader.vue';
import Button from '../../lib/components/Button.vue';
import Badge from '../../lib/components/Badge.vue';
import Card from '../../lib/components/Card.vue';
import Tile from '../../lib/components/Tile.vue';
import Modal from '../../lib/components/Modal.vue';
import Input from '../../lib/components/Input.vue';
import Select from '../../lib/components/Select.vue';
import DataTable from '../../lib/components/DataTable.vue';
import Segmented from '../../lib/components/Segmented.vue';
import ConfirmDialog from '../../lib/components/ConfirmDialog.vue';
import MiniBars from '../../lib/charts/MiniBars.vue';
import Spark from '../../lib/charts/Spark.vue';
import { STATUS_TONE } from '../../lib/config/status.js';
import { getStock, stockState } from '../../lib/data/resto.js';
import { useCrud } from '../../lib/utils/useCrud.js';
import { toast } from '../../lib/stores/toast.js';
import { formatNumber, formatRupiahShort } from '../../lib/utils/format.js';
import { t, i18n } from '../../lib/i18n/index.js';
import { useTitle } from '../../lib/utils/head.js';

useTitle(() => `${t('nav.stok')} · ${t('brand.name')}`);

const UNITS = ['kg', 'liter', 'butir', 'lembar', 'sisir', 'pak'];
const SUPPLIERS = ['Pasar Johar', 'TPI Tambak Lorok', 'Tani Ungaran', 'Sumber Pangan', 'Toko Boga Jaya'];
const STATES = ['ok', 'low', 'out'];
const fmt = (v) => formatNumber(v, i18n.intl);

const crud = useCrud(getStock().map((s) => ({ ...s, trend: [...s.trend] })), {
	blank: () => ({ name: '', unit: 'kg', qty: 0, min: 5, usage: 1, supplier: SUPPLIERS[0], price: 20000, trend: [0, 0, 0, 0, 0, 0, 0] }),
	validate: (f) => ({
		name: !String(f.name).trim() ? 'validation.required' : '',
		qty: !(Number(f.qty) >= 0) || f.qty === '' ? 'validation.integer' : '',
		min: !(Number(f.min) > 0) ? 'validation.positive' : '',
		usage: !(Number(f.usage) > 0) ? 'validation.positive' : '',
		supplier: !String(f.supplier).trim() ? 'validation.required' : ''
	}),
	makeId: (rows) => `STK-${String(Math.max(...rows.map((r) => Number(r.id.slice(4)))) + 1).padStart(3, '0')}`,
	label: (r) => r.name
});
const origSave = crud.save;
function save() {
	for (const k of ['qty', 'min', 'usage', 'price']) crud.form[k] = Number(crud.form[k]);
	if (!crud.editing.value) crud.form.trend = Array.from({ length: 7 }, () => crud.form.usage);
	origSave();
}

// Baris turunan untuk tabel (sisa hari, status)
const items = computed(() =>
	crud.rows.value.map((s) => ({ ...s, state: stockState(s), days: s.usage > 0 ? Math.round((s.qty / s.usage) * 10) / 10 : 0 }))
);

const filter = ref('all');
const rows = computed(() => items.value.filter((r) => filter.value === 'all' || r.state === filter.value));
const filterOpts = computed(() => [
	{ value: 'all', label: t('action.all'), count: items.value.length },
	{ value: 'ok', label: t('status.ok'), count: items.value.filter((r) => r.state === 'ok').length },
	{ value: 'low', label: t('status.low'), count: items.value.filter((r) => r.state === 'low').length },
	{ value: 'out', label: t('status.out'), count: items.value.filter((r) => r.state === 'out').length }
]);

const columns = computed(() => [
	{ key: 'name', label: t('stok.col.name'), sortable: true },
	{ key: 'qty', label: t('stok.col.qty'), sortable: true, align: 'right' },
	{ key: 'usage', label: t('stok.col.usage'), hideBelow: 'md', align: 'right' },
	{ key: 'days', label: t('stok.col.days'), sortable: true, align: 'right' },
	{ key: 'state', label: t('stok.col.status') }
]);

// Strip ringkasan
const lowOut = computed(() => items.value.filter((r) => r.state !== 'ok').length);
const stateBars = computed(() => STATES.map((s) => ({ label: t(`status.${s}`), value: items.value.filter((r) => r.state === s).length })));
const usage7 = computed(() => Array.from({ length: 7 }, (_, i) => Math.round(items.value.reduce((s, r) => s + (r.trend[i] ?? 0), 0) * 10) / 10));
const worth = computed(() => items.value.reduce((s, r) => s + r.qty * r.price, 0));
const worthBySupplier = computed(() => SUPPLIERS.map((n) => ({ label: n, value: items.value.filter((r) => r.supplier === n).reduce((s, r) => s + r.qty * r.price, 0) })));

const unitOpts = UNITS.map((u) => ({ value: u, label: u }));
const supplierOpts = SUPPLIERS.map((u) => ({ value: u, label: u }));
const levelPct = (r) => Math.min(100, Math.round((r.qty / (r.min * 2)) * 100));
const levelColor = (r) => (r.state === 'ok' ? 'var(--chart-2)' : r.state === 'low' ? 'var(--chart-3)' : 'var(--chart-1)');

// Catat belanja
const restockOpen = ref(false);
const restock = reactive({ id: '', name: '', unit: '', qty: '', error: '' });
function openRestock(row) {
	Object.assign(restock, { id: row.id, name: row.name, unit: row.unit, qty: '', error: '' });
	restockOpen.value = true;
}
function saveRestock() {
	const n = Number(restock.qty);
	if (!(n > 0)) {
		restock.error = t('validation.positive');
		return;
	}
	const target = crud.rows.value.find((r) => r.id === restock.id);
	if (target) target.qty = Math.round((target.qty + n) * 10) / 10;
	restockOpen.value = false;
	toast.success(t('stok.restocked', { name: restock.name, qty: fmt(n), unit: restock.unit }));
}
</script>

<template>
	<PageHeader :title="t('nav.stok')">
		<template #actions>
			<Button variant="outline" @click="toast.info(t('toast.exportStarted'))">{{ t('action.export') }}</Button>
			<Button data-testid="open-modal" @click="crud.openNew()"><Plus class="size-4" aria-hidden="true" />{{ t('stok.add') }}</Button>
		</template>
	</PageHeader>

	<div class="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
		<Tile :label="t('stok.lowTitle')" :value="String(lowOut)" :sub="t('stok.lowHint', { n: items.length })" :trend="lowOut > 0 ? 'down' : 'up'">
			<MiniBars :data="stateBars" :aria-label="t('stok.chart.state')" :height="40" />
		</Tile>
		<Tile :label="t('stok.usage7')" :value="fmt(Math.round(usage7.reduce((a, b) => a + b, 0)))" :sub="t('stok.usageHint')">
			<Spark :data="usage7" color="var(--chart-2)" :aria-label="t('stok.chart.usage')" />
		</Tile>
		<Tile class="sm:col-span-2 xl:col-span-1" :label="t('stok.worth')" :value="formatRupiahShort(worth, i18n.intl)" :sub="t('stok.worthHint')">
			<MiniBars :data="worthBySupplier" :format="(v) => formatRupiahShort(v, i18n.intl)" color="var(--chart-3)" :aria-label="t('stok.chart.worth')" :height="40" />
		</Tile>
	</div>

	<Card :title="t('stok.listTitle')" tone="coral">
		<DataTable :rows="rows" :columns="columns" :search-keys="['id', 'name', 'supplier']" :page-size="8" :search-placeholder="t('stok.search')">
			<template #toolbar><Segmented v-model="filter" :options="filterOpts" :aria-label="t('stok.filter')" /></template>
			<template #cell="{ row, col }">
				<span v-if="col.key === 'name'" class="block min-w-0"><span class="block truncate font-semibold text-fg">{{ row.name }}</span><span class="block truncate text-xs text-muted">{{ row.supplier }}</span></span>
				<span v-else-if="col.key === 'qty'" class="ml-auto block w-36 min-w-0">
					<span class="num block whitespace-nowrap font-semibold">{{ fmt(row.qty) }} <span class="font-normal text-muted">{{ row.unit }}</span></span>
					<span class="relative mt-1.5 block h-1.5 rounded-full bg-surface-2" role="img" :aria-label="t('stok.level', { qty: fmt(row.qty), min: fmt(row.min), unit: row.unit })">
						<span class="absolute inset-y-0 left-0 block rounded-full" :style="{ width: `${levelPct(row)}%`, background: levelColor(row) }"></span>
						<span class="absolute -top-0.5 -bottom-0.5 left-1/2 block w-0.5 bg-fg"></span>
					</span>
				</span>
				<span v-else-if="col.key === 'usage'" class="num whitespace-nowrap">{{ fmt(row.usage) }} <span class="text-muted">{{ row.unit }}</span></span>
				<span v-else-if="col.key === 'days'" class="num whitespace-nowrap font-semibold">{{ t('stok.daysValue', { n: fmt(row.days) }) }}</span>
				<Badge v-else-if="col.key === 'state'" :tone="STATUS_TONE[row.state]">{{ t(`status.${row.state}`) }}</Badge>
				<template v-else>{{ row[col.key] }}</template>
			</template>
			<template #actions="{ row }">
				<div class="flex justify-end gap-1">
					<Button size="sm" variant="outline" :aria-label="t('stok.restockFor', { name: row.name })" @click="openRestock(row)"><ShoppingBasket class="size-4" aria-hidden="true" /><span class="hidden lg:inline">{{ t('stok.restock') }}</span></Button>
					<button type="button" class="grid size-10 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-fg" :aria-label="t('action.edit')" @click="crud.openEdit(row)"><Pencil class="size-[18px]" aria-hidden="true" /></button>
					<button type="button" class="grid size-10 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-red-700 dark:hover:text-red-300" :aria-label="t('action.delete')" @click="crud.askDelete(row)"><Trash2 class="size-[18px]" aria-hidden="true" /></button>
				</div>
			</template>
		</DataTable>
	</Card>

	<Modal v-model:open="crud.modalOpen.value" :title="crud.editing.value ? t('stok.edit') : t('stok.add')">
		<form id="stok-form" class="grid grid-cols-1 gap-4 sm:grid-cols-2" novalidate @submit.prevent="save">
			<Input v-model="crud.form.name" class="sm:col-span-2" :label="t('form.name')" required autocomplete="off" :error="crud.errors.name" />
			<Select v-model="crud.form.unit" :label="t('stok.unit')" :options="unitOpts" />
			<Input v-model="crud.form.qty" :label="t('stok.col.qty')" type="number" min="0" step="any" required :error="crud.errors.qty" />
			<Input v-model="crud.form.min" :label="t('stok.minimum')" type="number" min="0" step="any" required :error="crud.errors.min" />
			<Input v-model="crud.form.usage" :label="t('stok.col.usage')" type="number" min="0" step="any" required :error="crud.errors.usage" />
			<Select v-model="crud.form.supplier" class="sm:col-span-2" :label="t('stok.supplier')" :options="supplierOpts" :error="crud.errors.supplier" />
		</form>
		<template #footer>
			<Button variant="outline" @click="crud.modalOpen.value = false">{{ t('action.cancel') }}</Button>
			<Button type="submit" form="stok-form">{{ t('action.save') }}</Button>
		</template>
	</Modal>

	<Modal v-model:open="restockOpen" :title="t('stok.restock')" size="sm">
		<form id="restock-form" class="grid grid-cols-1 gap-4" novalidate @submit.prevent="saveRestock">
			<p class="font-display text-base font-bold text-fg">{{ restock.name }}</p>
			<Input v-model="restock.qty" :label="t('stok.addQty', { unit: restock.unit })" type="number" min="0" step="any" required :error="restock.error" />
		</form>
		<template #footer>
			<Button variant="outline" @click="restockOpen = false">{{ t('action.cancel') }}</Button>
			<Button type="submit" form="restock-form">{{ t('action.save') }}</Button>
		</template>
	</Modal>

	<ConfirmDialog v-model:open="crud.delOpen.value" :item="crud.delLabel.value" @confirm="crud.confirmDelete()" />
</template>
