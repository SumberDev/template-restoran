<script setup>
/** Navbar dashboard. data-testid="sidebar-toggle" WAJIB dipertahankan (dipakai QA). */
import { Menu, PanelLeftClose, PanelLeftOpen } from '@lucide/vue';
import Breadcrumb from './Breadcrumb.vue';
import ThemeToggle from './ThemeToggle.vue';
import LangToggle from './LangToggle.vue';
import { ui } from '../stores/ui.js';
import { t } from '../i18n/index.js';
import { initials } from '../utils/format.js';
import { getTables } from '../data/resto.js';

const tables = getTables();
const taken = tables.filter((x) => x.status !== 'free').length;
</script>

<template>
	<header class="sticky top-0 z-20 flex h-[4.5rem] shrink-0 items-center gap-2 bg-page/90 px-3 backdrop-blur-md sm:px-5 lg:px-8">
		<button
			type="button"
			data-testid="sidebar-toggle"
			class="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-surface text-fg transition hover:bg-surface-2"
			aria-controls="app-sidebar"
			:aria-expanded="ui.desktop ? !ui.collapsed : ui.mobileOpen"
			:aria-label="t('a11y.toggleSidebar')"
			@click="ui.toggleSidebar()"
		>
			<Menu class="size-5 lg:hidden" aria-hidden="true" />
			<PanelLeftClose class="hidden size-5 lg:block lg:sidebar-collapsed:hidden" aria-hidden="true" />
			<PanelLeftOpen class="hidden size-5 lg:sidebar-collapsed:block" aria-hidden="true" />
		</button>

		<Breadcrumb class="flex-1" />

		<div class="flex shrink-0 items-center gap-1.5">
			<span class="num hidden items-center gap-2 rounded-full bg-accent/20 px-3 py-1.5 text-xs font-semibold text-accent-ink md:inline-flex">
				<span class="size-2 rounded-full bg-accent"></span>{{ t('navbar.open', { taken, total: tables.length }) }}
			</span>
			<LangToggle />
			<ThemeToggle />
			<span class="ml-1 grid size-10 place-items-center rounded-full bg-primary font-display text-sm font-extrabold text-primary-fg" :title="t('navbar.profile')" role="img" :aria-label="t('navbar.profile')">{{ initials('Lanny Kurniawati') }}</span>
		</div>
	</header>
</template>
