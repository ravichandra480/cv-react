import { ReactNode, useEffect, useRef } from 'react';

/** Adds `is-visible` once the element scrolls into view (CSS handles reduced motion). */
export function useReveal<T extends HTMLElement>() {
	const ref = useRef<T>(null);
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		if (!('IntersectionObserver' in window)) {
			el.classList.add('is-visible');
			return;
		}
		const io = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					el.classList.add('is-visible');
					io.disconnect();
				}
			},
			{ rootMargin: '0px 0px -10% 0px' },
		);
		io.observe(el);
		return () => io.disconnect();
	}, []);
	return ref;
}

interface Props {
	id: string;
	index: string;
	eyebrow: string;
	title: ReactNode;
	intro?: ReactNode;
	children: ReactNode;
}

/** Two-column editorial section: sticky heading on the left, content on the right. */
function Section({ id, index, eyebrow, title, intro, children }: Props) {
	const ref = useReveal<HTMLDivElement>();
	return (
		<section id={id} aria-labelledby={`${id}-title`} className="py-16 md:py-24 border-t border-gray-200/70 dark:border-gray-800/70">
			<div ref={ref} className="reveal grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
				<header className="lg:sticky lg:top-28 lg:self-start">
					<p className="font-mono text-xs tracking-wide text-gray-500 dark:text-gray-400">
						<span className="text-accent">{index}</span>
						<span className="mx-2 text-gray-300 dark:text-gray-700">/</span>
						{eyebrow}
					</p>
					<h2 id={`${id}-title`} className="mt-3 text-3xl md:text-4xl font-semibold tracking-tight text-gray-950 dark:text-white text-balance">
						{title}
					</h2>
					{intro && <p className="mt-4 text-gray-600 dark:text-gray-400 leading-relaxed max-w-sm">{intro}</p>}
				</header>
				<div className="min-w-0">{children}</div>
			</div>
		</section>
	);
}

export default Section;
