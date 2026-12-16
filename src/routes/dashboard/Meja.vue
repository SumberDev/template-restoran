<script setup>
/** Halaman Denah Meja: denah SVG interaktif, gabung/pisah meja, daftar meja. */
import { computed, ref } from 'vue';
import { Plus, Pencil, Trash2, Link2, Unlink } from '@lucide/vue';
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
import Ring from '../../lib/charts/Ring.vue';
import Spark from '../../lib/charts/Spark.vue';
import { STATUS_TONE } from '../../lib/config/status.js';
import { getTables, ZONES } from '../../lib/data/resto.js';
import { useCrud } from '../../lib/utils/useCrud.js';
import { toast } from '../../lib/stores/toast.js';
import { t } from '../../lib/i18n/index.js';
import { useTitle } from '../../lib/utils/head.js';

useTitle(() => `${t('nav.meja')} · ${t('brand.name')}`);

const STATUSES = ['free', 'occupied', 'reserved'];
const SHAPES = ['round', 'square', 'rect'];
const FILL = { free: 'var(--accent)', occupied: 'var(--primary)', reserved: 'var(--sun)' };
const INK = { free: 'var(--accent-fg)', occupied: 'var(--primary-fg)', reserved: 'oklch(0.26 0.05 60)' };

// Meja bernomor 23 sampai 26 sengaja tanpa koordinat: hanya muncul di daftar.
const extra = [
	['dalam', 4, 'square'],
	['dalam', 4, 'square'],
	['keluarga', 6, 'rect'],
	['teras', 2, 'round']
].map(([zone, seats, shape], i) => ({ id: `M${23 + i}`, name: `Meja ${23 + i}`, zone, seats, shape, x: null, y: null, w: 10, h: 10, status: 'free', guests: 0, seatedMin: 0, reservedAt: '', merged: '' }));

const crud = useCrud([...getTables().map((x) => ({ ...x })), ...extra], {
	blank: () => ({ name: '', zone: 'teras', seats: 2, shape: 'round', x: null, y: null, w: 10, h: 10, status: 'free', guests: 0, seatedMin: 0, reservedAt: '', merged: '' }),
	validate: (f) => ({
		name: !String(f.name).trim() ? 'validation.required' : '',
		seats: !(Number(f.seats) > 0) ? 'validation.positive' : ''
	}),
	makeId: (rows) => `M${String(Math.max(...rows.map((r) => Number(String(r.id).replace(/\D/g, '')) || 0)) + 1).padStart(2, '0')}`,
	label: (r) => r.name
});
const origSave = crud.save;
function save() {
	crud.form.seats = Number(crud.form.seats);
	origSave();
}
const all = crud.rows;
const placed = computed(() => all.value.filter((x) => x.x !== null));

/* ------------------------------------------------------------ Strip */
const taken = computed(() => placed.value.filter((x) => x.status !== 'free').length);
const occupancy = computed(() => (placed.value.length ? taken.value / placed.value.length : 0));
const seatsTaken = computed(() => placed.value.filter((x) => x.status === 'occupied').reduce((s, x) => s + x.guests, 0));
const seatsTotal = computed(() => placed.value.reduce((s, x) => s + x.seats, 0));
const zoneBars = computed(() => ZONES.map((z) => ({ label: t(`zone.${z}`), value: placed.value.filter((x) => x.zone === z && x.status === 'occupied').reduce((s, x) => s + x.guests, 0) })));
const seatedList = computed(() => placed.value.filter((x) => x.status === 'occupied').map((x) => x.seatedMin).sort((a, b) => a - b));
const avgSeated = computed(() => (seatedList.value.length ? Math.round(seatedList.value.reduce((a, b) => a + b, 0) / seatedList.value.length) : 0));

/* ------------------------------------------------------------ Denah */
const selectedId = ref('');
const selected = computed(() => all.value.find((x) => x.id === selectedId.value) || null);
const mergeMode = ref(false);
const mergeSel = ref([]);

const wavePath = (y) => `M0 ${y}${Array.from({ length: 20 }, (_, i) => `${i ? ' T' : ' Q2.5 ' + (y - 1.2) + ' '}${(i + 1) * 5} ${y}`).join('')}`;
const waves = [wavePath(1.4), wavePath(2.6)];

const labelOf = (x) => (x.parts ? x.parts.map((p) => p.name.replace(/^\D+/, '') || p.name).join('+') : x.name.replace(/^\D+/, '') || x.name);

function seatDots(x) {
	const cx = x.x + x.w / 2;
	const cy = x.y + x.h / 2;
	if (x.shape === 'round') {
		const r = x.w / 2 + 1.5;
		return Array.from({ length: x.seats }, (_, i) => ({ cx: cx + r * Math.cos((2 * Math.PI * i) / x.seats - Math.PI / 2), cy: cy + r * Math.sin((2 * Math.PI * i) / x.seats - Math.PI / 2) }));
	}
	const top = Math.ceil(x.seats / 2);
	const bottom = x.seats - top;
	const row = (n, y) => Array.from({ length: n }, (_, i) => ({ cx: x.x + (x.w * (i + 0.5)) / n, cy: y }));
	return [...row(top, x.y - 1.5), ...row(bottom, x.y + x.h + 1.5)];
}
const drawn = computed(() => placed.value.map((x) => ({ x, seats: seatDots(x), label: labelOf(x), fill: FILL[x.status], ink: INK[x.status] })));

function isSel(id) {
	return id === selectedId.value || mergeSel.value.includes(id);
}
function pick(x) {
	if (mergeMode.value && !x.parts) {
		mergeSel.value = mergeSel.value.includes(x.id) ? mergeSel.value.filter((i) => i !== x.id) : [...mergeSel.value.slice(-1), x.id];
		return;
	}
	selectedId.value = x.id;
}
function toggleMerge() {
	mergeMode.value = !mergeMode.value;
	mergeSel.value = [];
}
const gap = (a, b) => Math.max(0, Math.max(a.x, b.x) - Math.min(a.x + a.w, b.x + b.w), Math.max(a.y, b.y) - Math.min(a.y + a.h, b.y + b.h));
const mergePair = computed(() => mergeSel.value.map((id) => all.value.find((x) => x.id === id)).filter(Boolean));
function doMerge() {
	const [a, b] = mergePair.value;
	if (mergePair.value.length < 2 || gap(a, b) > 6) {
		toast.error(t('meja.notAdjacent'));
		return;
	}
	const x0 = Math.min(a.x, b.x);
	const y0 = Math.min(a.y, b.y);
	const status = a.status === b.status ? a.status : [a, b].some((m) => m.status === 'occupied') ? 'occupied' : 'reserved';
	const merged = {
		id: `${a.id}-${b.id}`,
		name: `${a.name} + ${b.name}`,
		zone: a.zone,
		seats: a.seats + b.seats,
		shape: 'rect',
		x: x0,
		y: y0,
		w: Math.max(a.x + a.w, b.x + b.w) - x0,
		h: Math.max(a.y + a.h, b.y + b.h) - y0,
		status,
		guests: a.guests + b.guests,
		seatedMin: Math.max(a.seatedMin, b.seatedMin),
		reservedAt: a.reservedAt || b.reservedAt,
		merged: 'yes',
		parts: [{ ...a }, { ...b }]
	};
	const i = all.value.findIndex((x) => x.id === a.id);
	all.value = all.value.filter((x) => x.id !== a.id && x.id !== b.id);
	all.value.splice(Math.min(i, all.value.length), 0, merged);
	toast.success(t('meja.merged', { name: merged.name }));
	mergeSel.value = [];
	mergeMode.value = false;
	selectedId.value = merged.id;
}
function split(m) {
	const i = all.value.findIndex((x) => x.id === m.id);
	all.value.splice(i, 1, ...m.parts.map((p) => ({ ...p })));
	selectedId.value = m.parts[0].id;
	toast.success(t('meja.splitDone', { name: m.name }));
}
function setStatus(m, s) {
	m.status = s;
	if (s === 'free') Object.assign(m, { guests: 0, seatedMin: 0, reservedAt: '' });
	if (s === 'occupied') Object.assign(m, { guests: m.guests || Math.min(m.seats, 2), seatedMin: m.seatedMin || 1, reservedAt: '' });
	if (s === 'reserved') Object.assign(m, { guests: 0, seatedMin: 0, reservedAt: m.reservedAt || '19.00' });
	toast.success(t('meja.statusSet', { name: m.name, status: t(`status.${s}`) }));
}

/* ------------------------------------------------------------ Daftar */
const zoneFilter = ref('all');
const rows = computed(() => all.value.filter((r) => zoneFilter.value === 'all' || r.zone === zoneFilter.value));
const zoneOpts = computed(() => [
	{ value: 'all', label: t('action.all'), count: all.value.length },
	...ZONES.map((z) => ({ value: z, label: t(`zone.${z}`), count: all.value.filter((r) => r.zone === z).length }))
]);
const columns = computed(() => [
	{ key: 'name', label: t('meja.col.name'), sortable: true },
	{ key: 'zone', label: t('meja.col.zone'), sortable: true },
	{ key: 'seats', label: t('meja.col.seats'), sortable: true, align: 'right' },
	{ key: 'shape', label: t('meja.col.shape'), hideBelow: 'md' },
	{ key: 'status', label: t('meja.col.status'), sortable: true }
]);
const zoneSelect = computed(() => ZONES.map((z) => ({ value: z, label: t(`zone.${z}`) })));
const shapeSelect = computed(() => SHAPES.map((s) => ({ value: s, label: t(`meja.shape.${s}`) })));
</script>

<template>
	<PageHeader :title="t('nav.meja')">
		<template #actions>
			<Button data-testid="open-modal" @click="crud.openNew()"><Plus class="size-4" aria-hidden="true" />{{ t('meja.add') }}</Button>
		</template>
	</PageHeader>

	<div class="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
		<Tile :label="t('meja.occupancy')" :value="`${Math.round(occupancy * 100)}%`" :sub="t('meja.takenOf', { taken, total: placed.length })">
			<div class="flex justify-end"><Ring :value="occupancy" :size="64" :stroke="8" :aria-label="t('meja.chart.occupancy')" color="var(--chart-1)" /></div>
		</Tile>
		<Tile :label="t('meja.seats')" :value="`${seatsTaken} / ${seatsTotal - seatsTaken}`" :sub="t('meja.seatsHint')">
			<MiniBars :data="zoneBars" :aria-label="t('meja.chart.seats')" :height="40" color="var(--chart-2)" />
		</Tile>
		<Tile class="sm:col-span-2 xl:col-span-1" :label="t('meja.avgSeated')" :value="t('meja.minutes', { n: avgSeated })" :sub="t('meja.seatedCount', { n: seatedList.length })">
			<Spark :data="seatedList.length > 1 ? seatedList : [0, 0]" color="var(--chart-3)" :aria-label="t('meja.chart.seated')" />
		</Tile>
	</div>

	<div class="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
		<Card :title="t('meja.mapTitle')" tone="teal">
			<template #actions>
				<Button size="sm" :variant="mergeMode ? 'primary' : 'outline'" class="min-h-10" :aria-pressed="mergeMode" data-testid="merge-toggle" @click="toggleMerge()"><Link2 class="size-4" aria-hidden="true" />{{ t('meja.mergeMode') }}</Button>
			</template>
			<div v-if="mergeMode" class="mb-3 flex flex-wrap items-center gap-2">
				<Badge tone="info" class="num">{{ t('meja.picked', { n: mergePair.length }) }}</Badge>
				<Button size="sm" class="min-h-10" :disabled="mergePair.length < 2" data-testid="merge-do" @click="doMerge()">{{ t('meja.merge') }}</Button>
			</div>
			<div class="relative overflow-x-auto rounded-xl">
				<svg viewBox="0 0 100 80" class="block h-auto w-full min-w-[560px]" role="group" :aria-label="t('meja.mapLabel')">
					<rect x="0" y="0" width="100" height="80" rx="2" fill="var(--surface-2)" />
					<path v-for="(w, i) in waves" :key="i" :d="w" fill="none" stroke="var(--chart-2)" stroke-width="0.6" :opacity="i ? 0.4 : 0.8" />
					<text x="8" y="5.4" font-size="2.4" font-weight="700" fill="var(--muted)">{{ t('zone.teras') }}</text>
					<text x="8" y="25.5" font-size="2.6" font-weight="700" fill="var(--muted)">{{ t('zone.dalam') }}</text>
					<text x="68" y="24.8" font-size="2.6" font-weight="700" fill="var(--muted)">{{ t('zone.keluarga') }}</text>
					<g v-for="d in drawn" :key="d.x.id" role="button" tabindex="0" class="cursor-pointer outline-none [&:focus-visible>.hit]:stroke-[var(--fg)] [&:focus-visible>.hit]:stroke-[0.9]" :aria-pressed="isSel(d.x.id)" :aria-label="`${d.x.name}, ${t('meja.seatsN', { n: d.x.seats })}, ${t(`status.${d.x.status}`)}`" @click="pick(d.x)" @keydown.enter.prevent="pick(d.x)" @keydown.space.prevent="pick(d.x)">
						<circle v-for="(s, i) in d.seats" :key="i" :cx="s.cx" :cy="s.cy" r="1.1" :fill="d.fill" opacity="0.55" />
						<ellipse v-if="d.x.shape === 'round'" class="hit" :cx="d.x.x + d.x.w / 2" :cy="d.x.y + d.x.h / 2" :rx="d.x.w / 2" :ry="d.x.h / 2" :fill="d.fill" :stroke="isSel(d.x.id) ? 'var(--fg)' : 'var(--surface)'" :stroke-width="isSel(d.x.id) ? 0.9 : 0.4" :stroke-dasharray="mergeSel.includes(d.x.id) ? '1.5 1' : undefined" />
						<rect v-else class="hit" :x="d.x.x" :y="d.x.y" :width="d.x.w" :height="d.x.h" rx="1.6" :fill="d.fill" :stroke="isSel(d.x.id) ? 'var(--fg)' : 'var(--surface)'" :stroke-width="isSel(d.x.id) ? 0.9 : 0.4" :stroke-dasharray="mergeSel.includes(d.x.id) ? '1.5 1' : undefined" />
						<text :x="d.x.x + d.x.w / 2" :y="d.x.y + d.x.h / 2 + 1.1" text-anchor="middle" font-size="3.2" font-weight="800" :fill="d.ink" pointer-events="none">{{ d.label }}</text>
					</g>
				</svg>
			</div>
			<ul class="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-fg" :aria-label="t('meja.legend')">
				<li class="flex items-center gap-2"><span class="size-3.5 rounded-full bg-accent" aria-hidden="true"></span>{{ t('status.free') }}</li>
				<li class="flex items-center gap-2"><span class="size-3.5 rounded-full bg-primary" aria-hidden="true"></span>{{ t('status.occupied') }}</li>
				<li class="flex items-center gap-2"><span class="size-3.5 rounded-full bg-sun" aria-hidden="true"></span>{{ t('status.reserved') }}</li>
			</ul>
		</Card>

		<Card :title="t('meja.detail')" tone="sun">
			<div v-if="selected" class="flex flex-col gap-4" data-testid="table-detail">
				<div class="min-w-0">
					<p class="truncate font-display text-xl font-extrabold text-fg">{{ selected.name }}</p>
					<Badge :tone="STATUS_TONE[selected.status]" class="mt-1">{{ t(`status.${selected.status}`) }}</Badge>
				</div>
				<dl class="grid grid-cols-2 gap-3 text-sm">
					<div><dt class="text-xs text-muted">{{ t('meja.col.zone') }}</dt><dd class="font-semibold text-fg">{{ t(`zone.${selected.zone}`) }}</dd></div>
					<div><dt class="text-xs text-muted">{{ t('meja.col.seats') }}</dt><dd class="num font-semibold text-fg">{{ selected.seats }}</dd></div>
					<div><dt class="text-xs text-muted">{{ t('meja.guests') }}</dt><dd class="num font-semibold text-fg">{{ selected.guests }}</dd></div>
					<div><dt class="text-xs text-muted">{{ t('meja.seatedFor') }}</dt><dd class="num font-semibold text-fg">{{ selected.status === 'occupied' ? t('meja.minutes', { n: selected.seatedMin }) : '0' }}</dd></div>
					<div class="col-span-2"><dt class="text-xs text-muted">{{ t('meja.reservedAt') }}</dt><dd class="num font-semibold text-fg">{{ selected.reservedAt || '0' }}</dd></div>
				</dl>
				<div class="flex flex-wrap gap-2" role="group" :aria-label="t('meja.setStatus')">
					<Button v-for="s in STATUSES" :key="s" size="sm" class="min-h-10" :variant="selected.status === s ? 'primary' : 'outline'" :aria-pressed="selected.status === s" :data-testid="`set-${s}`" @click="setStatus(selected, s)">{{ t(`status.${s}`) }}</Button>
				</div>
				<Button v-if="selected.parts" variant="outline" class="min-h-10" data-testid="split" @click="split(selected)"><Unlink class="size-4" aria-hidden="true" />{{ t('meja.split') }}</Button>
			</div>
			<p v-else class="py-8 text-center text-sm text-muted">{{ t('meja.pickHint') }}</p>
		</Card>
	</div>

	<Card :title="t('meja.listTitle')" tone="coral">
		<DataTable :rows="rows" :columns="columns" :search-keys="['id', 'name']" :page-size="8" :search-placeholder="t('meja.search')">
			<template #toolbar><Segmented v-model="zoneFilter" :options="zoneOpts" :aria-label="t('meja.filter')" /></template>
			<template #cell="{ row, col }">
				<span v-if="col.key === 'name'" class="block truncate font-semibold text-fg">{{ row.name }}</span>
				<span v-else-if="col.key === 'zone'">{{ t(`zone.${row.zone}`) }}</span>
				<span v-else-if="col.key === 'seats'" class="num font-semibold">{{ row.seats }}</span>
				<span v-else-if="col.key === 'shape'">{{ t(`meja.shape.${row.shape}`) }}</span>
				<Badge v-else-if="col.key === 'status'" :tone="STATUS_TONE[row.status]">{{ t(`status.${row.status}`) }}</Badge>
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

	<Modal v-model:open="crud.modalOpen.value" :title="crud.editing.value ? t('meja.edit') : t('meja.add')">
		<form id="table-form" class="grid grid-cols-1 gap-4 sm:grid-cols-2" novalidate @submit.prevent="save">
			<Input v-model="crud.form.name" class="sm:col-span-2" :label="t('form.name')" required autocomplete="off" :error="crud.errors.name" />
			<Select v-model="crud.form.zone" :label="t('meja.col.zone')" :options="zoneSelect" />
			<Input v-model="crud.form.seats" :label="t('meja.col.seats')" type="number" min="1" required :error="crud.errors.seats" />
			<Select v-model="crud.form.shape" class="sm:col-span-2" :label="t('meja.col.shape')" :options="shapeSelect" />
		</form>
		<template #footer>
			<Button variant="outline" @click="crud.modalOpen.value = false">{{ t('action.cancel') }}</Button>
			<Button type="submit" form="table-form">{{ t('action.save') }}</Button>
		</template>
	</Modal>

	<ConfirmDialog v-model:open="crud.delOpen.value" :item="crud.delLabel.value" @confirm="crud.confirmDelete()" />
</template>
