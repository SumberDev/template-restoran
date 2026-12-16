<script setup>
/** Halaman Reservasi: POLA ACUAN halaman manajemen (strip ringkasan, filter chip, DataTable, modal tambah/ubah, konfirmasi hapus). */
import { computed, ref } from 'vue';
import { Plus, Pencil, Trash2, Check } from '@lucide/vue';
import PageHeader from '../../lib/components/PageHeader.vue';
import Button from '../../lib/components/Button.vue';
import Badge from '../../lib/components/Badge.vue';
import Card from '../../lib/components/Card.vue';
import Tile from '../../lib/components/Tile.vue';
import Modal from '../../lib/components/Modal.vue';
import Input from '../../lib/components/Input.vue';
import Select from '../../lib/components/Select.vue';
import Textarea from '../../lib/components/Textarea.vue';
import DataTable from '../../lib/components/DataTable.vue';
import Segmented from '../../lib/components/Segmented.vue';
import ConfirmDialog from '../../lib/components/ConfirmDialog.vue';
import MiniBars from '../../lib/charts/MiniBars.vue';
import Ring from '../../lib/charts/Ring.vue';
import Spark from '../../lib/charts/Spark.vue';
import { STATUS_TONE } from '../../lib/config/status.js';
import { getReservations, getTables, RSV_STATUSES, TODAY } from '../../lib/data/resto.js';
import { useCrud } from '../../lib/utils/useCrud.js';
import { toast } from '../../lib/stores/toast.js';
import { formatDate } from '../../lib/utils/format.js';
import { t, i18n } from '../../lib/i18n/index.js';
import { useTitle } from '../../lib/utils/head.js';

useTitle(() => `${t('nav.reservasi')} · ${t('brand.name')}`);

const tables = getTables();
const TIMES = ['11.30', '12.00', '12.30', '13.00', '18.00', '18.30', '19.00', '19.30', '20.00', '20.30'];
const OCCASIONS = ['', 'ulang_tahun', 'keluarga', 'rapat', 'arisan', 'kencan'];

const crud = useCrud(getReservations().map((r) => ({ ...r, when: `${r.date} ${r.time}` })), {
	blank: () => ({ name: '', phone: '', guests: 2, date: TODAY, time: '19.00', table: tables[0].name, status: 'pending', occasion: '', note: '' }),
	validate: (f) => ({
		name: !String(f.name).trim() ? 'validation.required' : '',
		phone: !/^08[\d-]{8,14}$/.test(String(f.phone).trim()) ? 'validation.phone' : '',
		guests: !(Number(f.guests) > 0) ? 'validation.positive' : '',
		date: !f.date ? 'validation.required' : ''
	}),
	makeId: (rows) => `RSV-${String(Math.max(...rows.map((r) => Number(r.id.slice(4)))) + 1).padStart(4, '0')}`,
	label: (r) => `${r.id} (${r.name})`
});
// `when` dipakai untuk sortir tanggal+jam
const origSave = crud.save;
function save() {
	crud.form.guests = Number(crud.form.guests);
	crud.form.when = `${crud.form.date} ${crud.form.time}`;
	origSave();
}

const filter = ref('all');
const rows = computed(() => crud.rows.value.filter((r) => filter.value === 'all' || r.status === filter.value));
const filterOpts = computed(() => [
	{ value: 'all', label: t('action.all'), count: crud.rows.value.length },
	...RSV_STATUSES.map((s) => ({ value: s, label: t(`status.${s}`), count: crud.rows.value.filter((r) => r.status === s).length }))
]);

const columns = computed(() => [
	{ key: 'id', label: t('reservasi.col.id'), sortable: true },
	{ key: 'name', label: t('reservasi.col.name'), sortable: true },
	{ key: 'guests', label: t('reservasi.col.guests'), sortable: true, align: 'right' },
	{ key: 'when', label: t('reservasi.col.when'), sortable: true },
	{ key: 'table', label: t('reservasi.col.table'), hideBelow: 'md' },
	{ key: 'status', label: t('reservasi.col.status'), sortable: true }
]);

// Strip ringkasan
const today = computed(() => crud.rows.value.filter((r) => r.date === TODAY));
const perHour = computed(() => ['11', '12', '13', '18', '19', '20'].map((h) => ({ label: `${h}.00`, value: today.value.filter((r) => r.time.startsWith(h)).reduce((s, r) => s + r.guests, 0) })));
const upcoming = computed(() => crud.rows.value.filter((r) => r.date >= TODAY && r.status !== 'cancelled'));
const confirmedShare = computed(() => (upcoming.value.length ? upcoming.value.filter((r) => r.status !== 'pending').length / upcoming.value.length : 0));
const noshow = [3, 1, 2, 0, 1, 4, 2];

const tableOpts = computed(() => tables.map((x) => ({ value: x.name, label: `${x.name} (${x.seats})` })));
const timeOpts = TIMES.map((x) => ({ value: x, label: x }));
const statusOpts = computed(() => RSV_STATUSES.map((s) => ({ value: s, label: t(`status.${s}`) })));
const occOpts = computed(() => OCCASIONS.map((o) => ({ value: o, label: o ? t(`reservasi.occ.${o}`) : t('reservasi.occ.none') })));

function confirm(row) {
	row.status = 'confirmed';
	toast.success(t('reservasi.confirmed', { name: row.name }));
}
</script>

<template>
	<PageHeader :title="t('nav.reservasi')">
		<template #actions>
			<Button variant="outline" @click="toast.info(t('toast.exportStarted'))">{{ t('action.export') }}</Button>
			<Button data-testid="open-modal" @click="crud.openNew()"><Plus class="size-4" aria-hidden="true" />{{ t('reservasi.add') }}</Button>
		</template>
	</PageHeader>

	<div class="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
		<Tile :label="t('reservasi.todayGuests')" :value="String(today.reduce((s, r) => s + r.guests, 0))" :sub="t('reservasi.todayCount', { n: today.length })">
			<MiniBars :data="perHour" :aria-label="t('reservasi.chart.hour')" :height="40" />
		</Tile>
		<Tile :label="t('reservasi.confirmedShare')" :value="`${Math.round(confirmedShare * 100)}%`" :sub="t('reservasi.upcoming', { n: upcoming.length })">
			<div class="flex justify-end"><Ring :value="confirmedShare" :size="64" :stroke="8" :aria-label="t('reservasi.chart.confirmed')" color="var(--chart-2)" /></div>
		</Tile>
		<Tile class="sm:col-span-2 xl:col-span-1" :label="t('reservasi.noshow7')" :value="String(noshow.reduce((a, b) => a + b, 0))" :sub="t('reservasi.noshowHint')" trend="down">
			<Spark :data="noshow" color="var(--chart-1)" :aria-label="t('reservasi.chart.noshow')" />
		</Tile>
	</div>

	<Card :title="t('reservasi.listTitle')" tone="coral">
		<DataTable :rows="rows" :columns="columns" :search-keys="['id', 'name', 'phone', 'table']" :page-size="8" :search-placeholder="t('reservasi.search')">
			<template #toolbar><Segmented v-model="filter" :options="filterOpts" :aria-label="t('reservasi.filter')" /></template>
			<template #cell="{ row, col }">
				<span v-if="col.key === 'id'" class="num font-semibold text-muted">{{ row.id }}</span>
				<span v-else-if="col.key === 'name'" class="block min-w-0"><span class="block truncate font-semibold text-fg">{{ row.name }}</span><span class="num block text-xs text-muted">{{ row.phone }}</span></span>
				<span v-else-if="col.key === 'guests'" class="num font-semibold">{{ row.guests }}</span>
				<span v-else-if="col.key === 'when'" class="num whitespace-nowrap">{{ formatDate(row.date, 'medium', i18n.intl) }}<span class="text-muted"> · {{ row.time }}</span></span>
				<Badge v-else-if="col.key === 'status'" :tone="STATUS_TONE[row.status]">{{ t(`status.${row.status}`) }}</Badge>
				<template v-else>{{ row[col.key] }}</template>
			</template>
			<template #actions="{ row }">
				<div class="flex justify-end gap-1">
					<button v-if="row.status === 'pending'" type="button" class="grid size-10 place-items-center rounded-xl text-green-800 hover:bg-surface-2 dark:text-green-300" :aria-label="t('reservasi.confirm')" @click="confirm(row)"><Check class="size-[18px]" aria-hidden="true" /></button>
					<button type="button" class="grid size-10 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-fg" :aria-label="t('action.edit')" @click="crud.openEdit(row)"><Pencil class="size-[18px]" aria-hidden="true" /></button>
					<button type="button" class="grid size-10 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-red-700 dark:hover:text-red-300" :aria-label="t('action.delete')" @click="crud.askDelete(row)"><Trash2 class="size-[18px]" aria-hidden="true" /></button>
				</div>
			</template>
		</DataTable>
	</Card>

	<Modal v-model:open="crud.modalOpen.value" :title="crud.editing.value ? t('reservasi.edit') : t('reservasi.add')">
		<form id="rsv-form" class="grid grid-cols-1 gap-4 sm:grid-cols-2" novalidate @submit.prevent="save">
			<Input v-model="crud.form.name" class="sm:col-span-2" :label="t('form.name')" required autocomplete="off" :error="crud.errors.name" />
			<Input v-model="crud.form.phone" :label="t('form.phone')" type="tel" inputmode="tel" placeholder="0812-0000-0000" required :error="crud.errors.phone" />
			<Input v-model="crud.form.guests" :label="t('reservasi.col.guests')" type="number" min="1" required :error="crud.errors.guests" />
			<Input v-model="crud.form.date" :label="t('reservasi.date')" type="date" required :error="crud.errors.date" />
			<Select v-model="crud.form.time" :label="t('reservasi.time')" :options="timeOpts" />
			<Select v-model="crud.form.table" :label="t('reservasi.col.table')" :options="tableOpts" />
			<Select v-model="crud.form.status" :label="t('reservasi.col.status')" :options="statusOpts" />
			<Select v-model="crud.form.occasion" class="sm:col-span-2" :label="t('reservasi.occasion')" :options="occOpts" />
			<Textarea v-model="crud.form.note" class="sm:col-span-2" :label="t('form.notes')" :rows="2" />
		</form>
		<template #footer>
			<Button variant="outline" @click="crud.modalOpen.value = false">{{ t('action.cancel') }}</Button>
			<Button type="submit" form="rsv-form">{{ t('action.save') }}</Button>
		</template>
	</Modal>

	<ConfirmDialog v-model:open="crud.delOpen.value" :item="crud.delLabel.value" @confirm="crud.confirmDelete()" />
</template>
