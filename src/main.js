import './app.css';
import { createApp } from 'vue';
import App from './App.vue';
import { router } from './router.js';
import { theme } from './lib/stores/theme.js';
import { ui } from './lib/stores/ui.js';
import { i18n } from './lib/i18n/index.js';
import { basePath } from './lib/utils/paths.js';

theme.init();
ui.init();
i18n.init();

/**
 * Link internal biasa (<a :href="link('/dashboard')">, termasuk <Button href>) dinavigasikan lewat router
 * tanpa muat ulang halaman, seperti SvelteKit. Link luar, target lain, unduhan, dan klik dengan Ctrl/Cmd tetap normal.
 */
document.addEventListener('click', (e) => {
	if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
	const a = /** @type {HTMLElement} */ (e.target)?.closest?.('a[href]');
	if (!(a instanceof HTMLAnchorElement)) return;
	if ((a.target && a.target !== '_self') || a.hasAttribute('download') || a.getAttribute('rel')?.includes('external')) return;
	const url = new URL(a.href);
	if (url.origin !== location.origin) return;
	if (basePath && url.pathname !== basePath && !url.pathname.startsWith(`${basePath}/`)) return;
	// Anchor di halaman yang sama (#faq): biarkan browser menggulir.
	if (url.pathname === location.pathname && url.search === location.search && url.hash) return;
	e.preventDefault();
	// Path tanpa base, garis miring akhir dipertahankan (URL tetap sama dengan link()).
	router.push(`${url.pathname.slice(basePath.length) || '/'}${url.search}${url.hash}`);
});

const app = createApp(App);
app.use(router);
router.isReady().then(() => app.mount('#app'));
