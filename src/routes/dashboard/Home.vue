<script setup>
/** Beranda dashboard: Bento Grafik (grid 12 kolom asimetris, tanpa paragraf). */
import { computed } from 'vue';
import { Boxes, CalendarClock, ChefHat, Armchair, ChevronRight, TrendingUp, TrendingDown } from '@lucide/vue';
import PageHeader from '../../lib/components/PageHeader.vue';
import Card from '../../lib/components/Card.vue';
import Badge from '../../lib/components/Badge.vue';
import LineChart from '../../lib/charts/LineChart.vue';
import DonutChart from '../../lib/charts/DonutChart.vue';
import Heatmap from '../../lib/charts/Heatmap.vue';
import HBars from '../../lib/charts/HBars.vue';
import Ring from '../../lib/charts/Ring.vue';
import Funnel from '../../lib/charts/Funnel.vue';
import StackBars from '../../lib/charts/StackBars.vue';
import Spark from '../../lib/charts/Spark.vue';
import {
	getDailySales, getHeatmap, getMenu, getStock, stockState, getKitchenOrders, getReservations, getTables,
	MENU_CATS, MONTH_TARGET, TODAY, TODAY_LABEL_DATE
} from '../../lib/data/resto.js';
import { formatRupiah, formatRupiahShort, formatPercent } from '../../lib/utils/format.js';
import { link } from '../../lib/utils/paths.js';
import { t, i18n } from '../../lib/i18n/index.js';
import { useTitle } from '../../lib/utils/head.js';

useTitle(() => `${t('home.title')} · ${t('brand.name')}`);

const sales = getDailySales();
/** Omzet hari ini (sintetis, sampai jam 11.00 lebih sedikit dari hari penuh). */
const TODAY_REVENUE = 11_450_000;
const WD = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const wdKey = (iso) => WD[new Date(`${iso}T12:00:00+07:00`).getDay()];

const todayLabel = computed(() =>
	new Intl.DateTimeFormat(i18n.intl, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Jakarta' }).format(TODAY_LABEL_DATE)
);
const short = (v) => formatRupiahShort(v, i18n.intl);

/* 14 hari vs 14 hari sebelumnya */
const cur14 = [...sales.slice(-13).map((d) => ({ date: d.date, value: d.revenue })), { date: TODAY, value: TODAY_REVENUE }];
const prev14 = sales.slice(-27, -13).map((d) => ({ date: d.date, value: d.revenue }));
const lineData = cur14.map((d) => ({ label: d.date.slice(8), value: d.value }));
const lineCompare = prev14.map((d) => ({ label: d.date.slice(8), value: d.value }));
const sparkData = cur14.map((d) => d.value);
const sum = (a) => a.reduce((s, v) => s + v, 0);
const delta = sum(cur14.map((d) => d.value)) / sum(prev14.map((d) => d.value)) - 1;

/* Donat kategori (14 hari) */
const catTotals = MENU_CATS.map((_, i) => sum(sales.slice(-14).map((d) => d.cats[i])));
const donut = computed(() => MENU_CATS.map((c, i) => ({ label: t(`cat.${c}`), value: catTotals[i] })));

/* Heatmap */
const heat = getHeatmap();
const heatRows = computed(() => ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((k) => t(`weekday.${k}`)));
const heatCols = heat.hours.map((h) => String(h));

/* Menu terlaris */
const topMenu = [...getMenu()].sort((a, b) => b.sold - a.sold).slice(0, 6).map((m) => ({ label: m.name, value: m.sold }));

/* Target bulan */
const monthRevenue = sum(sales.filter((d) => d.date >= '2026-12-01').map((d) => d.revenue)) + TODAY_REVENUE;
const monthPct = monthRevenue / MONTH_TARGET;
const DAYS_LEFT = 16;
const perDay = Math.max(0, MONTH_TARGET - monthRevenue) / DAYS_LEFT;

/* Perlu tindakan */
const lowStock = getStock().filter((s) => stockState(s) !== 'ok').length;
const pendingRsv = getReservations().filter((r) => r.status === 'pending' && r.date >= TODAY).length;
const slowOrders = getKitchenOrders().filter((o) => o.status !== 'ready' && o.waitMin > 15).length;
const soonTables = getTables().filter((tb) => tb.status === 'reserved').length;
const actions = computed(() => [
	{ id: 'stock', icon: Boxes, label: t('home.act.stock'), n: lowStock, tone: 'danger', href: link('/dashboard/stok') },
	{ id: 'rsv', icon: CalendarClock, label: t('home.act.rsv'), n: pendingRsv, tone: 'warning', href: link('/dashboard/reservasi') },
	{ id: 'orders', icon: ChefHat, label: t('home.act.orders'), n: slowOrders, tone: 'danger', href: link('/dashboard/pesanan') },
	{ id: 'tables', icon: Armchair, label: t('home.act.tables'), n: soonTables, tone: 'info', href: link('/dashboard/meja') }
]);

/* Funnel reservasi (pekan ini) */
const funnel = computed(() => [
	{ label: t('home.funnel.booked'), value: 126 },
	{ label: t('home.funnel.came'), value: 109 },
	{ label: t('home.funnel.paid'), value: 104 }
]);

/* Batang bertumpuk 7 hari */
const last7 = sales.slice(-7);
const stackData = computed(() => last7.map((d) => ({ label: t(`weekday.${wdKey(d.date)}`), parts: d.cats })));
const stackSeries = computed(() => MENU_CATS.map((c, i) => ({ label: t(`cat.${c}`), color: `var(--chart-${i + 1})` })));
</script>

<template>
	<PageHeader :title="todayLabel">
		<template #actions>
			<Badge tone="accent">{{ t('home.shift') }}</Badge>
		</template>
	</PageHeader>

	<div class="grid grid-cols-1 gap-4 lg:grid-cols-12">
		<Card tone="coral" :title="t('home.revenue')" class="lg:col-span-8">
			<div class="mb-3 flex flex-wrap items-center gap-x-5 gap-y-2">
				<p class="num font-display text-3xl leading-none font-extrabold text-fg">{{ formatRupiah(TODAY_REVENUE) }}</p>
				<Badge :tone="delta >= 0 ? 'success' : 'danger'" :dot="false">
					<TrendingUp v-if="delta >= 0" class="size-3.5" aria-hidden="true" />
					<TrendingDown v-else class="size-3.5" aria-hidden="true" />
					<span class="num">{{ formatPercent(Math.abs(delta), i18n.intl) }}</span>
				</Badge>
				<div class="w-28"><Spark :data="sparkData" :aria-label="t('home.sparkLabel')" /></div>
				<ul class="ml-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
					<li class="flex items-center gap-1.5"><span class="h-0.5 w-4 rounded bg-primary" aria-hidden="true"></span>{{ t('home.last14') }}</li>
					<li class="flex items-center gap-1.5"><span class="h-0.5 w-4 rounded bg-accent" aria-hidden="true"></span>{{ t('home.prev14') }}</li>
				</ul>
			</div>
			<LineChart :data="lineData" :compare="lineCompare" :format="short" :height="250" :aria-label="t('home.revenueChart')" />
		</Card>

		<Card tone="plain" :title="t('home.categories')" class="lg:col-span-4">
			<DonutChart :data="donut" :format="short" :center-value="short(sum(catTotals)).replace('Rp ', '')" :center-label="t('home.days14')" :aria-label="t('home.categoriesChart')" />
		</Card>

		<Card tone="sun" :title="t('home.todo')" class="lg:col-span-4">
			<ul class="grid grid-cols-1 gap-1">
				<li v-for="a in actions" :key="a.id">
					<a :href="a.href" class="group flex min-h-11 items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-surface-2">
						<component :is="a.icon" class="size-5 shrink-0 text-muted" aria-hidden="true" />
						<span class="min-w-0 flex-1 text-sm font-medium text-fg">{{ a.label }}</span>
						<Badge :tone="a.tone" :dot="false"><span class="num">{{ a.n }}</span></Badge>
						<ChevronRight class="size-4 shrink-0 text-muted transition group-hover:translate-x-0.5" aria-hidden="true" />
					</a>
				</li>
			</ul>
		</Card>

		<Card tone="teal" :title="t('home.busy')" class="lg:col-span-5">
			<Heatmap :rows="heatRows" :cols="heatCols" :matrix="heat.rows" :unit="t('home.tx')" :aria-label="t('home.busyChart')" />
		</Card>

		<Card tone="coral" :title="t('home.target')" class="lg:col-span-3">
			<div class="flex flex-col items-center gap-3">
				<Ring half :size="200" :stroke="16" :value="monthPct" :aria-label="t('home.targetChart')">
					<span class="num font-display text-3xl leading-none font-extrabold text-fg">{{ formatPercent(monthPct, i18n.intl) }}</span>
				</Ring>
				<p class="num text-center text-sm text-muted">{{ short(monthRevenue) }} / {{ short(MONTH_TARGET) }}</p>
				<dl class="grid w-full grid-cols-2 gap-2 text-center">
					<div class="rounded-xl bg-surface-2 p-2">
						<dt class="truncate text-xs text-muted">{{ t('home.daysLeft') }}</dt>
						<dd class="num font-display text-lg font-extrabold text-fg">{{ DAYS_LEFT }}</dd>
					</div>
					<div class="rounded-xl bg-surface-2 p-2">
						<dt class="truncate text-xs text-muted">{{ t('home.perDay') }}</dt>
						<dd class="num truncate font-display text-lg font-extrabold text-fg">{{ short(perDay) }}</dd>
					</div>
				</dl>
			</div>
		</Card>

		<Card tone="plain" :title="t('home.topMenu')" class="lg:col-span-4">
			<HBars :data="topMenu" :aria-label="t('home.topMenuChart')" />
		</Card>

		<Card tone="teal" :title="t('home.byCategory')" class="lg:col-span-5">
			<StackBars :data="stackData" :series="stackSeries" :format="short" :height="210" :aria-label="t('home.byCategoryChart')" />
		</Card>

		<Card tone="sun" :title="t('home.funnel.title')" class="lg:col-span-3">
			<Funnel :data="funnel" :aria-label="t('home.funnel.chart')" />
		</Card>
	</div>
</template>
