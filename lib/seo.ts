import type { Metadata } from "next";
import { siteConfig } from "@/app/data/site";

/** Title, description, canonical, Open Graph and Twitter tags for one page. */
const DEFAULT_OG = [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Rival Roulette: the Marvel Rivals random hero picker" }];
const DEFAULT_TWITTER = ["/twitter-image"];

export function pageMetadata({ title, description, path, images }: { title: string; description: string; path: string; images?: string[] }): Metadata {
  const url = path === "/" ? "/" : path;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      locale: "en_US",
      title,
      description,
      url,
      images: images ?? DEFAULT_OG,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: images ?? DEFAULT_TWITTER,
    },
  };
}

export function absoluteUrl(path: string) {
  return new URL(path, siteConfig.url).toString();
}

/** Inline JSON-LD; escapes "<" so data can never close the script tag. */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
