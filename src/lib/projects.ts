import { getCollection, type CollectionEntry } from 'astro:content';
import { sortProjects } from './format';

export type ProjectEntry = CollectionEntry<'projects'>;

export async function getProjects(): Promise<ProjectEntry[]> {
  return sortProjects(await getCollection('projects'));
}

export async function getPagedProjects(): Promise<ProjectEntry[]> {
  return (await getProjects()).filter((p) => p.data.hasPage);
}
