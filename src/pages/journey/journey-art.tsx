/**
 * Hand-drawn SVG artwork for the career journey scene.
 * All colours come from `--j-*` CSS variables (see index.scss) so the scene
 * switches between a day (light) and night (dark) palette automatically.
 */

export const GROUND_Y = 430;

const c = (name: string) => `var(--j-${name})`;
const fill = (name: string) => ({ fill: c(name) });

/* ------------------------------------------------------------------ */
/* Small props                                                         */
/* ------------------------------------------------------------------ */

export function Tree({ x, s = 1 }: { x: number; s?: number }) {
	return (
		<g transform={`translate(${x} ${GROUND_Y}) scale(${s})`}>
			<rect x={-4} y={-52} width={8} height={52} rx={3} style={fill('trunk')} />
			<circle cx={0} cy={-74} r={30} style={fill('tree')} />
			<circle cx={-18} cy={-58} r={20} style={fill('tree-2')} />
			<circle cx={17} cy={-56} r={18} style={fill('tree-2')} />
		</g>
	);
}

export function Palm({ x, s = 1, color }: { x: number; s?: number; color?: string }) {
	const leaf = color ? { fill: color } : fill('palm');
	const trunk = color ? color : c('trunk');
	return (
		<g transform={`translate(${x} ${GROUND_Y}) scale(${s})`}>
			<path d="M0,0 C4,-40 2,-80 10,-120" stroke={trunk} strokeWidth={8} fill="none" strokeLinecap="round" />
			<path d="M10,-120 C-10,-130 -30,-125 -46,-106 C-26,-118 -8,-118 10,-120Z" style={leaf} />
			<path d="M10,-120 C30,-132 50,-128 64,-110 C44,-120 26,-120 10,-120Z" style={leaf} />
			<path d="M10,-120 C0,-146 -20,-152 -36,-146 C-18,-140 -2,-134 10,-120Z" style={leaf} />
			<path d="M10,-120 C22,-148 42,-152 56,-142 C38,-140 24,-134 10,-120Z" style={leaf} />
			<path d="M10,-120 C8,-142 12,-158 22,-164 C18,-148 16,-134 10,-120Z" style={leaf} />
			{!color && (
				<>
					<circle cx={6} cy={-114} r={4} style={fill('trunk')} />
					<circle cx={14} cy={-113} r={4} style={fill('trunk')} />
				</>
			)}
		</g>
	);
}

export function Lamp({ x }: { x: number }) {
	return (
		<g transform={`translate(${x} ${GROUND_Y})`}>
			<circle cx={0} cy={-118} r={16} style={{ fill: c('win'), opacity: c('glow') }} />
			<rect x={-2.5} y={-118} width={5} height={118} rx={2} style={fill('trim')} />
			<path d="M-9,-112 L9,-112 L6,-126 L-6,-126Z" style={fill('trim')} />
			<rect x={-5} y={-124} width={10} height={10} rx={2} style={fill('win')} />
			<rect x={-7} y={-4} width={14} height={4} rx={1} style={fill('trim')} />
		</g>
	);
}

export function Sign({ x, y, text, size = 16 }: { x: number; y: number; text: string; size?: number }) {
	const w = text.length * size * 0.62 + 26;
	const h = size + 14;
	return (
		<g>
			<rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={6} style={fill('sign')} />
			<text
				x={x}
				y={y + size * 0.36}
				textAnchor="middle"
				fontFamily="Inter, system-ui, sans-serif"
				fontWeight={700}
				fontSize={size}
				letterSpacing="-0.02em"
				style={fill('sign-text')}
			>
				{text}
			</text>
		</g>
	);
}

export function WindowGrid({ x, y, cols, rows, w, h, gx, gy }: { x: number; y: number; cols: number; rows: number; w: number; h: number; gx: number; gy: number }) {
	const out = [];
	for (let r = 0; r < rows; r++) {
		for (let k = 0; k < cols; k++) {
			// A few deterministic "lights off" windows make the night scene feel lived in.
			const off = (r * 7 + k * 3) % 5 === 0;
			out.push(
				<rect
					key={`${r}-${k}`}
					x={x + k * (w + gx)}
					y={y + r * (h + gy)}
					width={w}
					height={h}
					rx={2}
					style={{ fill: c(off ? 'win-off' : 'win') }}
				/>,
			);
		}
	}
	return <g>{out}</g>;
}

export function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`} style={fill('cloud')}>
			<ellipse cx={0} cy={0} rx={46} ry={16} />
			<circle cx={-14} cy={-10} r={18} />
			<circle cx={12} cy={-14} r={22} />
		</g>
	);
}

/* ------------------------------------------------------------------ */
/* Plane                                                               */
/* ------------------------------------------------------------------ */

export function Plane() {
	return (
		<g>
			<path d="M-70,-12 L-90,-50 L-68,-50 L-44,-12Z" style={{ fill: 'rgb(var(--accent))' }} />
			<path d="M-84,-6 L-104,-22 L-90,-22 L-70,-6Z" fill="#cbd5e1" />
			<path d="M-82,0 C-82,-12 -72,-16 -56,-16 L62,-16 C82,-16 96,-8 100,0 C96,8 82,10 62,10 L-60,10 C-76,10 -82,6 -82,0Z" fill="#f8fafc" />
			<path d="M76,-13 C86,-11 94,-6 97,-2 L80,-2Z" fill="#334155" />
			{Array.from({ length: 10 }, (_, i) => (
				<circle key={i} cx={-46 + i * 11} cy={-5} r={2.6} fill="#94a3b8" />
			))}
			<rect x={-74} y={3} width={150} height={3} rx={1.5} style={{ fill: 'rgb(var(--accent))' }} />
			<path d="M-14,2 L-46,34 L-26,34 L18,2Z" fill="#cbd5e1" />
		</g>
	);
}

/* ------------------------------------------------------------------ */
/* Speech bubble                                                       */
/* ------------------------------------------------------------------ */

export function Bubble({ text, visible }: { text: string; visible: boolean }) {
	const w = Math.max(120, Array.from(text).length * 8.4 + 34);
	return (
		<g
			style={{
				opacity: visible ? 1 : 0,
				transform: visible ? 'translateY(0px)' : 'translateY(8px)',
				transition: 'opacity 300ms ease, transform 300ms ease',
			}}
		>
			<rect x={-w / 2 + 6} y={-238} width={w} height={36} rx={18} style={fill('bubble')} />
			<path d="M-2,-203 L10,-203 L0,-190Z" style={fill('bubble')} />
			<text x={6} y={-215} textAnchor="middle" fontFamily="Inter, system-ui, sans-serif" fontWeight={600} fontSize={15} style={fill('bubble-text')}>
				{text}
			</text>
		</g>
	);
}
