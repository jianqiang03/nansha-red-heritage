import { resourceIllustration } from "@/lib/resource-illustrations";

export function ArticleIllustration({ resourceId }: { resourceId: string }) {
  const item = resourceIllustration(resourceId, true);
  if (!item) return null;
  return <figure className="article-illustration">
    <div className="article-illustration-art" style={{ backgroundImage: `url("${item.src}")`, backgroundPosition: item.backgroundPosition }} role="img" aria-label={item.caption} />
    <figcaption><strong>{item.caption}</strong></figcaption>
  </figure>;
}
