<script setup>
/**
 * Layar imersif: panggung 3D memenuhi layar (menempel), kamera berjalan mengikuti scroll melewati tiga stasiun.
 * Panel nama usaha (solid) di kiri bawah; tiap stasiun menampilkan satu hidangan beserta foto dan harga di panel samping.
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { ArrowDown, Flame, MapPin, Clock } from '@lucide/vue';
import ThreeCanvas from '../../lib/three/ThreeCanvas.vue';
import PressureText from '../../lib/components/PressureText.vue';
import Button from '../../lib/components/Button.vue';
import Photo from '../../lib/components/Photo.vue';
import Panorama from './Panorama.vue';
import { t, tm } from '../../lib/i18n/index.js';
import { formatRupiah } from '../../lib/utils/format.js';

const loadScene = () => import('../../lib/three/scenes/hero.js');
const stations = computed(() => tm('landing.stations'));
const photos = [
	{ name: 'foto-04', w: 1280, h: 853, alt: 'landing.photo.lumpia' },
	{ name: 'foto-05', w: 1280, h: 853, alt: 'landing.photo.nasigoreng' },
	{ name: 'foto-06', w: 1280, h: 853, alt: 'landing.photo.capcay' }
];

const track = ref(null);
const stage = ref(null);
const progress = ref(0);
let raf = 0;
const NAV = 64;

function measure() {
	raf = 0;
	if (!track.value || !stage.value) return;
	const r = track.value.getBoundingClientRect();
	const total = r.height - stage.value.offsetHeight;
	progress.value = total > 0 ? Math.min(1, Math.max(0, Math.round(((NAV - r.top) / total) * 1000) / 1000)) : 0;
}
const queue = () => {
	if (!raf) raf = requestAnimationFrame(measure);
};
onMounted(() => {
	measure();
	window.addEventListener('scroll', queue, { passive: true });
	window.addEventListener('resize', queue);
});
onBeforeUnmount(() => {
	cancelAnimationFrame(raf);
	window.removeEventListener('scroll', queue);
	window.removeEventListener('resize', queue);
});
const sunBg = {
	background:
		'radial-gradient(circle at 74% 38%, color-mix(in oklab, var(--glow) 85%, transparent) 0 8rem, color-mix(in oklab, var(--glow) 42%, transparent) 8rem 12rem, color-mix(in oklab, var(--glow) 18%, transparent) 12rem 17rem, transparent 17rem), linear-gradient(180deg, var(--sky-1), var(--sky-2) 62%, var(--sea))'
};
</script>

<template>
	<section id="beranda" ref="track" class="relative" style="background: linear-gradient(180deg, var(--sky-2), var(--sky-1) 40%, var(--sky-2) 100%)">
		<div ref="stage" class="sticky top-16 z-0 h-[calc(100dvh-4rem)] overflow-hidden" style="margin-bottom: calc(4rem - 100dvh)">
			<div class="absolute inset-0" :style="sunBg"></div>
			<div class="absolute inset-0">
				<ThreeCanvas class="size-full" :load="loadScene" :progress="progress" :label="t('landing.hero.sceneLabel')">
					<template #fallback><Panorama /></template>
				</ThreeCanvas>
			</div>
		</div>

		<div class="relative z-10">
			<!-- hero: panel solid kiri bawah -->
			<div class="flex min-h-[calc(100dvh-4rem)] items-end px-3 pb-3 sm:px-6 sm:pb-8 lg:px-8">
				<div class="w-full max-w-[34rem] rounded-[1.75rem] border border-line bg-surface p-5 shadow-2xl sm:p-8">
					<h1 class="font-display text-[2.9rem] leading-[0.95] font-extrabold tracking-tight whitespace-nowrap text-primary sm:text-[5.5rem] sm:whitespace-normal">
						<PressureText :text="t('brand.name')" />
					</h1>
					<p class="mt-3 text-[0.9375rem] leading-relaxed text-fg sm:mt-4 sm:text-lg">{{ t('landing.hero.sub') }}</p>
					<div class="mt-4 flex flex-wrap gap-2.5 sm:mt-6">
						<Button href="#reservasi" size="lg">{{ t('landing.hero.book') }}</Button>
						<Button href="#menu" size="lg" variant="outline">{{ t('landing.hero.menu') }}</Button>
					</div>
					<ul class="mt-4 grid grid-cols-1 gap-1.5 text-sm text-muted sm:mt-6">
						<li class="flex items-center gap-2"><Clock class="size-4 shrink-0 text-accent-ink" aria-hidden="true" />{{ t('landing.hero.hours') }}</li>
						<li class="flex items-center gap-2"><MapPin class="size-4 shrink-0 text-accent-ink" aria-hidden="true" />{{ t('landing.hero.address') }}</li>
					</ul>
					<p class="mt-4 hidden items-center gap-2 border-t border-dashed border-line pt-3 text-xs font-semibold text-muted sm:flex"><ArrowDown class="size-4 text-primary" aria-hidden="true" />{{ t('landing.hero.hint') }}</p>
				</div>
			</div>

			<!-- tiga stasiun -->
			<div v-for="(s, i) in stations" :key="i" class="flex min-h-[calc(100dvh-4rem)] items-end justify-end px-3 pb-3 sm:px-6 sm:pb-8 lg:items-center lg:px-8 lg:pb-0">
				<article class="w-full overflow-hidden rounded-[1.75rem] border border-line bg-surface shadow-2xl lg:w-[27rem]" :aria-labelledby="`stasiun-${i}`">
					<div class="grid grid-cols-[7rem_1fr] items-stretch lg:block">
						<div class="relative aspect-auto lg:aspect-[4/3]">
							<Photo :name="photos[i].name" :alt="t(photos[i].alt)" :width="photos[i].w" :height="photos[i].h" sizes="(min-width: 1024px) 432px, 112px" />
							<span class="num absolute top-2 left-2 hidden rounded-full bg-surface px-3 py-1 font-display text-sm font-extrabold text-primary shadow lg:inline-block">{{ t('landing.station.of', { i: i + 1, n: stations.length }) }}</span>
						</div>
						<div class="p-4 sm:p-6">
							<p class="num mb-1 font-display text-xs font-extrabold text-primary lg:hidden">{{ t('landing.station.of', { i: i + 1, n: stations.length }) }}</p>
							<h2 :id="`stasiun-${i}`" class="font-display text-xl leading-tight font-extrabold text-fg sm:text-[1.75rem]">{{ s.n }}</h2>
							<p class="mt-1.5 hidden text-[0.9375rem] leading-relaxed text-muted sm:block">{{ s.d }}</p>
							<div class="mt-2 flex flex-wrap items-center justify-between gap-2 sm:mt-4">
								<p class="num font-display text-xl font-extrabold text-fg sm:text-2xl">{{ formatRupiah(s.p) }}</p>
								<span class="inline-flex items-center gap-1.5 text-xs font-semibold text-muted"><Flame v-if="s.hot" class="size-4 text-primary" aria-hidden="true" />{{ s.tag }}</span>
							</div>
						</div>
					</div>
				</article>
			</div>
		</div>
	</section>
</template>
