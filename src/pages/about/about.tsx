import Section from '../../components/section/section';
import { focusIcons } from '../../components/icons';
import { about, focusAreas } from '../../data/profile';

function About() {
	return (
		<Section id="about" index="01" eyebrow="About" title="Building frontend platforms that teams can scale on.">
			<div className="space-y-5 text-lg leading-relaxed text-gray-700 dark:text-gray-300">
				{about.map((p, i) => (
					<p key={i}>{p}</p>
				))}
			</div>

			<h3 className="mt-12 mb-5 font-mono text-xs uppercase tracking-[0.18em] text-gray-500 dark:text-gray-400">What I focus on</h3>
			<ul className="grid gap-3 sm:grid-cols-2">
				{focusAreas.map(({ icon, title, body }) => {
					const Icon = focusIcons[icon];
					return (
						<li
							key={title}
							className="group rounded-2xl border border-gray-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-lg hover:shadow-gray-900/5 dark:border-gray-800 dark:bg-gray-900/50 dark:hover:border-accent/40 dark:hover:shadow-black/30"
						>
							<span className="grid h-10 w-10 place-items-center rounded-xl bg-accent/10 text-accent transition-colors group-hover:bg-accent group-hover:text-white dark:group-hover:text-gray-950">
								<Icon />
							</span>
							<p className="mt-4 font-semibold text-gray-950 dark:text-white">{title}</p>
							<p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-gray-400">{body}</p>
						</li>
					);
				})}
			</ul>
		</Section>
	);
}

export default About;
