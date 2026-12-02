import { useState, useEffect } from 'react';
import { gtagEvent } from '../../lib/analytics';
import { profile } from '../../data/profile';
import { SunIcon, MoonIcon, MenuIcon, CloseIcon } from '../icons';

const navItems = [
	{ label: 'About', href: '#about' },
	{ label: 'Journey', href: '#journey' },
	{ label: 'Experience', href: '#experience' },
	{ label: 'Skills', href: '#skills' },
	{ label: 'Contact', href: '#contact' },
];

/** Highlights the nav item for the section currently in view. */
function useActiveSection(ids: string[]) {
	const [active, setActive] = useState<string | null>(null);
	useEffect(() => {
		if (!('IntersectionObserver' in window)) return;
		const io = new IntersectionObserver(
			entries => {
				entries.forEach(e => {
					if (e.isIntersecting) setActive(e.target.id);
				});
			},
			{ rootMargin: '-45% 0px -50% 0px' },
		);
		ids.forEach(id => {
			const el = document.getElementById(id);
			if (el) io.observe(el);
		});
		return () => io.disconnect();
	}, [ids]);
	return active;
}

const sectionIds = ['home', ...navItems.map(n => n.href.slice(1))];

function Header({ isDark, onToggleTheme }: { isDark: boolean; onToggleTheme: () => void }) {
	const [scrolled, setScrolled] = useState(false);
	const [menuOpen, setMenuOpen] = useState(false);
	const active = useActiveSection(sectionIds);

	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 24);
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	}, []);

	useEffect(() => {
		if (!menuOpen) return;
		const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	}, [menuOpen]);

	const solid = scrolled || menuOpen;

	return (
		<header
			className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
				solid
					? 'bg-gray-50/80 dark:bg-gray-950/75 backdrop-blur-xl border-b border-gray-200/70 dark:border-gray-800/70'
					: 'border-b border-transparent'
			}`}
		>
			<div className="max-w-page mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
				<a
					href="#home"
					className="group flex items-center gap-3 no-underline"
					onClick={() => gtagEvent('nav_click', { category: 'Navigation', label: 'home logo', value: '#home' })}
				>
					<span className="grid h-9 w-9 place-items-center rounded-xl bg-gray-950 text-white dark:bg-white dark:text-gray-950 text-sm font-bold tracking-tight transition-transform group-hover:-rotate-6">
						{profile.initials}
					</span>
					<span className={`hidden sm:block text-sm font-semibold text-gray-950 dark:text-white transition-opacity duration-300 ${scrolled ? 'opacity-100' : 'opacity-0'}`}>
						{profile.name}
					</span>
				</a>

				<div className="flex items-center gap-1">
					<nav aria-label="Primary" className="hidden md:flex items-center gap-1 mr-2">
						{navItems.map(item => {
							const isActive = active === item.href.slice(1);
							return (
								<a
									key={item.href}
									href={item.href}
									aria-current={isActive ? 'true' : undefined}
									className={`relative rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
										isActive
											? 'text-gray-950 dark:text-white'
											: 'text-gray-500 hover:text-gray-950 dark:text-gray-400 dark:hover:text-white'
									}`}
									onClick={() => gtagEvent('nav_click', { category: 'Navigation', label: item.label, value: item.href })}
								>
									{item.label}
									<span
										aria-hidden
										className={`absolute inset-x-3 -bottom-px h-px bg-accent transition-transform duration-300 origin-left ${isActive ? 'scale-x-100' : 'scale-x-0'}`}
									/>
								</a>
							);
						})}
					</nav>

					<button
						type="button"
						className="grid h-9 w-9 place-items-center rounded-lg text-gray-500 hover:text-gray-950 hover:bg-gray-200/60 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800/60 transition-colors"
						onClick={() => {
							onToggleTheme();
							gtagEvent('toggle_theme', { category: 'Interaction', label: isDark ? 'switch-to-light' : 'switch-to-dark' });
						}}
						aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
						title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
					>
						{isDark ? <SunIcon width={18} height={18} /> : <MoonIcon width={18} height={18} />}
					</button>

					<a
						href="#contact"
						className="hidden md:inline-flex ml-1 items-center rounded-lg bg-gray-950 px-3.5 py-2 text-sm font-medium text-white hover:bg-gray-800 dark:bg-white dark:text-gray-950 dark:hover:bg-gray-200 transition-colors"
						onClick={() => gtagEvent('hero_cta', { category: 'CTA', label: 'header contact', value: '#contact' })}
					>
						Get in touch
					</a>

					<button
						type="button"
						className="md:hidden grid h-9 w-9 place-items-center rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-200/60 dark:hover:bg-gray-800/60"
						onClick={() => {
							setMenuOpen(o => !o);
							gtagEvent('menu_toggle', { category: 'Navigation', label: 'hamburger', value: menuOpen ? 'close' : 'open' });
						}}
						aria-label={menuOpen ? 'Close menu' : 'Open menu'}
						aria-expanded={menuOpen}
						aria-controls="mobile-nav"
					>
						{menuOpen ? <CloseIcon /> : <MenuIcon />}
					</button>
				</div>
			</div>

			{menuOpen && (
				<nav id="mobile-nav" aria-label="Mobile" className="md:hidden border-t border-gray-200/70 dark:border-gray-800/70 px-4 pb-4 pt-2">
					{navItems.map(item => (
						<a
							key={item.href}
							href={item.href}
							className="block rounded-lg px-3 py-3 text-base font-medium text-gray-700 hover:bg-gray-200/60 dark:text-gray-200 dark:hover:bg-gray-800/60"
							onClick={() => {
								setMenuOpen(false);
								gtagEvent('nav_click', { category: 'Navigation', label: item.label, value: item.href });
							}}
						>
							{item.label}
						</a>
					))}
				</nav>
			)}
		</header>
	);
}

export default Header;
