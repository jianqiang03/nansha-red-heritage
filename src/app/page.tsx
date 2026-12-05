import Link from "next/link";
import { JourneyHome } from "@/components/journey-home";
import { ResourceCard } from "@/components/resource-card";
import { getResourceCoverPhotos, getStats, listFeatured } from "@/lib/db";

const journeyIds = new Set(["puzhou-fort", "dajiao-fort", "fok-memorial"]);

export default function HomePage() {
  const stats = getStats();
  const featured = listFeatured().filter((resource) => !journeyIds.has(resource.id));


  const covers = getResourceCoverPhotos(featured.map((resource) => resource.id));
  return (
    <div className="room">
      <JourneyHome />

      <div className="collection-facts" aria-label="收录概况">
        {[[stats.resources, "处文化资源"], [stats.townships, "个街镇"], [stats.mapped, "处地图点位"], [stats.citations, "条文献出处"]].map(([value, label]) => (
          <div key={label}><strong>{value}</strong><span>{label}</span></div>
        ))}
      </div>
      <section className="exhibit-column">
        <div className="collection-heading"><div><h2>继续寻访南沙</h2><p>从遗址到纪念馆，读懂这片土地的历史。</p></div><Link href="/resources">查看完整名录</Link></div>
        <div className="catalog resource-grid">
          {featured.map((resource) => (
            <ResourceCard key={resource.id} resource={resource} photo={covers.get(resource.id)} marked />
          ))}
        </div>
        <p className="collection-note">
          本站依据政府公开资料、党史文献及权威报道介绍南沙红色文化资源，各条目附参考资料。
        </p>

      </section>
    </div>
  );
}
