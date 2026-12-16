import { reactive } from 'vue';

/** Kunci localStorage. HARUS sama dengan static/theme-init.js. */
export const SIDEBAR_KEY = 'sd-sidebar';
/** Breakpoint desktop (px), sama dengan `lg` Tailwind. */
export const DESKTOP_MIN = 1024;

const state = reactive({ collapsed: false, mobileOpen: false, desktop: true });

/**
 * State tata letak dashboard.
 * Desktop (>= 1024px): sidebar bisa diciutkan (disimpan). Mobile/tablet: drawer.
 */
export const ui = {
	get collapsed() {
		return state.collapsed;
	},
	get mobileOpen() {
		return state.mobileOpen;
	},
	get desktop() {
		return state.desktop;
	},
	/** Nilai data-state sidebar (dibaca QA): expanded/collapsed (desktop) atau open/closed (mobile). */
	get sidebarState() {
		if (state.desktop) return state.collapsed ? 'collapsed' : 'expanded';
		return state.mobileOpen ? 'open' : 'closed';
	},
	toggleSidebar() {
		if (state.desktop) ui.setCollapsed(!state.collapsed);
		else state.mobileOpen = !state.mobileOpen;
	},
	/** @param {boolean} value */
	setCollapsed(value) {
		state.collapsed = value;
		document.documentElement.dataset.sidebar = value ? 'collapsed' : 'expanded';
		try {
			localStorage.setItem(SIDEBAR_KEY, value ? 'collapsed' : 'expanded');
		} catch {
			/* abaikan */
		}
	},
	closeMobile() {
		state.mobileOpen = false;
	},
	/** Dipanggil sekali di src/main.js. */
	init() {
		const mq = window.matchMedia(`(min-width: ${DESKTOP_MIN}px)`);
		state.desktop = mq.matches;
		mq.addEventListener('change', (e) => {
			state.desktop = e.matches;
			if (e.matches) state.mobileOpen = false;
		});
		state.collapsed = document.documentElement.dataset.sidebar === 'collapsed';
	}
};
