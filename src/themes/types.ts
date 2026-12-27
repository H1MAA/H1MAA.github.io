import type profileJson from '../data/profile.json';
import type { ProjectEntry } from '../lib/projects';

export type Profile = typeof profileJson;
export interface HomeProps { profile: Profile; projects: ProjectEntry[]; base: string; }
export interface ProjectProps { entry: ProjectEntry; base: string; }
export interface PageProps { base: string; title: string; }
