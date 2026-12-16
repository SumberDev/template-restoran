<script setup>
/** Halaman Laporan: bento 6 sel (omzet, rata-rata transaksi, menu terlaris, metode bayar, kategori, jam sibuk) dan rekap harian. */
import { computed, ref } from 'vue';
import PageHeader from '../../lib/components/PageHeader.vue';
import Button from '../../lib/components/Button.vue';
import Card from '../../lib/components/Card.vue';
import Segmented from '../../lib/components/Segmented.vue';
import DataTable from '../../lib/components/DataTable.vue';
import LineChart from '../../lib/charts/LineChart.vue';
import MiniBars from '../../lib/charts/MiniBars.vue';
import Spark from '../../lib/charts/Spark.vue';
import HBars from '../../lib/charts/HBars.vue';
import DonutChart from '../../lib/charts/DonutChart.vue';
import StackBars from '../../lib/charts/StackBars.vue';
import Heatmap from '../../lib/charts/Heatmap.vue';
import { getDailySales, getHeatmap, getMenu, MENU_CATS, PAY_SPLIT } from '../../lib/data/resto.js';
import { toast } from '../../lib/stores/toast.js';
import { formatDate, formatNumber, formatPercent, formatRupiah, formatRupiahShort } from '../../lib/utils/format.js';
import { t, i18n } from '../../lib/i18n/index.js';
import { useTitle } from '../../lib/utils/head.js';

useTitle(() => `${t('nav.laporan')} · ${t('brand.name')}`);

const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const dow = (iso) => new Date(`${iso}T12:00:00+07:00`).getDay();
const money = (v) => formatRupiahShort(v, i18n.intl);
const sum = (list, k) => list.reduce((s, r) => s + r[k], 0);

const sales = getDailySales();
const heat = getHeatmap();
const menu = getMenu();

const period = ref('7');
const periodOpts = computed(() => [
	{ value: '7', label: t('laporan.p7') },
	{ value: '30', label: t('laporan.p30') },
	{ value: 'month', label: t('laporan.pMonth') }
]);
const days = computed(() => (period.value === 'month' ? sales.filter((s) => s.date.startsWith('2026-12')).length : Number(period.value)));
const current = computed(() => sales.slice(sales.length - days.value));
const previous = computed(() => sales.slice(sales.length - 2 * days.value, sales.length - days.value));

const shortLabel = (iso) => `${Number(iso.slice(8))}/${Number(iso.slice(5, 7))}`;
const lineData = computed(() => current.value.map((s) => ({ label: shortLabel(s.date), value: s.revenue })));
const compareData = computed(() => previous.value.map((s, i) => ({ label: shortLabel(current.value[i].date), value: s.revenue })));
const totalRev = computed(() => sum(current.value, 'revenue'));
const prevRev = computed(() => sum(previous.value, 'revenue'));
const delta = computed(() => (prevRev.value ? totalRev.value / prevRev.value - 1 : 0));
const deltaText = computed(() => `${delta.value >= 0 ? '+' : ''}${formatPercent(delta.value, i18n.intl)}`);

const avgTx = computed(() => Math.round(totalRev.value / Math.max(1, sum(current.value, 'tx'))));
const prevAvgTx = computed(() => Math.round(prevRev.value / Math.max(1, sum(previous.value, 'tx'))));
const avgDelta = computed(() => (prevAvgTx.value ? avgTx.value / prevAvgTx.value - 1 : 0));
const txBars = computed(() => current.value.map((s) => ({ label: s.date.slice(5), value: s.tx })));
const avgSeries = computed(() => current.value.map((s) => s.avg));
const txTotal = computed(() => sum(current.value, 'tx'));

const topMenu = computed(() => [...menu].sort((a, b) => b.sold - a.sold).slice(0, 6).map((m) => ({ label: m.name, value: m.sold })));

const payData = computed(() => PAY_SPLIT.map((p) => ({ label: t(`pay.${p.key}`), value: p.value })));

const CAT_COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)'];
const catSeries = computed(() => MENU_CATS.map((c, i) => ({ label: t(`cat.${c}`), color: CAT_COLORS[i] })));
const catData = computed(() => sales.slice(-7).map((s) => ({ label: t(`weekday.${WEEKDAYS[dow(s.date)]}`), parts: s.cats })));

const heatRows = computed(() => ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((d) => t(`weekday.${d}`)));
const heatCols = heat.hours.map((h) => String(h));

const recap = computed(() =>
	[...sales].reverse().map((s) => ({ id: s.date, date: s.date, dateLabel: formatDate(s.date, 'medium', i18n.intl), tx: s.tx, revenue: s.revenue, avg: s.avg }))
);
const columns = computed(() => [
	{ key: 'date', label: t('laporan.col.date'), sortable: true },
	{ key: 'tx', label: t('laporan.col.tx'), sortable: true, align: 'right' },
	{ key: 'revenue', label: t('laporan.col.revenue'), sortable: true, align: 'right' },
	{ key: 'avg', label: t('laporan.col.avg'), sortable: true, align: 'right', hideBelow: 'sm' }
]);
</script>

<template>
	<PageHeader :title="t('nav.laporan')">
		<template #actions>
			<Segmented v-model="period" :options="periodOpts" :aria-label="t('laporan.period')" />
			<Button variant="outline" @click="toast.info(t('toast.exportStarted'))">{{ t('action.export') }}</Button>
		</template>
	</PageHeader>

	<div class="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
		<Card class="lg:col-span-8" :title="t('laporan.revenue')" tone="coral">
			<template #actions><span class="num font-bold">{{ formatRupiahShort(totalRev, i18n.intl) }} · {{ deltaText }}</span></template>
			<LineChart :data="lineData" :compare="compareData" :format="money" :height="260" :aria-label="t('laporan.chart.revenue')" />
			<ul class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
				<li class="flex items-center gap-1.5"><span class="h-0.5 w-4 rounded-full bg-primary"></span>{{ t('laporan.legendCurrent') }}</li>
				<li class="flex items-center gap-1.5"><span class="h-0.5 w-4 rounded-full bg-accent"></span>{{ t('laporan.legendPrev') }}</li>
			</ul>
		</Card>

		<Card class="lg:col-span-4" :title="t('laporan.avgTx')" tone="teal">
			<p class="num font-display text-4xl leading-none font-extrabold text-fg">{{ formatRupiah(avgTx) }}</p>
			<p :class="['num mt-2 text-sm font-semibold', avgDelta >= 0 ? 'text-green-800 dark:text-green-300' : 'text-red-800 dark:text-red-300']">{{ avgDelta >= 0 ? '+' : '' }}{{ formatPercent(avgDelta, i18n.intl) }} · {{ t('laporan.txCount', { n: formatNumber(txTotal, i18n.intl) }) }}</p>
			<div class="mt-4"><Spark :data="avgSeries" :height="110" color="var(--chart-2)" :aria-label="t('laporan.chart.avgTx')" /></div>
			<p class="mt-5 text-xs font-semibold text-muted">{{ t('laporan.chart.txPerDay') }}</p>
			<div class="mt-2"><MiniBars :data="txBars" :height="110" color="var(--chart-1)" :aria-label="t('laporan.chart.txPerDay')" /></div>
		</Card>

		<Card class="lg:col-span-6" :title="t('laporan.topMenu')" tone="sun">
			<HBars :data="topMenu" :aria-label="t('laporan.chart.topMenu')" />
		</Card>

		<Card class="lg:col-span-6" :title="t('laporan.payMethod')" tone="teal">
			<DonutChart :data="payData" :format="(v) => `${v}%`" :center-value="`${PAY_SPLIT.length}`" :center-label="t('laporan.methods')" :aria-label="t('laporan.chart.pay')" />
		</Card>

		<Card class="lg:col-span-6" :title="t('laporan.byCategory')" tone="coral">
			<StackBars :data="catData" :series="catSeries" :format="money" :height="220" :aria-label="t('laporan.chart.category')" />
		</Card>

		<Card class="lg:col-span-6" :title="t('laporan.peakHours')" tone="sun">
			<Heatmap :rows="heatRows" :cols="heatCols" :matrix="heat.rows" :unit="t('laporan.unitTx')" :aria-label="t('laporan.chart.heat')" />
		</Card>
	</div>

	<Card :title="t('laporan.daily')" tone="coral">
		<DataTable :rows="recap" :columns="columns" :search-keys="['date', 'dateLabel']" :page-size="10" :search-placeholder="t('laporan.search')">
			<template #cell="{ row, col }">
				<span v-if="col.key === 'date'" class="num whitespace-nowrap font-semibold text-fg">{{ row.dateLabel }}</span>
				<span v-else-if="col.key === 'tx'" class="num">{{ row.tx }}</span>
				<span v-else-if="col.key === 'revenue'" class="num whitespace-nowrap font-semibold">{{ formatRupiah(row.revenue) }}</span>
				<span v-else-if="col.key === 'avg'" class="num whitespace-nowrap">{{ formatRupiah(row.avg) }}</span>
				<template v-else>{{ row[col.key] }}</template>
			</template>
		</DataTable>
	</Card>
</template>
