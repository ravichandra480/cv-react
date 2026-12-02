import { profile } from '../../data/profile';

function Footer() {
	return (
		<footer className="border-t border-gray-200/70 dark:border-gray-800/70">
			<div className="max-w-page mx-auto flex flex-col gap-2 px-4 py-8 text-sm text-gray-500 dark:text-gray-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
				<p>
					© {new Date().getFullYear()} {profile.name}
				</p>
				<p className="font-mono text-xs">
					Built with React, TypeScript &amp; Tailwind · <a href="#home" className="hover:text-accent">Back to top ↑</a>
				</p>
			</div>
		</footer>
	);
}

export default Footer;
