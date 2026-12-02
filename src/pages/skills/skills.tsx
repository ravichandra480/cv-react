import Section from '../../components/section/section';
import { skillGroups } from '../../data/profile';

function Skills() {
	return (
		<Section
			id="skills"
			index="04"
			eyebrow="Skills"
			title="The toolkit."
			intro="Deep in the frontend, comfortable across the stack, and increasingly AI-native in how I build."
		>
			<dl className="divide-y divide-gray-200 overflow-hidden rounded-2xl border border-gray-200 bg-white dark:divide-gray-800 dark:border-gray-800 dark:bg-gray-900/50">
				{skillGroups.map(group => (
					<div key={group.title} className="grid gap-3 p-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6 sm:p-6">
						<dt className="flex items-center gap-2 text-sm font-semibold text-gray-950 dark:text-white sm:pt-1">
							{group.title}
							{group.highlight && <span className="rounded-full bg-accent/10 px-1.5 py-px text-[10px] font-medium uppercase tracking-wide text-accent">New</span>}
						</dt>
						<dd>
							<ul className="flex flex-wrap gap-2">
								{group.skills.map(skill => (
									<li
										key={skill}
										className={`rounded-lg border px-2.5 py-1 text-sm transition-colors ${
											group.highlight
												? 'border-accent/30 bg-accent/5 text-gray-800 dark:text-gray-100'
												: 'border-gray-200 bg-gray-50 text-gray-700 hover:border-gray-300 dark:border-gray-800 dark:bg-gray-950/40 dark:text-gray-300 dark:hover:border-gray-700'
										}`}
									>
										{skill}
									</li>
								))}
							</ul>
						</dd>
					</div>
				))}
			</dl>
		</Section>
	);
}

export default Skills;
