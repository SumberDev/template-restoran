import { ref } from 'vue';
import id from './id.json';
import en from './en.json';

/** Kunci localStorage. HARUS sama dengan static/theme-init.js. */
export const LANG_KEY = 'sd-lang';
export const LOCALES = /** @type {const} */ (['id', 'en']);
export const DEFAULT_LOCALE = 'id';

/** @typedef {typeof LOCALES[number]} Locale */

/** @type {Record<Locale, Record<string, any>>} */
const dicts = { id, en };

const current = ref(/** @type {Locale} */ (DEFAULT_LOCALE));

/** @param {Record<string, any>} dict @param {string} key */
function lookup(dict, key) {
	let node = dict;
	for (const part of key.split('.')) {
		if (node == null || typeof node !== 'object') return undefined;
		node = node[part];
	}
	return node;
}

/**
 * Terjemahkan kunci bertitik, mis. t(kunci) atau t('table.showing', { from: 1, to: 10, total: 50 }).
 * Reaktif: template dan computed() yang memanggil t() ikut berubah saat bahasa diganti.
 * Kunci yang hilang tampil apa adanya (dan gagal QA).
 * @param {string} key
 * @param {Record<string, string | number>} [vars]
 * @returns {string}
 */
export function t(key, vars) {
	let value = lookup(dicts[current.value], key);
	if (typeof value !== 'string') value = lookup(dicts[DEFAULT_LOCALE], key);
	if (typeof value !== 'string') return key;
	if (!vars) return value;
	return value.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m));
}

/**
 * Ambil array/objek dari kamus (mis. daftar FAQ). Kembalikan [] bila tidak ada.
 * Pakai di dalam computed(() => tm('...')) atau langsung di template supaya ikut berganti bahasa.
 * @param {string} key
 * @returns {any}
 */
export function tm(key) {
	const value = lookup(dicts[current.value], key) ?? lookup(dicts[DEFAULT_LOCALE], key);
	return value ?? [];
}

export const i18n = {
	/** @returns {Locale} */
	get locale() {
		return current.value;
	},
	/** Locale Intl untuk tanggal/angka. */
	get intl() {
		return current.value === 'en' ? 'en-GB' : 'id-ID';
	},
	/** @param {Locale} next */
	set(next) {
		if (!LOCALES.includes(next)) return;
		current.value = next;
		document.documentElement.lang = next;
		try {
			localStorage.setItem(LANG_KEY, next);
		} catch {
			/* abaikan */
		}
	},
	toggle() {
		i18n.set(current.value === 'id' ? 'en' : 'id');
	},
	/** Dipanggil sekali di src/main.js sebelum app di-mount. */
	init() {
		let saved = null;
		try {
			saved = localStorage.getItem(LANG_KEY);
		} catch {
			/* abaikan */
		}
		if (saved === 'id' || saved === 'en') {
			current.value = saved;
			document.documentElement.lang = saved;
		}
		delete document.documentElement.dataset.i18nPending;
	}
};
