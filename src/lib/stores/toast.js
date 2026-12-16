import { reactive } from 'vue';

/** @typedef {'success' | 'error' | 'info' | 'warning'} ToastTone */
/** @typedef {{ id: number, tone: ToastTone, message: string, timeout: number }} ToastItem */

const state = reactive({ items: /** @type {ToastItem[]} */ ([]) });
let seq = 0;

/**
 * Notifikasi singkat. Kirim teks yang SUDAH diterjemahkan, mis. toast.success(t(kunci)).
 * Tampilkan dengan <Toaster /> (sudah dipasang sekali di src/App.vue).
 */
export const toast = {
	get items() {
		return state.items;
	},
	/** @param {string} message @param {ToastTone} [tone] @param {number} [timeout] */
	show(message, tone = 'info', timeout = 3500) {
		const id = ++seq;
		state.items = [...state.items, { id, tone, message, timeout }];
		if (timeout > 0) setTimeout(() => toast.dismiss(id), timeout);
		return id;
	},
	/** @param {string} m */
	success: (m) => toast.show(m, 'success'),
	/** @param {string} m */
	error: (m) => toast.show(m, 'error', 5000),
	/** @param {string} m */
	info: (m) => toast.show(m, 'info'),
	/** @param {string} m */
	warning: (m) => toast.show(m, 'warning'),
	/** @param {number} id */
	dismiss(id) {
		state.items = state.items.filter((x) => x.id !== id);
	}
};
