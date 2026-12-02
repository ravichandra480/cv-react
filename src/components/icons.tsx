import { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement>;

const base = (props: P) => ({
	width: 20,
	height: 20,
	viewBox: '0 0 24 24',
	fill: 'none',
	stroke: 'currentColor',
	strokeWidth: 1.75,
	strokeLinecap: 'round' as const,
	strokeLinejoin: 'round' as const,
	'aria-hidden': true,
	...props,
});

export const LinkedInIcon = (p: P) => (
	<svg {...base(p)}>
		<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
		<rect x="2" y="9" width="4" height="12" />
		<circle cx="4" cy="4" r="2" />
	</svg>
);

export const GitHubIcon = (p: P) => (
	<svg {...base(p)}>
		<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
	</svg>
);

export const NpmIcon = (p: P) => (
	<svg {...base(p)}>
		<rect x="2" y="7" width="20" height="10" rx="1" />
		<path d="M6 15v-6h3v6M12 17v-8h3v4h-3M18 15v-6h-1" />
	</svg>
);

export const MailIcon = (p: P) => (
	<svg {...base(p)}>
		<rect x="3" y="5" width="18" height="14" rx="2" />
		<path d="m3 7 9 6 9-6" />
	</svg>
);

export const MapPinIcon = (p: P) => (
	<svg {...base(p)}>
		<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
		<circle cx="12" cy="9.5" r="2.5" />
	</svg>
);

export const ArrowRightIcon = (p: P) => (
	<svg {...base(p)}>
		<path d="M5 12h14M13 6l6 6-6 6" />
	</svg>
);

export const ArrowUpRightIcon = (p: P) => (
	<svg {...base(p)}>
		<path d="M7 17 17 7M8 7h9v9" />
	</svg>
);

export const CopyIcon = (p: P) => (
	<svg {...base(p)}>
		<rect x="9" y="9" width="12" height="12" rx="2" />
		<path d="M5 15V5a2 2 0 0 1 2-2h10" />
	</svg>
);

export const CheckIcon = (p: P) => (
	<svg {...base(p)}>
		<path d="m5 12 5 5 9-10" />
	</svg>
);

export const SunIcon = (p: P) => (
	<svg {...base(p)}>
		<circle cx="12" cy="12" r="4" />
		<path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
	</svg>
);

export const MoonIcon = (p: P) => (
	<svg {...base(p)}>
		<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
	</svg>
);

export const MenuIcon = (p: P) => (
	<svg {...base(p)}>
		<path d="M4 7h16M4 12h16M4 17h16" />
	</svg>
);

export const CloseIcon = (p: P) => (
	<svg {...base(p)}>
		<path d="M6 6l12 12M18 6 6 18" />
	</svg>
);

export const ChevronDownIcon = (p: P) => (
	<svg {...base(p)}>
		<path d="m6 9 6 6 6-6" />
	</svg>
);

export const GraduationIcon = (p: P) => (
	<svg {...base(p)}>
		<path d="M22 10 12 5 2 10l10 5 10-5z" />
		<path d="M6 12v5c3 2 9 2 12 0v-5" />
	</svg>
);

/* Focus-area icons */
export const focusIcons = {
	architecture: (p: P) => (
		<svg {...base(p)}>
			<rect x="3" y="3" width="7" height="7" rx="1.5" />
			<rect x="14" y="3" width="7" height="7" rx="1.5" />
			<rect x="3" y="14" width="7" height="7" rx="1.5" />
			<path d="M17.5 14v7M14 17.5h7" />
		</svg>
	),
	design: (p: P) => (
		<svg {...base(p)}>
			<path d="M12 3 3 8l9 5 9-5-9-5z" />
			<path d="m3 13 9 5 9-5" />
		</svg>
	),
	testing: (p: P) => (
		<svg {...base(p)}>
			<path d="M9 12l2 2 4-4" />
			<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
		</svg>
	),
	a11y: (p: P) => (
		<svg {...base(p)}>
			<circle cx="12" cy="4.5" r="1.5" />
			<path d="M5 8l7 1.5L19 8M12 9.5V14m0 0-3 6m3-6 3 6" />
		</svg>
	),
	ai: (p: P) => (
		<svg {...base(p)}>
			<path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
			<path d="M12 7.5 13.4 10.6 16.5 12l-3.1 1.4L12 16.5l-1.4-3.1L7.5 12l3.1-1.4L12 7.5z" />
		</svg>
	),
	lead: (p: P) => (
		<svg {...base(p)}>
			<circle cx="9" cy="8" r="3" />
			<path d="M3 20a6 6 0 0 1 12 0" />
			<path d="M16 4.5a3 3 0 0 1 0 6M21 20a6 6 0 0 0-3.5-5.5" />
		</svg>
	),
};
