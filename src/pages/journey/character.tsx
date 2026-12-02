/**
 * A rigged, side-profile person for the journey scene.
 *
 * Proportions follow a ~7-head adult figure. Every limb is a two-bone chain
 * (hip → knee → ankle, shoulder → elbow) whose joint angles are written
 * straight to the DOM each frame by `applyPose`, so walking never re-renders React.
 *
 * Coordinates: feet on y = 0, facing +x. Joint pivots:
 *   hip (0,-92)  knee (0,-46)  ankle (0,-5)  shoulder (0,-142)  elbow (0,-113)
 */
import { MutableRefObject } from 'react';
import { Outfit } from '../../data/profile';

export type RigPart =
	| 'root'
	| 'upper'
	| 'upperB'
	| 'hipF'
	| 'kneeF'
	| 'ankleF'
	| 'hipB'
	| 'kneeB'
	| 'ankleB'
	| 'shF'
	| 'elF'
	| 'shB'
	| 'elB';
export type Rig = Partial<Record<RigPart, SVGGElement | null>>;

const THIGH = 46;
const SHIN = 41;
const FOOT_H = 5;
const LEG = THIGH + SHIN + FOOT_H; // 92 — hip height when standing straight

/* ------------------------------------------------------------------ */
/* Pose maths                                                          */
/* ------------------------------------------------------------------ */

export interface Pose {
	drop: number;
	lean: number;
	hipF: number;
	kneeF: number;
	ankleF: number;
	hipB: number;
	kneeB: number;
	ankleB: number;
	shF: number;
	elF: number;
	shB: number;
	elB: number;
}

const rad = (d: number) => (d * Math.PI) / 180;

/**
 * Walk cycle.
 * @param phi   gait phase in radians (driven by distance travelled)
 * @param amp   0 = standing, 1 = full stride (eases in/out at the ends of a walk)
 * @param carry front hand is holding something (coffee, book, diploma)
 */
export function walkPose(phi: number, amp: number, carry: boolean): Pose {
	const still = 1 - amp;
	const leg = (ph: number, rest: number) => {
		// Negative hip angle swings the foot forward (+x).
		const hip = -24 * Math.sin(ph) * amp + rest * still;
		// The knee flexes most mid-swing, stays nearly straight in stance.
		const knee = amp * (3 + 44 * Math.pow(Math.max(0, Math.cos(ph)), 2)) + 2 * still;
		// Keep the shoe roughly parallel to the ground.
		const ankle = -(hip + knee) * 0.7;
		return { hip, knee, ankle };
	};
	const f = leg(phi, -3);
	const b = leg(phi + Math.PI, 3.5);

	// Lower the hips so whichever foot is planted actually touches the ground.
	const reach = (l: { hip: number; knee: number }) => THIGH * Math.cos(rad(l.hip)) + SHIN * Math.cos(rad(l.hip + l.knee)) + FOOT_H;
	const drop = LEG - Math.max(reach(f), reach(b));

	// Arms swing opposite to the legs; elbows bend a little more on the forward swing.
	const swingF = Math.sin(phi);
	const swingB = Math.sin(phi + Math.PI);
	const shF = carry ? -6 + 3 * swingF * amp : 17 * swingF * amp + 2 * still;
	const elF = carry ? -78 : -(10 + 16 * Math.max(0, -swingF)) * amp - 9 * still;
	const shB = 17 * swingB * amp + 4 * still;
	const elB = -(10 + 16 * Math.max(0, -swingB)) * amp - 9 * still;

	return { drop, lean: 3 * amp, hipF: f.hip, kneeF: f.knee, ankleF: f.ankle, hipB: b.hip, kneeB: b.knee, ankleB: b.ankle, shF, elF, shB, elB };
}

export function applyPose(rig: Rig, p: Pose) {
	const set = (part: RigPart, t: string) => rig[part]?.setAttribute('transform', t);
	const r = (n: number) => n.toFixed(2);
	set('root', `translate(0 ${r(p.drop)})`);
	set('upper', `rotate(${r(p.lean)} 0 -92)`);
	set('upperB', `rotate(${r(p.lean)} 0 -92)`);
	set('hipF', `rotate(${r(p.hipF)} 0 -92)`);
	set('kneeF', `rotate(${r(p.kneeF)} 0 -46)`);
	set('ankleF', `rotate(${r(p.ankleF)} 0 -5)`);
	set('hipB', `rotate(${r(p.hipB)} 0 -92)`);
	set('kneeB', `rotate(${r(p.kneeB)} 0 -46)`);
	set('ankleB', `rotate(${r(p.ankleB)} 0 -5)`);
	set('shF', `rotate(${r(p.shF)} 0 -142)`);
	set('elF', `rotate(${r(p.elF)} 0 -113)`);
	set('shB', `rotate(${r(p.shB)} 0 -142)`);
	set('elB', `rotate(${r(p.elB)} 0 -113)`);
}

export const carries = (o: Outfit) => o === 'student' || o === 'graduate' || o === 'lead';

/* ------------------------------------------------------------------ */
/* Palette                                                             */
/* ------------------------------------------------------------------ */

const SKIN = '#b9805a';
const SKIN_SHADE = '#9a6646';
const HAIR = '#17120f';

interface Style {
	top: string; // shirt / t-shirt
	sleeve: string; // arm covering
	longSleeve: boolean;
	pants: string;
	shoe: string;
	sole: string;
	jacket?: string;
	belt?: string;
	tie?: boolean;
	gown?: boolean;
}

const STYLES: Record<Outfit, Style> = {
	student: { top: '#3f7fd6', sleeve: '#3f7fd6', longSleeve: false, pants: '#33558f', shoe: '#f4f4f5', sole: '#c9cbd1' },
	graduate: { top: '#3f7fd6', sleeve: '#1f1f26', longSleeve: true, pants: '#33558f', shoe: '#f4f4f5', sole: '#c9cbd1', gown: true },
	developer: { top: '#d7e6f5', sleeve: '#d7e6f5', longSleeve: true, pants: '#3b475d', shoe: '#6b4429', sole: '#2b1a10', belt: '#3a2a1f' },
	senior: { top: '#f6f8fb', sleeve: '#5c667a', longSleeve: true, pants: '#2b303c', shoe: '#22170f', sole: '#120c08', jacket: '#5c667a', belt: '#1d1712' },
	lead: { top: '#f6f8fb', sleeve: '#1d2945', longSleeve: true, pants: '#1d2945', shoe: '#0f0b08', sole: '#050403', jacket: '#1d2945', belt: '#0f0b08', tie: true },
};

/** Multiply an #rrggbb colour (used for the far-side limbs). */
function shade(hex: string, f: number) {
	const n = parseInt(hex.slice(1), 16);
	const ch = (v: number) => Math.round(Math.min(255, v * f));
	return `rgb(${ch((n >> 16) & 255)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}

/** A shape drawn with its colour plus a soft directional shadow on top. */
function Shaded({ d, fill, grad = 'j-shade-limb' }: { d: string; fill: string; grad?: string }) {
	return (
		<>
			<path d={d} fill={fill} />
			<path d={d} fill={`url(#${grad})`} />
		</>
	);
}

/* ------------------------------------------------------------------ */
/* Body parts                                                          */
/* ------------------------------------------------------------------ */

type SetRef = (part: RigPart) => (el: SVGGElement | null) => void;

function Leg({ s, far, set }: { s: Style; far: boolean; set: SetRef }) {
	const k = far ? 0.78 : 1;
	const pants = shade(s.pants, k);
	const shoe = shade(s.shoe, k);
	const sole = shade(s.sole, k);
	const sfx = far ? 'B' : 'F';
	return (
		<g ref={set(`hip${sfx}` as RigPart)}>
			<Shaded d="M-8.2,-97 C-8.8,-80 -6.8,-60 -5.9,-46 L5.9,-46 C6.8,-62 8.8,-80 8.2,-97 Z" fill={pants} />
			<g ref={set(`knee${sfx}` as RigPart)}>
				<circle cx={0} cy={-46} r={5.9} fill={pants} />
				{/* shin with a calf at the back */}
				<Shaded d="M-5.9,-46 C-7.8,-33 -5.4,-16 -4,-6 L4,-6 C4.4,-16 5.8,-32 5.9,-46 Z" fill={pants} />
				<g ref={set(`ankle${sfx}` as RigPart)}>
					<path d="M-5.2,-10.5 L4.2,-10.5 C9.5,-9.5 15.5,-6 16.5,-2.2 L16.5,0 L-6.6,0 C-7.6,-3.8 -6.8,-8 -5.2,-10.5 Z" fill={shoe} />
					<rect x={-6.8} y={-1.8} width={23.6} height={2.4} rx={1.1} fill={sole} />
					<rect x={-5.2} y={-12} width={10.4} height={3} rx={1.4} fill={shade(s.pants, k * 0.85)} />
				</g>
			</g>
		</g>
	);
}

function Arm({ s, far, set, item }: { s: Style; far: boolean; set: SetRef; item?: JSX.Element | null }) {
	const k = far ? 0.8 : 1;
	const sleeve = shade(s.sleeve, k);
	const skin = shade(SKIN, k);
	const sfx = far ? 'B' : 'F';
	const upper = 'M-5.3,-147 C-6,-133 -4.9,-121 -4.3,-113 L4.3,-113 C4.9,-121 6,-133 5.3,-147 Z';
	const fore = 'M-4.3,-113 C-4.5,-102 -3.5,-94 -3.1,-88 L3.1,-88 C3.5,-94 4.5,-102 4.3,-113 Z';
	return (
		<g ref={set(`sh${sfx}` as RigPart)}>
			<Shaded d={upper} fill={s.longSleeve ? sleeve : skin} />
			{!s.longSleeve && <Shaded d="M-6.4,-148 C-7,-140 -6.6,-133 -6,-128 L6,-128 C6.6,-134 7,-141 6.4,-148 Z" fill={sleeve} />}
			<circle cx={0} cy={-141} r={6.8} fill={sleeve} />
			<g ref={set(`el${sfx}` as RigPart)}>
				<circle cx={0} cy={-113} r={4.3} fill={s.longSleeve ? sleeve : skin} />
				<Shaded d={fore} fill={s.longSleeve ? sleeve : skin} />
				{s.longSleeve && <rect x={-3.6} y={-91} width={7.2} height={3.2} rx={1.2} fill={s.gown ? sleeve : shade(s.jacket ? '#f6f8fb' : s.top, k * 0.92)} />}
				<path d="M-3,-88.4 C-3.7,-83 -2.4,-78 0.6,-77 C3.4,-77.5 4.3,-82 3.6,-88.4 Z" fill={skin} />
				<ellipse cx={3.4} cy={-84.2} rx={1.5} ry={3} transform="rotate(-18 3.4 -84.2)" fill={shade(SKIN_SHADE, k)} />
				{item}
			</g>
		</g>
	);
}

/** Items held in the front hand; the hand is near (0,-82) in forearm space. */
function HandItem({ outfit }: { outfit: Outfit }): JSX.Element | null {
	// In the carry pose the forearm is rotated ≈ -84°, so counter-rotate to keep items upright.
	const upright = 'rotate(84 0 -82)';
	if (outfit === 'student')
		return (
			<g transform={upright}>
				<rect x={-3} y={-95} width={15} height={20} rx={1.5} fill="#d9553f" />
				<rect x={-3} y={-95} width={2.6} height={20} fill="#a83a29" />
				<rect x={10.5} y={-94} width={1.5} height={18} fill="#f3e9dc" />
			</g>
		);
	if (outfit === 'graduate')
		return (
			<g transform={upright}>
				<rect x={-2} y={-97} width={7} height={24} rx={3.5} fill="#f4ead1" />
				<rect x={-2.5} y={-87} width={8} height={3} fill="#c0392b" />
			</g>
		);
	if (outfit === 'lead')
		return (
			<g transform={upright}>
				<path d="M-2,-93 L9,-93 L8,-78 L-1,-78 Z" fill="#f7f4ef" />
				<rect x={-2.6} y={-95.5} width={12.2} height={3} rx={1.2} fill="#3f3a36" />
				<rect x={-1.6} y={-88} width={10.2} height={5} fill="#a0703f" />
			</g>
		);
	return null;
}

function Head({ outfit }: { outfit: Outfit }) {
	return (
		<g transform="translate(1.5 -166)">
			{/* skull + face profile: forehead, nose, lips, chin, jaw */}
			<path
				d="M-8,-11 C-3,-15 7,-14.5 9.5,-8 L10.5,-3 C10.6,-1.8 11.2,-0.8 13,1.8 C13.4,2.7 12.7,3.3 11,3.5 L11,4.3 C11.9,5 11.7,5.9 11,6.4 C11.6,7.1 11.2,7.9 10.6,8.4 C10.6,9.7 10.2,11.1 9,12.1 C6.5,13.4 3,13.1 0,11.6 C-2,10.6 -3.6,9.6 -4.6,8 C-9.2,6 -11.6,1 -11.4,-3.5 C-11.3,-7 -10.1,-9.5 -8,-11 Z"
				fill="url(#j-skin)"
			/>
			{/* ear */}
			<ellipse cx={-1.8} cy={0.8} rx={2.5} ry={3.7} fill={SKIN_SHADE} />
			<path d="M-1.3,-1.6 C0,-0.6 0,2 -1.3,3" stroke="#7d4f35" strokeWidth={0.7} fill="none" />
			{/* eye */}
			<g className="j-eye">
				<path d="M6,-1.6 Q8,-3.1 10.1,-1.7 Q8.1,-0.3 6,-1.6 Z" fill="#f3ece6" />
				<circle cx={8.7} cy={-1.6} r={1.08} fill="#2a1a12" />
			</g>
			<path d="M5.8,-1.8 Q8,-3.6 10.3,-1.9" stroke="#3a2418" strokeWidth={0.8} fill="none" strokeLinecap="round" />
			<path d="M5,-4.8 Q7.8,-6.3 10.6,-4.8" stroke={HAIR} strokeWidth={1.25} fill="none" strokeLinecap="round" />
			{/* nose shadow, lips */}
			<path d="M12,2.6 Q11,3.2 10.1,2.7" stroke={SKIN_SHADE} strokeWidth={0.7} fill="none" strokeLinecap="round" />
			<path d="M9.8,4.6 C10.6,4.5 11.2,4.7 11.2,5.4 C11.4,6.2 10.8,7.3 10,7.6 Z" fill="#a35d47" opacity={0.75} />
			<path d="M9.6,6.3 L11.4,6.2" stroke="#6e3526" strokeWidth={0.6} strokeLinecap="round" />
			{/* hair with a little volume and a sideburn */}
			<path
				d="M-11.6,-1 C-13.2,-9.5 -8,-16 0,-15.4 C6.4,-15.2 10.8,-12.2 11.3,-6.6 C8.2,-8.8 5.2,-9.2 2,-8.3 C0.2,-6.6 -1.6,-4.6 -3.1,-3.4 C-5,-1.9 -6.4,1.1 -6.9,4.2 C-9.5,3.6 -11.1,1.6 -11.6,-1 Z"
				fill={HAIR}
			/>
			<path d="M-7,-11 C-2,-14 4,-13.6 8,-11" stroke="#ffffff" strokeOpacity={0.14} strokeWidth={1.2} fill="none" strokeLinecap="round" />
			{outfit === 'graduate' && (
				<g>
					<path d="M-8,-12.5 L11,-12.5 L10,-7 L-7,-7 Z" fill="#141418" />
					<path d="M-16,-12.8 L2,-18 L20,-12.8 L2,-8.2 Z" fill="#202027" />
					<circle cx={2} cy={-13} r={1} fill="#e3b341" />
					<path d="M2,-13 L14,-7 L14,1" stroke="#e3b341" strokeWidth={1.1} fill="none" />
					<rect x={12.8} y={0} width={2.4} height={4} rx={1} fill="#e3b341" />
				</g>
			)}
		</g>
	);
}

function Torso({ outfit, s }: { outfit: Outfit; s: Style }) {
	const torso = 'M-8.2,-151 C-13.8,-148 -14.8,-139 -13.8,-128 C-12.8,-116 -11.8,-104 -10.8,-90 L10.8,-90 C11.3,-100 13,-111 13.2,-123 C13.8,-134 12.2,-146 6.6,-151 Z';
	return (
		<g>
			{/* bag hangs on the far side, behind the body */}
			{(outfit === 'developer' || outfit === 'senior') && <rect x={-21} y={-106} width={14} height={23} rx={3} fill="#4f3a2c" />}

			{/* pelvis / waistband */}
			<Shaded d="M-11.2,-100 L11,-100 C11.8,-95 11.8,-90 10.8,-84 L-10.4,-84 C-11.9,-90 -12.1,-95 -11.2,-100 Z" fill={s.pants} grad="j-shade-torso" />

			{s.gown ? (
				<>
					<Shaded d="M-9,-151 C-16,-146 -17,-128 -18,-110 C-19,-90 -20,-70 -21.5,-52 L17.5,-52 C16.2,-70 14.6,-92 13.6,-112 C13.6,-130 12.2,-146 6.6,-151 Z" fill="#1f1f26" grad="j-shade-torso" />
					<path d="M4.5,-150 C7.6,-130 9.4,-100 10.4,-62 L13.4,-62 C13,-100 11.4,-130 8.4,-150 Z" style={{ fill: 'rgb(var(--accent))' }} />
					<path d="M-6,-60 L-5,-90 M2,-60 L2.5,-96" stroke="#000" strokeOpacity={0.25} strokeWidth={1} />
				</>
			) : (
				<>
					<Shaded d={outfit === 'student' ? torso.replace('-90 L10.8,-90', '-86 L10.8,-86') : torso} fill={s.top} grad="j-shade-torso" />
					{s.belt && <rect x={-11.2} y={-93.5} width={22.4} height={3.6} rx={1} fill={s.belt} />}
					{s.belt && <rect x={7.4} y={-94} width={3.6} height={4.6} rx={0.8} fill="#c9b27c" />}
				</>
			)}

			{outfit === 'developer' && (
				<>
					<path d="M4.6,-151 L11,-147.2 L8.2,-142.6 Z" fill="#b9cde2" />
					<path d="M12.2,-140 C12.4,-125 11.9,-110 11.2,-96" stroke="#000" strokeOpacity={0.12} strokeWidth={0.8} fill="none" />
					<path d="M1.5,-150.5 C5.5,-139 8.6,-128 9.8,-121" stroke="rgb(var(--accent))" strokeWidth={1.3} fill="none" />
					<rect x={7.2} y={-122} width={6.4} height={9} rx={1} fill="#ffffff" />
					<rect x={8.2} y={-120.5} width={4.4} height={2.2} fill="rgb(var(--accent))" />
				</>
			)}

			{s.jacket && (
				<>
					<Shaded d="M-8.8,-152 C-14.8,-149 -15.8,-139 -14.8,-128 C-13.8,-114 -13.4,-98 -12.8,-81 L8.4,-81 L6.4,-110 L9.6,-140 C8.2,-146 6.2,-150 3.6,-152 Z" fill={s.jacket} grad="j-shade-torso" />
					<path d="M3.6,-152 L9.6,-140 L6.4,-127" stroke={shade(s.jacket, 0.7)} strokeWidth={1.2} fill="none" strokeLinejoin="round" />
					<path d="M-12.8,-81 L8.4,-81" stroke={shade(s.jacket, 0.7)} strokeWidth={1} />
					<circle cx={7.4} cy={-103} r={0.9} fill={shade(s.jacket, 0.6)} />
					<path d="M0,-133 L4.2,-133 L2.4,-129.6 Z" fill="#f6f8fb" />
					{s.tie && (
						<>
							<path d="M9.2,-148.5 L12,-145.5 L10.8,-143.8 L8.6,-145.4 Z" fill="rgb(var(--accent))" />
							<path d="M10.4,-144.2 L12.3,-118 L10.9,-114.6 L9.3,-118 L9.4,-144 Z" style={{ fill: 'rgb(var(--accent))' }} />
						</>
					)}
				</>
			)}

			{outfit === 'student' && (
				<>
					<Shaded d="M-12,-147 C-22,-146 -25.5,-136 -25.5,-123 L-24.6,-104 C-24.4,-99.5 -21.6,-97 -17.6,-97 L-11.4,-97 Z" fill="#d4643a" grad="j-shade-torso" />
					<rect x={-24} y={-118} width={8} height={12} rx={2} fill="#b8512c" />
					<path d="M1.6,-149.5 C4,-136 3.2,-120 -1.6,-107" stroke="#a9472a" strokeWidth={3} fill="none" strokeLinecap="round" />
				</>
			)}
			{(outfit === 'developer' || outfit === 'senior') && (
				<path d="M-6,-151 C2,-131 8.6,-112 11.6,-97" stroke="#3a2b21" strokeWidth={2.4} fill="none" strokeLinecap="round" />
			)}

			{/* neck */}
			<path d="M-3.6,-157 L5.6,-157 L6.6,-148 L-4,-148 Z" fill={SKIN_SHADE} />
		</g>
	);
}

/* ------------------------------------------------------------------ */
/* Assembled figure                                                    */
/* ------------------------------------------------------------------ */

export function Character({ outfit, rig }: { outfit: Outfit; rig: MutableRefObject<Rig> }) {
	const s = STYLES[outfit];
	const set: SetRef = part => el => {
		rig.current[part] = el;
	};
	return (
		<g>
			<defs>
				<linearGradient id="j-shade-limb" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#000" stopOpacity={0.28} />
					<stop offset="0.55" stopColor="#000" stopOpacity={0} />
					<stop offset="1" stopColor="#fff" stopOpacity={0.08} />
				</linearGradient>
				<linearGradient id="j-shade-torso" x1="0" y1="0" x2="1" y2="0.3">
					<stop offset="0" stopColor="#000" stopOpacity={0.3} />
					<stop offset="0.5" stopColor="#000" stopOpacity={0.02} />
					<stop offset="1" stopColor="#fff" stopOpacity={0.1} />
				</linearGradient>
				<linearGradient id="j-skin" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#99633f" />
					<stop offset="0.6" stopColor={SKIN} />
					<stop offset="1" stopColor="#c99068" />
				</linearGradient>
			</defs>

			<ellipse cx={3} cy={1} rx={26} ry={4} fill="#000" opacity={0.16} />

			<g ref={set('root')}>
				<g ref={set('upperB')}>
					<Arm s={s} far set={set} />
				</g>
				<Leg s={s} far set={set} />
				<Leg s={s} far={false} set={set} />
				<g ref={set('upper')}>
					<Torso outfit={outfit} s={s} />
					<Head outfit={outfit} />
					<Arm s={s} far={false} set={set} item={carries(outfit) ? <HandItem outfit={outfit} /> : undefined} />
				</g>
			</g>
		</g>
	);
}
