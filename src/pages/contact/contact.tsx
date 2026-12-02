import { useState } from 'react';
import { useReveal } from '../../components/section/section';
import { gtagEvent } from '../../lib/analytics';
import { profile } from '../../data/profile';
import { ArrowUpRightIcon, CheckIcon, CopyIcon, GitHubIcon, LinkedInIcon, MailIcon, NpmIcon } from '../../components/icons';

const links = [
	{ label: 'LinkedIn', handle: 'in/ravichandrar', href: profile.links.linkedin, Icon: LinkedInIcon },
	{ label: 'GitHub', handle: 'ravichandra480', href: profile.links.github, Icon: GitHubIcon },
	{ label: 'npm', handle: '~ravichandrar', href: profile.links.npm, Icon: NpmIcon },
];

function Contact() {
	const ref = useReveal<HTMLDivElement>();
	const [copied, setCopied] = useState(false);

	const copyEmail = async () => {
		try {
			await navigator.clipboard.writeText(profile.email);
			setCopied(true);
			setTimeout(() => setCopied(false), 2000);
			gtagEvent('contact_email_copy', { category: 'Contact', label: 'copy email' });
		} catch {
			window.location.href = `mailto:${profile.email}`;
		}
	};

	return (
		<section id="contact" aria-labelledby="contact-title" className="py-16 md:py-24 border-t border-gray-200/70 dark:border-gray-800/70">
			<div
				ref={ref}
				className="reveal relative overflow-hidden rounded-[2rem] bg-gray-950 px-6 py-12 text-white sm:px-12 sm:py-16 dark:bg-gray-900 dark:ring-1 dark:ring-gray-800"
			>
				<div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-accent/30 blur-[100px]" />
				<div aria-hidden className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-accent/10 blur-[90px]" />

				<div className="relative grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-end">
					<div>
						<p className="font-mono text-xs tracking-wide text-white/60">
							<span className="text-accent">05</span>
							<span className="mx-2 text-white/30">/</span>
							Contact
						</p>
						<h2 id="contact-title" className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl text-balance">
							Let's talk frontend architecture.
						</h2>
						<p className="mt-4 max-w-lg text-lg leading-relaxed text-white/70">
							Design systems, monorepos, testing strategy or AI-assisted delivery — I'm always happy to compare notes.
						</p>

						<div className="mt-8 flex flex-wrap items-center gap-3">
							<a
								href={`mailto:${profile.email}`}
								className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-gray-950 transition-all hover:-translate-y-0.5 hover:bg-gray-100"
								onClick={() => gtagEvent('contact_email_click', { category: 'Contact', label: 'contact email', value: `mailto:${profile.email}` })}
							>
								<MailIcon width={18} height={18} />
								{profile.email}
							</a>
							<button
								type="button"
								onClick={copyEmail}
								className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-sm font-medium text-white/90 transition-colors hover:border-white/40 hover:bg-white/5"
							>
								{copied ? <CheckIcon width={16} height={16} className="text-accent" /> : <CopyIcon width={16} height={16} />}
								<span aria-live="polite">{copied ? 'Copied' : 'Copy email'}</span>
							</button>
						</div>
					</div>

					<ul className="grid gap-2">
						{links.map(({ label, handle, href, Icon }) => (
							<li key={label}>
								<a
									href={href}
									target="_blank"
									rel="noreferrer"
									className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5 transition-colors hover:border-white/25 hover:bg-white/[0.07]"
									onClick={() => gtagEvent('contact_link_click', { category: 'Contact', label: label.toLowerCase(), value: href })}
								>
									<span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-white">
										<Icon />
									</span>
									<span className="min-w-0 flex-1">
										<span className="block text-sm font-semibold">{label}</span>
										<span className="block truncate font-mono text-xs text-white/50">{handle}</span>
									</span>
									<ArrowUpRightIcon width={18} height={18} className="text-white/40 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
								</a>
							</li>
						))}
					</ul>
				</div>
			</div>
		</section>
	);
}

export default Contact;
