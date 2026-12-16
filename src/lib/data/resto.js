/**
 * Data contoh Dapur Laguna (deterministik, seeded). Dipakai bersama oleh beranda dan semua halaman manajemen
 * supaya angka di grafik, daftar, dan strip ringkasan selalu konsisten.
 */
import { createRng, FIRST_NAMES, LAST_NAMES } from './dummy.js';

export const TODAY = '2026-12-15';
export const TODAY_LABEL_DATE = new Date('2026-12-15T11:00:00+07:00');

/** @param {string} iso yyyy-mm-dd @param {number} delta hari */
export function shiftDay(iso, delta) {
	const d = new Date(`${iso}T12:00:00+07:00`);
	d.setDate(d.getDate() + delta);
	return d.toISOString().slice(0, 10);
}

const cache = {};
/** @template T @param {string} k @param {() => T} fn @returns {T} */
const memo = (k, fn) => (cache[k] ??= fn());

const pickName = (rng) => `${rng.pick(FIRST_NAMES)} ${rng.pick(LAST_NAMES)}`;
const phone = (rng) => `08${rng.pick(['12', '13', '21', '52', '57', '77', '81', '95'])}-${rng.digits(4)}-${rng.digits(4)}`;

/* ------------------------------------------------------------------ MENU */
export const MENU_CATS = ['pembuka', 'nasi', 'laut', 'minuman', 'penutup'];

// [nama, kategori, harga, pedas 0-3, vegetarian, terjual per bulan]
const MENU_SEED = [
	['Lumpia Semarang Rebung', 'pembuka', 38000, 0, false, 640],
	['Lumpia Goreng Sayur', 'pembuka', 34000, 0, true, 310],
	['Siomay Udang', 'pembuka', 42000, 0, false, 280],
	['Tahu Walik Udang', 'pembuka', 36000, 1, false, 240],
	['Pangsit Goreng', 'pembuka', 32000, 0, false, 330],
	['Sop Asparagus Kepiting', 'pembuka', 58000, 0, false, 170],
	['Nasi Goreng Kampung Laguna', 'nasi', 48000, 1, false, 910],
	['Nasi Goreng Seafood', 'nasi', 58000, 1, false, 520],
	['Mi Goreng Jawa', 'nasi', 44000, 1, false, 470],
	['Kwetiau Siram Sapi', 'nasi', 56000, 0, false, 360],
	['Cap Cay Jamur Brokoli', 'nasi', 52000, 0, true, 430],
	['Nasi Hainan Ayam', 'nasi', 46000, 0, false, 390],
	['Bihun Goreng Sayur', 'nasi', 40000, 0, true, 190],
	['Kepiting Saus Lada Hitam', 'laut', 165000, 2, false, 340],
	['Kepiting Saus Padang', 'laut', 165000, 3, false, 260],
	['Udang Goreng Mentega', 'laut', 85000, 0, false, 480],
	['Ikan Kakap Bakar Kecap', 'laut', 98000, 1, false, 300],
	['Cumi Goreng Tepung', 'laut', 72000, 0, false, 410],
	['Kerang Dara Rebus Sambal', 'laut', 54000, 3, false, 220],
	['Gurame Asam Manis', 'laut', 120000, 1, false, 150],
	['Es Kelapa Muda', 'minuman', 22000, 0, true, 980],
	['Teh Jahe Hangat', 'minuman', 18000, 0, true, 420],
	['Es Jeruk Peras', 'minuman', 18000, 0, true, 560],
	['Es Teler Laguna', 'minuman', 28000, 0, true, 440],
	['Kopi Susu Gula Aren', 'minuman', 24000, 0, true, 610],
	['Air Mineral', 'minuman', 8000, 0, true, 700],
	['Pisang Goreng Keju', 'penutup', 26000, 0, true, 350],
	['Kue Moho Kukus', 'penutup', 22000, 0, true, 180],
	['Es Podeng', 'penutup', 24000, 0, true, 240],
	['Bubur Kacang Hijau', 'penutup', 24000, 0, true, 200]
];

export function getMenu() {
	return memo('menu', () => {
		const rng = createRng(101);
		return MENU_SEED.map(([name, cat, price, spicy, veg, sold], i) => ({
			id: `MN-${String(i + 1).padStart(3, '0')}`,
			name,
			cat,
			price,
			spicy,
			veg,
			halal: true,
			available: !(name === 'Kerang Dara Rebus Sambal' || name === 'Gurame Asam Manis' ? rng.bool(0.8) : rng.bool(0.03)),
			sold
		}));
	});
}

/* ------------------------------------------------------------------ STOK */
// [nama, satuan, stok, minimum, pemakaian per hari]
const STOCK_SEED = [
	['Kepiting bakau', 'kg', 14, 12, 6.5],
	['Udang windu', 'kg', 22, 15, 7],
	['Cumi segar', 'kg', 9, 10, 4],
	['Ikan kakap', 'kg', 16, 10, 5],
	['Ikan gurame', 'kg', 6, 8, 2.5],
	['Kerang dara', 'kg', 0, 8, 3],
	['Ayam kampung', 'kg', 20, 12, 5],
	['Daging sapi has', 'kg', 11, 8, 3],
	['Telur ayam', 'butir', 180, 150, 90],
	['Beras pulen', 'kg', 85, 50, 22],
	['Mi kuning basah', 'kg', 18, 10, 6],
	['Kwetiau basah', 'kg', 7, 8, 3],
	['Bihun jagung', 'kg', 12, 5, 1.5],
	['Rebung muda', 'kg', 8, 6, 3],
	['Brokoli', 'kg', 10, 6, 3],
	['Jamur shiitake', 'kg', 3, 4, 1.8],
	['Kecap manis', 'liter', 24, 10, 3],
	['Minyak goreng', 'liter', 60, 40, 18],
	['Cabai rawit', 'kg', 5, 4, 2],
	['Bawang putih', 'kg', 11, 6, 2.5],
	['Bawang merah', 'kg', 14, 8, 3],
	['Lada hitam', 'kg', 4, 2, 0.6],
	['Kelapa muda', 'butir', 70, 60, 38],
	['Jeruk peras', 'kg', 15, 10, 6],
	['Gula aren', 'kg', 12, 5, 1.8],
	['Kopi bubuk', 'kg', 6, 3, 1],
	['Kulit lumpia', 'lembar', 420, 300, 140],
	['Keju cheddar', 'kg', 3, 3, 0.8],
	['Pisang kepok', 'sisir', 9, 6, 3]
];

export function getStock() {
	return memo('stock', () => {
		const rng = createRng(202);
		return STOCK_SEED.map(([name, unit, qty, min, usage], i) => ({
			id: `STK-${String(i + 1).padStart(3, '0')}`,
			name,
			unit,
			qty,
			min,
			usage,
			supplier: rng.pick(['Pasar Johar', 'TPI Tambak Lorok', 'Tani Ungaran', 'Sumber Pangan', 'Toko Boga Jaya']),
			price: rng.money(8000, 180000, 500),
			trend: Array.from({ length: 7 }, () => +(usage * rng.float(0.7, 1.3)).toFixed(1))
		}));
	});
}

/** @param {{ qty: number, min: number }} s @returns {'out'|'low'|'ok'} */
export const stockState = (s) => (s.qty <= 0 ? 'out' : s.qty < s.min ? 'low' : 'ok');

/* ------------------------------------------------------------------ MEJA */
const ZONES = ['teras', 'dalam', 'keluarga'];
export { ZONES };

export function getTables() {
	return memo('tables', () => {
		const rng = createRng(303);
		/** @type {any[]} */
		const list = [];
		let n = 1;
		// Teras laut: 8 meja bulat 2 kursi, berjajar di tepi atas.
		for (let i = 0; i < 8; i++) list.push({ zone: 'teras', seats: 2, shape: 'round', x: 8 + i * 11.5, y: 9, w: 8, h: 8 });
		// Ruang dalam: 2 baris x 4 meja persegi 4 kursi.
		for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) list.push({ zone: 'dalam', seats: 4, shape: 'square', x: 8 + c * 14, y: 30 + r * 16, w: 10, h: 10 });
		// Ruang keluarga: meja panjang 6 dan 8 kursi, sisi kanan.
		list.push({ zone: 'keluarga', seats: 6, shape: 'rect', x: 68, y: 28, w: 24, h: 9 });
		list.push({ zone: 'keluarga', seats: 8, shape: 'rect', x: 68, y: 42, w: 26, h: 9 });
		list.push({ zone: 'keluarga', seats: 10, shape: 'rect', x: 8, y: 66, w: 34, h: 9 });
		list.push({ zone: 'keluarga', seats: 4, shape: 'square', x: 50, y: 66, w: 10, h: 9 });
		list.push({ zone: 'keluarga', seats: 4, shape: 'square', x: 68, y: 66, w: 10, h: 9 });
		list.push({ zone: 'keluarga', seats: 4, shape: 'square', x: 82, y: 66, w: 10, h: 9 });
		const states = ['occupied', 'occupied', 'free', 'free', 'reserved', 'occupied', 'free', 'reserved'];
		return list.map((tb, i) => {
			const status = states[(i * 5 + 3) % states.length];
			const mins = status === 'occupied' ? rng.int(8, 85) : 0;
			return {
				id: `M${String(n++).padStart(2, '0')}`,
				name: `Meja ${i + 1}`,
				...tb,
				status,
				guests: status === 'occupied' ? Math.min(tb.seats, rng.int(1, tb.seats)) : 0,
				seatedMin: mins,
				reservedAt: status === 'reserved' ? rng.pick(['18.30', '19.00', '19.30', '20.00']) : '',
				merged: ''
			};
		});
	});
}

/* ------------------------------------------------------------------ RESERVASI */
export const RSV_STATUSES = ['pending', 'confirmed', 'seated', 'cancelled', 'noshow'];

export function getReservations() {
	return memo('rsv', () => {
		const rng = createRng(404);
		const tables = getTables();
		const out = [];
		for (let i = 0; i < 34; i++) {
			const dayOffset = Math.floor(i / 11) - (i % 5 === 0 ? 1 : 0);
			const date = shiftDay(TODAY, dayOffset);
			const guests = rng.weighted([2, 3, 4, 5, 6, 8, 10], [5, 2, 6, 2, 4, 2, 1]);
			const fit = tables.filter((t) => t.seats >= guests);
			const isPast = dayOffset < 0;
			out.push({
				id: `RSV-${String(240 - i).padStart(4, '0')}`,
				name: pickName(rng),
				phone: phone(rng),
				guests,
				date,
				time: rng.pick(['11.30', '12.00', '12.30', '13.00', '18.00', '18.30', '19.00', '19.30', '20.00']),
				table: (fit.length ? rng.pick(fit) : tables[0]).name,
				status: isPast ? rng.weighted(['seated', 'noshow', 'cancelled'], [8, 1, 1]) : rng.weighted(['pending', 'confirmed', 'seated'], [3, 7, 1]),
				occasion: rng.pick(['', '', 'ulang_tahun', 'keluarga', 'rapat', 'arisan', 'kencan']),
				note: ''
			});
		}
		return out.sort((a, b) => (a.date + a.time < b.date + b.time ? 1 : -1));
	});
}

/* ------------------------------------------------------------------ PESANAN */
export const KITCHEN_STATUSES = ['new', 'cooking', 'ready'];
export const PAY_METHODS = ['qris', 'cash', 'card', 'ewallet'];

export function getKitchenOrders() {
	return memo('kitchen', () => {
		const rng = createRng(505);
		const menu = getMenu();
		const tables = getTables().filter((t) => t.status === 'occupied');
		const out = [];
		for (let i = 0; i < 13; i++) {
			const status = i < 4 ? 'new' : i < 9 ? 'cooking' : 'ready';
			const lines = rng.int(2, 4);
			const items = Array.from({ length: lines }, () => {
				const m = rng.pick(menu);
				return { name: m.name, qty: rng.int(1, 3), price: m.price };
			});
			out.push({
				id: `ORD-${String(1180 + i)}`,
				table: tables[i % tables.length].name,
				items,
				status,
				waitMin: status === 'new' ? rng.int(1, 7) : status === 'cooking' ? rng.int(6, 26) : rng.int(1, 5),
				station: rng.pick(['wok', 'laut', 'dingin', 'minuman']),
				total: items.reduce((s, it) => s + it.qty * it.price, 0)
			});
		}
		return out;
	});
}

export function getOrderHistory() {
	return memo('history', () => {
		const rng = createRng(606);
		const menu = getMenu();
		return Array.from({ length: 48 }, (_, i) => {
			const lines = rng.int(2, 5);
			const total = Array.from({ length: lines }).reduce((s) => s + rng.pick(menu).price * rng.int(1, 3), 0);
			const h = 21 - Math.floor(i / 5);
			return {
				id: `ORD-${String(1179 - i)}`,
				table: `Meja ${rng.int(1, 22)}`,
				items: lines,
				total: Math.round(total / 500) * 500,
				pay: rng.weighted(PAY_METHODS, [5, 2, 2, 3]),
				time: `${String(Math.max(10, h)).padStart(2, '0')}.${String(rng.int(0, 59)).padStart(2, '0')}`,
				date: i < 20 ? TODAY : shiftDay(TODAY, -1),
				status: rng.weighted(['paid', 'unpaid', 'cancelled'], [12, 2, 1])
			};
		});
	});
}

/* ------------------------------------------------------------------ PENJUALAN */
/** Omzet harian 60 hari ke belakang sampai kemarin (hari ini ditambah terpisah). */
export function getDailySales() {
	return memo('sales', () => {
		const rng = createRng(707);
		const out = [];
		for (let i = 60; i >= 1; i--) {
			const date = shiftDay(TODAY, -i);
			const dow = new Date(`${date}T12:00:00+07:00`).getDay(); // 0 minggu
			const weekend = dow === 0 || dow === 6 || dow === 5;
			const growth = 1 + (60 - i) * 0.0035;
			const revenue = Math.round((weekend ? rng.float(13.5, 19) : rng.float(8.5, 12.5)) * 1e6 * growth / 50000) * 50000;
			const tx = Math.round(revenue / rng.float(88000, 118000));
			const cats = [0.3, 0.27, 0.3, 0.1, 0.03].map((s) => s * rng.float(0.82, 1.18));
			const sum = cats.reduce((a, b) => a + b, 0);
			out.push({
				date,
				revenue,
				tx,
				avg: Math.round(revenue / tx / 500) * 500,
				cats: cats.map((c) => Math.round((c / sum) * revenue / 50000) * 50000)
			});
		}
		return out;
	});
}

/** Heatmap transaksi: 7 hari (Sen..Min) x jam 10..21. */
export function getHeatmap() {
	return memo('heat', () => {
		const rng = createRng(808);
		const hours = Array.from({ length: 12 }, (_, i) => 10 + i);
		const base = [0.2, 0.45, 0.85, 1, 0.55, 0.3, 0.35, 0.75, 1, 0.95, 0.7, 0.35];
		const dayMul = [0.7, 0.72, 0.78, 0.85, 1.1, 1.3, 1.25];
		return { hours, rows: dayMul.map((m) => base.map((b) => Math.round(b * m * 22 * rng.float(0.85, 1.15)))) };
	});
}

export const PAY_SPLIT = [
	{ key: 'qris', value: 46 },
	{ key: 'cash', value: 22 },
	{ key: 'card', value: 14 },
	{ key: 'ewallet', value: 18 }
];

export const MONTH_TARGET = 360_000_000;
