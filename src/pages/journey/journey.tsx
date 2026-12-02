import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { journey, Country } from '../../data/profile';
import { gtagEvent } from '../../lib/analytics';
import { Bubble, Cloud, GROUND_Y, Lamp, Palm, Plane, Tree } from './journey-art';
import { DOORS, Door, FarScenery, LoadingCard, StopScene } from './locations';
import { applyPose, carries, Character, Rig, walkPose } from './character';
import type { Globe, GlobeEls, LonLat } from './globe';
import type { Character3D } from './character3d';

/** "Casual Man -RIGGED-" by NABEEL619 — https://sketchfab.com/3d-models/casual-man-rigged-304bad7d4e9b4addacb68c83e1a322cb (CC BY 4.0) */
const MODEL_URL = `${process.env.PUBLIC_URL}/models/casual-man-rigged.glb`;

/* ------------------------------------------------------------------ */
/* Timeline maths                                                      */
/* ------------------------------------------------------------------ */

/** Screen x where the character / plane is pinned; the world scrolls past it. */
const CAM_X = 600;
/** Scroll "weight" of each phase — 1 unit = SCROLL_VH of page scroll. */
const HOLD = 0.8;
const WALK = 0.42;
const FLY = 1.05;
const SCROLL_VH = 70;
const HEADER_PX = 64;
const FAR_PARALLAX = 0.5;
const CLOUD_PARALLAX = 0.25;
/** Gait phase per world unit — one full stride ≈ 110 units. */
const STRIDE = 1 / 17.5;

/* Flight sub-phases (fractions of a fly segment). */
const TAKEOFF_END = 0.16; // plane climbs out of the street scene
const ZOOM_OUT_END = 0.3; // street → globe
const CRUISE_END = 0.7; // globe turns along the great circle
const ZOOM_IN_END = 0.84; // globe → destination street, then landing
const GLOBE_ZOOM = 26; // how far the globe zooms in/out at either end
const CLIMB_X = 380; // world units travelled during take-off / landing
const CRUISE_Y = 170;

/* Milestone choreography (fractions of a hold segment). */
const ARRIVE_END = 0.14; // stands facing you, speech bubble
const WALK_IN_END = 0.32; // walks up to the entrance
const ENTER_END = 0.42; // turns, door opens, steps inside
const INSIDE_END = 0.6; // inside: lights on, "busy" bubble — outfit changes here
const EXIT_END = 0.7; // steps back out, facing you
const LEAVE_END = 0.92; // turns and walks on while the camera follows
/** Where the rail / initial view lands within a hold: the arrival moment. */
const ARRIVAL_T = 0.07;
const WALK_YAW = Math.PI / 2;
const VIEW_YAW = 0.42;
/** Steps taken after leaving a building before the next leg begins. */
const EXIT_STEP = 60;

type Phase = 'hold' | 'walk' | 'fly';
interface Segment {
	kind: Phase;
	/** For hold: the stop index. For travel: the stop we are leaving. */
	i: number;
	w: number;
}

const SEGMENTS: Segment[] = journey.flatMap((_, i) => {
	const segs: Segment[] = [{ kind: 'hold', i, w: HOLD }];
	const next = journey[i + 1];
	if (next) segs.push({ kind: next.via, i, w: next.via === 'fly' ? FLY : WALK });
	return segs;
});
const TOTAL = SEGMENTS.reduce((s, seg) => s + seg.w, 0);

/** Scroll progress (0–1) at the centre of each stop's hold. */
const STOP_P = journey.map((_, i) => {
	let acc = 0;
	for (const seg of SEGMENTS) {
		if (seg.kind === 'hold' && seg.i === i) return Math.min(1, (acc + seg.w * ARRIVAL_T) / TOTAL);
		acc += seg.w;
	}
	return 1;
});

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const smooth = (t: number) => t * t * (3 - 2 * t);
const farX = (worldX: number) => CAM_X * (1 - FAR_PARALLAX) + worldX * FAR_PARALLAX;
const city = (place: string) => place.split(',')[0];
const doorDx = (i: number) => DOORS[journey[i].scene]?.dx ?? 0;
/** World x where the character is when he sets off from stop i (after coming out of the building). */
const departX = (i: number) => journey[i].x + doorDx(i) + (doorDx(i) === 0 ? 0 : EXIT_STEP);

/** Great-circle distance, rounded to 50 km. */
function distanceKm([lon1, lat1]: LonLat, [lon2, lat2]: LonLat) {
	const r = Math.PI / 180;
	const h = Math.sin(((lat2 - lat1) * r) / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lon2 - lon1) * r) / 2) ** 2;
	return Math.round((2 * 6371 * Math.asin(Math.sqrt(h))) / 50) * 50;
}

function sample(p: number) {
	let d = p * TOTAL;
	for (let k = 0; k < SEGMENTS.length; k++) {
		const seg = SEGMENTS[k];
		if (d <= seg.w || k === SEGMENTS.length - 1) return { seg, t: clamp(d / seg.w) };
		d -= seg.w;
	}
	return { seg: SEGMENTS[0], t: 0 };
}

interface Frame {
	camX: number;
	phase: Phase;
	/** Progress through the current segment, 0–1. */
	t: number;
	active: number;
	/** Index of the stop being left (travel) or held (hold). */
	from: number;
	/** 0 = standing still, 1 = full walking stride. */
	stride: number;
	/** Gait phase for the legs (radians). */
	legPhase: number;
	/** Character facing (see CharacterFrame.yaw), offset from the screen anchor, and depth scale. */
	yaw: number;
	offsetX: number;
	scale: number;
	/** Which stop's outfit he is wearing. */
	outfitIdx: number;
	/** Door animation: which stop's door, how open (0–1), and the "busy inside" glow (0–1). */
	doorStop: number;
	doorOpen: number;
	doorInside: number;
	/** End of the journey: "in progress" card over the current workplace (0–1). */
	loading: number;
	bubble: boolean;
	charOpacity: number;
	planeOpacity: number;
	planeY: number;
	planeAngle: number;
	streetOpacity: number;
	streetScale: number;
	globeOpacity: number;
	/** Globe zoom multiplier (1 = whole globe in view). */
	globeZoom: number;
	/** 0 = centred on origin, 1 = centred on destination. */
	globeU: number;
}

/**
 * The scene at a milestone: arrive → walk to the entrance → go in → (outfit changes inside)
 * → come out → walk on. Everything is driven by scroll position `t` within the hold.
 */
function holdFrame(i: number, t: number) {
	const stop = journey[i];
	const d = doorDx(i);
	const exitStep = d === 0 ? 0 : EXIT_STEP;
	const last = i === journey.length - 1;
	const side = d < 0 ? -WALK_YAW : WALK_YAW;
	const away = d < 0 ? -Math.PI : Math.PI;
	const steps = (k: number) => Math.min(1, k * 6, (1 - k) * 6);
	// The camera drifts part-way towards the entrance so both stay in frame on narrow screens.
	const pan = d * 0.45;
	const f = {
		camX: stop.x,
		offsetX: 0,
		yaw: VIEW_YAW,
		scale: 1,
		stride: 0,
		legPhase: stop.x * STRIDE,
		charOpacity: 1,
		outfitIdx: i > 0 ? i - 1 : 0,
		doorStop: DOORS[stop.scene] ? i : -1,
		doorOpen: 0,
		doorInside: 0,
		loading: 0,
		bubble: false,
	};

	// The current role: he goes in and stays — the journey ends "in progress".
	if (last && t >= ENTER_END) {
		const u = (t - ENTER_END) / (1 - ENTER_END);
		return {
			...f,
			camX: stop.x + pan,
			offsetX: d - pan,
			scale: 0.86,
			charOpacity: 0,
			outfitIdx: i,
			doorOpen: 1 - smooth(clamp(u / 0.08)),
			doorInside: smooth(clamp((u - 0.03) / 0.08)),
			loading: smooth(clamp((u - 0.06) / 0.12)),
		};
	}

	if (t < ARRIVE_END) {
		// Turn from walking to face the viewer.
		return { ...f, yaw: i === 0 ? VIEW_YAW : lerp(WALK_YAW, VIEW_YAW, smooth(clamp(t / 0.05))), bubble: true };
	}
	if (t < WALK_IN_END) {
		const u = (t - ARRIVE_END) / (WALK_IN_END - ARRIVE_END);
		if (d === 0) return { ...f, yaw: lerp(VIEW_YAW, Math.PI, smooth(u)) }; // the gate: turn towards the campus
		const s = smooth(u);
		return { ...f, camX: stop.x + pan * s, offsetX: (d - pan) * s, yaw: lerp(VIEW_YAW, side, smooth(clamp(u / 0.25))), stride: steps(u), legPhase: (stop.x + d * s) * STRIDE };
	}
	if (t < ENTER_END) {
		const u = (t - WALK_IN_END) / (ENTER_END - WALK_IN_END);
		return {
			...f,
			camX: stop.x + pan,
			offsetX: d - pan,
			yaw: lerp(d === 0 ? Math.PI : side, away, smooth(clamp(u / 0.35))),
			scale: 1 - 0.14 * smooth(u),
			stride: 0.55 * Math.sin(Math.PI * u),
			legPhase: (stop.x + d) * STRIDE + u * Math.PI * 2.4,
			charOpacity: 1 - smooth(clamp((u - 0.35) / 0.65)),
			doorOpen: smooth(clamp(u / 0.4)),
		};
	}
	if (t < INSIDE_END) {
		const u = (t - ENTER_END) / (INSIDE_END - ENTER_END);
		return {
			...f,
			camX: stop.x + pan,
			offsetX: d - pan,
			scale: 0.86,
			charOpacity: 0,
			outfitIdx: u < 0.5 ? f.outfitIdx : i,
			doorOpen: 1 - smooth(clamp(u / 0.2)),
			doorInside: smooth(clamp((u - 0.1) / 0.15)) * (1 - smooth(clamp((u - 0.85) / 0.15))),
		};
	}
	if (t < EXIT_END) {
		const u = (t - INSIDE_END) / (EXIT_END - INSIDE_END);
		return {
			...f,
			camX: stop.x + pan,
			offsetX: d - pan,
			yaw: 0,
			scale: lerp(0.86, 1, smooth(u)),
			stride: 0.55 * Math.sin(Math.PI * u),
			legPhase: (stop.x + d) * STRIDE + u * Math.PI * 2.4,
			charOpacity: smooth(clamp(u / 0.6)),
			outfitIdx: i,
			doorOpen: Math.sin(Math.PI * u),
		};
	}
	if (t < LEAVE_END) {
		// Walk on; the camera catches up so he ends back at the centre of the frame.
		const u = (t - EXIT_END) / (LEAVE_END - EXIT_END);
		const s = smooth(u);
		const world = stop.x + d + exitStep * s;
		return {
			...f,
			camX: stop.x + pan + (d + exitStep - pan) * s,
			offsetX: (d - pan) * (1 - s),
			yaw: lerp(0, last ? VIEW_YAW : WALK_YAW, smooth(clamp(u / 0.25))),
			stride: exitStep ? steps(u) : 0,
			legPhase: world * STRIDE,
			outfitIdx: i,
		};
	}
	const u = (t - LEAVE_END) / (1 - LEAVE_END);
	return {
		...f,
		camX: departX(i),
		legPhase: departX(i) * STRIDE,
		yaw: last ? lerp(WALK_YAW, VIEW_YAW, smooth(clamp(u / 0.4))) : WALK_YAW,
		outfitIdx: i,
		bubble: last,
	};
}

function computeFrame(p: number): Frame {
	const { seg, t } = sample(p);
	const base = {
		stride: 0,
		legPhase: 0,
		yaw: WALK_YAW,
		offsetX: 0,
		scale: 1,
		outfitIdx: seg.i,
		doorStop: -1,
		doorOpen: 0,
		doorInside: 0,
		loading: 0,
		bubble: false,
		charOpacity: 1,
		planeOpacity: 0,
		planeY: GROUND_Y - 40,
		planeAngle: 0,
		streetOpacity: 1,
		streetScale: 1,
		globeOpacity: 0,
		globeZoom: GLOBE_ZOOM,
		globeU: 0,
	};

	if (seg.kind === 'hold') return { ...base, ...holdFrame(seg.i, t), t, phase: 'hold', active: seg.i, from: seg.i };

	const b = journey[seg.i + 1];
	if (seg.kind === 'walk') {
		return {
			...base,
			t,
			camX: lerp(departX(seg.i), b.x, easeInOut(t)),
			legPhase: lerp(departX(seg.i), b.x, easeInOut(t)) * STRIDE,
			phase: 'walk',
			active: t < 0.88 ? seg.i : seg.i + 1,
			from: seg.i,
			stride: Math.min(1, t * 8, (1 - t) * 8),
		};
	}

	/* ---- Flight: take off → zoom out to globe → cruise → zoom in → land ---- */
	const common = { phase: 'fly' as const, t, active: t < 0.5 ? seg.i : seg.i + 1, from: seg.i };
	const board = 0.05;
	const charOpacity = t < board ? 1 - t / board : t > 1 - board ? (t - (1 - board)) / board : 0;

	let camX: number;
	let planeY: number;
	let planeAngle: number;
	if (t < 0.5) {
		const k = easeInOut(clamp(t / TAKEOFF_END));
		camX = departX(seg.i) + CLIMB_X * k;
		planeY = lerp(GROUND_Y - 40, CRUISE_Y, k);
		planeAngle = -15 * Math.sin(Math.PI * clamp(t / TAKEOFF_END));
	} else {
		const k = easeInOut(clamp((t - ZOOM_IN_END) / (1 - ZOOM_IN_END)));
		camX = b.x - CLIMB_X * (1 - k);
		planeY = lerp(CRUISE_Y, GROUND_Y - 40, k);
		planeAngle = 9 * Math.sin(Math.PI * clamp((t - ZOOM_IN_END) / (1 - ZOOM_IN_END)));
	}

	const zOut = clamp((t - TAKEOFF_END) / (ZOOM_OUT_END - TAKEOFF_END));
	const zIn = clamp((t - CRUISE_END) / (ZOOM_IN_END - CRUISE_END));
	const globeOpacity = t < 0.5 ? smooth(clamp((t - TAKEOFF_END) / 0.07)) : 1 - smooth(clamp((t - (ZOOM_IN_END - 0.06)) / 0.06));
	const streetOpacity = t < 0.5 ? 1 - smooth(clamp((t - TAKEOFF_END - 0.01) / 0.08)) : smooth(clamp((t - (ZOOM_IN_END - 0.07)) / 0.07));
	const streetScale = t < 0.5 ? lerp(1, 0.45, smooth(zOut)) : lerp(0.45, 1, smooth(zIn));
	const globeZoom = t < 0.5 ? Math.pow(GLOBE_ZOOM, 1 - smooth(zOut)) : Math.pow(GLOBE_ZOOM, smooth(zIn));
	const globeU = easeInOut(clamp((t - ZOOM_OUT_END) / (CRUISE_END - ZOOM_OUT_END)));

	return {
		...base,
		...common,
		camX,
		charOpacity,
		planeOpacity: 1 - charOpacity,
		planeY,
		planeAngle,
		streetOpacity,
		streetScale,
		globeOpacity,
		globeZoom,
		globeU,
	};
}

function usePrefersReducedMotion() {
	const [reduced, setReduced] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
	useEffect(() => {
		const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
		if (!mq) return;
		const on = () => setReduced(mq.matches);
		mq.addEventListener?.('change', on);
		return () => mq.removeEventListener?.('change', on);
	}, []);
	return reduced;
}

/* Deterministic star field so it doesn't reshuffle on re-render. */
const STARS = Array.from({ length: 90 }, (_, i) => {
	const r = (n: number) => (((Math.sin(i * 127.1 + n * 311.7) * 43758.5453) % 1) + 1) % 1;
	return { x: -900 + r(1) * 3000, y: -1300 + r(2) * 1560, s: 0.6 + r(3) * 1.4 };
});

const CLOUDS = Array.from({ length: 40 }, (_, i) => ({
	x: i * 340 + (i % 3) * 70,
	y: 70 + ((i * 53) % 150) - (i % 4 === 0 ? 320 : 0),
	s: 0.7 + ((i * 37) % 10) / 14,
}));

/** Top-down airliner silhouette, nose pointing up. */
const GLOBE_PLANE =
	'M0,-14 C1.5,-14 2.2,-12 2.2,-9.5 L2.2,-3.4 L13,3.2 L13,6 L2.2,2.8 L1.7,8.6 L5.4,11.2 L5.4,13.4 L0,12.1 L-5.4,13.4 L-5.4,11.2 L-1.7,8.6 L-2.2,2.8 L-13,6 L-13,3.2 L-2.2,-3.4 L-2.2,-9.5 C-2.2,-12 -1.5,-14 0,-14 Z';

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

interface ViewState {
	active: number;
	/** Stop whose outfit the character wears (changes inside each building). */
	outfit: number;
	bubble: boolean;
	from: number;
	phase: Phase;
	country: Country;
	started: boolean;
}

function Journey() {
	const trackRef = useRef<HTMLDivElement>(null);
	const stickyRef = useRef<HTMLDivElement>(null);
	const sceneRef = useRef<HTMLDivElement>(null);
	const streetRef = useRef<SVGGElement>(null);
	const worldRef = useRef<SVGGElement>(null);
	const farRef = useRef<SVGGElement>(null);
	const cloudRef = useRef<SVGGElement>(null);
	const charRef = useRef<SVGGElement>(null);
	const planeRef = useRef<SVGGElement>(null);
	const globeLayerRef = useRef<SVGGElement>(null);
	const fillRef = useRef<HTMLDivElement>(null);
	const rig = useRef<Rig>({});
	const doorEls = useRef<(SVGGElement | null)[]>([]);
	const loadingRef = useRef<SVGGElement | null>(null);
	const globeRef = useRef<Globe | null>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const char3dRef = useRef<Character3D | null>(null);
	const [has3D, setHas3D] = useState(false);
	const globeEls = useRef<GlobeEls>({
		glow: null,
		sphere: null,
		graticule: null,
		land: null,
		from: null,
		to: null,
		route: null,
		done: null,
		light: null,
		markerFrom: null,
		markerTo: null,
		plane: null,
	});
	const vbRef = useRef({ x: 0, y: 0, w: 1200, h: 520 });
	const updateRef = useRef<() => void>(() => {});

	const motion = !usePrefersReducedMotion();
	const [view, setView] = useState<ViewState>({ active: 0, outfit: 0, bubble: true, from: 0, phase: 'hold', country: journey[0].country, started: false });
	const [vb, setVb] = useState(vbRef.current);

	/* Load the globe engine (d3-geo + world map) in the background. */
	useEffect(() => {
		let alive = true;
		import('./globe').then(m => {
			if (!alive) return;
			globeRef.current = m.createGlobe();
			updateRef.current();
		});
		return () => {
			alive = false;
		};
	}, []);

	/* Load the 3D character (three.js + GLB). If WebGL or the model is unavailable, the SVG figure stays. */
	useEffect(() => {
		let alive = true;
		let instance: Character3D | null = null;
		const canvas = canvasRef.current;
		const scene = sceneRef.current;
		if (!canvas || !scene) return;
		import('./character3d')
			.then(m => m.createCharacter3D(canvas, MODEL_URL, { x: CAM_X, y: GROUND_Y }))
			.then(c => {
				instance = c;
				if (!alive) {
					c.dispose();
					return;
				}
				char3dRef.current = c;
				c.setView(vbRef.current, scene.clientWidth, scene.clientHeight);
				setHas3D(true);
				updateRef.current();
			})
			.catch(err => {
				// eslint-disable-next-line no-console
				console.warn('3D character unavailable, using the SVG figure instead.', err);
			});
		return () => {
			alive = false;
			char3dRef.current = null;
			instance?.dispose();
		};
	}, []);

	/* Only run the 3D render loop (idle breathing / glances) while the scene is on screen. */
	useEffect(() => {
		const el = sceneRef.current;
		if (!el || !has3D || !('IntersectionObserver' in window)) return;
		const io = new IntersectionObserver(([entry]) => char3dRef.current?.setRunning(entry.isIntersecting && motion));
		io.observe(el);
		return () => {
			io.disconnect();
			char3dRef.current?.setRunning(false);
		};
	}, [has3D, motion]);

	/* Scroll → frame. Continuous values go straight to the DOM; discrete ones go through state. */
	useEffect(() => {
		let raf = 0;
		const apply = () => {
			raf = 0;
			const track = trackRef.current;
			const sticky = stickyRef.current;
			if (!track || !sticky) return;
			const rect = track.getBoundingClientRect();
			const range = Math.max(1, rect.height - sticky.offsetHeight);
			const p = clamp((HEADER_PX - rect.top) / range);
			const f = computeFrame(p);
			const v = vbRef.current;

			/* Street scene */
			const shift = CAM_X - f.camX;
			worldRef.current?.setAttribute('transform', `translate(${shift.toFixed(2)} 0)`);
			farRef.current?.setAttribute('transform', `translate(${(shift * FAR_PARALLAX).toFixed(2)} 0)`);
			cloudRef.current?.setAttribute('transform', `translate(${(shift * CLOUD_PARALLAX).toFixed(2)} 0)`);
			if (streetRef.current) {
				const ox = CAM_X;
				const oy = CRUISE_Y;
				streetRef.current.setAttribute('transform', `translate(${ox} ${oy}) scale(${f.streetScale.toFixed(4)}) translate(${-ox} ${-oy})`);
				streetRef.current.style.opacity = f.streetOpacity.toFixed(3);
			}

			const charOpacity = f.charOpacity;

			const outfit = journey[f.outfitIdx].outfit;
			const pose = walkPose(f.legPhase, f.stride, carries(outfit));
			applyPose(rig.current, pose);
			char3dRef.current?.update({ pose, stride: f.stride, outfit, yaw: f.yaw, offsetX: f.offsetX, scale: f.scale });
			// The SVG fallback can't turn round, but it can walk to the door, face left and step "into" depth.
			charRef.current?.setAttribute(
				'transform',
				`translate(${(CAM_X + f.offsetX).toFixed(2)} ${GROUND_Y}) scale(${(f.yaw < 0 ? -f.scale : f.scale).toFixed(3)} ${f.scale.toFixed(3)})`,
			);

			/* Doors: open as he goes in / comes out, glow while he's inside. */
			doorEls.current.forEach((el, i) => {
				if (!el) return;
				const spec = DOORS[journey[i].scene];
				if (!spec) return;
				const open = i === f.doorStop ? f.doorOpen : 0;
				const inside = i === f.doorStop ? f.doorInside : 0;
				const key = `${open.toFixed(3)}|${inside.toFixed(3)}`;
				if (el.dataset.state === key) return;
				el.dataset.state = key;
				const shift = (open * spec.w * 0.46).toFixed(2);
				el.querySelector('[data-part="l"]')?.setAttribute('transform', `translate(${-shift} 0)`);
				el.querySelector('[data-part="r"]')?.setAttribute('transform', `translate(${shift} 0)`);
				el.querySelector('[data-part="glow"]')?.setAttribute('opacity', Math.max(open, inside * 0.9).toFixed(3));
				el.querySelector('[data-part="dots"]')?.setAttribute('opacity', (inside * (1 - f.loading)).toFixed(3));
			});
			loadingRef.current?.setAttribute('opacity', f.loading.toFixed(3));

			if (charRef.current) charRef.current.style.opacity = String(charOpacity);
			if (canvasRef.current) canvasRef.current.style.opacity = String(charOpacity * f.streetOpacity);
			if (planeRef.current) {
				planeRef.current.style.opacity = String(f.planeOpacity);
				planeRef.current.setAttribute('transform', `translate(${CAM_X} ${f.planeY.toFixed(2)}) rotate(${f.planeAngle.toFixed(2)})`);
			}

			/* Globe */
			const layer = globeLayerRef.current;
			if (layer) {
				layer.style.opacity = f.globeOpacity.toFixed(3);
				layer.style.display = f.globeOpacity > 0.001 ? '' : 'none';
			}
			const globe = globeRef.current;
			if (globe && f.globeOpacity > 0.001) {
				const a = journey[f.from];
				const b = journey[f.from + 1];
				const cx = v.x + v.w / 2;
				const cy = v.y + v.h * (v.w < 800 ? 0.58 : 0.54);
				const r = Math.min(v.w, v.h) * 0.36 * f.globeZoom;
				const center: LonLat =
					f.globeU <= 0 ? a.coords : f.globeU >= 1 ? b.coords : (interpCenter(a.coords, b.coords, f.globeU) as LonLat);
				globe.draw(
					globeEls.current,
					{
						cx,
						cy,
						r,
						center,
						from: a.coords,
						to: b.coords,
						u: f.globeU,
						clip: [
							[v.x - 10, v.y - 10],
							[v.x + v.w + 10, v.y + v.h + 10],
						],
					},
					a.country,
					b.country,
				);
			}

			if (fillRef.current) fillRef.current.style.transform = `scaleX(${p})`;

			const next: ViewState = { active: f.active, outfit: f.outfitIdx, bubble: f.bubble && f.phase === 'hold', from: f.from, phase: f.phase, country: journey[f.active].country, started: p > 0.004 };
			setView(prev =>
				prev.active === next.active &&
				prev.from === next.from &&
				prev.phase === next.phase &&
				prev.country === next.country &&
				prev.started === next.started &&
				prev.outfit === next.outfit &&
				prev.bubble === next.bubble
					? prev
					: next,
			);
		};
		const onScroll = () => {
			if (!raf) raf = requestAnimationFrame(apply);
		};
		updateRef.current = onScroll;
		apply();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll);
		return () => {
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
			if (raf) cancelAnimationFrame(raf);
		};
	}, []);

	/* Outfit changes re-mount the character's limbs; re-apply the current pose. */
	useEffect(() => {
		updateRef.current();
	}, [view.active, view.outfit]);

	/* Fit the viewBox to the container: keep the ground anchored, show more sky on tall/narrow screens. */
	useEffect(() => {
		const el = sceneRef.current;
		if (!el || !('ResizeObserver' in window)) return;
		const ro = new ResizeObserver(([entry]) => {
			const { width, height } = entry.contentRect;
			if (!width || !height) return;
			// Narrow screens zoom in on the character instead of shrinking the whole street.
			const w = clamp((520 * width) / height, width < 640 ? 440 : 660, 1400);
			const h = (w * height) / width;
			const bottom = GROUND_Y + 80;
			// Buildings sit to the right of the character, so frame it slightly left of centre.
			const lead = width < 640 ? 0.3 : 0.42;
			const next = { x: CAM_X - w * lead, y: bottom - h, w, h };
			vbRef.current = next;
			setVb(next);
			char3dRef.current?.setView(next, width, height);
			updateRef.current();
		});
		ro.observe(el);
		return () => ro.disconnect();
	}, []);

	const jumpTo = useCallback(
		(i: number) => {
			const track = trackRef.current;
			const sticky = stickyRef.current;
			if (!track || !sticky) return;
			const top = track.getBoundingClientRect().top + window.scrollY;
			const range = track.offsetHeight - sticky.offsetHeight;
			window.scrollTo({ top: top - HEADER_PX + STOP_P[i] * range + 2, behavior: motion ? 'smooth' : 'auto' });
			gtagEvent('journey_jump', { category: 'Journey', label: journey[i].year, value: journey[i].org });
		},
		[motion],
	);

	const stop = journey[view.active];
	const flying = view.phase === 'fly';
	const flightFrom = journey[view.from];
	const flightTo = journey[Math.min(journey.length - 1, view.from + 1)];

	const world = useMemo(
		() => (
			<>
				{/* Ground */}
				<rect x={-3000} y={GROUND_Y} width={16000} height={400} style={{ fill: 'var(--j-ground)' }} />
				<rect x={-3000} y={GROUND_Y} width={16000} height={6} style={{ fill: 'var(--j-ground-edge)' }} />
				{Array.from({ length: 140 }, (_, i) => (
					<rect key={i} x={-1000 + i * 90} y={GROUND_Y + 34} width={44} height={4} rx={2} style={{ fill: 'var(--j-ground-edge)' }} />
				))}

				{/* Coastline the plane climbs out over */}
				{journey.map((b, i) => {
					if (i === 0 || b.via !== 'fly') return null;
					const a = journey[i - 1];
					const sx = a.x + 420;
					const ex = b.x - 420;
					return (
						<g key={`sea-${i}`}>
							<rect x={sx} y={GROUND_Y} width={ex - sx} height={400} style={{ fill: 'var(--j-sea)' }} />
							<rect x={sx} y={GROUND_Y} width={ex - sx} height={6} style={{ fill: 'var(--j-sea-2)' }} />
							{Array.from({ length: Math.floor((ex - sx) / 120) }, (_, k) => (
								<path
									key={k}
									d={`M${sx + 40 + k * 120},${GROUND_Y + 30 + (k % 3) * 14} q12,-8 24,0 q12,8 24,0`}
									fill="none"
									strokeWidth={3}
									strokeLinecap="round"
									style={{ stroke: 'var(--j-sea-2)' }}
								/>
							))}
						</g>
					);
				})}

				{/* Street furniture between stops on foot */}
				{journey.map((b, i) => {
					if (i === 0 || b.via !== 'walk') return null;
					const mid = (journey[i - 1].x + b.x) / 2;
					return b.country === 'in' ? <Palm key={`mid-${i}`} x={mid} s={0.9} /> : <Lamp key={`mid-${i}`} x={mid} />;
				})}
				<Tree x={-60} s={0.9} />

				{journey.map((s, i) => (
					<StopScene key={i} kind={s.scene} x={s.x} motion={motion} />
				))}
				{journey.map((s, i) => {
					const spec = DOORS[s.scene];
					return spec ? (
						<Door
							key={`door-${i}`}
							x={s.x}
							spec={spec}
							motion={motion}
							setRef={el => {
								doorEls.current[i] = el;
							}}
						/>
					) : null;
				})}
				{(() => {
					const lastStop = journey[journey.length - 1];
					const spec = DOORS[lastStop.scene];
					return (
						<LoadingCard
							x={lastStop.x + (spec?.dx ?? 0)}
							motion={motion}
							setRef={el => {
								loadingRef.current = el;
							}}
						/>
					);
				})()}
			</>
		),
		[motion],
	);

	const far = useMemo(
		() => (
			<>
				{journey.map((s, i) => (
					<FarScenery key={i} kind={s.scene} fx={farX(s.x)} motion={motion} />
				))}
			</>
		),
		[motion],
	);

	const isUK = view.country === 'uk';
	const g = globeEls.current;

	return (
		<section id="journey" aria-labelledby="journey-title" className="journey border-t border-gray-200/70 pt-16 md:pt-24 dark:border-gray-800/70">
			<div className="flex flex-wrap items-end justify-between gap-6">
				<div className="max-w-2xl">
					<p className="font-mono text-xs tracking-wide text-gray-500 dark:text-gray-400">
						<span className="text-accent">02</span>
						<span className="mx-2 text-gray-300 dark:text-gray-700">/</span>
						Journey
					</p>
					<h2 id="journey-title" className="mt-3 text-3xl font-semibold tracking-tight text-gray-950 text-balance md:text-4xl dark:text-white">
						From an engineering classroom in India to leading UI at Morgan Stanley.
					</h2>
					<p className="mt-4 leading-relaxed text-gray-600 dark:text-gray-400">
						Scroll to follow the path — college, a first job in Chennai, three flights between India and the UK, and the roles that followed.
					</p>
				</div>
				<a href="#experience" className="font-mono text-xs text-gray-500 underline-offset-4 hover:text-accent hover:underline dark:text-gray-400">
					Skip the journey ↓
				</a>
			</div>

			{/* Screen-reader version of the story */}
			<ol className="sr-only">
				{journey.map(s => (
					<li key={s.year + s.title}>
						{s.year}: {s.title}, {s.org}, {s.place}. {s.note}
					</li>
				))}
			</ol>

			<div ref={trackRef} className="relative" style={{ height: `calc(${(TOTAL * SCROLL_VH).toFixed(1)}vh + 100svh - ${HEADER_PX}px)` }}>
				<div ref={stickyRef} className="sticky top-16 flex h-[calc(100svh-4rem)] flex-col justify-center gap-3 py-4 sm:py-6" aria-hidden="true">
					<div
						ref={sceneRef}
						className="relative min-h-0 flex-1 overflow-hidden rounded-[1.75rem] border border-gray-200 bg-gray-100 max-sm:h-[min(78svh,150vw)] max-sm:flex-none dark:border-gray-800 dark:bg-gray-900"
					>
						<svg className="absolute inset-0 h-full w-full" viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} preserveAspectRatio="xMidYMax slice">
							<defs>
								<linearGradient id="j-sky-in" x1="0" y1="-300" x2="0" y2={GROUND_Y} gradientUnits="userSpaceOnUse">
									<stop offset="0" style={{ stopColor: 'var(--j-sky-in-1)' }} />
									<stop offset="1" style={{ stopColor: 'var(--j-sky-in-2)' }} />
								</linearGradient>
								<linearGradient id="j-sky-uk" x1="0" y1="-300" x2="0" y2={GROUND_Y} gradientUnits="userSpaceOnUse">
									<stop offset="0" style={{ stopColor: 'var(--j-sky-uk-1)' }} />
									<stop offset="1" style={{ stopColor: 'var(--j-sky-uk-2)' }} />
								</linearGradient>
								<linearGradient id="j-space" x1="0" y1="0" x2="0" y2="1">
									<stop offset="0" style={{ stopColor: 'var(--j-space-1)' }} />
									<stop offset="1" style={{ stopColor: 'var(--j-space-2)' }} />
								</linearGradient>
								<radialGradient id="j-ocean" cx="0.38" cy="0.32" r="0.75">
									<stop offset="0" style={{ stopColor: 'var(--j-ocean-1)' }} />
									<stop offset="1" style={{ stopColor: 'var(--j-ocean-2)' }} />
								</radialGradient>
								<radialGradient id="j-globe-light" cx="0.35" cy="0.3" r="0.8">
									<stop offset="0" stopColor="#fff" stopOpacity={0.28} />
									<stop offset="0.45" stopColor="#fff" stopOpacity={0} />
									<stop offset="0.85" stopColor="#000" stopOpacity={0.12} />
									<stop offset="1" stopColor="#000" stopOpacity={0.32} />
								</radialGradient>
								<radialGradient id="j-atmo" cx="0.5" cy="0.5" r="0.5">
									<stop offset="0.8" style={{ stopColor: 'var(--j-atmo)', stopOpacity: 0.55 }} />
									<stop offset="1" style={{ stopColor: 'var(--j-atmo)', stopOpacity: 0 }} />
								</radialGradient>
							</defs>

							{/* ---------------- Street scene ---------------- */}
							<g ref={streetRef}>
								<rect x={-3000} y={-3000} width={7200} height={3600} fill="url(#j-sky-in)" />
								<rect
									x={-3000}
									y={-3000}
									width={7200}
									height={3600}
									fill="url(#j-sky-uk)"
									style={{ opacity: isUK ? 1 : 0, transition: 'opacity 900ms ease' }}
								/>
								<g style={{ opacity: 'var(--j-stars)' }}>
									{STARS.map((s, i) => (
										<circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#fff" opacity={0.7} />
									))}
								</g>
								<circle cx={vb.x + vb.w * 0.82} cy={Math.max(vb.y + 80, 40)} r={34} style={{ fill: 'var(--j-sun)' }} />
								<circle cx={vb.x + vb.w * 0.82} cy={Math.max(vb.y + 80, 40)} r={60} style={{ fill: 'var(--j-sun)', opacity: 0.18 }} />

								<g ref={cloudRef}>
									{CLOUDS.map((cl, i) => (
										<Cloud key={i} x={cl.x} y={cl.y} s={cl.s} />
									))}
								</g>
								<g ref={farRef}>{far}</g>
								<g ref={worldRef}>{world}</g>

								<g ref={charRef} transform={`translate(${CAM_X} ${GROUND_Y})`}>
									<g style={{ opacity: has3D ? 0 : 1 }}>
										<Character key={journey[view.outfit].outfit} outfit={journey[view.outfit].outfit} rig={rig} />
									</g>
								</g>
								<g ref={planeRef} style={{ opacity: 0 }}>
									<Plane />
								</g>
							</g>

							{/* ---------------- Globe (flights) ---------------- */}
							<g ref={globeLayerRef} style={{ opacity: 0, display: 'none' }}>
								<rect x={vb.x - 5} y={vb.y - 5} width={vb.w + 10} height={vb.h + 10} fill="url(#j-space)" />
								<g style={{ opacity: 'var(--j-stars)' }}>
									{STARS.map((s, i) => (
										<circle key={i} cx={s.x * 0.6 + 300} cy={s.y * 0.5 + 300} r={s.s * 0.8} fill="#fff" opacity={0.6} />
									))}
								</g>
								<circle ref={el => {
										g.glow = el;
									}} fill="url(#j-atmo)" />
								<path ref={el => {
										g.sphere = el;
									}} fill="url(#j-ocean)" />
								<path ref={el => {
										g.graticule = el;
									}} fill="none" strokeWidth={0.6} style={{ stroke: 'var(--j-graticule)' }} />
								<path ref={el => {
										g.land = el;
									}} strokeWidth={0.5} strokeLinejoin="round" style={{ fill: 'var(--j-land)', stroke: 'var(--j-land-edge)' }} />
								<path ref={el => {
										g.from = el;
									}} style={{ fill: 'rgb(var(--accent))', opacity: 0.45 }} />
								<path ref={el => {
										g.to = el;
									}} style={{ fill: 'rgb(var(--accent))', opacity: 0.75 }} />
								<circle ref={el => {
										g.light = el;
									}} fill="url(#j-globe-light)" pointerEvents="none" />
								<path ref={el => {
										g.route = el;
									}} fill="none" strokeWidth={1.6} strokeDasharray="3 6" strokeLinecap="round" style={{ stroke: 'var(--j-route-globe)' }} />
								<path ref={el => {
										g.done = el;
									}} fill="none" strokeWidth={2.6} strokeLinecap="round" style={{ stroke: 'rgb(var(--accent))' }} />
								{[
									{ key: 'from', stopData: flightFrom, set: (el: SVGGElement | null) => {
										g.markerFrom = el;
									} },
									{ key: 'to', stopData: flightTo, set: (el: SVGGElement | null) => {
										g.markerTo = el;
									} },
								].map(m => (
									<g key={m.key} ref={m.set}>
										<circle r={9} style={{ fill: 'rgb(var(--accent))', opacity: 0.25 }}>
											{motion && <animate attributeName="r" values="5;14;5" dur="2s" repeatCount="indefinite" />}
										</circle>
										<circle r={4} fill="#fff" stroke="rgb(var(--accent))" strokeWidth={2} />
										{/* Label sits above the pin so the plane never covers it */}
										<g transform="translate(0 -34)">
											<rect
												x={-(city(m.stopData.place).length * 7.6 + 16) / 2}
												y={-11}
												width={city(m.stopData.place).length * 7.6 + 16}
												height={22}
												rx={11}
												style={{ fill: 'var(--j-bubble)' }}
											/>
											<text x={0} y={4} textAnchor="middle" fontFamily="Inter, system-ui, sans-serif" fontSize={12} fontWeight={600} style={{ fill: 'var(--j-bubble-text)' }}>
												{city(m.stopData.place)}
											</text>
										</g>
									</g>
								))}
								<g ref={el => {
										g.plane = el;
									}}>
									<path d={GLOBE_PLANE} transform="translate(3 4)" fill="#000" opacity={0.25} />
									<path d={GLOBE_PLANE} fill="#ffffff" stroke="rgb(var(--accent))" strokeWidth={1} />
								</g>
							</g>
						</svg>

						{/* Speech bubble sits above whichever backdrop is showing */}
						<svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} preserveAspectRatio="xMidYMax slice">
							<g transform={`translate(${CAM_X} ${GROUND_Y})`}>
								<Bubble text={stop.bubble} visible={view.bubble} />
							</g>
						</svg>

						{/* 3D character, drawn over the SVG street with a camera mapped onto the same viewBox */}
						<canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

						{/* Caption */}
						<div className="pointer-events-none absolute left-3 right-3 top-3 sm:left-6 sm:right-auto sm:top-6 sm:max-w-sm">
							<div
								key={flying ? `fly-${view.from}` : `stop-${view.active}`}
								className="rounded-2xl border border-gray-200/80 bg-white/85 p-4 shadow-lg shadow-gray-900/5 backdrop-blur-md motion-safe:animate-fade-in-up sm:p-5 dark:border-gray-700/60 dark:bg-gray-950/75 dark:shadow-black/30"
							>
								{flying ? (
									<>
										<p className="font-mono text-xs text-accent">{flightTo.year} · In transit</p>
										<p className="mt-1 text-lg font-semibold tracking-tight text-gray-950 dark:text-white">
											{city(flightFrom.place)} → {city(flightTo.place)}
										</p>
										<p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
											≈ {distanceKm(flightFrom.coords, flightTo.coords).toLocaleString()} km ·{' '}
											{flightTo.country === 'uk' ? 'heading to the United Kingdom' : 'heading home to India'}
										</p>
									</>
								) : (
									<>
										<div className="flex items-center justify-between gap-3">
											<p className="font-mono text-xs text-accent">{stop.year}</p>
											<span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
												{stop.country === 'uk' ? 'United Kingdom' : 'India'}
											</span>
										</div>
										<p className="mt-1 text-lg font-semibold leading-snug tracking-tight text-gray-950 dark:text-white">{stop.title}</p>
										<p className="text-sm font-medium text-gray-700 dark:text-gray-300">
											{stop.org} <span className="text-gray-400 dark:text-gray-500">· {city(stop.place)}</span>
										</p>
										<p className="mt-2 hidden text-sm leading-relaxed text-gray-600 sm:block dark:text-gray-400">{stop.note}</p>
									</>
								)}
							</div>
						</div>

						{!view.started && (
							<div className="pointer-events-none absolute inset-x-0 bottom-5 flex justify-center">
								<span className="inline-flex items-center gap-2 rounded-full bg-gray-950/80 px-4 py-2 text-xs font-medium text-white backdrop-blur dark:bg-white/90 dark:text-gray-950">
									Scroll to start the journey
									<span className="motion-safe:animate-bounce">↓</span>
								</span>
							</div>
						)}
					</div>

					{/* Progress rail */}
					<div className="relative px-2 pb-1 pt-2 sm:px-4">
						<div className="relative h-1 rounded-full bg-gray-200 dark:bg-gray-800">
							<div ref={fillRef} className="absolute inset-0 origin-left rounded-full bg-accent" style={{ transform: 'scaleX(0)' }} />
						</div>
						<div className="relative h-8">
							{journey.map((s, i) => (
								<button
									key={i}
									type="button"
									tabIndex={-1}
									onClick={() => jumpTo(i)}
									className="group absolute top-0 flex -translate-x-1/2 flex-col items-center"
									style={{ left: `${STOP_P[i] * 100}%` }}
								>
									<span
										className={`-mt-[9px] block h-3.5 w-3.5 rounded-full border-2 transition-colors ${
											i <= view.active ? 'border-accent bg-accent' : 'border-gray-300 bg-gray-50 dark:border-gray-700 dark:bg-gray-950'
										}`}
									/>
									<span
										className={`mt-1.5 font-mono text-[10px] transition-colors sm:text-[11px] ${
											i === view.active ? 'text-gray-950 dark:text-white' : 'text-gray-400 group-hover:text-gray-700 dark:text-gray-500 dark:group-hover:text-gray-300'
										} ${i === 1 || i === 4 ? 'max-sm:hidden' : ''}`}
									>
										{s.year}
									</span>
								</button>
							))}
						</div>
					</div>
					<p className="px-2 text-right font-mono text-[10px] text-gray-400 sm:px-4 dark:text-gray-500">
						Map: India boundary per{' '}
						<a href="https://github.com/datameet/maps/tree/master/Country" target="_blank" rel="noreferrer" tabIndex={-1} className="pointer-events-auto underline-offset-2 hover:underline">
							Survey of India via DataMeet
						</a>{' '}
						(CC BY-SA 2.5 / ODbL) · other countries{' '}
						<a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer" tabIndex={-1} className="pointer-events-auto underline-offset-2 hover:underline">
							Natural Earth
						</a>
						{' · '}3D character{' '}
						<a
							href="https://sketchfab.com/3d-models/casual-man-rigged-304bad7d4e9b4addacb68c83e1a322cb"
							target="_blank"
							rel="noreferrer"
							tabIndex={-1}
							className="pointer-events-auto underline-offset-2 hover:underline"
						>
							“Casual Man -RIGGED-” by NABEEL619
						</a>{' '}
						(CC BY 4.0)
					</p>
				</div>
			</div>
		</section>
	);
}

/** Spherical interpolation between two lon/lat points (keeps the globe turning along the route). */
function interpCenter(a: LonLat, b: LonLat, t: number): LonLat {
	const r = Math.PI / 180;
	const toV = ([lon, lat]: LonLat) => [Math.cos(lat * r) * Math.cos(lon * r), Math.cos(lat * r) * Math.sin(lon * r), Math.sin(lat * r)];
	const va = toV(a);
	const vb = toV(b);
	const dot = clamp(va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2], -1, 1);
	const w = Math.acos(dot);
	if (w < 1e-6) return a;
	const s1 = Math.sin((1 - t) * w) / Math.sin(w);
	const s2 = Math.sin(t * w) / Math.sin(w);
	const v = [va[0] * s1 + vb[0] * s2, va[1] * s1 + vb[1] * s2, va[2] * s1 + vb[2] * s2];
	return [Math.atan2(v[1], v[0]) / r, Math.asin(clamp(v[2], -1, 1)) / r];
}

export default Journey;
