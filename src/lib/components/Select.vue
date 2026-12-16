<script setup>
/**
 * <Select v-model="status" :label="t(kunci)" :options="[{ value: 'paid', label: t(kunci) }]" />
 * `class` dipasang di pembungkus; atribut lain (aria-label, disabled...) ke <select>.
 */
import { computed, useAttrs, useId } from 'vue';
import { ChevronDown } from '@lucide/vue';

defineOptions({ inheritAttrs: false });
const value = defineModel({ type: [String, Number], default: '' });
const props = defineProps({
	label: { type: String, default: undefined },
	/** @type {import('vue').PropType<{ value: any, label: string }[]>} */
	options: { type: Array, default: () => [] },
	id: { type: String, default: undefined },
	hint: { type: String, default: undefined },
	error: { type: String, default: undefined }
});
const attrs = useAttrs();
const uid = useId();
const selectId = computed(() => props.id ?? uid);
const rest = computed(() => {
	const { class: _c, style: _s, ...other } = attrs;
	return other;
});
</script>

<template>
	<div :class="['flex flex-col gap-1.5', attrs.class]" :style="attrs.style">
		<label v-if="label" :for="selectId" class="text-sm font-medium text-fg">{{ label }}</label>
		<div class="relative">
			<select
				:id="selectId"
				v-model="value"
				:aria-invalid="error ? 'true' : undefined"
				:class="[
					'h-10 w-full min-w-0 appearance-none rounded-xl border bg-surface pr-9 pl-3 text-sm text-fg transition outline-none focus:border-primary focus:ring-4 focus:ring-primary/15',
					error ? 'border-red-600 dark:border-red-400' : 'border-line'
				]"
				v-bind="rest"
			>
				<option v-for="opt in options" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
			</select>
			<ChevronDown class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
		</div>
		<p v-if="error" class="text-xs text-red-600 dark:text-red-400">{{ error }}</p>
		<p v-else-if="hint" class="text-xs text-muted">{{ hint }}</p>
	</div>
</template>
