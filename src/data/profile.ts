export const profile = {
	name: 'Ravi Chandra Ravulapati',
	initials: 'RC',
	title: 'Lead UI Engineer',
	subtitle: 'Vice President at Morgan Stanley',
	location: 'London, UK',
	email: 'rc.ravulapati@gmail.com',
	pitch:
		'I design and ship scalable, accessible frontend platforms for regulated financial environments — from design systems and Nx monorepos to micro front-ends and the testing strategy that keeps them shippable.',
	links: {
		linkedin: 'https://www.linkedin.com/in/ravichandrar/',
		github: 'https://github.com/ravichandra480',
		npm: 'https://www.npmjs.com/~ravichandrar',
	},
};

export const stats = [
	{ value: '15+', label: 'Years in frontend' },
	{ value: '3', label: 'Companies' },
	{ value: 'VP', label: 'Morgan Stanley' },
	{ value: 'WCAG', label: 'Accessibility-first' },
];

export const about = [
	"I'm a hands-on Lead UI Engineer and Vice President at Morgan Stanley with 15+ years of experience designing and delivering web applications in React, Angular and TypeScript.",
	'I own frontend architecture end to end — design systems, shared UI frameworks, monorepo tooling and automated testing — and I care about making large teams faster without lowering the bar on quality or accessibility.',
];

export type FocusIcon = 'architecture' | 'design' | 'testing' | 'a11y' | 'ai' | 'lead';

export const focusAreas: { icon: FocusIcon; title: string; body: string }[] = [
	{ icon: 'architecture', title: 'Frontend architecture', body: 'Nx monorepos, micro front-ends and containerised web platforms.' },
	{ icon: 'design', title: 'Design systems', body: 'Reusable UI frameworks adopted as the default foundation across teams.' },
	{ icon: 'testing', title: 'Testing strategy', body: 'Playwright, Vitest and Cypress woven into CI from day one.' },
	{ icon: 'a11y', title: 'Accessibility', body: 'WCAG 2.1 AA, semantic HTML and ARIA as a baseline, not an afterthought.' },
	{ icon: 'ai', title: 'AI-assisted delivery', body: 'Agent-based tooling and spec-driven workflows that speed up teams.' },
	{ icon: 'lead', title: 'Technical leadership', body: 'Mentoring, code review culture and architecture ownership.' },
];

export interface Role {
	title: string;
	period: string;
	location: string;
	highlights: string[];
	tech: string[];
}

export interface Company {
	name: string;
	short: string;
	url: string;
	current?: boolean;
	roles: Role[];
}

export const experience: Company[] = [
	{
		name: 'Morgan Stanley',
		short: 'MS',
		url: 'https://www.morganstanley.com/',
		current: true,
		roles: [
			{
				title: 'Lead UI Engineer / Vice President',
				period: 'Oct 2022 – Present',
				location: 'London, UK',
				highlights: [
					'Led frontend architecture across Operations Technology, standardising React and Angular patterns.',
					'Owned and scaled an Nx-based monorepo, improving build performance and cross-team collaboration.',
					'Led a containerised web platform supporting a micro front-end architecture.',
					'Designed and delivered reusable UI frameworks adopted as the default frontend foundation.',
					'Established the frontend testing strategy using Playwright, Vitest and Cypress.',
					'Configured agent-based AI tooling to accelerate development.',
				],
				tech: ['React', 'Angular', 'TypeScript', 'Nx', 'Playwright', 'Vitest', 'Cypress', 'Vite', 'Java', 'Spring'],
			},
		],
	},
	{
		name: 'Featurespace',
		short: 'FS',
		url: 'https://www.featurespace.com/',
		roles: [
			{
				title: 'Senior Engineer 2',
				period: 'Aug 2021 – Nov 2022',
				location: 'London, UK',
				highlights: [
					'Built features for the ARIC™ Risk Hub behavioural analytics platform.',
					'Migrated reporting from Tableau to Apache Superset and designed its plug-in architecture.',
					'Contributed to moving the platform to a cloud-native architecture.',
					'Kept the product aligned with WAI WCAG 2.0 accessibility standards.',
				],
				tech: ['Elm', 'TypeScript', 'JavaScript', 'React', 'Java'],
			},
		],
	},
	{
		name: 'Tata Consultancy Services',
		short: 'TCS',
		url: 'https://www.tcs.com/',
		roles: [
			{
				title: 'Senior Developer — EBRD',
				period: 'Jul 2018 – Aug 2021',
				location: 'London, UK',
				highlights: [
					'Developed cloud-native web applications for the European Bank for Reconstruction and Development.',
					'Built a reusable UI library enabling faster delivery through repeatable components.',
					'Optimised performance across frontend, backend and server configuration.',
				],
				tech: ['Angular', 'TypeScript', 'Java/J2EE', 'Azure'],
			},
			{
				title: 'Developer — Internal IT',
				period: 'Dec 2016 – Jun 2018',
				location: 'Chennai, India',
				highlights: [
					'Built the Platform for Operations & Delivery (PoD).',
					'Created reusable components using AngularJS MVC.',
				],
				tech: ['AngularJS', 'Java/J2EE', 'PL/SQL'],
			},
			{
				title: 'Developer — TalkTalk',
				period: 'Sep 2015 – Dec 2016',
				location: 'London, UK',
				highlights: [
					'Built cloud-native sales and billing web applications.',
					'Ensured adherence to WAI WCAG 2.0 accessibility standards.',
				],
				tech: ['AngularJS', 'AWS'],
			},
			{
				title: 'Developer — Internal IT',
				period: 'Mar 2011 – Aug 2015',
				location: 'Chennai, India',
				highlights: [
					'Delivered the Platform for Operations & Delivery using social, mobility and big-data tooling.',
					'Standards-compliant web development with an accessibility focus.',
				],
				tech: ['AngularJS', 'Java/J2EE', 'PL/SQL'],
			},
		],
	},
];

export const education = {
	degree: 'B.Tech, Electronics & Communication Engineering',
	school: 'Gudlavalleru Engineering College (JNTU Kakinada)',
	period: '2005 – 2009',
};

export const skillGroups: { title: string; skills: string[]; highlight?: boolean }[] = [
	{ title: 'Core frontend', skills: ['React', 'Angular', 'TypeScript', 'JavaScript (ES6+)', 'Next.js', 'RxJS', 'HTML5', 'CSS3'] },
	{ title: 'AI-powered development', highlight: true, skills: ['AI Agents', 'LLM Integration', 'RAG Pipelines', 'Spec-driven Development', 'Prompt Engineering', 'GitHub Copilot'] },
	{ title: 'Testing & quality', skills: ['Playwright', 'Cypress', 'Vitest', 'TDD', 'Cross-browser Testing', 'Performance'] },
	{ title: 'Architecture & tooling', skills: ['Nx Monorepo', 'Micro Front-ends', 'Vite', 'CI/CD', 'Docker', 'Git'] },
	{ title: 'Accessibility', skills: ['WCAG 2.1 AA', 'ARIA', 'Semantic HTML', 'Accessible UI'] },
	{ title: 'Backend integration', skills: ['REST APIs', 'Node.js', 'Java', 'Spring', 'DB2'] },
	{ title: 'Leadership', skills: ['Technical Mentorship', 'Code Reviews', 'Architecture Ownership', 'Agile Delivery'] },
];

/* ---------- Career journey (animated scene) ---------- */

export type Outfit = 'student' | 'graduate' | 'developer' | 'senior' | 'lead';
export type Country = 'in' | 'uk';
/** Each scene is drawn to resemble the real place (see journey-art.tsx). */
export type SceneKind = 'gec-campus' | 'gec-gate' | 'tcs-siruseri' | 'westminster' | 'exchange-square' | 'science-park' | 'canary-wharf';

export interface JourneyStop {
	/** World x-coordinate of the stop in the SVG scene. */
	x: number;
	/** How the character arrives at this stop. */
	via: 'walk' | 'fly';
	/** [longitude, latitude] of the actual site — used by the globe and Google views. */
	coords: [number, number];
	year: string;
	title: string;
	org: string;
	place: string;
	country: Country;
	outfit: Outfit;
	scene: SceneKind;
	bubble: string;
	note: string;
}

export const journey: JourneyStop[] = [
	{
		coords: [81.0432266, 16.3514728], x: 600, via: 'walk', year: '2005', title: 'Engineering student', org: 'Gudlavalleru Engineering College',
		place: 'Andhra Pradesh, India', country: 'in', outfit: 'student', scene: 'gec-campus', bubble: 'Studying ECE 📚',
		note: 'Four years of Electronics & Communication Engineering — and a first taste of writing code.',
	},
	{
		coords: [81.0432266, 16.3514728], x: 1500, via: 'walk', year: '2009', title: 'Graduated — B.Tech, ECE', org: 'JNTU Kakinada',
		place: 'Andhra Pradesh, India', country: 'in', outfit: 'graduate', scene: 'gec-gate', bubble: 'Graduated! 🎓',
		note: 'Degree done. Time to start building real things.',
	},
	{
		coords: [80.2177253, 12.8295316], x: 2600, via: 'walk', year: '2011', title: 'Developer', org: 'Tata Consultancy Services',
		place: 'Chennai, India', country: 'in', outfit: 'developer', scene: 'tcs-siruseri', bubble: 'First job! 💻',
		note: 'Standards-compliant, accessible web platforms for internal operations.',
	},
	{
		coords: [-0.1246, 51.5007], x: 4400, via: 'fly', year: '2015', title: 'Developer — TalkTalk', org: 'Tata Consultancy Services',
		place: 'London, UK', country: 'uk', outfit: 'developer', scene: 'westminster', bubble: 'Hello, London! 👋',
		note: 'First move to the UK — cloud-native sales & billing apps on AWS.',
	},
	{
		coords: [80.2177253, 12.8295316], x: 6200, via: 'fly', year: '2016', title: 'Developer — Internal IT', org: 'Tata Consultancy Services',
		place: 'Chennai, India', country: 'in', outfit: 'developer', scene: 'tcs-siruseri', bubble: 'Back in Chennai',
		note: 'Reusable AngularJS components for the Platform for Operations & Delivery.',
	},
	{
		coords: [-0.0809, 51.5195], x: 8000, via: 'fly', year: '2018', title: 'Senior Developer — EBRD', org: 'Tata Consultancy Services',
		place: 'London, UK', country: 'uk', outfit: 'senior', scene: 'exchange-square', bubble: 'London, for good',
		note: 'Cloud-native apps and a reusable UI library for the European Bank.',
	},
	{
		coords: [0.148017, 52.233112], x: 9150, via: 'walk', year: '2021', title: 'Senior Engineer 2', org: 'Featurespace',
		place: 'Cambridge, UK', country: 'uk', outfit: 'senior', scene: 'science-park', bubble: 'Risk analytics 📈',
		note: 'ARIC™ Risk Hub — behavioural analytics, Superset plug-ins, cloud-native.',
	},
	{
		coords: [-0.0221434, 51.5029464], x: 10300, via: 'walk', year: '2022', title: 'Lead UI Engineer · VP', org: 'Morgan Stanley',
		place: 'London, UK', country: 'uk', outfit: 'lead', scene: 'canary-wharf', bubble: 'Leading UI 🚀',
		note: 'Frontend architecture, Nx monorepo, micro front-ends and AI tooling.',
	},
];
