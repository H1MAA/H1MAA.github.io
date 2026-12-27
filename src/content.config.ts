import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const img = z.object({ src: z.string(), still: z.string().optional(), alt: z.string() });

const projects = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    order: z.number().int(),
    image: img,
    code: z.string().nullable(),
    codeNote: z.string().nullable(),
    hasPage: z.boolean(),
    // Project-page fields (required when hasPage is true; checked below).
    subtitle: z.string().optional(),
    lead: img.optional(),
    /** 'contain' shows a figure or chart whole instead of cropping it to the wide header. */
    leadFit: z.enum(['cover', 'contain']).default('cover'),
    team: z.string().optional(),
    stack: z.array(z.string()).default([]),
    whatIDid: z.array(z.string()).default([]),
    revisions: z.array(z.object({ rev: z.string(), label: z.string(), date: z.string(), done: z.boolean() })).default([]),
    links: z.array(z.object({ label: z.string(), href: z.string() })).default([]),
    credits: z.string().optional(),
    copy: z.enum(['draft', 'final']),
  }).refine((d) => !d.hasPage || d.subtitle, {
    message: 'A project with hasPage needs a subtitle',
  }),
});

export const collections = { projects };
