/** Base path aktif, mis. "/apotek" (kosong saat dev). Diambil dari `base` di vite.config.js (BASE_PATH). */
export const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

/**
 * Bangun URL internal yang benar untuk BASE_PATH apa pun (demo dilayani di /<slug>/).
 * SELALU pakai ini untuk href internal: <a :href="link('/dashboard')">.
 * Hasil selalu diakhiri "/" (sama seperti URL di server demo).
 * Klik <a> internal ditangkap src/main.js lalu diteruskan ke vue-router (tanpa muat ulang halaman).
 * Alternatif: <RouterLink to="/dashboard"> (tanpa base, router menambahkannya).
 * @param {string} path mis. '/', '/login', '/dashboard/orders', '/dashboard/orders?status=paid'
 */
export function link(path = '/') {
	const [pathname, query = ''] = path.split(/(?=[?#])/);
	let p = pathname.startsWith('/') ? pathname : `/${pathname}`;
	if (!p.endsWith('/')) p += '/';
	return `${basePath}${p}${query}`;
}

/**
 * Pathname tanpa base dan tanpa garis miring akhir, mis. "/dashboard/orders". Root = "/".
 * @param {string} pathname
 */
export function stripBase(pathname) {
	let p = basePath && pathname.startsWith(basePath) ? pathname.slice(basePath.length) : pathname;
	if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
	return p || '/';
}

/** URL file di folder static/, mis. asset('/illustration.svg'). @param {string} file */
export function asset(file) {
	return `${basePath}${file.startsWith('/') ? file : `/${file}`}`;
}
