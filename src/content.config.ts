import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

const projectsCollection = defineCollection({
  loader: glob({ base: "./src/content/projects", pattern: "**/*.{md,mdx,json}" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      type: z.enum(["note", "project"]),
      subject: z.string(),
      date: z.coerce.date(),
      tags: z.array(z.string()).optional(),
      hasFull: z.boolean().default(true),
      pdfUrl: z.url().optional(),
      repoUrl: z.url().optional(),
      liveUrl: z.url().optional(),
      previewImage: image().optional()
    }),
});

export const collections = { projects: projectsCollection };
