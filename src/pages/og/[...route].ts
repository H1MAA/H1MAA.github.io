// Link-preview images (1200x630) for each page, drawn in the active theme's colours.
import { OGImageRoute } from 'astro-og-canvas';
import { getCollection } from 'astro:content';
import profile from '../../data/profile.json';
import { THEME } from '../../site.config';

const colours = THEME !== 'terminal'
  ? { ground: [244, 246, 248], ink: [22, 26, 29], muted: [88, 96, 106], accent: [44, 82, 160] }
  : { ground: [246, 247, 248], ink: [30, 34, 39], muted: [95, 102, 112], accent: [11, 110, 138] };

const projects = (await getCollection('projects')).filter((p) => p.data.hasPage);

const pages: Record<string, { title: string; description: string }> = {
  home: { title: profile.name, description: `${profile.title}. ${profile.degree}.` },
  cv: { title: 'CV', description: profile.name },
  colophon: { title: 'Colophon', description: profile.name },
  ...Object.fromEntries(projects.map((p) => [`work/${p.id}`, { title: p.data.title, description: p.data.subtitle ?? p.data.summary }])),
};

export const { getStaticPaths, GET } = await OGImageRoute({
  param: 'route',
  pages,
  getImageOptions: (_path, page: { title: string; description: string }) => ({
    title: page.title,
    description: page.description,
    bgGradient: [colours.ground as [number, number, number]],
    border: { color: colours.accent as [number, number, number], width: 16, side: 'inline-start' },
    padding: 80,
    fonts: ['./src/og-fonts/Literata.ttf'],
    font: {
      title: { families: ['Literata'], weight: 'SemiBold', size: 76, color: colours.ink as [number, number, number] },
      description: { families: ['Literata'], weight: 'Normal', size: 38, color: colours.muted as [number, number, number] },
    },
  }),
});
