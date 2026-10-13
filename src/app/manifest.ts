import type { MetadataRoute } from "next";
import { siteInfo } from "@/config/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteInfo.name,
    short_name: siteInfo.pwa.shortName || siteInfo.shortName || siteInfo.name,
    description: siteInfo.description,
    start_url: siteInfo.pwa.startUrl,
    display: siteInfo.pwa.display,
    background_color: siteInfo.pwa.backgroundColor,
    theme_color: siteInfo.pwa.themeColor,
    orientation: siteInfo.pwa.orientation,
    scope: siteInfo.pwa.scope,
    categories: siteInfo.pwa.categories,
    icons: siteInfo.pwa.icons,
  };
}
