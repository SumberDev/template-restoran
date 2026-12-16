<script setup>
/** Foto stok dari static/photos: src 1280 + srcset 800, width/height asli, lazy kecuali `eager`. Mode gelap memudarkan foto halus (kelas .photo). */
import { computed } from 'vue';
import { asset } from '../utils/paths.js';

const props = defineProps({
	/** mis. 'foto-04' */
	name: { type: String, required: true },
	alt: { type: String, required: true },
	width: { type: Number, default: 1280 },
	height: { type: Number, default: 853 },
	sizes: { type: String, default: '(min-width: 1024px) 40vw, 100vw' },
	eager: { type: Boolean, default: false }
});
const src = computed(() => asset(`/photos/${props.name}.webp`));
const srcset = computed(() => `${asset(`/photos/${props.name}-800.webp`)} 800w, ${src.value} ${props.width}w`);
</script>

<template>
	<img class="photo size-full" :src="src" :srcset="srcset" :sizes="sizes" :alt="alt" :width="width" :height="height" :loading="eager ? 'eager' : 'lazy'" decoding="async" />
</template>
