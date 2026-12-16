<script setup>
/** Cerita dapur: kutipan pemilik, kolase foto berbingkai berbeda, tiga juru masak, dan jam ramai. */
import { computed } from 'vue';
import Photo from '../../lib/components/Photo.vue';
import { t, tm } from '../../lib/i18n/index.js';

const cooks = computed(() => tm('landing.story.cooks'));
// 10.00 sampai 21.00: tingkat keramaian relatif
const busy = [18, 38, 78, 100, 52, 28, 30, 62, 96, 92, 64, 30];
</script>

<template>
	<section id="cerita" class="scroll-mt-16 bg-surface-2">
		<div class="mx-auto max-w-[78rem] px-4 py-16 sm:px-6 lg:py-24">
			<div class="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
				<div class="lg:col-span-5">
					<h2 class="font-display text-[2.25rem] leading-[1.02] font-extrabold sm:text-5xl">{{ t('landing.story.title') }}</h2>
					<p class="mt-5 text-lg leading-relaxed text-fg">{{ t('landing.story.p1') }}</p>
					<p class="mt-4 leading-relaxed text-muted">{{ t('landing.story.p2') }}</p>
					<blockquote class="mt-7 border-l-4 border-primary pl-5 font-display text-2xl leading-snug font-bold text-fg">{{ t('landing.story.quote') }}<footer class="mt-2 font-sans text-sm font-normal text-muted">{{ t('landing.story.by') }}</footer></blockquote>
				</div>
				<div class="grid grid-cols-6 gap-3 lg:col-span-7">
					<div class="col-span-6 aspect-[16/9] overflow-hidden rounded-[1.5rem] border border-line sm:col-span-4"><Photo name="foto-02" :alt="t('landing.photo.ruang')" sizes="(min-width: 1024px) 40vw, 100vw" /></div>
					<div class="col-span-3 aspect-square self-end overflow-hidden rounded-full border-4 border-sun sm:col-span-2"><Photo name="foto-03" :alt="t('landing.photo.lampion')" sizes="(min-width: 1024px) 18vw, 50vw" /></div>
					<div class="col-span-3 aspect-[3/4] overflow-hidden rounded-t-full rounded-b-[1.5rem] border border-line sm:col-span-2 sm:col-start-2"><Photo name="foto-11" :alt="t('landing.photo.meja')" :width="853" :height="1280" sizes="(min-width: 1024px) 18vw, 50vw" /></div>
					<div class="col-span-3 flex flex-col justify-center rounded-[1.5rem] bg-accent p-5 text-accent-fg sm:col-span-4">
						<p class="font-display text-xl leading-snug font-extrabold">{{ t('landing.story.note') }}</p>
					</div>
				</div>
			</div>

			<div class="mt-14 grid grid-cols-1 gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-14">
				<div class="lg:col-span-6">
					<h3 class="font-display text-2xl font-extrabold">{{ t('landing.story.cooksTitle') }}</h3>
					<ul class="mt-5 grid grid-cols-1 gap-3">
						<li v-for="c in cooks" :key="c.n" class="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4">
							<span class="grid size-14 shrink-0 place-items-center rounded-full bg-primary-soft font-display text-lg font-extrabold text-primary-soft-fg" aria-hidden="true">{{ c.i }}</span>
							<span class="min-w-0"><span class="block font-display text-lg font-extrabold">{{ c.n }}</span><span class="block text-sm text-muted">{{ c.r }}</span></span>
						</li>
					</ul>
				</div>
				<div class="lg:col-span-6">
					<h3 class="font-display text-2xl font-extrabold">{{ t('landing.story.busyTitle') }}</h3>
					<div class="mt-5 rounded-2xl border border-line bg-surface p-5">
						<div class="flex h-36 items-end gap-1.5" role="img" :aria-label="t('landing.story.busyAria')">
							<div v-for="(b, i) in busy" :key="i" class="flex h-full min-w-0 flex-1 flex-col justify-end gap-1.5">
								<div class="w-full rounded-t-lg" :style="{ height: `${b}%`, background: b > 85 ? 'var(--chart-1)' : b > 55 ? 'var(--chart-3)' : 'var(--chart-2)' }"></div>
							</div>
						</div>
						<div class="num mt-2 flex gap-1.5 text-[11px] text-muted">
							<span v-for="(b, i) in busy" :key="i" class="min-w-0 flex-1 text-center">{{ 10 + i }}</span>
						</div>
						<p class="mt-4 text-sm text-muted">{{ t('landing.story.busyNote') }}</p>
					</div>
				</div>
			</div>
		</div>
	</section>
</template>
