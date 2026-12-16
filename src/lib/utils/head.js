import { watchEffect } from 'vue';

/**
 * Judul tab per halaman (pengganti <svelte:head><title>). Reaktif: ikut berganti bahasa.
 * Panggil di <script setup>: useTitle(() => `${t(kunci)} · ${t(kunci)}`)
 * @param {() => string} getter
 */
export function useTitle(getter) {
	watchEffect(() => {
		document.title = getter();
	});
}
