import { useState } from 'react';
import Section from '../../components/section/section';
import { ArrowUpRightIcon, ChevronDownIcon, GraduationIcon } from '../../components/icons';
import { gtagEvent } from '../../lib/analytics';
import { experience, education, Role } from '../../data/profile';

/** Number of roles shown before the "earlier roles" toggle kicks in. */
const VISIBLE_ROLES = 1;

function RoleItem({ role, compact }: { role: Role; compact?: boolean }) {
	return (
		<li className="relative pl-6">
			<span aria-hidden className="absolute left-0 top-2 h-2.5 w-2.5 -translate-x-1/2 rounded-full border-2 border-gray-50 bg-gray-300 dark:border-gray-950 dark:bg-gray-600" />
			<div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
				<h4 className={`font-semibold text-gray-950 dark:text-white ${compact ? 'text-base' : 'text-lg'}`}>{role.title}</h4>
				<p className="font-mono text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">{role.period}</p>
			</div>
			<p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">{role.location}</p>
			<ul className="mt-3 space-y-2">
				{role.highlights.map(h => (
					<li key={h} className="flex gap-3 text-[15px] leading-relaxed text-gray-700 dark:text-gray-300">
						<span aria-hidden className="mt-[0.6rem] h-1 w-1 shrink-0 rounded-full bg-accent" />
						{h}
					</li>
				))}
			</ul>
			<ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
				{role.tech.map(t => (
					<li key={t} className="rounded-md bg-gray-100 px-2 py-0.5 font-mono text-[11px] text-gray-600 dark:bg-gray-800/80 dark:text-gray-300">
						{t}
					</li>
				))}
			</ul>
		</li>
	);
}

function Experience() {
	const [showEarlier, setShowEarlier] = useState(false);

	return (
		<Section
			id="experience"
			index="03"
			eyebrow="Experience"
			title="15 years shipping UI for finance and enterprise."
			intro="From AngularJS platforms in 2011 to leading frontend architecture at Morgan Stanley today."
		>
			<ol className="space-y-6">
				{experience.map(company => {
					const multiple = company.roles.length > 1;
					const visible = multiple && !showEarlier ? company.roles.slice(0, VISIBLE_ROLES) : company.roles;
					const hidden = company.roles.length - VISIBLE_ROLES;
					const first = company.roles[company.roles.length - 1].period.split(' – ')[0];
					const last = company.roles[0].period.split(' – ')[1];

					return (
						<li
							key={company.name}
							className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7 dark:border-gray-800 dark:bg-gray-900/50"
						>
							<div className="flex items-start gap-4">
								<span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gray-950 text-xs font-bold tracking-tight text-white dark:bg-white dark:text-gray-950">
									{company.short}
								</span>
								<div className="min-w-0 flex-1">
									<div className="flex flex-wrap items-center gap-2">
										<h3 className="text-xl font-semibold tracking-tight text-gray-950 dark:text-white">
											<a
												href={company.url}
												target="_blank"
												rel="noreferrer"
												className="group inline-flex items-center gap-1 hover:text-accent"
												onClick={() => gtagEvent('experience_company_click', { category: 'Experience', label: company.name, value: company.url })}
											>
												{company.name}
												<ArrowUpRightIcon width={16} height={16} className="opacity-40 transition-all group-hover:opacity-100 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
											</a>
										</h3>
										{company.current && (
											<span className="rounded-full bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent">Current</span>
										)}
									</div>
									<p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
										{multiple ? `${company.roles.length} roles · ${first} – ${last}` : company.roles[0].period}
									</p>
								</div>
							</div>

							<ol className="mt-6 ml-1.5 space-y-8 border-l border-gray-200 dark:border-gray-800">
								{visible.map(role => (
									<RoleItem key={role.title + role.period} role={role} compact={multiple} />
								))}
							</ol>

							{multiple && hidden > 0 && (
								<button
									type="button"
									aria-expanded={showEarlier}
									className="mt-6 inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-950 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
									onClick={() => {
										setShowEarlier(s => !s);
										gtagEvent('experience_toggle', { category: 'Experience', label: company.name, value: showEarlier ? 'collapse' : 'expand' });
									}}
								>
									{showEarlier ? 'Show less' : `Show ${hidden} earlier roles`}
									<ChevronDownIcon width={16} height={16} className={`transition-transform ${showEarlier ? 'rotate-180' : ''}`} />
								</button>
							)}
						</li>
					);
				})}
			</ol>

			<div className="mt-6 flex items-start gap-4 rounded-2xl border border-dashed border-gray-300 p-5 sm:p-7 dark:border-gray-700">
				<span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
					<GraduationIcon />
				</span>
				<div>
					<p className="font-mono text-xs uppercase tracking-[0.18em] text-gray-500 dark:text-gray-400">Education</p>
					<h3 className="mt-1 font-semibold text-gray-950 dark:text-white">{education.degree}</h3>
					<p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
						{education.school} · {education.period}
					</p>
				</div>
			</div>
		</Section>
	);
}

export default Experience;
