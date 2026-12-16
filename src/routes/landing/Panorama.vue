<script setup>
/** Panorama SVG statis: cadangan bila WebGL tidak ada atau selama adegan 3D belum dimuat. */
</script>

<template>
	<svg class="size-full" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
		<circle cx="860" cy="330" r="190" fill="var(--sun)" opacity=".35" />
		<circle cx="860" cy="330" r="130" fill="var(--sun)" opacity=".6" />
		<path d="M0 420c100 0 100-26 200-26s100 26 200 26 100-26 200-26 100 26 200 26 100-26 200-26 100 26 200 26V700H0Z" fill="var(--sea)" />
		<path d="M0 470c100 0 100-26 200-26s100 26 200 26 100-26 200-26 100 26 200 26 100-26 200-26 100 26 200 26V700H0Z" fill="var(--surface-2)" />
		<rect x="0" y="540" width="1200" height="160" fill="var(--surface)" />
		<ellipse cx="820" cy="590" rx="190" ry="26" fill="var(--fg)" opacity=".12" />
		<ellipse cx="820" cy="572" rx="170" ry="24" fill="var(--page)" stroke="var(--line)" stroke-width="3" />
		<path d="M700 568a120 120 0 0 1 240 0Z" fill="var(--muted)" opacity=".55" />
		<circle cx="820" cy="436" r="14" fill="var(--accent)" />
		<path d="M1010 580l12-110h56l12 110Z" fill="var(--page)" stroke="var(--line)" stroke-width="3" />
		<path d="M1018 520h76v48h-76Z" fill="var(--page)" opacity=".7" />
	</svg>
</template>
