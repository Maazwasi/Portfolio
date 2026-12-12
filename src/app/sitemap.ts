import type { MetadataRoute } from "next";
import { getPublishedProjects } from "@/lib/data";
import { siteUrl } from "@/lib/defaults";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getPublishedProjects();
  return ["", "/projects", "/about", "/contact"].map(path => ({ url: `${siteUrl}${path}`, changeFrequency: "monthly" as const, priority: path ? .7 : 1 })).concat(projects.map(p => ({ url: `${siteUrl}/projects/${p.slug}`, lastModified: p.updated_at, changeFrequency: "monthly" as const, priority: .6 })));
}
