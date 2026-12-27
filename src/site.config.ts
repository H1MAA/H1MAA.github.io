// One place to switch the site's look and URL.
export const THEMES = ['frames', 'quiet', 'terminal'] as const;
export type ThemeName = (typeof THEMES)[number];

/** The theme the real routes use. Frames chosen 2026-12-26. */
export const THEME: ThemeName = 'frames';

/** Final URL. Change to the custom domain once it exists (and add public/CNAME). */
export const SITE_URL = 'https://h1maa.github.io';

/** /preview/<theme>/ routes with a switcher bar. Must be false at launch (the launch gate checks). */
export const SHOW_THEME_PREVIEWS = false;
