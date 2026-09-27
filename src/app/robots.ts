import type { MetadataRoute } from "next";
import { content } from "@/content";
import { siteUrl } from "@/lib/utils";

export default function robots(): MetadataRoute.Robots {
  return {
    // Sample content stays out of search indexes until profile.isSample is false.
    rules: content.profile.isSample ? { userAgent: "*", disallow: "/" } : { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
