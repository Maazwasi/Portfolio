import { z } from "zod";

const nullableText = (max = 10000) => z.string().trim().max(max).transform(value => value || null);
const optionalUrl = z.union([z.literal(""), z.url().startsWith("https://")]).transform(value => value || null);
const optionalDate = z.union([z.literal(""), z.iso.date()]).transform(value => value || null);

export const projectSchema = z.object({
  title: z.string().trim().min(1).max(180), slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(180),
  subtitle: nullableText(240), short_description: nullableText(500), overview: nullableText(),
  problem_statement: nullableText(), proposed_solution: nullableText(), architecture: nullableText(),
  technical_workflow: nullableText(), implementation_details: nullableText(), my_contribution: nullableText(),
  technical_challenges: nullableText(), results: nullableText(), learnings: nullableText(),
  category: nullableText(80), status: nullableText(80), featured: z.boolean(), published: z.boolean(),
  sort_order: z.coerce.number().int().min(-10000).max(10000), start_date: optionalDate, end_date: optionalDate,
  github_url: optionalUrl, live_demo_url: optionalUrl, technologies: z.array(z.string().min(1).max(80)).max(40),
}).refine(value => !value.start_date || !value.end_date || value.end_date >= value.start_date, { path: ["end_date"], message: "End date must follow start date." });
export const contactSchema = z.object({
  name: z.string().trim().min(2).max(120), email: z.email().max(320), subject: z.string().trim().min(3).max(180),
  message: z.string().trim().min(10).max(5000),
});
export const settingsSchema = z.object({
  display_name: z.string().trim().min(1).max(120), professional_introduction: z.string().trim().min(1).max(500),
  about_description: z.string().trim().max(10000), email: z.union([z.literal(""), z.email()]).transform(v => v || null),
  availability_status: nullableText(140), social_links: z.record(z.string(), z.url().startsWith("https://")),
  skills: z.array(z.string().max(80)), programming_languages: z.array(z.string().max(80)),
  tools: z.array(z.string().max(80)), education: z.array(z.string().max(300)),
  learning_interests: z.array(z.string().max(120)), technical_interests: z.array(z.string().max(120)),
});
