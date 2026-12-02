/**
 * Orthographic globe for the flight transitions. Loaded lazily (d3-geo + country
 * outlines, with India per the Survey of India official boundary) so it doesn't weigh on the initial page load.
 * `draw` writes straight to SVG elements; nothing here touches React.
 */
import { geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import type { Feature, FeatureCollection } from 'geojson';
// India drawn as per the Government of India's official map (Survey of India) — see ./data/README.md.
import world from './data/countries-india-official.json';

export type LonLat = [number, number];

export interface GlobeEls {
	glow: SVGCircleElement | null;
	sphere: SVGPathElement | null;
	graticule: SVGPathElement | null;
	land: SVGPathElement | null;
	from: SVGPathElement | null;
	to: SVGPathElement | null;
	route: SVGPathElement | null;
	done: SVGPathElement | null;
	light: SVGCircleElement | null;
	markerFrom: SVGGElement | null;
	markerTo: SVGGElement | null;
	plane: SVGGElement | null;
}

export interface GlobeFrame {
	cx: number;
	cy: number;
	r: number;
	/** Point of the globe that faces the viewer. */
	center: LonLat;
	from: LonLat;
	to: LonLat;
	/** Flight progress along the great circle, 0–1. */
	u: number;
	clip: [[number, number], [number, number]];
}

const COUNTRY_IDS: Record<string, string> = { in: '356', uk: '826' };

export function createGlobe() {
	const topo = world as unknown as Topology<{ countries: GeometryCollection }>;
	const countries = feature(topo, topo.objects.countries) as FeatureCollection;
	const byId = (id: string) => countries.features.find(f => String(f.id) === id) as Feature | undefined;
	const graticule = geoGraticule10();
	const projection = geoOrthographic().clipAngle(90).precision(0.4);
	const path = geoPath(projection);

	const setD = (el: SVGPathElement | null, d: string | null) => el?.setAttribute('d', d ?? '');
	const setCircle = (el: SVGCircleElement | null, cx: number, cy: number, r: number) => {
		if (!el) return;
		el.setAttribute('cx', cx.toFixed(1));
		el.setAttribute('cy', cy.toFixed(1));
		el.setAttribute('r', r.toFixed(1));
	};

	function placeMarker(el: SVGGElement | null, coord: LonLat, center: LonLat) {
		if (!el) return;
		const p = projection(coord);
		const visible = geoDistance(coord, center) < Math.PI / 2 - 0.08;
		if (!p || !visible) {
			el.style.opacity = '0';
			return;
		}
		el.style.opacity = '1';
		el.setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`);
	}

	return {
		countryFeature: (country: string) => byId(COUNTRY_IDS[country]),

		draw(els: GlobeEls, f: GlobeFrame, fromCountry: string, toCountry: string) {
			projection
				.scale(f.r)
				.translate([f.cx, f.cy])
				.rotate([-f.center[0], -f.center[1], 0])
				.clipExtent(f.clip);

			setCircle(els.glow, f.cx, f.cy, f.r * 1.18);
			setCircle(els.light, f.cx, f.cy, f.r);
			setD(els.sphere, path({ type: 'Sphere' }));
			setD(els.graticule, path(graticule));
			setD(els.land, path(countries));
			const a = byId(COUNTRY_IDS[fromCountry]);
			const b = byId(COUNTRY_IDS[toCountry]);
			setD(els.from, a ? path(a) : '');
			setD(els.to, b ? path(b) : '');

			const interp = geoInterpolate(f.from, f.to);
			setD(els.route, path({ type: 'LineString', coordinates: [f.from, f.to] }));
			const here = interp(f.u) as LonLat;
			setD(els.done, f.u > 0.002 ? path({ type: 'LineString', coordinates: [f.from, here] }) : '');

			placeMarker(els.markerFrom, f.from, f.center);
			placeMarker(els.markerTo, f.to, f.center);

			if (els.plane) {
				const p = projection(here);
				const ahead = projection(interp(Math.min(1, f.u + 0.02)) as LonLat);
				const behind = projection(interp(Math.max(0, f.u - 0.02)) as LonLat);
				if (p && ahead && behind) {
					const heading = (Math.atan2(ahead[1] - behind[1], ahead[0] - behind[0]) * 180) / Math.PI + 90;
					const size = Math.min(1.6, Math.max(0.9, f.r / 220));
					els.plane.setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) rotate(${heading.toFixed(1)}) scale(${size.toFixed(2)})`);
				}
			}
		},
	};
}

export type Globe = ReturnType<typeof createGlobe>;

/** Great-circle distance in km. */
export const distanceKm = (a: LonLat, b: LonLat) => Math.round((geoDistance(a, b) * 6371) / 50) * 50;
