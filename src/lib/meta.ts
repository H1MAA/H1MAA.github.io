// Page titles, descriptions and the Home JSON-LD, shared by real and preview routes.
import profile from '../data/profile.json';
import { SITE_URL } from '../site.config';

export const homeTitle = profile.name;
export const homeDescription = `${profile.name}, ${profile.title}. ${profile.degree}. Experience, projects and contact.`;
export const pageTitle = (page: string) => `${page} | ${profile.name}`;

export const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  url: SITE_URL,
  jobTitle: profile.title,
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Alexandria University' },
  sameAs: profile.links.filter((l) => l.href.startsWith('https://')).map((l) => l.href),
};
