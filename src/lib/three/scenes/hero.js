/**
 * Adegan Dapur Laguna: piring keramik dengan cloche logam di atas alas linen, ditemani gelas es kelapa
 * dan mangkuk sambal. Kamera berjalan melewati tiga "stasiun" mengikuti progres scroll (0..1):
 * cloche terangkat, hidangan terlihat dari atas, lalu kamera turun ke gelas kelapa.
 * Hanya file di folder ini yang boleh mengimpor 'three'.
 */
import {
	WebGLRenderer,
	Scene,
	PerspectiveCamera,
	Group,
	Mesh,
	LatheGeometry,
	CylinderGeometry,
	PlaneGeometry,
	SphereGeometry,
	Vector2,
	Vector3,
	Color,
	MeshStandardMaterial,
	MeshPhysicalMaterial,
	MeshBasicMaterial,
	DirectionalLight,
	CanvasTexture,
	RepeatWrapping,
	SRGBColorSpace,
	ACESFilmicToneMapping,
	PMREMGenerator,
	DoubleSide,
	SplineCurve,
	MathUtils
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/** Titik profil [radius, tinggi] dihaluskan dengan spline, lalu diputar menjadi benda bubut. */
function lathe(points, segments = 96, smooth = 4) {
	const v = points.map(([x, y]) => new Vector2(x, y));
	const pts = smooth ? new SplineCurve(v).getPoints(v.length * smooth) : v;
	return new LatheGeometry(pts, segments);
}

/** Tekstur butiran (nasi/kain) dari canvas 2D, deterministik. */
function grainTexture(base, fleck, n, rx, ry, seed = 7, repeat = 3) {
	const c = document.createElement('canvas');
	c.width = c.height = 256;
	const g = c.getContext('2d');
	g.fillStyle = base;
	g.fillRect(0, 0, 256, 256);
	let s = seed;
	const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
	for (let i = 0; i < n; i++) {
		g.fillStyle = fleck[i % fleck.length];
		g.save();
		g.translate(rnd() * 256, rnd() * 256);
		g.rotate(rnd() * Math.PI);
		g.beginPath();
		g.ellipse(0, 0, rx * (0.6 + rnd() * 0.8), ry * (0.6 + rnd() * 0.8), 0, 0, Math.PI * 2);
		g.fill();
		g.restore();
	}
	const tex = new CanvasTexture(c);
	tex.wrapS = tex.wrapT = RepeatWrapping;
	tex.repeat.set(repeat, repeat);
	tex.colorSpace = SRGBColorSpace;
	return tex;
}

/** Tenunan linen: garis halus silang. */
function linenTexture() {
	const c = document.createElement('canvas');
	c.width = c.height = 256;
	const g = c.getContext('2d');
	g.fillStyle = '#ffffff';
	g.fillRect(0, 0, 256, 256);
	let s = 11;
	const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
	for (let i = 0; i < 256; i += 2) {
		g.fillStyle = `rgba(0,0,0,${0.05 + rnd() * 0.07})`;
		g.fillRect(i, 0, 1, 256);
		g.fillStyle = `rgba(0,0,0,${0.04 + rnd() * 0.06})`;
		g.fillRect(0, i, 256, 1);
	}
	const tex = new CanvasTexture(c);
	tex.wrapS = tex.wrapT = RepeatWrapping;
	tex.repeat.set(26, 26);
	return tex;
}

/** Bayangan kontak: gradien radial pada plane, murah dibanding shadow map. */
function contactShadow(radius, opacity) {
	const c = document.createElement('canvas');
	c.width = c.height = 128;
	const g = c.getContext('2d');
	const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
	grad.addColorStop(0, `rgba(30,12,6,${opacity})`);
	grad.addColorStop(0.55, `rgba(30,12,6,${opacity * 0.45})`);
	grad.addColorStop(1, 'rgba(30,12,6,0)');
	g.fillStyle = grad;
	g.fillRect(0, 0, 128, 128);
	const m = new Mesh(new PlaneGeometry(radius * 2, radius * 2), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false }));
	m.rotation.x = -Math.PI / 2;
	m.position.y = 0.004;
	return m;
}

/** Pudar tepi alas linen supaya menyatu dengan latar (alphaMap radial). */
function fadeMap() {
	const c = document.createElement('canvas');
	c.width = c.height = 128;
	const g = c.getContext('2d');
	const grad = g.createRadialGradient(64, 64, 20, 64, 64, 64);
	grad.addColorStop(0, '#fff');
	grad.addColorStop(0.62, '#fff');
	grad.addColorStop(1, '#000');
	g.fillStyle = grad;
	g.fillRect(0, 0, 128, 128);
	return new CanvasTexture(c);
}

const KEYS = [
	{ p: 0, pos: [0.9, 2.1, 7.4], tgt: [0.7, 0.55, 0] },
	{ p: 0.33, pos: [-1.3, 2.3, 4.5], tgt: [-0.1, 1.0, 0] },
	{ p: 0.67, pos: [0.15, 4.9, 2.4], tgt: [0, 0.1, 0.1] },
	{ p: 1, pos: [3.4, 1.15, 4.4], tgt: [1.0, 0.45, -0.1] }
];
const smooth = (a, b, x) => {
	const t = MathUtils.clamp((x - a) / (b - a), 0, 1);
	return t * t * (3 - 2 * t);
};

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ context: WebGL2RenderingContext, width: number, height: number, dpr: number, colors: Record<string, number>, reducedMotion: boolean }} opts
 */
export default function createScene(canvas, { context, width, height, dpr, colors, reducedMotion, software = false }) {
	const renderer = new WebGLRenderer({ canvas, context, antialias: true, alpha: true });
	// Renderer software (tanpa GPU): resolusi dikurangi dan efek clearcoat dimatikan supaya satu frame tetap ringan.
	renderer.setPixelRatio(software ? dpr * 0.7 : dpr);
	renderer.setSize(width, height, false);
	renderer.setClearColor(0x000000, 0);
	renderer.toneMapping = ACESFilmicToneMapping;
	renderer.outputColorSpace = SRGBColorSpace;

	const scene = new Scene();
	const pmrem = new PMREMGenerator(renderer);
	const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
	scene.environment = envTex;

	const camera = new PerspectiveCamera(30, width / Math.max(1, height), 0.1, 60);

	// ---------- alas linen (disc besar, tepi memudar)
	const linenMat = new MeshStandardMaterial({ color: colors.accent, roughness: 0.95, metalness: 0, bumpMap: linenTexture(), bumpScale: 0.6, transparent: true, alphaMap: fadeMap() });
	const linen = new Mesh(new PlaneGeometry(90, 90), linenMat);
	linen.rotation.x = -Math.PI / 2;
	scene.add(linen);

	// ---------- piring keramik
	const cc = software ? 0 : 1;
	const ceramic = new MeshPhysicalMaterial({ color: 0xf8f3ea, roughness: 0.28, metalness: 0, clearcoat: cc, clearcoatRoughness: 0.12 });
	const rimBand = new MeshPhysicalMaterial({ color: colors.accent, roughness: 0.3, clearcoat: cc * 0.8, clearcoatRoughness: 0.2 });
	const plate = new Group();
	plate.add(
		new Mesh(
			lathe([[0, 0.012], [0.55, 0.012], [0.74, 0.04], [0.92, 0.1], [1.04, 0.15], [1.07, 0.162], [1.04, 0.172], [0.98, 0.166], [0.84, 0.098], [0.66, 0.058], [0.4, 0.05], [0, 0.05]], 112),
			ceramic
		)
	);
	// pita warna tipis di tepi piring
	plate.add(new Mesh(lathe([[1.0, 0.168], [1.035, 0.171], [1.05, 0.169], [1.02, 0.164]], 112, 0), rimBand));
	scene.add(plate);

	// ---------- tiga hidangan (satu per stasiun): lumpia, nasi goreng, cap cay. Berganti halus saat kamera berpindah.
	const dishes = [new Group(), new Group(), new Group()];
	const flatDisc = (r, h, mat, seg = 40) => new Mesh(new CylinderGeometry(r, r, h, seg), mat);
	const blob = (rx, ry, rz, mat) => {
		const m = new Mesh(new SphereGeometry(1, 28, 18), mat);
		m.scale.set(rx, ry, rz);
		return m;
	};
	const cukeMat = new MeshStandardMaterial({ color: 0x6fb04e, roughness: 0.45 });
	const cukeRind = new MeshStandardMaterial({ color: 0x2f7a35, roughness: 0.5 });
	const tomMat = new MeshStandardMaterial({ color: 0xd8321c, roughness: 0.4 });
	const tomIn = new MeshStandardMaterial({ color: 0xf0795a, roughness: 0.5 });
	const slice = (x, z, kind, rot) => {
		const g = new Group();
		const outerM = kind === 'c' ? cukeRind : tomMat;
		const innerM = kind === 'c' ? cukeMat : tomIn;
		g.add(flatDisc(0.19, 0.035, outerM));
		const i = flatDisc(0.155, 0.04, innerM);
		g.add(i);
		g.position.set(x, 0.1, z);
		g.rotation.y = rot;
		return g;
	};
	// 1. Lumpia: tiga gulung goreng bersusun, ujung terpotong memperlihatkan isi rebung, plus acar dan cabai hijau.
	{
		const d = dishes[0];
		const skin = new MeshStandardMaterial({ color: 0xb9661a, roughness: 0.5, bumpMap: grainTexture('#888', ['#bbb', '#444'], 300, 2, 1.2, 9, 2), bumpScale: 1.6 });
		const fill = new MeshStandardMaterial({ color: 0xf3ead0, roughness: 0.8, bumpMap: grainTexture('#888', ['#ddd', '#333'], 300, 1.2, 1.2, 4, 2), bumpScale: 2.4 });
		const roll = (x, y, z, ry) => {
			const r = new Mesh(new CylinderGeometry(0.115, 0.115, 0.62, 28, 1), [skin, fill, fill]);
			r.rotation.set(0, ry, Math.PI / 2);
			r.position.set(x, y, z);
			d.add(r);
		};
		const ry = 0.75;
		const px = Math.sin(ry) * 0.125;
		const pz = Math.cos(ry) * 0.125;
		roll(-px, 0.17, -pz, ry);
		roll(px, 0.17, pz, ry);
		roll(0, 0.33, 0, ry + 0.04);
		const chili = new MeshStandardMaterial({ color: 0x4da03a, roughness: 0.4 });
		[[0.2, 0.7, 0.12], [-0.75, -0.1, -0.3]].forEach(([x, z, a]) => {
			const c = new Mesh(new CylinderGeometry(0.035, 0.012, 0.4, 12), chili);
			c.rotation.set(0.1, a * 4, Math.PI / 2);
			c.position.set(x, 0.1, z);
			d.add(c);
		});
		d.add(slice(-0.62, 0.42, 'c', 0.2), slice(-0.38, 0.62, 'c', 0.9), slice(0.55, 0.5, 't', 0.1), slice(0.72, 0.2, 't', 0.7));
	}
	// 2. Nasi goreng: gundukan berbutir, telur mata sapi, kerupuk bersandar, irisan timun dan tomat.
	{
		const d = dishes[1];
		const riceTex = grainTexture('#c27a30', ['#e2a85a', '#8f5518', '#f0cf8a', '#6e3f12', '#5e8f3a'], 620, 3.2, 1.6, 5, 2.4);
		const rice = new Mesh(lathe([[0, 0.0], [0.52, 0.0], [0.6, 0.04], [0.56, 0.14], [0.42, 0.23], [0.2, 0.28], [0, 0.29]], 72, 5), new MeshStandardMaterial({ color: 0xc99552, map: riceTex, bumpMap: riceTex, bumpScale: 1.6, roughness: 0.78 }));
		rice.position.set(0, 0.05, 0);
		d.add(rice);
		const white = new MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.3 });
		const yolk = new MeshStandardMaterial({ color: 0xf2a40a, roughness: 0.2 });
		const egg = new Group();
		egg.add(blob(0.3, 0.03, 0.25, white));
		const e2 = blob(0.17, 0.028, 0.18, white);
		e2.position.set(0.2, 0, -0.14);
		egg.add(e2);
		const y = blob(0.11, 0.075, 0.11, yolk);
		y.position.set(-0.03, 0.03, 0.02);
		egg.add(y);
		egg.position.set(0.08, 0.33, 0.1);
		egg.rotation.set(0.12, 0.4, -0.05);
		d.add(egg);
		const krup = new MeshStandardMaterial({ color: 0xf0cf86, roughness: 0.7, bumpMap: grainTexture('#888', ['#ddd', '#444'], 300, 1.4, 1.4, 6, 2), bumpScale: 2.2 });
		[[-0.3, 0.3, -0.5, -0.5, 0.2], [0.25, 0.27, -0.58, -0.42, -0.15]].forEach(([x, y2, z, rx, ry]) => {
			const k = flatDisc(0.34, 0.025, krup, 48);
			k.position.set(x, y2, z);
			k.rotation.set(rx, ry, 0);
			d.add(k);
		});
		d.add(slice(-0.7, 0.4, 'c', 0.3), slice(-0.45, 0.66, 'c', 1.1), slice(0.62, 0.45, 't', 0.5), slice(0.78, 0.12, 't', 1.4));
	}
	// 3. Cap cay: sayur tumis di atas kuah cokelat mengilap (brokoli, wortel, jamur, sawi).
	{
		const d = dishes[2];
		const sauce = new MeshStandardMaterial({ color: 0x8a4b1e, roughness: 0.18 });
		const pool = flatDisc(0.78, 0.05, sauce, 56);
		pool.position.y = 0.05;
		d.add(pool);
		const green = new MeshStandardMaterial({ color: 0x2f8f3a, roughness: 0.55 });
		const stemM = new MeshStandardMaterial({ color: 0x9cc66a, roughness: 0.5 });
		const carrot = new MeshStandardMaterial({ color: 0xf08a24, roughness: 0.4 });
		const cap = new MeshStandardMaterial({ color: 0xd9bf9a, roughness: 0.5 });
		const leaf = new MeshStandardMaterial({ color: 0xcfe59c, roughness: 0.45 });
		const spots = [[-0.4, -0.2], [0.35, -0.38], [0.05, 0.3], [-0.32, 0.4], [0.5, 0.2]];
		spots.forEach(([x, z], i) => {
			const g = new Group();
			const stem = new Mesh(new CylinderGeometry(0.045, 0.06, 0.2, 10), stemM);
			stem.position.y = 0.1;
			g.add(stem);
			for (let k = 0; k < 7; k++) {
				const a = (k / 7) * Math.PI * 2;
				const s = new Mesh(new SphereGeometry(0.075, 14, 10), green);
				s.position.set(Math.cos(a) * 0.1, 0.27 + (k % 2) * 0.03, Math.sin(a) * 0.1);
				g.add(s);
			}
			const top = new Mesh(new SphereGeometry(0.085, 14, 10), green);
			top.position.y = 0.32;
			g.add(top);
			g.position.set(x, 0.08, z);
			g.rotation.y = i;
			d.add(g);
		});
		[[0.0, -0.05, 0.1], [-0.55, 0.05, 0.6], [0.55, -0.12, 1.2], [0.2, 0.6, 0.3], [-0.15, -0.55, 0.9], [0.62, 0.42, 0.5]].forEach(([x, z, r]) => {
			const c = flatDisc(0.115, 0.035, carrot, 24);
			c.position.set(x, 0.14 + r * 0.04, z);
			c.rotation.set(0.25 * r, r, 0.2);
			d.add(c);
		});
		[[-0.2, 0.05], [0.3, 0.05], [-0.1, -0.5]].forEach(([x, z], i) => {
			const m = new Group();
			const cp = new Mesh(new SphereGeometry(0.14, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), cap);
			m.add(cp);
			const st = new Mesh(new CylinderGeometry(0.04, 0.05, 0.08, 10), leaf);
			st.position.y = -0.03;
			m.add(st);
			m.position.set(x, 0.17, z);
			m.rotation.set(0.3 * (i - 1), i, 0.2);
			d.add(m);
		});
		[[-0.62, -0.1, 0.4], [0.1, 0.58, 1.8], [0.58, -0.1, 2.6]].forEach(([x, z, r]) => {
			const l = blob(0.2, 0.025, 0.11, leaf);
			l.position.set(x, 0.14, z);
			l.rotation.y = r;
			d.add(l);
		});
	}
	dishes.forEach((d) => plate.add(d));

	// ---------- cloche logam sikat
	const steel = new MeshPhysicalMaterial({ color: 0xe9e4dc, metalness: 1, roughness: 0.34, envMapIntensity: 1.2, clearcoat: cc * 0.3 });
	const cloche = new Group();
	const outer = [];
	const inner = [];
	for (let i = 0; i <= 16; i++) {
		const a = (i / 16) * (Math.PI / 2);
		outer.push([1.08 * Math.cos(a) ** 0.92 + 0.0, 0.08 + 1.0 * Math.sin(a) ** 1.1]);
		inner.push([1.03 * Math.cos(a) ** 0.92, 0.07 + 0.96 * Math.sin(a) ** 1.1]);
	}
	const shell = [[1.1, 0.0], [1.1, 0.045], ...outer.slice(0, -1), [0.0, 1.08]];
	const body = new Mesh(lathe(shell, 112, 3), steel);
	body.material.side = DoubleSide;
	cloche.add(body);
	// bibir bawah tebal
	cloche.add(new Mesh(lathe([[1.1, 0.0], [1.115, 0.012], [1.115, 0.05], [1.085, 0.075], [1.04, 0.07], [1.04, 0.0]], 112, 3), steel));
	// gagang: leher + bola bening beraksen
	const knobMat = new MeshPhysicalMaterial({ color: colors.accent, roughness: 0.25, clearcoat: cc, metalness: 0.1 });
	const knob = new Mesh(lathe([[0, 1.07], [0.07, 1.075], [0.09, 1.13], [0.07, 1.17], [0.13, 1.22], [0.16, 1.3], [0.11, 1.37], [0, 1.39]], 40, 3), knobMat);
	cloche.add(knob);
	scene.add(cloche);
	void inner;

	// ---------- gelas es kelapa
	const glassGroup = new Group();
	const glass = new MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, roughness: 0.04, metalness: 0, clearcoat: cc, side: DoubleSide, envMapIntensity: 1.5, depthWrite: false });
	glassGroup.add(new Mesh(lathe([[0.0, 0.0], [0.26, 0.0], [0.3, 0.025], [0.345, 0.5], [0.375, 1.08], [0.365, 1.085], [0.33, 0.5], [0.27, 0.09], [0, 0.085]], 64, 3), glass));
	const milk = new MeshStandardMaterial({ color: 0xf6f3e8, roughness: 0.35, transparent: true, opacity: 0.94 });
	glassGroup.add(new Mesh(lathe([[0, 0.09], [0.265, 0.09], [0.33, 0.5], [0.352, 0.86], [0, 0.86]], 64, 3), milk));
	const ice = new MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, roughness: 0.1, clearcoat: cc });
	[[-0.1, 0.9, 0.05, 0.3], [0.12, 0.94, -0.06, 1], [0.0, 0.88, 0.14, 0.6]].forEach(([x, y, z, r]) => {
		const cube = new Mesh(new RoundedBoxGeometry(0.2, 0.2, 0.2, 3, 0.045), ice);
		cube.position.set(x, y, z);
		cube.rotation.set(r, r * 2, r * 0.5);
		glassGroup.add(cube);
	});
	const straw = new Mesh(new CylinderGeometry(0.028, 0.028, 1.45, 16), new MeshStandardMaterial({ color: colors.primary, roughness: 0.4 }));
	straw.position.set(0.1, 0.78, 0.0);
	straw.rotation.z = -0.16;
	glassGroup.add(straw);
	glassGroup.position.set(1.95, 0, -0.55);
	scene.add(glassGroup);

	// ---------- mangkuk sambal
	const bowl = new Group();
	bowl.add(new Mesh(lathe([[0, 0.0], [0.16, 0.0], [0.2, 0.03], [0.3, 0.14], [0.32, 0.18], [0.3, 0.18], [0.27, 0.12], [0.15, 0.05], [0, 0.045]], 64, 3), new MeshPhysicalMaterial({ color: colors.accent, roughness: 0.3, clearcoat: cc })));
	const sambal = new Mesh(new SphereGeometry(0.255, 40, 12, 0, Math.PI * 2, 0, Math.PI / 5), new MeshStandardMaterial({ color: 0xc8321f, roughness: 0.35 }));
	sambal.position.y = 0.065;
	sambal.scale.y = 0.5;
	bowl.add(sambal);
	bowl.position.set(1.4, 0, 0.9);
	scene.add(bowl);

	// ---------- bayangan kontak
	const s1 = contactShadow(1.7, 0.4);
	scene.add(s1);
	const s2 = contactShadow(0.75, 0.38);
	s2.position.set(1.97, 0.005, -0.53);
	scene.add(s2);
	const s3 = contactShadow(0.55, 0.3);
	s3.position.set(1.4, 0.005, 0.92);
	scene.add(s3);
	// bayangan cloche: bergeser dan memudar saat terangkat
	const s4 = contactShadow(1.5, 0.28);
	s4.position.y = 0.006;
	scene.add(s4);

	// ---------- cahaya: kunci hangat + rim aksen lembut
	const key = new DirectionalLight(0xfff0dc, 2.6);
	key.position.set(4, 6, 5);
	scene.add(key);
	const rim = new DirectionalLight(colors.accent, 1.6);
	rim.position.set(-5, 3.5, -4);
	scene.add(rim);

	let prog = 0;
	let px = 0;
	let py = 0;
	let w = width;
	let h = height;
	let time = 0;
	let lastDraw = 0;
	let pending = 0;
	const tmpP = new Vector3();
	const tmpT = new Vector3();

	function applyTheme(c) {
		const bg = new Color(c.page);
		const dark = bg.getHSL({ h: 0, s: 0, l: 0 }).l < 0.4;
		linenMat.color.set(c.accent).lerp(new Color(dark ? 0x061312 : 0xffffff), dark ? 0.62 : 0.12);
		scene.environmentIntensity = dark ? 0.45 : 0.6;
		key.intensity = dark ? 1.15 : 1.9;
		key.color.set(dark ? 0xffd9b0 : 0xfff0dc);
		rimBand.color.set(c.accent);
		knobMat.color.set(c.accent);
		straw.material.color.set(c.primary);
		rim.color.set(c.accent);
		rim.intensity = dark ? 2.2 : 1.4;
	}
	applyTheme(colors);

	function lerpKeys(p) {
		let i = 0;
		while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
		const a = KEYS[i];
		const b = KEYS[i + 1];
		const t = smooth(a.p, b.p, p);
		tmpP.set(...a.pos).lerp(new Vector3(...b.pos), t);
		tmpT.set(...a.tgt).lerp(new Vector3(...b.tgt), t);
	}

	function layout() {
		camera.aspect = w / Math.max(1, h);
		const portrait = camera.aspect < 1.15;
		lerpKeys(prog);
		// Di layar sempit, mundurkan kamera supaya objek tidak terpotong.
		if (portrait) {
			tmpT.x *= 0.45;
			tmpP.x *= 0.45;
			tmpP.sub(tmpT).multiplyScalar(1 + (1.15 - camera.aspect) * 1.25).add(tmpT);
		}
		camera.position.copy(tmpP);
		camera.lookAt(tmpT);
		// Pembingkaian: objek di kanan saat panel nama di kiri, di kiri saat panel stasiun di kanan.
		if (portrait) camera.setViewOffset(w, h, 0, h * 0.2, w, h);
		else camera.setViewOffset(w, h, w * MathUtils.lerp(-0.2, 0.15, smooth(0.08, 0.2, prog)), h * 0.04, w, h);
		camera.updateProjectionMatrix();
	}

	function update() {
		const lift = smooth(0.04, 0.33, prog);
		cloche.position.set(-2.0 * lift, 2.1 * lift, -0.9 * lift);
		cloche.rotation.set(-0.35 * lift, lift * 1.4, 0.3 * lift);
		s4.position.set(cloche.position.x * 0.9, 0.006, cloche.position.z * 0.9);
		s4.material.opacity = 1 - lift * 0.55;
		dishes.forEach((d, i) => {
			const lo = [0, 0.5, 0.83][i];
			const hi = [0.5, 0.83, 1.01][i];
			const sc = i === 0 ? 1 - smooth(hi - 0.06, hi + 0.04, prog) : smooth(lo - 0.04, lo + 0.06, prog) * (i === 1 ? 1 - smooth(hi - 0.06, hi + 0.04, prog) : 1);
			d.scale.setScalar(Math.max(0.0001, sc));
			d.visible = sc > 0.002;
		});
		plate.rotation.y = prog * 0.8 + px * 0.12 + time * 0.03;
		layout();
	}
	update();

	return {
		/** Progres scroll 0..1 dari Landing. */
		progress(v) {
			prog = MathUtils.clamp(v, 0, 1);
			update();
		},
		render(t) {
			time = reducedMotion ? 0 : t;
			if (!reducedMotion) update();
			if (!software) return renderer.render(scene, camera);
			// Software: gambar paling sering tiap 400 md, sisanya ditunda supaya halaman tetap responsif.
			const now = performance.now();
			clearTimeout(pending);
			if (now - lastDraw > 400) {
				lastDraw = now;
				renderer.render(scene, camera);
			} else {
				pending = setTimeout(() => {
					lastDraw = performance.now();
					renderer.render(scene, camera);
				}, 400);
			}
		},
		resize(nw, nh) {
			w = nw;
			h = nh;
			renderer.setSize(nw, nh, false);
			update();
		},
		setColors(c) {
			applyTheme(c);
		},
		pointer(x, y) {
			px = x;
			py = y;
		},
		dispose() {
			clearTimeout(pending);
			scene.traverse((o) => {
				if (o.geometry) o.geometry.dispose();
				if (o.material) {
					const ms = Array.isArray(o.material) ? o.material : [o.material];
					ms.forEach((m) => {
						['map', 'bumpMap', 'alphaMap'].forEach((k) => m[k]?.dispose());
						m.dispose();
					});
				}
			});
			envTex.dispose();
			pmrem.dispose();
			renderer.dispose();
		}
	};
}
