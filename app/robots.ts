import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/config/site";

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // 결과 페이지는 개인 선택 기반이라 색인 제외 (OG 라우트도 함께)
      disallow: ["/result", "/api/"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
