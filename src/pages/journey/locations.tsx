/**
 * Illustrated versions of the real places in the journey, drawn from their best-known
 * features: architecture, landmarks, street life and landscape. World coordinates:
 * `x` is where the character stands; ground is GROUND_Y; buildings sit to the right.
 * Colours come from `--j-*` CSS variables so every scene has a day and a night palette.
 */
import { SceneKind } from '../../data/profile';
import msWordmark from '../../images/ms_logo_w.png';
import { GROUND_Y, Palm, Sign, Tree } from './journey-art';

const G = GROUND_Y;
const c = (n: string) => `var(--j-${n})`;
const f = (n: string) => ({ fill: c(n) });
const FONT = 'Inter, system-ui, sans-serif';
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/* ------------------------------------------------------------------ */
/* Street life & small props                                           */
/* ------------------------------------------------------------------ */

function IndianFlag({ x, top }: { x: number; top: number }) {
	return (
		<g>
			<rect x={x - 1.5} y={top} width={3} height={G - top} style={f('trim')} />
			<circle cx={x} cy={top - 2} r={2.6} style={f('gold')} />
			<g transform={`translate(${x + 1.5} ${top + 2})`}>
				<rect width={42} height={9.4} fill="#FF9933" />
				<rect y={9.4} width={42} height={9.4} fill="#FFFFFF" />
				<rect y={18.8} width={42} height={9.4} fill="#138808" />
				<circle cx={21} cy={14.1} r={3.7} fill="none" stroke="#000080" strokeWidth={0.9} />
			</g>
		</g>
	);
}

function Bicycle({ x, color, s = 1 }: { x: number; color: string; s?: number }) {
	return (
		<g transform={`translate(${x} ${G}) scale(${s})`} fill="none" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
			<circle cx={-15} cy={-11} r={10.5} style={{ stroke: c('trim') }} />
			<circle cx={15} cy={-11} r={10.5} style={{ stroke: c('trim') }} />
			<path d="M-15,-11 L-4,-28 L11,-28 L15,-11 M-4,-28 L1,-11 L-15,-11 M1,-11 L11,-28" stroke={color} />
			<path d="M-7,-32 L-1,-32 M11,-28 L9,-35 L15,-36" style={{ stroke: c('trim') }} />
		</g>
	);
}

function AutoRickshaw({ x }: { x: number }) {
	return (
		<g transform={`translate(${x} ${G})`}>
			<path d="M-36,-58 Q-32,-68 -10,-68 L26,-68 Q35,-66 35,-57 L35,-32 L-36,-32 Z" fill="#1d1d1d" />
			<path d="M-44,-14 Q-50,-24 -40,-32 L38,-32 L42,-14 Z" fill="#f2c230" />
			<path d="M-36,-32 L-36,-56 L-28,-56 L-28,-32 Z" style={f('win')} opacity={0.8} />
			<rect x={-6} y={-30} width={36} height={4} fill="#1f7a3d" />
			<circle cx={-31} cy={-10} r={9} fill="#1f1f23" />
			<circle cx={27} cy={-10} r={9} fill="#1f1f23" />
			<circle cx={-31} cy={-10} r={3.5} fill="#9ca3af" />
			<circle cx={27} cy={-10} r={3.5} fill="#9ca3af" />
		</g>
	);
}

function BlackCab({ x, y = G, s = 1 }: { x: number; y?: number; s?: number }) {
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<path d="M-60,-9 L-60,-27 C-58,-33 -51,-35 -41,-36 L-30,-53 C-28,-56 -24,-57 -20,-57 L22,-57 C27,-57 30,-55 32,-51 L41,-37 C51,-36 58,-33 60,-27 L60,-9 Z" fill="#121316" />
			<path d="M-25,-51 L-18,-39 L-2,-39 L-2,-51 Z M3,-51 L3,-39 L30,-39 L24,-51 Z" style={f('win')} opacity={0.85} />
			<rect x={-8} y={-62} width={16} height={5} rx={1} fill="#f5c542" />
			<circle cx={-37} cy={-9} r={9.5} fill="#1f1f23" />
			<circle cx={37} cy={-9} r={9.5} fill="#1f1f23" />
			<circle cx={-37} cy={-9} r={3.5} fill="#9ca3af" />
			<circle cx={37} cy={-9} r={3.5} fill="#9ca3af" />
		</g>
	);
}

function LondonBus({ x, y = G, s = 1 }: { x: number; y?: number; s?: number }) {
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<rect x={-82} y={-98} width={164} height={88} rx={10} fill="#d42a2a" />
			<rect x={-74} y={-90} width={148} height={22} rx={4} style={f('win')} />
			<rect x={-74} y={-58} width={148} height={22} rx={4} style={f('win')} />
			<rect x={-82} y={-64} width={164} height={4} fill="#a81f1f" />
			<circle cx={-50} cy={-10} r={11} fill="#1f1f23" />
			<circle cx={50} cy={-10} r={11} fill="#1f1f23" />
		</g>
	);
}

function PhoneBox({ x }: { x: number }) {
	return (
		<g transform={`translate(${x} ${G})`}>
			<rect x={-16} y={-86} width={32} height={86} rx={3} fill="#c8102e" />
			<path d="M-18,-86 Q0,-96 18,-86 Z" fill="#a50d26" />
			<rect x={-12} y={-82} width={24} height={6} fill="#f3f3f3" opacity={0.9} />
			{range(3).map(r =>
				range(2).map(k => <rect key={`${r}${k}`} x={-11 + k * 12} y={-72 + r * 15} width={10} height={12} style={f('win')} />),
			)}
		</g>
	);
}

/** The black cast-iron lamps along the Thames embankment. */
function ThamesLamp({ x }: { x: number }) {
	return (
		<g transform={`translate(${x} ${G})`}>
			<circle cx={0} cy={-104} r={18} style={{ fill: c('win'), opacity: c('glow') }} />
			<path d="M-10,0 L10,0 L6,-10 L-6,-10 Z" fill="#1f2328" />
			<rect x={-3} y={-96} width={6} height={88} fill="#1f2328" />
			<circle cx={0} cy={-104} r={8.5} style={f('win')} stroke="#1f2328" strokeWidth={2} />
			<rect x={-2} y={-118} width={4} height={6} fill="#1f2328" />
		</g>
	);
}

/** Overhead water tank — a fixture of every village skyline in coastal Andhra. */
function WaterTank({ x, s = 1 }: { x: number; s?: number }) {
	return (
		<g transform={`translate(${x} ${G}) scale(${s})`} style={f('far-in-2')}>
			<path d="M-20,0 L-12,-96 M20,0 L12,-96 M-16,-48 L16,-48" strokeWidth={4} style={{ stroke: c('far-in-2') }} />
			<rect x={-28} y={-132} width={56} height={38} rx={4} />
			<path d="M-30,-132 L0,-150 L30,-132 Z" />
		</g>
	);
}

/** Flat, green Krishna-delta paddy fields along the horizon. */
function Paddy({ x, w }: { x: number; w: number }) {
	return (
		<g>
			<rect x={x} y={G - 24} width={w} height={24} style={f('paddy')} />
			{range(4).map(k => (
				<rect key={k} x={x} y={G - 20 + k * 5} width={w} height={1.6} style={f('paddy-2')} />
			))}
		</g>
	);
}

/* ------------------------------------------------------------------ */
/* 2005 — Gudlavalleru Engineering College                              */
/* ------------------------------------------------------------------ */

function GecCampus({ x }: { x: number }) {
	const left = x - 30;
	const w = 440;
	const top = 236;
	const floors = 4;
	const fh = (G - top) / floors;
	const cols = 11;
	return (
		<g>
			<Palm x={x - 235} s={1.15} />
			<rect x={left} y={top} width={w} height={G - top} style={f('cream')} />
			{range(floors).map(r =>
				range(cols).map(k => (
					<rect key={`${r}-${k}`} x={left + 18 + k * 38} y={top + r * fh + 13} width={22} height={fh - 24} rx={1.5} style={f((r * 3 + k) % 7 === 0 ? 'win-off' : 'glass-2')} />
				)),
			)}
			{range(floors + 1).map(k => (
				<rect key={k} x={left - 6} y={top + k * fh - 4} width={w + 12} height={7} style={f('maroon')} />
			))}
			{/* Entrance portico carrying the college name */}
			<rect x={x + 96} y={top - 36} width={200} height={G - top + 36} style={f('cream')} />
			<rect x={x + 90} y={top - 44} width={212} height={10} style={f('maroon')} />
			<rect x={x + 102} y={top - 30} width={188} height={22} rx={2} style={f('maroon')} />
			<text x={x + 196} y={top - 15.5} textAnchor="middle" fontFamily={FONT} fontSize={8} fontWeight={700} letterSpacing="0.05em" style={f('cream')}>
				GUDLAVALLERU ENGINEERING COLLEGE
			</text>
			<rect x={x + 146} y={G - 60} width={100} height={60} style={f('glass')} />
			{range(5).map(k => (
				<rect key={k} x={x + 112 + k * 42} y={G - 66} width={9} height={66} style={f('bldg')} />
			))}
			<rect x={x + 88} y={G - 6} width={216} height={6} style={f('trim-soft')} />
			<rect x={left - 12} y={G - 14} width={120} height={14} rx={7} style={f('tree-2')} />
			<rect x={x + 300} y={G - 14} width={120} height={14} rx={7} style={f('tree-2')} />
			<IndianFlag x={x - 112} top={250} />
			<Bicycle x={x + 336} color="#2563eb" s={0.9} />
			<Bicycle x={x + 378} color="#dc2626" s={0.9} />
			<Palm x={x + 450} s={1.05} />
		</g>
	);
}

/* ------------------------------------------------------------------ */
/* 2009 — Graduation at the college gate                               */
/* ------------------------------------------------------------------ */

function GecGate({ x, motion }: { x: number; motion: boolean }) {
	const confetti = ['#f97316', '#10b981', '#3b82f6', '#eab308', '#ec4899', '#8b5cf6'];
	return (
		<g>
			<Palm x={x - 290} />
			<Palm x={x + 320} s={0.95} />
			{/* The campus seen through the gate */}
			<rect x={x - 110} y={322} width={300} height={108} style={f('cream')} />
			{range(2).map(r =>
				range(8).map(k => <rect key={`${r}-${k}`} x={x - 96 + k * 36} y={334 + r * 44} width={20} height={26} rx={1.5} style={f('glass-2')} />),
			)}
			{range(3).map(k => (
				<rect key={k} x={x - 114} y={318 + k * 44} width={308} height={6} style={f('maroon')} />
			))}
			{/* Gate pillars and the name board */}
			{[-178, 138].map(dx => (
				<g key={dx}>
					<rect x={x + dx} y={182} width={40} height={G - 182} style={f('cream')} />
					<rect x={x + dx + 9} y={204} width={22} height={196} rx={2} style={f('cream-2')} />
					<rect x={x + dx - 5} y={176} width={50} height={10} style={f('maroon')} />
					<circle cx={x + dx + 20} cy={170} r={7} style={f('gold')} />
				</g>
			))}
			<rect x={x - 184} y={136} width={368} height={44} rx={3} style={f('maroon')} />
			<text x={x} y={157} textAnchor="middle" fontFamily={FONT} fontSize={13.5} fontWeight={800} letterSpacing="0.07em" style={f('cream')}>
				GUDLAVALLERU ENGINEERING COLLEGE
			</text>
			<text x={x} y={172} textAnchor="middle" fontFamily={FONT} fontSize={8} fontWeight={600} letterSpacing="0.16em" style={f('gold')}>
				SESHADRI RAO KNOWLEDGE VILLAGE
			</text>
			<Sign x={x} y={112} text="Class of 2009" size={13} />
			{confetti.map((col, i) => (
				<rect key={i} x={x - 130 + i * 52} y={58 + (i % 3) * 16} width={6} height={10} rx={1} fill={col} transform={`rotate(${i * 37} ${x - 127 + i * 52} ${63 + (i % 3) * 16})`}>
					{motion && <animateTransform attributeName="transform" type="translate" values={`0 0; ${i % 2 ? 8 : -8} 40; 0 80`} dur={`${3 + (i % 3)}s`} repeatCount="indefinite" additive="sum" />}
				</rect>
			))}
		</g>
	);
}

/* ------------------------------------------------------------------ */
/* 2011 / 2016 — TCS Siruseri, SIPCOT IT Park                          */
/* ------------------------------------------------------------------ */

function TcsSiruseri({ x }: { x: number }) {
	const L = x + 30;
	const R = x + 480;
	const top = 200;
	const podium = 42;
	const floors = 6;
	const fh = (G - podium - top) / floors;
	const blockL = L + 110;
	return (
		<g>
			<Palm x={x - 300} s={1.1} />
			{/* Security gate with boom barrier */}
			<g>
				<rect x={x - 226} y={372} width={42} height={58} style={f('bldg')} />
				<rect x={x - 230} y={366} width={50} height={8} style={f('trim')} />
				<rect x={x - 220} y={384} width={30} height={18} style={f('win')} />
				<rect x={x - 176} y={384} width={8} height={46} style={f('trim')} />
				<rect x={x - 172} y={388} width={118} height={5} fill="#ffffff" />
				<path d={`M${x - 164},388 l8,0 l0,5 l-8,0z M${x - 140},388 l8,0 l0,5 l-8,0z M${x - 116},388 l8,0 l0,5 l-8,0z M${x - 92},388 l8,0 l0,5 l-8,0z`} fill="#dc2626" />
			</g>
			{/* Curved glass atrium */}
			<path d={`M${L},${G} L${L},${top - 8} Q${L + 55},${top - 52} ${L + 110},${top - 8} L${L + 110},${G} Z`} style={f('glass')} />
			{range(5).map(k => (
				<rect key={k} x={L + 12 + k * 21} y={top - 30} width={2} height={G - top + 30} style={f('glass-2')} />
			))}
			{/* Main block: glass ribbons between white spandrels */}
			<rect x={blockL} y={top} width={R - blockL} height={G - top} style={f('glass-2')} />
			{range(floors).map(k => (
				<rect key={k} x={blockL} y={top + k * fh} width={R - blockL} height={7} style={f('bldg')} />
			))}
			{range(Math.floor((R - blockL) / 26)).map(k => (
				<rect key={k} x={blockL + 13 + k * 26} y={top} width={1.6} height={G - podium - top} style={f('glass')} />
			))}
			{range(floors).map(r =>
				range(Math.floor((R - blockL) / 26)).map(k => ((r * 5 + k) % 9 === 0 ? <rect key={`${r}-${k}`} x={blockL + 15 + k * 26} y={top + r * fh + 8} width={22} height={fh - 9} style={f('win')} opacity={0.6} /> : null)),
			)}
			<rect x={blockL} y={top - 32} width={R - blockL} height={32} style={f('bldg')} />
			<text x={(blockL + R) / 2} y={top - 11} textAnchor="middle" fontFamily={FONT} fontSize={15} fontWeight={800} letterSpacing="0.13em" style={f('tcs')}>
				TATA CONSULTANCY SERVICES
			</text>
			{/* Podium, entrance canopy */}
			<rect x={blockL} y={G - podium} width={R - blockL} height={podium} style={f('glass')} />
			<rect x={x + 238} y={G - podium - 8} width={160} height={7} style={f('bldg')} />
			<rect x={x + 246} y={G - podium} width={3} height={podium} style={f('trim')} />
			<rect x={x + 388} y={G - podium} width={3} height={podium} style={f('trim')} />
			<rect x={L - 14} y={G - 13} width={130} height={13} rx={6.5} style={f('tree-2')} />
			<Palm x={x + 510} s={0.95} />
			<AutoRickshaw x={x - 360} />
		</g>
	);
}

/* ------------------------------------------------------------------ */
/* 2015 — Westminster                                                  */
/* ------------------------------------------------------------------ */

function ElizabethTower({ x }: { x: number }) {
	const base = 372;
	return (
		<g>
			{/* Shaft with Gothic panelling */}
			<rect x={x - 22} y={180} width={44} height={base - 180} style={f('portland')} />
			{range(4).map(k => (
				<rect key={k} x={x - 17 + k * 11} y={186} width={2.2} height={base - 192} style={f('portland-d')} />
			))}
			{range(5).map(k => (
				<rect key={k} x={x - 24} y={206 + k * 36} width={48} height={3} style={f('portland-d')} />
			))}
			{/* Clock stage */}
			<rect x={x - 27} y={122} width={54} height={60} style={f('portland')} />
			<rect x={x - 27} y={122} width={54} height={4} style={f('gold')} />
			<rect x={x - 27} y={178} width={54} height={4} style={f('gold')} />
			<circle cx={x} cy={151} r={19} style={f('gold')} />
			<circle cx={x} cy={151} r={16} fill="#f6f1e3" />
			{range(12).map(k => {
				const a = (k * Math.PI) / 6;
				return <rect key={k} x={x - 0.8 + Math.sin(a) * 13} y={151 - 2 - Math.cos(a) * 13} width={1.6} height={4} fill="#1f1f1f" transform={`rotate(${k * 30} ${x + Math.sin(a) * 13} ${151 - Math.cos(a) * 13})`} />;
			})}
			<path d={`M${x},151 L${x},140 M${x},151 L${x + 8},155`} stroke="#1f1f1f" strokeWidth={1.8} strokeLinecap="round" />
			{/* Belfry and spire */}
			<rect x={x - 24} y={98} width={48} height={24} style={f('portland')} />
			{range(3).map(k => (
				<path key={k} d={`M${x - 18 + k * 14},120 L${x - 18 + k * 14},106 Q${x - 13 + k * 14},100 ${x - 8 + k * 14},106 L${x - 8 + k * 14},120 Z`} style={f('slate')} />
			))}
			<path d={`M${x - 26},98 L${x},36 L${x + 26},98 Z`} style={f('slate')} />
			<path d={`M${x - 13},98 L${x},36 L${x + 13},98`} fill="none" strokeWidth={1.4} style={{ stroke: c('gold') }} />
			{[-24, 24].map(dx => (
				<path key={dx} d={`M${x + dx - 3},98 L${x + dx},78 L${x + dx + 3},98 Z`} style={f('gold')} />
			))}
			<circle cx={x} cy={33} r={3} style={f('gold')} />
			<rect x={x - 0.8} y={22} width={1.6} height={10} style={f('gold')} />
		</g>
	);
}

function Westminster({ x }: { x: number }) {
	const river = 372;
	const pL = x + 60;
	const pR = x + 720;
	const pTop = 294;
	return (
		<g>
			{/* The Thames */}
			<rect x={x - 760} y={river} width={1560} height={G - river} style={f('sea')} />
			{range(14).map(k => (
				<path key={k} d={`M${x - 700 + k * 110},${river + 18 + (k % 3) * 10} q12,-6 24,0 q12,6 24,0`} fill="none" strokeWidth={2.4} strokeLinecap="round" style={{ stroke: c('sea-2') }} />
			))}
			{/* Palace of Westminster */}
			<rect x={pL} y={pTop - 6} width={pR - pL} height={6} style={f('slate')} />
			<rect x={pL} y={pTop} width={pR - pL} height={river - pTop} style={f('portland')} />
			{range(Math.floor((pR - pL) / 10)).map(k => (
				<rect key={k} x={pL + 4 + k * 10} y={pTop + 8} width={3.4} height={18} rx={1.7} style={f('portland-d')} />
			))}
			{range(Math.floor((pR - pL) / 10)).map(k => (
				<rect key={`b${k}`} x={pL + 4 + k * 10} y={pTop + 40} width={3.4} height={22} rx={1.7} style={f('portland-d')} />
			))}
			{range(Math.floor((pR - pL) / 20)).map(k => (
				<path key={k} d={`M${pL + 7 + k * 20},${pTop - 6} l3,-13 l3,13 z`} style={f('portland-d')} />
			))}
			{/* Central Lobby spire */}
			<rect x={x + 470} y={240} width={32} height={pTop - 240} style={f('portland')} />
			<path d={`M${x + 466},240 L${x + 486},176 L${x + 506},240 Z`} style={f('portland-d')} />
			<ElizabethTower x={x + 118} />
			{/* Westminster Bridge — famously painted green, like the Commons benches */}
			<rect x={x - 760} y={346} width={800} height={5} style={f('bridge')} />
			<rect x={x - 760} y={351} width={800} height={21} style={f('bridge')} />
			{range(5).map(k => (
				<ellipse key={k} cx={x - 690 + k * 160} cy={river} rx={58} ry={14} style={f('sea')} />
			))}
			<LondonBus x={x - 330} y={346} s={0.52} />
			{/* Embankment wall and foreground */}
			<rect x={x - 760} y={419} width={1560} height={11} style={f('stone')} />
			<ThamesLamp x={x - 230} />
			<ThamesLamp x={x + 190} />
			<ThamesLamp x={x + 460} />
			<PhoneBox x={x - 120} />
			<BlackCab x={x + 320} />
		</g>
	);
}

/* ------------------------------------------------------------------ */
/* 2018 — EBRD, One Exchange Square, City of London                     */
/* ------------------------------------------------------------------ */

function ExchangeSquare({ x }: { x: number }) {
	const L = x + 40;
	const R = x + 390;
	const top = 250;
	const floors = Math.floor((G - 60 - top) / 22);
	return (
		<g>
			{/* Exchange Square plaza fountain */}
			<rect x={x - 290} y={414} width={170} height={16} style={f('granite')} />
			<rect x={x - 280} y={402} width={150} height={12} style={f('granite-d')} />
			<rect x={x - 272} y={404} width={134} height={8} style={f('sea')} />
			{range(5).map(k => (
				<path key={k} d={`M${x - 262 + k * 30},404 q4,-16 8,0`} fill="none" strokeWidth={1.6} style={{ stroke: c('sea-2') }} />
			))}
			{/* One Exchange Square: stepped granite with green-tinted ribbon glazing */}
			<rect x={L + 54} y={top - 54} width={R - L - 100} height={56} style={f('granite')} />
			{range(2).map(k => (
				<rect key={k} x={L + 64} y={top - 46 + k * 24} width={R - L - 120} height={11} style={f('glass-green')} />
			))}
			<rect x={L} y={top} width={R - L} height={G - top} style={f('granite')} />
			{range(floors).map(k => (
				<rect key={k} x={L + 12} y={top + 10 + k * 22} width={R - L - 24} height={11} style={f('glass-green')} />
			))}
			{range(Math.floor((R - L) / 44) + 1).map(k => (
				<rect key={k} x={L + 6 + k * 44} y={top} width={5} height={G - top - 56} style={f('granite-d')} />
			))}
			{/* Colonnade at street level */}
			<rect x={L} y={G - 56} width={R - L} height={56} style={f('glass-2')} />
			{range(Math.floor((R - L) / 34) + 1).map(k => (
				<rect key={k} x={L + k * 34} y={G - 56} width={8} height={56} style={f('granite')} />
			))}
			<Sign x={L + 96} y={G - 96} text="EBRD" size={16} />
			<text x={L + 96} y={G - 60} textAnchor="middle" fontFamily={FONT} fontSize={8.5} fontWeight={600} letterSpacing="0.1em" style={f('trim')}>
				ONE EXCHANGE SQUARE
			</text>
			{/* Exchange House next door — the parabolic arches over Liverpool Street's tracks */}
			<rect x={R + 20} y={300} width={300} height={G - 300} style={f('glass-2')} />
			{range(5).map(k => (
				<rect key={k} x={R + 20} y={312 + k * 22} width={300} height={3} style={f('granite-d')} />
			))}
			<path d={`M${R + 30},${G} Q${R + 105},170 ${R + 180},${G}`} fill="none" strokeWidth={8} style={{ stroke: c('steel') }} />
			<path d={`M${R + 160},${G} Q${R + 235},170 ${R + 310},${G}`} fill="none" strokeWidth={8} style={{ stroke: c('steel') }} />
			<BlackCab x={x - 360} />
		</g>
	);
}

/* ------------------------------------------------------------------ */
/* 2021 — Featurespace, 140 Cambridge Science Park                      */
/* ------------------------------------------------------------------ */

function Willow({ x }: { x: number }) {
	return (
		<g transform={`translate(${x} ${G})`}>
			<rect x={-5} y={-80} width={10} height={80} rx={4} style={f('trunk')} />
			<ellipse cx={0} cy={-96} rx={58} ry={36} style={f('tree')} />
			{range(11).map(k => (
				<path key={k} d={`M${-52 + k * 10.4},-92 q${k % 2 ? 4 : -4},40 ${k % 2 ? -2 : 2},70`} fill="none" strokeWidth={6} strokeLinecap="round" style={{ stroke: c('tree-2') }} />
			))}
		</g>
	);
}

function SciencePark({ x }: { x: number }) {
	const L = x + 70;
	const R = x + 420;
	const top = 312;
	return (
		<g>
			{/* The science park lake */}
			<ellipse cx={x - 215} cy={G + 2} rx={150} ry={13} style={f('sea')} />
			{range(6).map(k => (
				<path key={k} d={`M${x - 330 + k * 9},${G} l-3,-18 M${x - 326 + k * 9},${G} l2,-14`} strokeWidth={1.6} style={{ stroke: c('tree-2') }} />
			))}
			<Willow x={x - 250} />
			<Tree x={L + 40} s={1.15} />
			<Tree x={R - 30} s={1.05} />
			{/* Low-rise glass-and-timber office */}
			<rect x={L} y={top} width={R - L} height={G - 44 - top} style={f('bldg')} />
			{range(Math.floor((R - L) / 16)).map(k =>
				k % 3 === 2 ? null : <rect key={k} x={L + 4 + k * 16} y={top + 6} width={k % 3 === 0 ? 6 : 9} height={G - 44 - top - 12} style={f(k % 3 === 0 ? 'timber' : 'glass-2')} />,
			)}
			<rect x={L - 14} y={top - 8} width={R - L + 28} height={9} style={f('trim-soft')} />
			<rect x={L} y={G - 44} width={R - L} height={44} style={f('glass')} />
			<rect x={L + 120} y={G - 64} width={150} height={22} style={f('bldg')} />
			<text x={L + 195} y={G - 48} textAnchor="middle" fontFamily={FONT} fontSize={15} fontWeight={700} letterSpacing="-0.02em" style={f('fs')}>
				featurespace
			</text>
			<rect x={L + 300} y={G - 34} width={22} height={14} rx={2} style={f('bldg')} />
			<text x={L + 311} y={G - 24} textAnchor="middle" fontFamily={FONT} fontSize={8} fontWeight={700} style={f('trim')}>
				140
			</text>
			{/* Cambridge: bikes everywhere */}
			<rect x={R + 14} y={G - 30} width={110} height={3} style={f('trim')} />
			<Bicycle x={R + 36} color="#16a34a" s={0.85} />
			<Bicycle x={R + 76} color="#2563eb" s={0.85} />
			<Bicycle x={R + 116} color="#a16207" s={0.85} />
		</g>
	);
}

/* ------------------------------------------------------------------ */
/* 2022 — Morgan Stanley, 20 Bank Street, Canary Wharf                  */
/* ------------------------------------------------------------------ */

function DlrTrain({ x0, x1, y, motion }: { x0: number; x1: number; y: number; motion: boolean }) {
	const car = (dx: number) => (
		<g key={dx} transform={`translate(${dx} 0)`}>
			<rect x={0} y={-22} width={66} height={22} rx={5} fill="#f4f4f5" />
			<rect x={4} y={-17} width={58} height={8} rx={2} style={f('win')} />
			<rect x={0} y={-6} width={66} height={4} fill="#d42a2a" />
			<rect x={0} y={-2} width={66} height={2} fill="#1d4ed8" />
		</g>
	);
	return (
		<g transform={`translate(${x0} ${y})`}>
			{motion && <animateTransform attributeName="transform" type="translate" values={`${x0} ${y}; ${x1} ${y}; ${x0} ${y}`} dur="26s" repeatCount="indefinite" />}
			{[0, 70, 140].map(car)}
		</g>
	);
}

function CanaryWharf({ x, motion }: { x: number; motion: boolean }) {
	const L = x + 110;
	const R = x + 330;
	const top = -260;
	return (
		<g>
			{/* South Dock */}
			<rect x={x - 760} y={404} width={830} height={G - 404} style={f('sea')} />
			<rect x={x - 760} y={400} width={830} height={4} style={f('trim')} />
			{range(7).map(k => (
				<path key={k} d={`M${x - 720 + k * 110},${414 + (k % 2) * 6} q10,-5 20,0 q10,5 20,0`} fill="none" strokeWidth={2} strokeLinecap="round" style={{ stroke: c('sea-2') }} />
			))}
			{/* DLR viaduct */}
			{range(8).map(k => (
				<rect key={k} x={x - 700 + k * 92} y={242} width={10} height={158} style={f('trim-soft')} />
			))}
			<rect x={x - 740} y={232} width={800} height={10} style={f('trim-soft')} />
			<DlrTrain x0={x - 720} x1={x - 220} y={232} motion={motion} />
			{/* 25 Bank Street next door */}
			<rect x={R + 30} y={110} width={210} height={G - 110} style={f('glass-2')} />
			{range(18).map(k => (
				<rect key={k} x={R + 30} y={120 + k * 17} width={210} height={2} style={f('glass')} />
			))}
			{/* 20 Bank Street */}
			<rect x={L} y={top} width={R - L} height={G - top} style={f('glass')} />
			{range(Math.floor((R - L) / 14)).map(k => (
				<rect key={k} x={L + 7 + k * 14} y={top} width={2.4} height={G - 76 - top} style={f('glass-2')} />
			))}
			{range(Math.floor((G - 76 - top) / 16)).map(k => ((k * 7) % 5 === 0 ? <rect key={k} x={L + 10} y={top + 8 + k * 16} width={R - L - 20} height={5} style={f('win')} opacity={0.35} /> : null))}
			<rect x={L} y={40} width={R - L} height={34} style={f('tower-band')} />
			<image href={msWordmark} x={L + 22} y={44} width={R - L - 44} height={((R - L - 44) * 96) / 649} preserveAspectRatio="xMidYMid meet" />
			<rect x={L - 12} y={G - 76} width={R - L + 24} height={9} style={f('trim')} />
			<rect x={L} y={G - 67} width={R - L} height={67} style={f('glass-2')} />
			{range(5).map(k => (
				<rect key={k} x={L + 20 + k * 46} y={G - 67} width={3} height={67} style={f('trim')} />
			))}
			<ThamesLamp x={x - 70} />
		</g>
	);
}

/* ------------------------------------------------------------------ */
/* Entrances — where the character goes in at each place               */
/* ------------------------------------------------------------------ */

export interface DoorSpec {
	/** Offset of the entrance from where the character stands. */
	dx: number;
	w: number;
	h: number;
	tone?: 'glass' | 'red';
}

/** `null` = no door: at the college gate he simply walks through into the campus. */
export const DOORS: Record<SceneKind, DoorSpec | null> = {
	'gec-campus': { dx: 196, w: 44, h: 58 },
	'gec-gate': null,
	'tcs-siruseri': { dx: 318, w: 50, h: 40 },
	// 2015 was a telecoms engagement (TalkTalk) — so he steps into the red phone box.
	westminster: { dx: -120, w: 22, h: 66, tone: 'red' },
	'exchange-square': { dx: 136, w: 30, h: 54 },
	'science-park': { dx: 265, w: 40, h: 42 },
	'canary-wharf': { dx: 220, w: 54, h: 64 },
};

/**
 * A sliding door with warm light behind it and a "busy" bubble above it.
 * The journey drives it by setting attributes on the `data-part` children.
 */
export function Door({ x, spec, motion, setRef }: { x: number; spec: DoorSpec; motion: boolean; setRef: (el: SVGGElement | null) => void }) {
	const { w, h } = spec;
	const panel = spec.tone === 'red' ? { fill: '#b30d29' } : f('door');
	return (
		<g ref={setRef} transform={`translate(${x + spec.dx} ${G})`}>
			<rect data-part="glow" x={-w / 2} y={-h} width={w} height={h} style={f('door-light')} opacity={0} />
			<rect data-part="l" x={-w / 2} y={-h} width={w / 2} height={h} style={panel} />
			<rect data-part="r" x={0} y={-h} width={w / 2} height={h} style={panel} />
			{spec.tone !== 'red' && <rect x={-w / 2 - 2} y={-h - 3} width={w + 4} height={3} style={f('trim')} />}
			<g data-part="dots" opacity={0} transform={`translate(0 ${-h - 34})`}>
				<rect x={-22} y={-11} width={44} height={22} rx={11} style={f('bubble')} />
				{[-10, 0, 10].map((dx, i) => (
					<circle key={dx} cx={dx} cy={0} r={2.8} style={f('bubble-text')}>
						{motion && <animate attributeName="opacity" values="0.25;1;0.25" dur="1.2s" begin={`${i * 0.2}s`} repeatCount="indefinite" />}
					</circle>
				))}
			</g>
		</g>
	);
}

/**
 * End of the journey: he's still inside — the current role — so instead of coming back out
 * the building shows that the story is "in progress".
 */
export function LoadingCard({ x, motion, setRef }: { x: number; motion: boolean; setRef: (el: SVGGElement | null) => void }) {
	const W = 252;
	return (
		<g ref={setRef} transform={`translate(${x} ${G - 104})`} opacity={0}>
			<rect x={-W / 2} y={-62} width={W} height={68} rx={18} style={f('bubble')} filter="drop-shadow(0 6px 14px rgba(0,0,0,0.18))" />
			<path d="M-8,6 L0,16 L8,6 Z" style={f('bubble')} />
			{/* Spinner */}
			<g transform={`translate(${-W / 2 + 30} -28)`}>
				<circle r={12} fill="none" strokeWidth={3.5} style={{ stroke: c('trim-soft') }} />
				<path d="M0,-12 A12,12 0 0 1 12,0" fill="none" strokeWidth={3.5} strokeLinecap="round" stroke="rgb(var(--accent))">
					{motion && <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="0.9s" repeatCount="indefinite" />}
				</path>
			</g>
			<text x={-W / 2 + 54} y={-36} fontFamily={FONT} fontSize={13} fontWeight={700} style={f('bubble-text')}>
				Present · Morgan Stanley
			</text>
			<text x={-W / 2 + 54} y={-19} fontFamily={FONT} fontSize={11} style={f('trim')}>
				Loading the next chapter…
			</text>
			{/* Indeterminate progress bar */}
			<clipPath id="j-loading-clip">
				<rect x={-W / 2 + 20} y={-8} width={W - 40} height={5} rx={2.5} />
			</clipPath>
			<rect x={-W / 2 + 20} y={-8} width={W - 40} height={5} rx={2.5} style={f('trim-soft')} />
			<g clipPath="url(#j-loading-clip)">
				<rect x={-W / 2 + 20} y={-8} width={70} height={5} rx={2.5} fill="rgb(var(--accent))">
					{motion && <animateTransform attributeName="transform" type="translate" values={`-80 0; ${W - 20} 0`} dur="1.6s" repeatCount="indefinite" />}
				</rect>
			</g>
		</g>
	);
}

export function StopScene({ kind, x, motion }: { kind: SceneKind; x: number; motion: boolean }) {
	switch (kind) {
		case 'gec-campus':
			return <GecCampus x={x} />;
		case 'gec-gate':
			return <GecGate x={x} motion={motion} />;
		case 'tcs-siruseri':
			return <TcsSiruseri x={x} />;
		case 'westminster':
			return <Westminster x={x} />;
		case 'exchange-square':
			return <ExchangeSquare x={x} />;
		case 'science-park':
			return <SciencePark x={x} />;
		case 'canary-wharf':
			return <CanaryWharf x={x} motion={motion} />;
	}
}

/* ------------------------------------------------------------------ */
/* Distant skylines (parallax layer, fx = stop centre in far space)     */
/* ------------------------------------------------------------------ */

function FarPalm({ x, s }: { x: number; s: number }) {
	return <Palm x={x} s={s} color="var(--j-far-in-2)" />;
}

function LondonEye({ x, motion }: { x: number; motion: boolean }) {
	const cy = G - 118;
	const spokes = range(16).map(i => (i * Math.PI) / 8);
	return (
		<g>
			<path d={`M${x - 46},${G} L${x},${cy} L${x + 46},${G}`} fill="none" strokeWidth={5} style={{ stroke: c('far-uk-2') }} />
			<g>
				{motion && <animateTransform attributeName="transform" type="rotate" from={`0 ${x} ${cy}`} to={`360 ${x} ${cy}`} dur="60s" repeatCount="indefinite" />}
				<circle cx={x} cy={cy} r={100} fill="none" strokeWidth={4} style={{ stroke: c('far-uk-2') }} />
				{spokes.map((a, i) => (
					<g key={i}>
						<line x1={x} y1={cy} x2={x + Math.cos(a) * 100} y2={cy + Math.sin(a) * 100} strokeWidth={1.2} style={{ stroke: c('far-uk-2') }} />
						<ellipse cx={x + Math.cos(a) * 100} cy={cy + Math.sin(a) * 100} rx={6} ry={4.5} style={f('far-uk-2')} />
					</g>
				))}
			</g>
			<circle cx={x} cy={cy} r={8} style={f('far-uk-2')} />
		</g>
	);
}

function Gherkin({ x }: { x: number }) {
	const id = `gherkin-${Math.round(x)}`;
	const d = `M${x - 30},${G} C${x - 38},${G - 120} ${x - 28},${G - 196} ${x},${G - 222} C${x + 28},${G - 196} ${x + 38},${G - 120} ${x + 30},${G} Z`;
	return (
		<g>
			<clipPath id={id}>
				<path d={d} />
			</clipPath>
			<path d={d} style={f('gherkin')} />
			<g clipPath={`url(#${id})`} strokeWidth={1} style={{ stroke: c('far-uk') }} opacity={0.7}>
				{range(16).map(k => (
					<path key={k} d={`M${x - 60 + k * 8},${G} L${x + 20 + k * 8},${G - 230} M${x + 60 - k * 8},${G} L${x - 20 - k * 8},${G - 230}`} />
				))}
			</g>
		</g>
	);
}

function CitySkyline({ fx }: { fx: number }) {
	// Seen looking south-east from Exchange Square: the City cluster rises to the left.
	const o = fx - 420;
	return (
		<g style={f('far-uk-2')}>
			{/* 20 Fenchurch Street — the "Walkie-Talkie" */}
			<path d={`M${o + 10},${G} C${o + 8},${G - 80} ${o - 4},${G - 140} ${o - 2},${G - 168} L${o + 78},${G - 168} C${o + 82},${G - 130} ${o + 70},${G - 70} ${o + 66},${G} Z`} />
			{/* The Leadenhall Building — the "Cheesegrater" */}
			<path d={`M${o + 100},${G} L${o + 100},${G - 232} L${o + 182},${G} Z`} />
			<path d={`M${o + 104},${G - 40} L${o + 150},${G - 180} M${o + 104},${G - 130} L${o + 164},${G - 40}`} strokeWidth={1.4} style={{ stroke: c('far-uk') }} />
			{/* Heron Tower with its mast */}
			<rect x={o + 300} y={G - 236} width={42} height={236} />
			<rect x={o + 319} y={G - 280} width={4} height={46} />
			{/* Tower 42 */}
			<rect x={o + 186} y={G - 180} width={40} height={180} />
			<rect x={o + 192} y={G - 196} width={28} height={18} />
			<Gherkin x={o + 260} />
		</g>
	);
}

function KingsChapel({ x }: { x: number }) {
	return (
		<g style={f('far-uk-2')}>
			<rect x={x - 80} y={G - 70} width={160} height={70} />
			<path d={`M${x - 80},${G - 70} L${x + 80},${G - 70} L${x + 80},${G - 76} L${x - 80},${G - 76} Z`} />
			{[-80, 70].map(dx => (
				<g key={dx}>
					<rect x={x + dx - 2} y={G - 112} width={12} height={112} />
					<path d={`M${x + dx - 2},${G - 112} L${x + dx + 4},${G - 130} L${x + dx + 10},${G - 112} Z`} />
				</g>
			))}
			{range(9).map(k => (
				<path key={k} d={`M${x - 64 + k * 16},${G - 76} l3,-12 l3,12 z`} />
			))}
		</g>
	);
}

function CanaryWharfSkyline({ fx, motion }: { fx: number; motion: boolean }) {
	return (
		<g>
			<g style={f('far-uk')}>
				<rect x={fx - 300} y={G - 170} width={70} height={170} />
				<rect x={fx + 220} y={G - 190} width={64} height={190} />
				<rect x={fx + 300} y={G - 140} width={80} height={140} />
			</g>
			<g style={f('far-uk-2')}>
				{/* 8 and 25 Canada Square flank One Canada Square */}
				<rect x={fx - 120} y={G - 262} width={60} height={262} />
				<rect x={fx + 100} y={G - 262} width={60} height={262} />
				{/* One Canada Square and its pyramid */}
				<rect x={fx - 34} y={G - 330} width={68} height={330} />
				<path d={`M${fx - 34},${G - 330} L${fx},${G - 372} L${fx + 34},${G - 330} Z`} />
			</g>
			<circle cx={fx} cy={G - 374} r={3} fill="#ff4d4d">
				{motion && <animate attributeName="opacity" values="1;0.15;1" dur="1.6s" repeatCount="indefinite" />}
			</circle>
		</g>
	);
}

function ItParkTowers({ fx }: { fx: number }) {
	return (
		<g style={f('far-in-2')}>
			<rect x={fx - 330} y={G - 150} width={70} height={150} />
			<rect x={fx - 250} y={G - 110} width={90} height={110} />
			<rect x={fx + 300} y={G - 170} width={60} height={170} />
			<rect x={fx + 240} y={G - 120} width={56} height={120} />
		</g>
	);
}

export function FarScenery({ kind, fx, motion }: { kind: SceneKind; fx: number; motion: boolean }) {
	switch (kind) {
		case 'gec-campus':
			return (
				<g>
					<Paddy x={fx - 600} w={1200} />
					<WaterTank x={fx + 280} />
					<FarPalm x={fx - 300} s={0.7} />
					<FarPalm x={fx - 250} s={0.55} />
					<FarPalm x={fx + 200} s={0.6} />
				</g>
			);
		case 'gec-gate':
			return (
				<g>
					<Paddy x={fx - 600} w={1200} />
					<WaterTank x={fx - 280} s={0.85} />
					<FarPalm x={fx + 230} s={0.7} />
					<FarPalm x={fx + 280} s={0.55} />
				</g>
			);
		case 'tcs-siruseri':
			return (
				<g>
					<ItParkTowers fx={fx} />
					<FarPalm x={fx - 140} s={0.65} />
					<FarPalm x={fx + 180} s={0.6} />
				</g>
			);
		case 'westminster':
			return (
				<g>
					<LondonEye x={fx - 260} motion={motion} />
					<path d={`M${fx + 340},${G} L${fx + 382},${G - 230} L${fx + 392},${G - 218} L${fx + 420},${G} Z`} style={f('far-uk')} />
				</g>
			);
		case 'exchange-square':
			return <CitySkyline fx={fx} />;
		case 'science-park':
			return (
				<g>
					<rect x={fx - 600} y={G - 18} width={1200} height={18} style={f('far-uk')} />
					<KingsChapel x={fx - 140} />
					<path d={`M${fx - 300},${G} L${fx - 300},${G - 70} L${fx - 292},${G - 120} L${fx - 284},${G - 70} L${fx - 284},${G} Z`} style={f('far-uk-2')} />
				</g>
			);
		case 'canary-wharf':
			return <CanaryWharfSkyline fx={fx} motion={motion} />;
	}
}
