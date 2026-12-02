/**
 * 3D character for the journey scene — "Casual Man -RIGGED-" by NABEEL619
 * (https://sketchfab.com/3d-models/casual-man-rigged-304bad7d4e9b4addacb68c83e1a322cb, CC BY 4.0),
 * a Ready Player Me avatar.
 *
 * The GLB ships without animation clips, so the skeleton is posed procedurally from the
 * same scroll-driven walk cycle as the SVG figure (`walkPose` in ./character). An
 * orthographic camera is mapped 1:1 onto the SVG viewBox, so the model stands exactly
 * where the 2D character would.
 *
 * Loaded lazily (three.js + GLTFLoader) so it never blocks the first paint.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import type { Outfit } from '../../data/profile';
import type { Pose } from './character';

export interface View {
	x: number;
	y: number;
	w: number;
	h: number;
}

export interface CharacterFrame {
	pose: Pose;
	/** 0 = standing at a milestone, 1 = full stride. */
	stride: number;
	outfit: Outfit;
	/** Facing, radians: 0 = towards the viewer, π/2 = walking right, π = away (into a building). */
	yaw?: number;
	/** Horizontal offset from the anchor, in viewBox units (walking up to a door). */
	offsetX?: number;
	/** Depth cue when stepping into / out of a doorway. */
	scale?: number;
}

export interface Character3D {
	setView(vb: View, widthPx: number, heightPx: number): void;
	update(frame: CharacterFrame): void;
	setRunning(running: boolean): void;
	dispose(): void;
}

const D2R = Math.PI / 180;
/** SVG units per metre — the SVG figure is ~180 units tall, the model ~1.85 m. */
const UNITS_PER_M = 97;
/** Hip height of the SVG rig, used to convert its vertical "drop" into metres. */
const SVG_LEG = 92;
const WALK_YAW = Math.PI / 2; // facing +x (screen right)
const HOLD_YAW = 0.42; // ~24°: turned towards the viewer at milestones

/**
 * Garment colour per career stage. The model's own top is a dark navy polo, which a colour
 * multiply can't lighten, so recoloured stages drop the diffuse texture and keep the
 * normal map (fabric folds). `null` keeps the original texture.
 */
const TOP_COLOR: Record<Outfit, string | null> = {
	student: '#3f86e8', // bright blue tee
	graduate: '#1f1f26', // black, gown-like
	developer: '#cfe0f3', // light-blue office shirt
	senior: '#7c8799', // slate grey
	lead: null, // his own navy polo
};
const BOTTOM_COLOR: Partial<Record<Outfit, string>> = { graduate: '#1f1f26', lead: '#2b3446' };

interface Joint {
	bone: THREE.Object3D;
	rest: THREE.Quaternion;
	/** World X axis expressed in the parent's rest frame (the "lateral" hinge axis). */
	ax: THREE.Vector3;
	ay: THREE.Vector3;
}

const tmpQ = new THREE.Quaternion();

function makeJoint(bone: THREE.Object3D): Joint {
	const parentQ = new THREE.Quaternion();
	bone.parent?.getWorldQuaternion(parentQ);
	const inv = parentQ.invert();
	return {
		bone,
		rest: bone.quaternion.clone(),
		ax: new THREE.Vector3(1, 0, 0).applyQuaternion(inv),
		ay: new THREE.Vector3(0, 1, 0).applyQuaternion(inv),
	};
}

/** Rotate a joint from its rest pose about world-X (hinge) and world-Y (twist). */
function setJoint(j: Joint | undefined, xRad: number, yRad = 0) {
	if (!j) return;
	j.bone.quaternion.copy(j.rest);
	if (xRad) j.bone.quaternion.premultiply(tmpQ.setFromAxisAngle(j.ax, xRad));
	if (yRad) j.bone.quaternion.premultiply(tmpQ.setFromAxisAngle(j.ay, yRad));
}

/** Re-orient a bone (in world space) so it points from itself towards `child` along `dir`. */
function aimBone(root: THREE.Object3D, bone: THREE.Object3D, child: THREE.Object3D, dir: THREE.Vector3) {
	root.updateMatrixWorld(true);
	const a = bone.getWorldPosition(new THREE.Vector3());
	const b = child.getWorldPosition(new THREE.Vector3());
	const qW = new THREE.Quaternion().setFromUnitVectors(b.sub(a).normalize(), dir.clone().normalize());
	const parentQ = new THREE.Quaternion();
	bone.parent?.getWorldQuaternion(parentQ);
	// local' = P⁻¹ · qW · P · local
	bone.quaternion.premultiply(parentQ).premultiply(qW).premultiply(parentQ.clone().invert());
}

/** Prop material; hex colours are sRGB, the renderer works in linear space. */
const mat = (color: string, rough = 0.7, metal = 0) =>
	new THREE.MeshStandardMaterial({ color: new THREE.Color(color).convertSRGBToLinear(), roughness: rough, metalness: metal });

function box(w: number, h: number, d: number, color: string) {
	return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
}

/**
 * @param anchor where the feet stand, in SVG viewBox units
 */
export async function createCharacter3D(canvas: HTMLCanvasElement, url: string, anchor: { x: number; y: number }): Promise<Character3D> {
	const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
	renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
	renderer.outputEncoding = THREE.sRGBEncoding;
	renderer.setClearColor(0x000000, 0);

	const scene = new THREE.Scene();
	const camera = new THREE.OrthographicCamera(0, 1200, 0, -520, 1, 4000);
	camera.position.set(0, 0, 2000);

	const hemi = new THREE.HemisphereLight(0xffffff, 0x9c8f80, 1);
	const key = new THREE.DirectionalLight(0xffffff, 1.5);
	key.position.set(2, 4, 5);
	const rim = new THREE.DirectionalLight(0xbfdcff, 0.7);
	rim.position.set(-3, 2, -2);
	scene.add(hemi, key, rim);

	const gltf = await new GLTFLoader().loadAsync(url);
	const model = gltf.scene;
	model.updateMatrixWorld(true);

	const bone = (name: string) => model.getObjectByName(name) as THREE.Object3D | undefined;
	const need = (name: string) => {
		const b = bone(name);
		if (!b) throw new Error(`3D character is missing bone "${name}"`);
		return b;
	};

	/* Relax the A/T-pose: bring the arms down by the sides with a slight bend. */
	aimBone(model, need('LeftArm'), need('LeftForeArm'), new THREE.Vector3(0.14, -1, -0.02));
	aimBone(model, need('RightArm'), need('RightForeArm'), new THREE.Vector3(-0.14, -1, -0.02));
	aimBone(model, need('LeftForeArm'), need('LeftHand'), new THREE.Vector3(0.06, -1, 0.12));
	aimBone(model, need('RightForeArm'), need('RightHand'), new THREE.Vector3(-0.06, -1, 0.12));
	model.updateMatrixWorld(true);

	const hips = need('Hips');
	const hipsRestY = hips.position.y;
	const J = {
		spine: makeJoint(need('Spine')),
		spine2: makeJoint(need('Spine2')),
		neck: makeJoint(need('Neck')),
		head: makeJoint(need('Head')),
		// "Front" in the 2D rig = the side nearest the camera = the model's right.
		hipF: makeJoint(need('RightUpLeg')),
		kneeF: makeJoint(need('RightLeg')),
		ankleF: makeJoint(need('RightFoot')),
		hipB: makeJoint(need('LeftUpLeg')),
		kneeB: makeJoint(need('LeftLeg')),
		ankleB: makeJoint(need('LeftFoot')),
		shF: makeJoint(need('RightArm')),
		elF: makeJoint(need('RightForeArm')),
		shB: makeJoint(need('LeftArm')),
		elB: makeJoint(need('LeftForeArm')),
	};

	/* ---------------- Career-stage props, attached to bones ---------------- */
	const props: Record<string, THREE.Object3D> = {};
	const attach = (name: string, obj: THREE.Object3D, to: THREE.Object3D) => {
		model.add(obj);
		obj.updateMatrixWorld(true);
		to.attach(obj);
		props[name] = obj;
	};
	const handPos = need('RightHand').getWorldPosition(new THREE.Vector3());
	const headTop = need('HeadTop_End').getWorldPosition(new THREE.Vector3());
	/** Items in the near hand are pre-tilted so they end up upright in the carry pose (elbow ≈ -78°). */
	const carryTilt = 78 * D2R;

	// Student: backpack + book
	const backpack = new THREE.Group();
	const bag = box(0.3, 0.4, 0.14, '#d4643a');
	bag.position.set(0, 1.27, -0.2);
	const pocket = box(0.22, 0.14, 0.05, '#b8512c');
	pocket.position.set(0, 1.17, -0.28);
	const strapL = box(0.04, 0.34, 0.02, '#a9472a');
	strapL.position.set(0.1, 1.3, 0.125);
	const strapR = strapL.clone();
	strapR.position.x = -0.1;
	backpack.add(bag, pocket, strapL, strapR);
	attach('backpack', backpack, need('Spine2'));

	const book = new THREE.Group();
	const cover = box(0.035, 0.22, 0.16, '#d9553f');
	const pages = box(0.03, 0.2, 0.15, '#f3e9dc');
	pages.position.set(0, 0, 0.012);
	book.add(cover, pages);
	book.position.copy(handPos).add(new THREE.Vector3(-0.02, -0.06, 0.06));
	book.rotation.x = carryTilt;
	attach('book', book, need('RightHand'));

	// Graduate: mortarboard + diploma
	const cap = new THREE.Group();
	const board = box(0.32, 0.014, 0.32, '#1b1b20');
	board.rotation.y = Math.PI / 4;
	board.position.y = 0.06;
	const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.11, 0.08, 24), mat('#141418'));
	crown.position.y = 0.02;
	const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.14, 6), mat('#e3b341', 0.4, 0.3));
	tassel.position.set(0.15, 0.0, 0.05);
	cap.add(board, crown, tassel);
	cap.position.set(headTop.x, headTop.y + 0.04, headTop.z + 0.01);
	cap.rotation.x = -0.12;
	attach('cap', cap, need('Head'));

	const diploma = new THREE.Group();
	const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.26, 16), mat('#f4ead1', 0.9));
	const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.03, 16), mat('#c0392b'));
	diploma.add(roll, ribbon);
	diploma.position.copy(handPos).add(new THREE.Vector3(-0.02, -0.07, 0.04));
	diploma.rotation.set(carryTilt, 0, Math.PI / 2);
	attach('diploma', diploma, need('RightHand'));

	// Developer: company lanyard + badge
	const lanyard = new THREE.Group();
	const accent = '#10b981';
	const cordL = box(0.012, 0.2, 0.01, accent);
	cordL.position.set(0.04, 1.36, 0.14);
	cordL.rotation.z = -0.35;
	const cordR = cordL.clone();
	cordR.position.x = -0.04;
	cordR.rotation.z = 0.35;
	const badge = box(0.065, 0.09, 0.012, '#ffffff');
	badge.position.set(0, 1.23, 0.155);
	const stripe = box(0.066, 0.02, 0.013, accent);
	stripe.position.set(0, 1.26, 0.156);
	lanyard.add(cordL, cordR, badge, stripe);
	attach('lanyard', lanyard, need('Spine2'));

	// Developer & senior: laptop bag on the near hip with a cross-body strap
	const laptopBag = new THREE.Group();
	const satchel = box(0.07, 0.27, 0.36, '#4f3a2c');
	satchel.position.set(-0.25, 0.9, 0.0);
	const flap = box(0.075, 0.1, 0.36, '#3d2c21');
	flap.position.set(-0.25, 0.99, 0.0);
	laptopBag.add(satchel, flap);
	attach('laptopBag', laptopBag, hips);
	const strap = box(0.035, 0.66, 0.015, '#3a2b21');
	strap.position.set(-0.04, 1.2, 0.135);
	strap.rotation.z = -0.62;
	attach('strap', strap, need('Spine2'));

	// Lead: takeaway coffee
	const coffee = new THREE.Group();
	const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.033, 0.12, 20), mat('#f7f4ef', 0.6));
	const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.016, 20), mat('#3f3a36'));
	lid.position.y = 0.066;
	const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.036, 0.05, 20), mat('#a0703f', 0.9));
	sleeve.position.y = -0.005;
	coffee.add(cup, lid, sleeve);
	coffee.position.copy(handPos).add(new THREE.Vector3(-0.02, -0.07, 0.05));
	coffee.rotation.x = carryTilt;
	attach('coffee', coffee, need('RightHand'));

	const PROPS_BY_OUTFIT: Record<Outfit, string[]> = {
		student: ['backpack', 'book'],
		graduate: ['cap', 'diploma'],
		developer: ['lanyard', 'laptopBag', 'strap'],
		senior: ['laptopBag', 'strap'],
		lead: ['coffee'],
	};

	/* ---------------- Materials, morphs ---------------- */
	let topMat: THREE.MeshStandardMaterial | undefined;
	let bottomMat: THREE.MeshStandardMaterial | undefined;
	const smileMeshes: { mesh: THREE.Mesh; index: number }[] = [];
	model.traverse(o => {
		const m = o as THREE.Mesh;
		if (!m.isMesh) return;
		m.frustumCulled = false; // skinned bounds don't follow the procedural pose
		const material = m.material as THREE.MeshStandardMaterial;
		if (material?.name === 'Wolf3D_Outfit_Top') topMat = material;
		if (material?.name === 'Wolf3D_Outfit_Bottom') bottomMat = material;
		const idx = m.morphTargetDictionary?.mouthSmile;
		if (idx !== undefined && m.morphTargetInfluences) smileMeshes.push({ mesh: m, index: idx });
	});
	const original = new Map<THREE.MeshStandardMaterial, { color: THREE.Color; map: THREE.Texture | null }>();
	[topMat, bottomMat].forEach(m => {
		if (m) original.set(m, { color: m.color.clone(), map: m.map });
	});

	let currentOutfit: Outfit | null = null;
	function applyOutfit(o: Outfit) {
		if (o === currentOutfit) return;
		currentOutfit = o;
		const show = new Set(PROPS_BY_OUTFIT[o]);
		Object.entries(props).forEach(([name, obj]) => {
			obj.visible = show.has(name);
		});
		const recolor = (m: THREE.MeshStandardMaterial | undefined, hex: string | null | undefined) => {
			const base = m && original.get(m);
			if (!m || !base) return;
			const map = hex ? null : base.map;
			if (m.map !== map) {
				m.map = map;
				m.needsUpdate = true; // texture on/off changes the shader
			}
			if (hex) m.color.set(hex).convertSRGBToLinear();
			else m.color.copy(base.color);
		};
		recolor(topMat, TOP_COLOR[o]);
		recolor(bottomMat, BOTTOM_COLOR[o]);
	}

	/* ---------------- Soft contact shadow (camera-facing, behind the feet) ---------------- */
	const shadowCanvas = document.createElement('canvas');
	shadowCanvas.width = shadowCanvas.height = 64;
	const sctx = shadowCanvas.getContext('2d');
	if (sctx) {
		const grad = sctx.createRadialGradient(32, 32, 1, 32, 32, 32);
		grad.addColorStop(0, 'rgba(0,0,0,0.5)');
		grad.addColorStop(1, 'rgba(0,0,0,0)');
		sctx.fillStyle = grad;
		sctx.fillRect(0, 0, 64, 64);
	}
	const shadow = new THREE.Mesh(
		new THREE.PlaneGeometry(1, 1),
		new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false }),
	);
	shadow.scale.set(78, 12, 1);
	shadow.position.set(anchor.x + 4, -anchor.y - 1, -300);
	scene.add(shadow);

	/* ---------------- Placement ---------------- */
	const root = new THREE.Group();
	root.add(model);
	root.scale.setScalar(UNITS_PER_M);
	scene.add(root);

	let frame: CharacterFrame | null = null;
	let isDark = false;

	function setLights() {
		const dark = document.documentElement.classList.contains('dark');
		if (dark === isDark && hemi.userData.init) return;
		hemi.userData.init = true;
		isDark = dark;
		if (dark) {
			hemi.color.set(0x8fa6d8);
			hemi.groundColor.set(0x2a2433);
			hemi.intensity = 0.55;
			key.color.set(0xffd9a0); // warm street-lamp key light
			key.intensity = 1.25;
			rim.color.set(0x7aa2ff);
			rim.intensity = 1.1;
		} else {
			hemi.color.set(0xffffff);
			hemi.groundColor.set(0x9c8f80);
			hemi.intensity = 1;
			key.color.set(0xffffff);
			key.intensity = 1.5;
			rim.color.set(0xbfdcff);
			rim.intensity = 0.7;
		}
	}

	const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

	function pose(time: number) {
		if (!frame) return;
		const p = frame.pose;
		const idle = reduced ? 0 : 1 - frame.stride;

		const dx = frame.offsetX ?? 0;
		const sc = frame.scale ?? 1;
		root.position.set(anchor.x + dx, -anchor.y, 0);
		root.rotation.y = frame.yaw ?? HOLD_YAW + (WALK_YAW - HOLD_YAW) * frame.stride;
		root.scale.setScalar(UNITS_PER_M * sc);
		shadow.position.x = anchor.x + 4 + dx;
		shadow.scale.set(78 * sc, 12 * sc, 1);
		hips.position.y = hipsRestY - (p.drop / SVG_LEG) * hipsRestY;

		// 2D angles are clockwise-positive with the figure facing right, which maps to +X rotation in model space.
		setJoint(J.hipF, p.hipF * D2R);
		setJoint(J.kneeF, p.kneeF * D2R);
		setJoint(J.ankleF, p.ankleF * D2R);
		setJoint(J.hipB, p.hipB * D2R);
		setJoint(J.kneeB, p.kneeB * D2R);
		setJoint(J.ankleB, p.ankleB * D2R);
		setJoint(J.shF, p.shF * D2R);
		setJoint(J.elF, p.elF * D2R);
		setJoint(J.shB, p.shB * D2R);
		setJoint(J.elB, p.elB * D2R);

		// Lean into the walk; breathe and glance around while standing.
		setJoint(J.spine, (p.lean * 0.6) * D2R);
		setJoint(J.spine2, Math.sin(time * 1.6) * 0.012 * idle);
		setJoint(J.neck, 0, Math.sin(time * 0.45) * 0.08 * idle);
		setJoint(J.head, -0.03 * idle, Math.sin(time * 0.45 + 0.6) * 0.1 * idle);

		const smile = 0.55 * (1 - frame.stride);
		smileMeshes.forEach(({ mesh, index }) => {
			if (mesh.morphTargetInfluences) mesh.morphTargetInfluences[index] = smile;
		});
	}

	let raf = 0;
	let running = false;
	const loop = (ms: number) => {
		raf = 0;
		if (!running) return;
		setLights();
		pose(ms / 1000);
		renderer.render(scene, camera);
		raf = requestAnimationFrame(loop);
	};

	const api: Character3D = {
		setView(vb, widthPx, heightPx) {
			camera.left = vb.x;
			camera.right = vb.x + vb.w;
			camera.top = -vb.y;
			camera.bottom = -(vb.y + vb.h);
			camera.updateProjectionMatrix();
			renderer.setSize(widthPx, heightPx, false);
			if (!running) {
				pose(0);
				renderer.render(scene, camera);
			}
		},
		update(f) {
			frame = f;
			applyOutfit(f.outfit);
			if (!running) {
				setLights();
				pose(performance.now() / 1000);
				renderer.render(scene, camera);
			}
		},
		setRunning(r) {
			running = r;
			if (r && !raf) raf = requestAnimationFrame(loop);
		},
		dispose() {
			running = false;
			if (raf) cancelAnimationFrame(raf);
			renderer.dispose();
			scene.traverse(o => {
				const m = o as THREE.Mesh;
				if (!m.isMesh) return;
				m.geometry.dispose();
				const mats = Array.isArray(m.material) ? m.material : [m.material];
				mats.forEach(mt => mt.dispose());
			});
		},
	};
	return api;
}
