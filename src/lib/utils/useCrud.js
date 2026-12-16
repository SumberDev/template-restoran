import { computed, reactive, ref } from 'vue';
import { toast } from '../stores/toast.js';
import { t } from '../i18n/index.js';

/**
 * Pola tambah/ubah/hapus untuk halaman manajemen.
 * const crud = useCrud(rows, { blank: () => ({ name: '' }), validate: (f) => ({ name: !f.name ? 'validation.required' : '' }), makeId: () => 'X-1', label: (r) => r.name });
 * crud.rows (ref), crud.modalOpen, crud.editing, crud.form, crud.errors, crud.openNew(), crud.openEdit(row), crud.save(), crud.askDelete(row), crud.confirmDelete()
 * errors berisi teks yang sudah diterjemahkan.
 */
export function useCrud(initial, { blank, validate, makeId, label }) {
	const rows = ref([...initial]);
	const modalOpen = ref(false);
	const editing = ref(/** @type {any} */ (null));
	const form = reactive(blank());
	const errors = reactive(/** @type {Record<string, string>} */ ({}));
	const delOpen = ref(false);
	const delTarget = ref(/** @type {any} */ (null));

	function reset(values) {
		Object.keys(form).forEach((k) => delete form[k]);
		Object.assign(form, values);
		Object.keys(errors).forEach((k) => delete errors[k]);
	}
	function openNew() {
		editing.value = null;
		reset(blank());
		modalOpen.value = true;
	}
	function openEdit(row) {
		editing.value = row;
		reset({ ...row });
		modalOpen.value = true;
	}
	function save() {
		Object.keys(errors).forEach((k) => delete errors[k]);
		const found = validate(form);
		let bad = false;
		for (const [k, key] of Object.entries(found)) {
			if (key) {
				errors[k] = t(key);
				bad = true;
			}
		}
		if (bad) return false;
		if (editing.value) {
			const i = rows.value.findIndex((r) => r.id === editing.value.id);
			rows.value.splice(i, 1, { ...editing.value, ...form });
			toast.success(t('toast.updated'));
		} else {
			rows.value.unshift({ ...form, id: makeId(rows.value) });
			toast.success(t('toast.created'));
		}
		modalOpen.value = false;
		return true;
	}
	function askDelete(row) {
		delTarget.value = row;
		delOpen.value = true;
	}
	function confirmDelete() {
		rows.value = rows.value.filter((r) => r.id !== delTarget.value.id);
		toast.success(t('toast.deleted'));
		delTarget.value = null;
	}
	const delLabel = computed(() => (delTarget.value ? label(delTarget.value) : ''));
	return { rows, modalOpen, editing, form, errors, openNew, openEdit, save, delOpen, delLabel, askDelete, confirmDelete };
}
