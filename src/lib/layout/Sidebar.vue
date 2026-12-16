<script setup>
/**
 * Sidebar warna brand penuh. Desktop: bisa diciutkan. Mobile/tablet (< 1024px): drawer.
 * data-testid="sidebar" + data-state WAJIB dipertahankan (dipakai QA).
 */
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { X, Globe, LogOut } from '@lucide/vue';
import Logo from './Logo.vue';
import { NAV } from '../config/nav.js';
import { ui } from '../stores/ui.js';
import { t } from '../i18n/index.js';
import { link } from '../utils/paths.js';

const route = useRoute();
const current = computed(() => (route.path.length > 1 ? route.path.replace(/\/$/, '') : route.path));
const isActive = (href) => (href === '/dashboard' ? current.value === href : current.value === href || current.value.startsWith(`${href}/`));
</script>

<template>
	<button
		v-if="ui.mobileOpen && !ui.desktop"
		type="button"
		class="fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px] lg:hidden"
		:aria-label="t('a11y.closeMenu')"
		@click="ui.closeMobile()"
	></button>

	<aside
		id="app-sidebar"
		data-testid="sidebar"
		:data-state="ui.sidebarState"
		:inert="!ui.desktop && !ui.mobileOpen"
		:aria-label="t('a11y.sidebar')"
		:class="[
			'fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-brand-side text-brand-side-fg transition-[translate,width] duration-200 ease-out',
			ui.mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full',
			'lg:sticky lg:top-0 lg:z-30 lg:h-dvh lg:w-64 lg:translate-x-0 lg:shadow-none lg:sidebar-collapsed:w-[5rem]'
		]"
	>

		<div class="relative flex h-[4.5rem] shrink-0 items-center justify-between gap-2 px-4 lg:sidebar-collapsed:justify-center lg:sidebar-collapsed:px-0">
			<Logo :href="link('/dashboard')" on-brand class="lg:sidebar-collapsed:[&>span:last-child]:sr-only" />
			<button type="button" class="grid size-10 place-items-center rounded-xl text-brand-side-fg hover:bg-white/15 lg:hidden" :aria-label="t('a11y.closeMenu')" @click="ui.closeMobile()">
				<X class="size-5" aria-hidden="true" />
			</button>
		</div>

		<nav class="relative flex-1 overflow-y-auto py-3 pl-3" :aria-label="t('a11y.mainNav')">
			<ul class="grid grid-cols-1 gap-1">
				<li v-for="item in NAV" :key="item.href">
					<a
						:href="link(item.href)"
						:title="t(item.label)"
						:aria-current="isActive(item.href) ? 'page' : undefined"
						:class="[
							'group relative flex h-12 items-center gap-3 rounded-l-full pr-3 pl-4 font-display text-[1.0625rem] font-bold tracking-tight transition lg:sidebar-collapsed:justify-center lg:sidebar-collapsed:pl-0 lg:sidebar-collapsed:pr-0',
							isActive(item.href) ? 'bg-page text-primary' : 'text-brand-side-fg hover:bg-white/15'
						]"
					>
						<component :is="item.icon" class="size-5 shrink-0" aria-hidden="true" />
						<span class="min-w-0 flex-1 truncate lg:sidebar-collapsed:sr-only">{{ t(item.label) }}</span>
						<!-- penanda aktif: matahari terbit kecil -->
						<svg v-if="isActive(item.href)" class="size-5 shrink-0 text-sun lg:sidebar-collapsed:hidden" viewBox="0 0 20 20" fill="none" aria-hidden="true">
							<path d="M4 14a6 6 0 0 1 12 0Z" fill="currentColor" />
							<path d="M10 2.5v2.5M3.6 5.6l1.7 1.7M16.4 5.6l-1.7 1.7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
						</svg>
						<!-- sambungan lengkung ke konten -->
						<span v-if="isActive(item.href)" class="pointer-events-none absolute -top-5 right-0 size-5 bg-page" style="mask: radial-gradient(circle at 0 0, transparent 70%, #000 71%); -webkit-mask: radial-gradient(circle at 0 0, transparent 70%, #000 71%)"></span>
						<span v-if="isActive(item.href)" class="pointer-events-none absolute -bottom-5 right-0 size-5 bg-page" style="mask: radial-gradient(circle at 0 100%, transparent 70%, #000 71%); -webkit-mask: radial-gradient(circle at 0 100%, transparent 70%, #000 71%)"></span>
					</a>
				</li>
			</ul>
		</nav>

		<div class="relative flex shrink-0 flex-col gap-1 p-3 pb-4 text-sm font-medium lg:sidebar-collapsed:items-center">
			<a :href="link('/')" :title="t('sidebar.website')" class="flex h-10 items-center gap-3 rounded-xl px-3 text-brand-side-fg hover:bg-white/15 lg:sidebar-collapsed:px-2.5">
				<Globe class="size-[18px] shrink-0" aria-hidden="true" /><span class="truncate lg:sidebar-collapsed:sr-only">{{ t('sidebar.website') }}</span>
			</a>
			<a :href="link('/login')" :title="t('navbar.logout')" class="flex h-10 items-center gap-3 rounded-xl px-3 text-brand-side-fg hover:bg-white/15 lg:sidebar-collapsed:px-2.5">
				<LogOut class="size-[18px] shrink-0" aria-hidden="true" /><span class="truncate lg:sidebar-collapsed:sr-only">{{ t('navbar.logout') }}</span>
			</a>
		</div>
	</aside>
</template>
