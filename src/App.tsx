import { useState, useCallback, useEffect } from 'react';

import Header from './components/header/header';
import Footer from './components/footer/footer';
import Hero from './pages/hero/hero';
import About from './pages/about/about';
import Journey from './pages/journey/journey';
import Skills from './pages/skills/skills';
import Experience from './pages/experience/experience';
import Contact from './pages/contact/contact';

function App() {
	// index.html applies the initial theme before paint; mirror it here.
	const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));

	useEffect(() => {
		document.documentElement.classList.toggle('dark', isDark);
	}, [isDark]);

	const toggleTheme = useCallback(() => {
		setIsDark(prev => {
			const next = !prev;
			try {
				localStorage.setItem('theme', next ? 'dark' : 'light');
			} catch {
				/* storage unavailable — theme still switches for this visit */
			}
			return next;
		});
	}, []);

	return (
		<div className="relative min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100 font-sans transition-colors duration-300">
			<a
				href="#main"
				className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-white dark:focus:text-gray-950"
			>
				Skip to content
			</a>

			{/* Soft ambient glow behind the hero */}
			<div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[640px] overflow-hidden">
				<div className="absolute left-1/2 top-[-280px] h-[560px] w-[900px] -translate-x-1/2 rounded-full bg-accent/15 blur-[120px] dark:bg-accent/10" />
			</div>

			<Header isDark={isDark} onToggleTheme={toggleTheme} />
			<main id="main" className="relative max-w-page mx-auto px-4 sm:px-6">
				<Hero />
				<About />
				<Journey />
				<Experience />
				<Skills />
				<Contact />
			</main>
			<Footer />
		</div>
	);
}

export default App;
