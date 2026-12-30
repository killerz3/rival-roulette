import type { MetadataRoute } from "next";
import { processHeroData } from "@/lib/process-data";
import { metaSnapshot } from "@/lib/meta-data";
import { siteConfig } from "./data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const meta = metaSnapshot().generatedAt;
  const u = (p: string) => `${siteConfig.url}${p}`;
  const pages: MetadataRoute.Sitemap = [
    { url: u("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: u("/party"), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: u("/challenges"), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: u("/characters"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: u("/meta"), lastModified: meta ? new Date(meta * 1000) : now, changeFrequency: "weekly", priority: 0.8 },
    { url: u("/play"), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
  ];
  const heroes: MetadataRoute.Sitemap = processHeroData().map(c => ({
    url: u(`/character/${c.slug}`),
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.6,
  }));
  return [...pages, ...heroes];
}
