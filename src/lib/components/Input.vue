<script setup>
/**
 * Input teks berlabel. <Input v-model="email" :label="t(kunci)" type="email" required />
 * Mendukung: hint, error, ikon kiri (komponen lucide, :icon="Mail"), type password (dengan tombol lihat).
 * `class` dipasang di pembungkus; atribut lain (placeholder, autocomplete, min, required...) ke <input>.
 */
import { computed, ref, useAttrs, useId } from 'vue';
import { Eye, EyeOff } from '@lucide/vue';
import { t } from '../i18n/index.js';

defineOptions({ inheritAttrs: false });
const value = defineModel({ type: [String, Number], default: '' });
const props = defineProps({
	label: { type: String, default: undefined },
	type: { type: String, default: 'text' },
	id: { type: String, default: undefined },
	hint: { type: String, default: undefined },
	error: { type: String, default: undefined },
	icon: { type: [Object, Function], default: undefined },
	inputClass: { type: String, default: '' }
});
const attrs = useAttrs();
const uid = useId();
const inputId = computed(() => props.id ?? uid);
const rest = computed(() => {
	const { class: _c, style: _s, ...other } = attrs;
	return other;
});
const required = computed(() => attrs.required !== undefined && attrs.required !== false);

const reveal = ref(false);
const actualType = computed(() => (props.type === 'password' && reveal.value ? 'text' : props.type));
const describedBy = computed(() => (props.error ? `${inputId.value}-error` : props.hint ? `${inputId.value}-hint` : undefined));
</script>

<template>
	<div :class="['flex flex-col gap-1.5', attrs.class]" :style="attrs.style">
		<label v-if="label" :for="inputId" class="text-sm font-medium text-fg">
			{{ label }}<span v-if="required" class="text-red-600 dark:text-red-400" aria-hidden="true"> *</span>
		</label>
		<div class="relative">
			<component
				:is="icon"
				v-if="icon"
				class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
				aria-hidden="true"
			/>
			<input
				:id="inputId"
				v-model="value"
				:type="actualType"
				:aria-invalid="error ? 'true' : undefined"
				:aria-describedby="describedBy"
				:class="[
					'h-11 w-full min-w-0 rounded-2xl border bg-surface px-3 text-sm text-fg placeholder:text-muted/70 transition outline-none focus:border-primary focus:ring-4 focus:ring-primary/15 disabled:opacity-60',
					error ? 'border-red-600 dark:border-red-400' : 'border-line',
					icon ? 'pl-9' : '',
					type === 'password' ? 'pr-10' : '',
					inputClass
				]"
				v-bind="rest"
			/>
			<button
				v-if="type === 'password'"
				type="button"
				class="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg"
				:aria-label="reveal ? t('form.hidePassword') : t('form.showPassword')"
				:aria-pressed="reveal"
				@click="reveal = !reveal"
			>
				<EyeOff v-if="reveal" class="size-4" aria-hidden="true" />
				<Eye v-else class="size-4" aria-hidden="true" />
			</button>
		</div>
		<p v-if="error" :id="`${inputId}-error`" class="text-xs text-red-600 dark:text-red-400">{{ error }}</p>
		<p v-else-if="hint" :id="`${inputId}-hint`" class="text-xs text-muted">{{ hint }}</p>
	</div>
</template>
