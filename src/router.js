/**
 * Rute aplikasi (vue-router, history mode). Semua path TANPA base; router menambahkan BASE_PATH sendiri.
 * strict: false -> /login dan /login/ sama-sama cocok (URL demo selalu diakhiri "/").
 * Halaman selain landing di-import dinamis (chunk terpisah) supaya JS awal landing tetap kecil.
 * meta.layout: 'auth' = dibungkus AuthLayout, 'dashboard' = dibungkus AppShell (sidebar + navbar), kosong = tanpa layout
 * (lihat src/App.vue). AppShell tetap terpasang saat pindah antar halaman dashboard.
 *
 * PENTING: tulis setiap rute sebagai `path: '/...'` literal ABSOLUT (satu baris, tanpa rute anak). Plugin build di
 * vite.config.js membaca literal ini dan menulis build/<path>/index.html untuk tiap rute (salinan index.html),
 * sehingga setiap halaman punya file sendiri seperti situs statis biasa. Rute dinamis (`:id`) dilayani 200.html.
 */
import { createRouter, createWebHistory } from 'vue-router';
import Landing from './routes/Landing.vue';

export const routes = [
	{ path: '/', name: 'landing', component: Landing },
	{ path: '/login', name: 'login', component: () => import('./routes/auth/Login.vue'), meta: { layout: 'auth' } },
	{ path: '/register', name: 'register', component: () => import('./routes/auth/Register.vue'), meta: { layout: 'auth' } },
	{ path: '/forgot-password', name: 'forgot-password', component: () => import('./routes/auth/ForgotPassword.vue'), meta: { layout: 'auth' } },
	{ path: '/dashboard', name: 'dashboard', component: () => import('./routes/dashboard/Home.vue'), meta: { layout: 'dashboard' } },
	{ path: '/dashboard/reservasi', name: 'reservasi', component: () => import('./routes/dashboard/Reservasi.vue'), meta: { layout: 'dashboard' } },
	{ path: '/dashboard/pesanan', name: 'pesanan', component: () => import('./routes/dashboard/Pesanan.vue'), meta: { layout: 'dashboard' } },
	{ path: '/dashboard/meja', name: 'meja', component: () => import('./routes/dashboard/Meja.vue'), meta: { layout: 'dashboard' } },
	{ path: '/dashboard/menu', name: 'menu', component: () => import('./routes/dashboard/Menu.vue'), meta: { layout: 'dashboard' } },
	{ path: '/dashboard/stok', name: 'stok', component: () => import('./routes/dashboard/Stok.vue'), meta: { layout: 'dashboard' } },
	{ path: '/dashboard/laporan', name: 'laporan', component: () => import('./routes/dashboard/Laporan.vue'), meta: { layout: 'dashboard' } },
	{ path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('./routes/NotFound.vue') }
];

export const router = createRouter({
	history: createWebHistory(import.meta.env.BASE_URL),
	routes,
	strict: false,
	scrollBehavior(to, from, saved) {
		if (saved) return saved;
		if (to.hash) return { el: to.hash, top: 80 };
		if (to.path === from.path) return false;
		return { top: 0 };
	}
});
