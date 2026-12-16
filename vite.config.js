import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

// BASE_PATH diisi saat build demo, mis. BASE_PATH=/apotek. Kosong untuk dev lokal.
const basePath = process.env.BASE_PATH ?? '';
if (basePath && !/^\/[a-z]+(-[a-z]+)*$/.test(basePath)) {
	throw new Error(`BASE_PATH tidak valid: "${basePath}" (contoh: /apotek)`);
}

/**
 * Rute statis dari src/router.js: setiap literal path berisi huruf, angka, '-' dan '/' saja (tanpa parameter atau wildcard).
 * @returns {string[]} mis. ['/', '/login', '/dashboard/orders']
 */
function staticRoutes() {
	const src = fs
		.readFileSync(fileURLToPath(new URL('./src/router.js', import.meta.url)), 'utf8')
		.replace(/\/\*[\s\S]*?\*\//g, '')
		.replace(/^\s*\/\/.*$/gm, '');
	const out = new Set();
	for (const m of src.matchAll(/\bpath:\s*'(\/[^']*)'/g)) {
		if (/^\/[a-z0-9\-/]*$/i.test(m[1])) out.add(m[1].replace(/\/+$/, '') || '/');
	}
	return [...out];
}

/**
 * SPA statis. Setelah bundel ditulis:
 * - build/200.html = salinan build/index.html (nginx dan server QA mengarahkan rute tak dikenal ke sini);
 * - build/<rute>/index.html = salinan untuk setiap rute statis di src/router.js, supaya tiap halaman punya file
 *   sendiri (hosting statis tanpa aturan fallback pun tetap jalan). Isinya sama; vue-router memilih halaman di browser.
 * @returns {import('vite').Plugin}
 */
function spaPages() {
	return {
		name: 'sd-spa-pages',
		apply: 'build',
		writeBundle(options) {
			const dir = options.dir ?? path.resolve('build');
			const index = path.join(dir, 'index.html');
			fs.copyFileSync(index, path.join(dir, '200.html'));
			for (const route of staticRoutes()) {
				if (route === '/') continue;
				const target = path.join(dir, route.slice(1), 'index.html');
				fs.mkdirSync(path.dirname(target), { recursive: true });
				fs.copyFileSync(index, target);
			}
		}
	};
}

export default defineConfig({
	base: basePath ? `${basePath}/` : '/',
	publicDir: 'static',
	plugins: [tailwindcss(), vue(), spaPages()],
	define: {
		__VUE_OPTIONS_API__: 'false',
		__VUE_PROD_DEVTOOLS__: 'false',
		__VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false'
	},
	build: {
		outDir: 'build',
		emptyOutDir: true,
		// Jangan inline aset (font/gambar) sebagai data: URI; CSP font-src 'self' memblokirnya.
		assetsInlineLimit: 0,
		sourcemap: false,
		// Three.js (chunk scene lazy) memang ~540 KB; tidak masuk JS awal.
		chunkSizeWarningLimit: 600
	}
});
