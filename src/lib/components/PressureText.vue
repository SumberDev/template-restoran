<script setup>
/**
 * Teks Tekanan: tiap huruf menebal saat kursor mendekat (font variabel Urbanist, sumbu wght).
 * Di layar sentuh/HP huruf bergelombang mengikuti scroll. prefers-reduced-motion: statis.
 * Teks tetap teks asli (span per huruf), tidak pernah terpotong: kata tidak dipecah dan lebar menyesuaikan.
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

const props = defineProps({
	text: { type: String, required: true },
	min: { type: Number, default: 640 },
	max: { type: Number, default: 900 },
	radius: { type: Number, default: 220 }
});

const root = ref(null);
const words = computed(() => props.text.split(' '));
let letters = [];
let raf = 0;
let visible = false;
let cleanup = () => {};

function setWeight(el, w) {
	el.style.fontVariationSettings = `'wght' ${Math.round(w)}`;
}

onMounted(() => {
	const host = root.value;
	if (!host) return;
	letters = [...host.querySelectorAll('[data-ch]')];
	letters.forEach((l) => setWeight(l, props.max * 0.92));
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	const coarse = window.matchMedia('(hover: none)').matches;
	let mx = -9999;
	let my = -9999;

	const apply = () => {
		raf = 0;
		if (!visible) return;
		if (coarse) {
			const y = window.scrollY;
			letters.forEach((l, i) => setWeight(l, props.min + (props.max - props.min) * (0.5 + 0.5 * Math.sin(y / 90 + i * 0.7))));
		} else {
			letters.forEach((l) => {
				const r = l.getBoundingClientRect();
				const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2));
				const k = Math.max(0, 1 - d / props.radius) ** 1.6;
				setWeight(l, props.min + (props.max - props.min) * k);
			});
		}
	};
	const queue = () => {
		if (!raf) raf = requestAnimationFrame(apply);
	};
	const onMove = (e) => {
		mx = e.clientX;
		my = e.clientY;
		queue();
	};
	const onLeave = () => {
		mx = my = -9999;
		queue();
	};
	const io = new IntersectionObserver(([en]) => {
		visible = en.isIntersecting;
		if (visible) queue();
	});
	io.observe(host);
	if (coarse) window.addEventListener('scroll', queue, { passive: true });
	else {
		window.addEventListener('pointermove', onMove, { passive: true });
		document.addEventListener('pointerleave', onLeave);
	}
	queue();
	cleanup = () => {
		io.disconnect();
		cancelAnimationFrame(raf);
		window.removeEventListener('scroll', queue);
		window.removeEventListener('pointermove', onMove);
		document.removeEventListener('pointerleave', onLeave);
	};
});
onBeforeUnmount(() => cleanup());
</script>

<template>
	<span ref="root" class="inline-block max-w-full"
		><template v-for="(w, wi) in words" :key="wi"
			><span class="inline-block whitespace-nowrap"><span v-for="(c, ci) in w" :key="ci" data-ch class="inline-block transition-[font-variation-settings] duration-150 ease-out">{{ c }}</span></span
			><template v-if="wi < words.length - 1">{{ ' ' }}</template></template
		></span
	>
</template>
