import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

export default defineConfig({
  // Set to the public address of the docs site (used for canonical links and the sitemap).
  site: process.env.DOCS_SITE_URL || undefined,
  integrations: [
    starlight({
      title: "Spark Dream Docs",
      logo: { src: "./src/assets/logo.svg", alt: "" },
      favicon: "/favicon.ico",
      customCss: ["./src/styles/theme.css"],
      // Chain specs are long: show deeper headings in the page outline.
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      sidebar: [
        { label: "User guide", items: [{ autogenerate: { directory: "user-guide" } }] },
        { label: "Operators", items: [{ autogenerate: { directory: "operators" } }] },
        { label: "Concepts", items: [{ autogenerate: { directory: "concepts" } }] },
        { label: "Module specs", collapsed: true, items: [{ autogenerate: { directory: "modules" } }] },
      ],
    }),
  ],
});
