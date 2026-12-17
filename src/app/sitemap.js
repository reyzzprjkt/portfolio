import { PROJECTS } from "../lib/projects";

export default function sitemap() {
  return [
    {
      url: "https://reyzzprjkt.my.id",
      changeFrequency: "weekly",
      priority: 1,
    },
    ...["apps","apps/image","apps/pdf","apps/zip","apps/video","apps/others"].map((a) => ({ url: `https://reyzzprjkt.my.id/${a}`, changeFrequency: "monthly", priority: 0.9 })),
    ...PROJECTS.map((p) => ({
      url: `https://reyzzprjkt.my.id/projects/${p.slug}`,
      changeFrequency: "monthly",
      priority: 0.8,
    })),
  ];
}
