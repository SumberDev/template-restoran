<script setup>
/** Wadah notifikasi. Sudah dipasang sekali di src/App.vue. Pakai `toast` dari src/lib/stores/toast.js. */
import { CircleCheck, CircleAlert, Info, TriangleAlert, X } from '@lucide/vue';
import { toast } from '../stores/toast.js';
import { t } from '../i18n/index.js';

const icons = { success: CircleCheck, error: CircleAlert, info: Info, warning: TriangleAlert };
const colors = {
	success: 'text-emerald-600 dark:text-emerald-400',
	error: 'text-red-600 dark:text-red-400',
	info: 'text-muted',
	warning: 'text-amber-600 dark:text-amber-400'
};
</script>

<template>
	<div
		class="pointer-events-none fixed inset-x-0 bottom-0 z-[100] flex flex-col items-center gap-2 p-4 sm:items-end"
		role="region"
		:aria-label="t('a11y.notifications')"
	>
		<TransitionGroup
			enter-active-class="transition duration-200 ease-out"
			leave-active-class="transition duration-200 ease-in"
			enter-from-class="translate-y-4 opacity-0"
			leave-to-class="translate-y-4 opacity-0"
		>
			<div
				v-for="item in toast.items"
				:key="item.id"
				class="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-line bg-surface p-3.5 text-sm text-fg shadow-lg"
				:role="item.tone === 'error' ? 'alert' : 'status'"
			>
				<component :is="icons[item.tone]" :class="['mt-0.5 size-[18px] shrink-0', colors[item.tone]]" aria-hidden="true" />
				<p class="min-w-0 flex-1">{{ item.message }}</p>
				<button
					type="button"
					class="-m-1 grid size-7 shrink-0 place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-fg"
					:aria-label="t('action.close')"
					@click="toast.dismiss(item.id)"
				>
					<X class="size-3.5" aria-hidden="true" />
				</button>
			</div>
		</TransitionGroup>
	</div>
</template>
