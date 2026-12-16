/** Peta status -> warna Badge. Label diambil dari i18n `status.<kode>`. */
/** @type {Record<string, 'neutral'|'primary'|'accent'|'success'|'warning'|'danger'|'info'>} */
export const STATUS_TONE = {
	pending: 'warning',
	confirmed: 'info',
	seated: 'success',
	cancelled: 'neutral',
	noshow: 'danger',
	new: 'warning',
	cooking: 'primary',
	ready: 'success',
	paid: 'success',
	unpaid: 'warning',
	free: 'success',
	occupied: 'primary',
	reserved: 'info',
	ok: 'success',
	low: 'warning',
	out: 'danger',
	available: 'success',
	soldout: 'danger'
};
