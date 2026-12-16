<script setup>
/** Halaman Pesanan & Dapur: papan antrean dapur 3 kolom, strip ringkasan, riwayat pesanan. */
import { computed, reactive, ref } from 'vue';
import { Plus, Trash2, ArrowRight, Check, X, Clock, Minus } from '@lucide/vue';
import PageHeader from '../../lib/components/PageHeader.vue';
import Button from '../../lib/components/Button.vue';
import Badge from '../../lib/components/Badge.vue';
import Card from '../../lib/components/Card.vue';
import Tile from '../../lib/components/Tile.vue';
import Modal from '../../lib/components/Modal.vue';
import Select from '../../lib/components/Select.vue';
import Textarea from '../../lib/components/Textarea.vue';
import DataTable from '../../lib/components/DataTable.vue';
import Segmented from '../../lib/components/Segmented.vue';
import ConfirmDialog from '../../lib/components/ConfirmDialog.vue';
import MiniBars from '../../lib/charts/MiniBars.vue';
import Ring from '../../lib/charts/Ring.vue';
import Spark from '../../lib/charts/Spark.vue';
import { STATUS_TONE } from '../../lib/config/status.js';
import { getKitchenOrders, getOrderHistory, getMenu, getTables, KITCHEN_STATUSES, TODAY } from '../../lib/data/resto.js';
import { useCrud } from '../../lib/utils/useCrud.js';
import { toast } from '../../lib/stores/toast.js';
import { formatRupiah, formatRupiahShort } from '../../lib/utils/format.js';
import { t, i18n } from '../../lib/i18n/index.js';
import { useTitle } from '../../lib/utils/head.js';

useTitle(() => `${t('nav.pesanan')} · ${t('brand.name')}`);

const DAILY_TARGET = 9000000;
const STATIONS = ['wok', 'laut', 'dingin', 'minuman'];
const CAT_STATION = { pembuka: 'dingin', nasi: 'wok', laut: 'laut', minuman: 'minuman', penutup: 'dingin' };
const NEXT = { new: 'cooking', cooking: 'ready', ready: 'done' };

const menu = getMenu().filter((m) => m.available);
const tables = getTables();

/* ------------------------------------------------------------ Antrean dapur */
const orders = ref(getKitchenOrders().map((o) => ({ ...o, items: o.items.map((i) => ({ ...i })) })));
const activeCol = ref('new');
const colOpts = computed(() => KITCHEN_STATUSES.map((s) => ({ value: s, label: t(`status.${s}`), count: orders.value.filter((o) => o.status === s).length })));
const byStatus = (s) => orders.value.filter((o) => o.status === s);

function waitTone(m) {
	return m > 20 ? 'danger' : m > 15 ? 'warning' : 'neutral';
}
function advance(o) {
	const next = NEXT[o.status];
	if (next === 'done') {
		orders.value = orders.value.filter((x) => x.id !== o.id);
		toast.success(t('pesanan.served', { id: o.id }));
		return;
	}
	o.status = next;
	toast.success(t('pesanan.moved', { id: o.id, status: t(`status.${next}`) }));
}
const cancelOpen = ref(false);
const cancelTarget = ref(null);
function askCancel(o) {
	cancelTarget.value = o;
	cancelOpen.value = true;
}
function doCancel() {
	orders.value = orders.value.filter((x) => x.id !== cancelTarget.value.id);
	toast.success(t('pesanan.cancelled', { id: cancelTarget.value.id }));
	cancelTarget.value = null;
}

/* ------------------------------------------------------------ Strip */
const waitList = computed(() => orders.value.filter((o) => o.status !== 'ready').map((o) => o.waitMin));
const avgWait = computed(() => (waitList.value.length ? Math.round(waitList.value.reduce((a, b) => a + b, 0) / waitList.value.length) : 0));
const waitTrend = computed(() => (waitList.value.length > 1 ? waitList.value : [0, 0]));
const queue = computed(() => STATIONS.map((s) => ({ label: t(`pesanan.station.${s}`), value: orders.value.filter((o) => o.station === s && o.status !== 'ready').length })));

/* ------------------------------------------------------------ Riwayat */
const crud = useCrud(getOrderHistory().map((o) => ({ ...o, when: `${o.date} ${o.time}` })), {
	blank: () => ({}),
	validate: () => ({}),
	makeId: () => '',
	label: (r) => `${r.id} (${r.table})`
});
const todayRevenue = computed(() => crud.rows.value.filter((o) => o.status === 'paid' && o.date === TODAY).reduce((s, o) => s + o.total, 0));
const revenueShare = computed(() => Math.min(1, todayRevenue.value / DAILY_TARGET));

const filter = ref('all');
const rows = computed(() => crud.rows.value.filter((r) => filter.value === 'all' || r.status === filter.value));
const filterOpts = computed(() => [
	{ value: 'all', label: t('action.all'), count: crud.rows.value.length },
	...['paid', 'unpaid', 'cancelled'].map((s) => ({ value: s, label: t(`status.${s}`), count: crud.rows.value.filter((r) => r.status === s).length }))
]);
const columns = computed(() => [
	{ key: 'id', label: t('pesanan.col.id'), sortable: true },
	{ key: 'table', label: t('pesanan.col.table'), hideBelow: 'sm' },
	{ key: 'items', label: t('pesanan.col.items'), align: 'right', hideBelow: 'md' },
	{ key: 'total', label: t('pesanan.col.total'), sortable: true, align: 'right' },
	{ key: 'pay', label: t('pesanan.col.pay'), hideBelow: 'md' },
	{ key: 'when', label: t('pesanan.col.time'), sortable: true },
	{ key: 'status', label: t('pesanan.col.status'), sortable: true }
]);

/* ------------------------------------------------------------ Modal pesanan baru */
const modalOpen = ref(false);
const form = reactive({ table: tables[0].name, note: '' });
const qty = reactive({});
const itemError = ref('');
const tableOpts = tables.map((x) => ({ value: x.name, label: x.name }));
const chosenCount = computed(() => Object.values(qty).reduce((s, n) => s + n, 0));
const chosenTotal = computed(() => menu.reduce((s, m) => s + (qty[m.id] || 0) * m.price, 0));

function openNew() {
	form.table = tables[0].name;
	form.note = '';
	Object.keys(qty).forEach((k) => delete qty[k]);
	itemError.value = '';
	modalOpen.value = true;
}
function bump(m, d) {
	const n = Math.max(0, Math.min(20, (qty[m.id] || 0) + d));
	if (n) qty[m.id] = n;
	else delete qty[m.id];
	itemError.value = '';
}
function saveOrder() {
	const chosen = menu.filter((m) => qty[m.id]);
	if (!chosen.length) {
		itemError.value = t('pesanan.errItems');
		return;
	}
	const items = chosen.map((m) => ({ name: m.name, qty: qty[m.id], price: m.price }));
	const maxId = Math.max(...orders.value.map((o) => Number(o.id.slice(4))), 1192);
	orders.value.push({
		id: `ORD-${maxId + 1}`,
		table: form.table,
		items,
		status: 'new',
		waitMin: 0,
		station: CAT_STATION[chosen[0].cat],
		total: items.reduce((s, i) => s + i.qty * i.price, 0),
		note: form.note
	});
	activeCol.value = 'new';
	modalOpen.value = false;
	toast.success(t('toast.created'));
}
</script>

<template>
	<PageHeader :title="t('nav.pesanan')">
		<template #actions>
			<Button data-testid="open-modal" @click="openNew()"><Plus class="size-4" aria-hidden="true" />{{ t('pesanan.add') }}</Button>
		</template>
	</PageHeader>

	<div class="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
		<Tile :label="t('pesanan.avgWait')" :value="t('pesanan.minutes', { n: avgWait })" :sub="t('pesanan.activeCount', { n: orders.length })" :trend="avgWait > 15 ? 'down' : 'flat'">
			<Spark :data="waitTrend" color="var(--chart-3)" :aria-label="t('pesanan.chart.wait')" />
		</Tile>
		<Tile :label="t('pesanan.queue')" :value="String(queue.reduce((s, q) => s + q.value, 0))" :sub="t('pesanan.queueHint')">
			<MiniBars :data="queue" :aria-label="t('pesanan.chart.queue')" :height="40" color="var(--chart-2)" />
		</Tile>
		<Tile class="sm:col-span-2 xl:col-span-1" :label="t('pesanan.revenue')" :value="formatRupiahShort(todayRevenue, i18n.intl)" :sub="t('pesanan.target', { pct: Math.round(revenueShare * 100) })" trend="up">
			<div class="flex justify-end"><Ring :value="revenueShare" :size="64" :stroke="8" :aria-label="t('pesanan.chart.revenue')" color="var(--chart-1)" /></div>
		</Tile>
	</div>

	<Card :title="t('pesanan.board')" tone="teal" class="mb-5">
		<Segmented v-model="activeCol" class="mb-3 lg:hidden" :options="colOpts" :aria-label="t('pesanan.boardFilter')" />
		<div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
			<section v-for="s in KITCHEN_STATUSES" :key="s" :class="[activeCol === s ? 'block' : 'hidden', 'min-w-0 rounded-2xl bg-surface-2 p-3 lg:block']" :aria-label="t(`status.${s}`)">
				<div class="mb-3 flex items-center justify-between gap-2">
					<h3 class="font-display text-sm font-extrabold text-fg">{{ t(`status.${s}`) }}</h3>
					<Badge :tone="STATUS_TONE[s]" class="num">{{ byStatus(s).length }}</Badge>
				</div>
				<ul class="flex flex-col gap-3">
					<li v-for="o in byStatus(s)" :key="o.id" class="min-w-0 rounded-xl border border-line bg-surface p-3 shadow-[var(--shadow-card)]" :data-testid="`order-${o.id}`">
						<div class="flex items-start justify-between gap-2">
							<div class="min-w-0">
								<p class="truncate font-display text-base font-extrabold text-fg">{{ o.table }}</p>
								<p class="num text-xs text-muted">{{ o.id }} · {{ t(`pesanan.station.${o.station}`) }}</p>
							</div>
							<Badge :tone="waitTone(o.waitMin)" class="num shrink-0"><Clock class="size-3.5" aria-hidden="true" />{{ t('pesanan.minutes', { n: o.waitMin }) }}</Badge>
						</div>
						<ul class="mt-2 space-y-1 text-sm text-fg">
							<li v-for="(it, i) in o.items" :key="`${o.id}-${i}`" class="flex gap-2"><span class="num w-7 shrink-0 font-semibold text-muted">{{ it.qty }}×</span><span class="min-w-0">{{ it.name }}</span></li>
						</ul>
						<p v-if="o.note" class="mt-2 truncate text-xs text-muted">{{ o.note }}</p>
						<div class="mt-3 flex items-center gap-2">
							<Button size="sm" class="min-h-10 flex-1" :variant="s === 'ready' ? 'accent' : 'primary'" @click="advance(o)">
								<component :is="s === 'ready' ? Check : ArrowRight" class="size-4" aria-hidden="true" />{{ t(`pesanan.advance.${s}`) }}
							</Button>
							<button type="button" class="grid size-10 shrink-0 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-red-700 dark:hover:text-red-300" :aria-label="t('pesanan.cancel')" @click="askCancel(o)"><X class="size-[18px]" aria-hidden="true" /></button>
						</div>
					</li>
				</ul>
				<p v-if="!byStatus(s).length" class="py-6 text-center text-sm text-muted">{{ t('pesanan.emptyCol') }}</p>
			</section>
		</div>
	</Card>

	<Card :title="t('pesanan.listTitle')" tone="coral">
		<DataTable :rows="rows" :columns="columns" :search-keys="['id', 'table']" :page-size="8" :search-placeholder="t('pesanan.search')">
			<template #toolbar><Segmented v-model="filter" :options="filterOpts" :aria-label="t('pesanan.filter')" /></template>
			<template #cell="{ row, col }">
				<span v-if="col.key === 'id'" class="num font-semibold text-fg">{{ row.id }}</span>
				<span v-else-if="col.key === 'items'" class="num">{{ row.items }}</span>
				<span v-else-if="col.key === 'total'" class="num whitespace-nowrap font-semibold">{{ formatRupiah(row.total) }}</span>
				<span v-else-if="col.key === 'pay'">{{ t(`pay.${row.pay}`) }}</span>
				<span v-else-if="col.key === 'when'" class="num whitespace-nowrap">{{ row.date }}<span class="text-muted"> · {{ row.time }}</span></span>
				<Badge v-else-if="col.key === 'status'" :tone="STATUS_TONE[row.status]">{{ t(`status.${row.status}`) }}</Badge>
				<template v-else>{{ row[col.key] }}</template>
			</template>
			<template #actions="{ row }">
				<div class="flex justify-end">
					<button type="button" class="grid size-10 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-red-700 dark:hover:text-red-300" :aria-label="t('action.delete')" @click="crud.askDelete(row)"><Trash2 class="size-[18px]" aria-hidden="true" /></button>
				</div>
			</template>
		</DataTable>
	</Card>

	<Modal v-model:open="modalOpen" :title="t('pesanan.add')" size="lg">
		<form id="order-form" class="grid grid-cols-1 gap-4" novalidate @submit.prevent="saveOrder">
			<Select v-model="form.table" :label="t('pesanan.col.table')" :options="tableOpts" />
			<fieldset class="min-w-0">
				<legend class="mb-1.5 text-sm font-medium text-fg">{{ t('pesanan.items') }}</legend>
				<ul class="max-h-64 divide-y divide-line overflow-y-auto rounded-xl border border-line" :aria-label="t('pesanan.items')">
					<li v-for="m in menu" :key="m.id" class="flex items-center gap-2 px-3 py-1.5">
						<div class="min-w-0 flex-1"><p class="truncate text-sm font-medium text-fg">{{ m.name }}</p><p class="num text-xs text-muted">{{ formatRupiah(m.price) }}</p></div>
						<button type="button" class="grid size-10 shrink-0 place-items-center rounded-xl border border-line text-fg hover:bg-surface-2 disabled:opacity-40" :disabled="!qty[m.id]" :aria-label="t('pesanan.less', { name: m.name })" @click="bump(m, -1)"><Minus class="size-4" aria-hidden="true" /></button>
						<span class="num w-6 text-center text-sm font-semibold">{{ qty[m.id] || 0 }}</span>
						<button type="button" class="grid size-10 shrink-0 place-items-center rounded-xl border border-line text-fg hover:bg-surface-2" :aria-label="t('pesanan.more', { name: m.name })" @click="bump(m, 1)"><Plus class="size-4" aria-hidden="true" /></button>
					</li>
				</ul>
				<p v-if="itemError" class="mt-1.5 text-sm font-medium text-red-800 dark:text-red-300" role="alert">{{ itemError }}</p>
				<p class="num mt-2 text-sm font-semibold text-fg">{{ t('pesanan.summary', { n: chosenCount, total: formatRupiah(chosenTotal) }) }}</p>
			</fieldset>
			<Textarea v-model="form.note" :label="t('form.notes')" :rows="2" />
		</form>
		<template #footer>
			<Button variant="outline" @click="modalOpen = false">{{ t('action.cancel') }}</Button>
			<Button type="submit" form="order-form">{{ t('action.save') }}</Button>
		</template>
	</Modal>

	<ConfirmDialog v-model:open="cancelOpen" :item="cancelTarget ? `${cancelTarget.id} (${cancelTarget.table})` : ''" @confirm="doCancel()" />
	<ConfirmDialog v-model:open="crud.delOpen.value" :item="crud.delLabel.value" @confirm="crud.confirmDelete()" />
</template>
