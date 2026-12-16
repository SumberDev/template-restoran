import { reactive } from 'vue';

/** Kunci localStorage. HARUS sama dengan static/theme-init.js. */
export const THEME_KEY = 'sd-theme';

/** @typedef {'light' | 'dark' | 'system'} ThemeMode */

const state = reactive({ mode: /** @type {ThemeMode} */ ('system'), systemDark: false });

function apply() {
	const root = document.documentElement;
	root.classList.toggle('dark', theme.dark);
	root.style.colorScheme = theme.dark ? 'dark' : 'light';
	root.dataset.theme = state.mode;
}

/**
 * Store tema: light / dark / system (mengikuti OS). Disimpan di localStorage.
 * Kelas `dark` dipasang di <html>; tanpa flash karena static/theme-init.js
 * sudah memasangnya sebelum halaman tampil. Reaktif: aman dibaca di template/computed.
 */
export const theme = {
	/** @returns {ThemeMode} */
	get mode() {
		return state.mode;
	},
	get dark() {
		return state.mode === 'dark' || (state.mode === 'system' && state.systemDark);
	},
	/** @param {ThemeMode} next */
	set(next) {
		if (next !== 'light' && next !== 'dark' && next !== 'system') return;
		state.mode = next;
		try {
			localStorage.setItem(THEME_KEY, next);
		} catch {
			/* mode privat: abaikan */
		}
		apply();
	},
	/** Ganti terang <-> gelap (dipakai tombol di navbar). */
	toggle() {
		theme.set(theme.dark ? 'light' : 'dark');
	},
	/** Dipanggil sekali di src/main.js. */
	init() {
		const mq = window.matchMedia('(prefers-color-scheme: dark)');
		state.systemDark = mq.matches;
		mq.addEventListener('change', (e) => {
			state.systemDark = e.matches;
			apply();
		});
		let saved = null;
		try {
			saved = localStorage.getItem(THEME_KEY);
		} catch {
			/* abaikan */
		}
		state.mode = saved === 'light' || saved === 'dark' ? saved : 'system';
		apply();
	}
};
