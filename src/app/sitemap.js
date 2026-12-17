import { PROJECTS } from "../lib/projects";

export default function sitemap() {
  return [
    {
      url: "https://reyzzprjkt.my.id",
      changeFrequency: "weekly",
      priority: 1,
    },
    ...PROJECTS.map((p) => ({
      url: `https://reyzzprjkt.my.id/projects/${p.slug}`,
      changeFrequency: "monthly",
      priority: 0.8,
    })),
  ];
}
