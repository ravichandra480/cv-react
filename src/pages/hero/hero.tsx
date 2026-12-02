import me from '../../images/me_1.jpg';
import { gtagEvent } from '../../lib/analytics';
import { profile, stats } from '../../data/profile';
import { ArrowRightIcon, GitHubIcon, LinkedInIcon, MailIcon, MapPinIcon, NpmIcon } from '../../components/icons';

const socials = [
	{ label: 'LinkedIn', href: profile.links.linkedin, Icon: LinkedInIcon },
	{ label: 'GitHub', href: profile.links.github, Icon: GitHubIcon },
	{ label: 'npm', href: profile.links.npm, Icon: NpmIcon },
];

function Hero() {
	return (
		<section id="home" className="pt-28 pb-16 md:pt-40 md:pb-24">
			<div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-16">
				<div className="motion-safe:animate-fade-in-up">
					<p className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white/70 px-3 py-1 text-xs font-medium text-gray-600 dark:border-gray-800 dark:bg-gray-900/60 dark:text-gray-300">
						<span className="relative flex h-2 w-2">
							<span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 motion-safe:animate-ping" />
							<span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
						</span>
						{profile.subtitle}
					</p>

					<h1 className="mt-6 text-[2.6rem] leading-[1.05] sm:text-6xl lg:text-7xl font-bold tracking-[-0.035em] text-gray-950 dark:text-white text-balance">
						{profile.name}
					</h1>

					<p className="mt-4 text-xl sm:text-2xl font-medium tracking-tight text-gray-500 dark:text-gray-400">
						{profile.title} <span className="text-gray-300 dark:text-gray-700">·</span>{' '}
						<span className="text-accent">React, Angular &amp; TypeScript</span>
					</p>

					<p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-gray-600 dark:text-gray-300">{profile.pitch}</p>

					<div className="mt-8 flex flex-wrap items-center gap-3">
						<a
							href={`mailto:${profile.email}`}
							className="group inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white dark:text-gray-950 shadow-lg shadow-accent/20 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-accent/25"
							onClick={() => gtagEvent('hero_cta', { category: 'CTA', label: 'contact', value: `mailto:${profile.email}` })}
						>
							<MailIcon width={18} height={18} />
							Email me
						</a>
						<a
							href="#experience"
							className="group inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white/60 px-5 py-3 text-sm font-semibold text-gray-800 transition-colors hover:border-gray-400 hover:bg-white dark:border-gray-700 dark:bg-gray-900/60 dark:text-gray-200 dark:hover:border-gray-600 dark:hover:bg-gray-900"
							onClick={() => gtagEvent('hero_cta', { category: 'CTA', label: 'experience', value: '#experience' })}
						>
							View experience
							<ArrowRightIcon width={16} height={16} className="transition-transform group-hover:translate-x-0.5" />
						</a>
						<div className="flex items-center gap-1 sm:ml-2">
							{socials.map(({ label, href, Icon }) => (
								<a
									key={label}
									href={href}
									target="_blank"
									rel="noreferrer"
									aria-label={label}
									title={label}
									className="grid h-11 w-11 place-items-center rounded-xl text-gray-500 transition-colors hover:bg-gray-200/60 hover:text-gray-950 dark:text-gray-400 dark:hover:bg-gray-800/60 dark:hover:text-white"
									onClick={() => gtagEvent('contact_link_click', { category: 'Contact', label: label.toLowerCase(), value: href })}
								>
									<Icon />
								</a>
							))}
						</div>
					</div>
				</div>

				<div className="relative mx-auto w-full max-w-[18rem] sm:max-w-sm lg:max-w-none motion-safe:animate-fade-in-up [animation-delay:150ms]">
					<div className="relative overflow-hidden rounded-[2rem] border border-gray-200 bg-gray-100 shadow-2xl shadow-gray-900/10 dark:border-gray-800 dark:bg-gray-900 dark:shadow-black/40">
						<img src={me} alt={`Portrait of ${profile.name}`} className="aspect-[4/5] w-full object-cover object-top" />
						<div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-gray-950/70 to-transparent" />
						<div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-gray-950/55 px-4 py-3 text-white backdrop-blur-md">
							<div className="min-w-0">
								<p className="text-xs text-white/70">Currently</p>
								<p className="truncate text-sm font-semibold">Operations Technology · Morgan Stanley</p>
							</div>
							<span className="hidden sm:flex shrink-0 items-center gap-1 text-xs text-white/80">
								<MapPinIcon width={14} height={14} />
								{profile.location}
							</span>
						</div>
					</div>
				</div>
			</div>

			<dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-gray-200 bg-gray-200 dark:border-gray-800 dark:bg-gray-800 sm:grid-cols-4">
				{stats.map(s => (
					<div key={s.label} className="bg-gray-50 px-5 py-6 dark:bg-gray-950">
						<dt className="text-sm text-gray-500 dark:text-gray-400">{s.label}</dt>
						<dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-950 dark:text-white">{s.value}</dd>
					</div>
				))}
			</dl>
		</section>
	);
}

export default Hero;
