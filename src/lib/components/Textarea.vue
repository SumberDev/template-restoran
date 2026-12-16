<script setup>
/** <Textarea v-model="notes" :label="t(kunci)" :rows="4" /> */
import { computed, useAttrs, useId } from 'vue';

defineOptions({ inheritAttrs: false });
const value = defineModel({ type: String, default: '' });
const props = defineProps({
	label: { type: String, default: undefined },
	id: { type: String, default: undefined },
	hint: { type: String, default: undefined },
	error: { type: String, default: undefined },
	rows: { type: Number, default: 4 }
});
const attrs = useAttrs();
const uid = useId();
const fieldId = computed(() => props.id ?? uid);
const rest = computed(() => {
	const { class: _c, style: _s, ...other } = attrs;
	return other;
});
</script>

<template>
	<div :class="['flex flex-col gap-1.5', attrs.class]" :style="attrs.style">
		<label v-if="label" :for="fieldId" class="text-sm font-medium text-fg">{{ label }}</label>
		<textarea
			:id="fieldId"
			v-model="value"
			:rows="rows"
			:aria-invalid="error ? 'true' : undefined"
			:class="[
				'w-full min-w-0 resize-y rounded-xl border bg-surface px-3 py-2 text-sm text-fg placeholder:text-muted/70 transition outline-none focus:border-primary focus:ring-4 focus:ring-primary/15',
				error ? 'border-red-600 dark:border-red-400' : 'border-line'
			]"
			v-bind="rest"
		></textarea>
		<p v-if="error" class="text-xs text-red-600 dark:text-red-400">{{ error }}</p>
		<p v-else-if="hint" class="text-xs text-muted">{{ hint }}</p>
	</div>
</template>
