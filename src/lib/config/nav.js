/** Menu sidebar dashboard. `label` = kunci i18n. `href` tanpa base path. */
import { LayoutDashboard, CalendarCheck, ChefHat, LayoutGrid, UtensilsCrossed, Boxes, ChartColumn } from '@lucide/vue';

export const NAV = [
	{ href: '/dashboard', label: 'nav.dashboard', icon: LayoutDashboard },
	{ href: '/dashboard/reservasi', label: 'nav.reservasi', icon: CalendarCheck },
	{ href: '/dashboard/pesanan', label: 'nav.pesanan', icon: ChefHat },
	{ href: '/dashboard/meja', label: 'nav.meja', icon: LayoutGrid },
	{ href: '/dashboard/menu', label: 'nav.menu', icon: UtensilsCrossed },
	{ href: '/dashboard/stok', label: 'nav.stok', icon: Boxes },
	{ href: '/dashboard/laporan', label: 'nav.laporan', icon: ChartColumn }
];

export const NAV_LABELS = Object.fromEntries(NAV.map((i) => [i.href, i.label]));
