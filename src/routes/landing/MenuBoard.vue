<script setup>
/** Papan menu: tab kategori, daftar bertitik-titik seperti papan tulis rumah makan, foto berbingkai lengkung di samping. */
import { computed, ref } from 'vue';
import { Flame, Leaf } from '@lucide/vue';
import Photo from '../../lib/components/Photo.vue';
import Wave from '../../lib/components/Wave.vue';
import { t, tm } from '../../lib/i18n/index.js';
import { formatRupiah } from '../../lib/utils/format.js';

const cats = computed(() => tm('landing.menu.cats'));
const active = ref(0);
const cur = computed(() => cats.value[active.value] ?? cats.value[0]);
const frames = [
	{ name: 'foto-04', w: 1280, h: 853, alt: 'landing.photo.lumpia' },
	{ name: 'foto-05', w: 1280, h: 853, alt: 'landing.photo.nasigoreng' },
	{ name: 'foto-11', w: 853, h: 1280, alt: 'landing.photo.meja' },
	{ name: 'foto-11', w: 853, h: 1280, alt: 'landing.photo.meja' },
	{ name: 'foto-11', w: 853, h: 1280, alt: 'landing.photo.meja' }
];

/** @param {KeyboardEvent} e */
function onKey(e) {
	const n = cats.value.length;
	if (e.key === 'ArrowRight') active.value = (active.value + 1) % n;
	else if (e.key === 'ArrowLeft') active.value = (active.value + n - 1) % n;
	else return;
	e.preventDefault();
	document.getElementById(`menu-tab-${active.value}`)?.focus();
}
</script>

<template>
	<section id="menu" class="relative scroll-mt-16 bg-surface text-fg">
		<Wave class="absolute -top-8 text-surface sm:-top-12" />
		<div class="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 pt-14 pb-16 sm:px-6 sm:pt-20 lg:grid-cols-[22rem_1fr] lg:gap-16 lg:pb-24">
			<div class="lg:sticky lg:top-24 lg:self-start">
				<div class="arch mx-auto aspect-[4/5] w-full max-w-[17rem] overflow-hidden border-4 border-primary bg-surface-2 sm:max-w-[22rem]">
					<Photo :key="active" :name="frames[active].name" :alt="t(frames[active].alt)" :width="frames[active].w" :height="frames[active].h" sizes="(min-width: 1024px) 352px, 352px" />
				</div>
				<p class="mx-auto mt-4 max-w-[22rem] text-center text-sm text-muted">{{ t('landing.menu.caption') }}</p>
			</div>

			<div class="min-w-0">
				<h2 class="font-display text-[2.5rem] leading-none font-extrabold text-fg sm:text-6xl">{{ t('landing.menu.title') }}</h2>
				<p class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
					<span>{{ t('landing.menu.halal') }}</span>
					<span class="inline-flex items-center gap-1"><Flame class="size-4 text-primary" aria-hidden="true" />{{ t('landing.menu.legendHot') }}</span>
					<span class="inline-flex items-center gap-1"><Leaf class="size-4 text-green-800 dark:text-green-300" aria-hidden="true" />{{ t('landing.menu.legendVeg') }}</span>
				</p>

				<div class="mt-6 flex gap-1.5 overflow-x-auto pb-1" role="tablist" :aria-label="t('landing.menu.tabs')" @keydown="onKey">
					<button
						v-for="(c, i) in cats"
						:id="`menu-tab-${i}`"
						:key="c.k"
						type="button"
						role="tab"
						:aria-selected="active === i"
						:aria-controls="`menu-panel`"
						:tabindex="active === i ? 0 : -1"
						:class="['inline-flex h-11 shrink-0 items-center rounded-full px-5 font-display text-[0.9375rem] font-bold transition', active === i ? 'btn-coral bg-primary text-primary-fg' : 'border border-line bg-page text-fg hover:bg-surface-2']"
						@click="active = i"
					>
						{{ c.label }}
					</button>
				</div>

				<ul id="menu-panel" role="tabpanel" :aria-labelledby="`menu-tab-${active}`" class="mt-6 grid grid-cols-1 gap-x-10 gap-y-5 border-t-2 border-dashed border-line pt-6 xl:grid-cols-1">
					<li v-for="it in cur.items" :key="it.n">
						<div class="flex items-baseline gap-2">
							<h3 class="font-display text-lg font-bold text-fg sm:text-xl">{{ it.n }}</h3>
							<Flame v-for="k in it.s || 0" :key="k" class="size-4 shrink-0 self-center text-primary" :aria-label="t('landing.menu.hot', { n: it.s })" role="img" />
							<Leaf v-if="it.v" class="size-4 shrink-0 self-center text-green-800 dark:text-green-300" :aria-label="t('landing.menu.veg')" role="img" />
							<span class="leader" aria-hidden="true"></span>
							<span class="num font-display text-lg font-extrabold whitespace-nowrap text-fg sm:text-xl">{{ formatRupiah(it.p) }}</span>
						</div>
						<p class="mt-0.5 max-w-[34rem] text-sm text-muted">{{ it.d }}</p>
					</li>
				</ul>
			</div>
		</div>
	</section>
</template>
