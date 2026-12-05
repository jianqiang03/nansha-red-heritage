import Link from "next/link";
import { NameLines } from "@/components/inscription";
import { ResourceVisual } from "@/components/resource-visual";
import { resourceVisual } from "@/lib/resource-visuals";
import type { Photo, Resource } from "@/lib/types";

export function ResourceCard({ resource, marked = false, photo }: { resource: Resource; marked?: boolean; photo?: Photo }) {
  return (
    <article className={`resource-card${marked ? " is-featured" : ""}`}>
      <ResourceVisual visual={resourceVisual(resource, photo)} name={resource.name} compact />
      <div className="resource-card-body">
        <p className="catalog-meta"><span>{resource.category}</span><span>{resource.township}</span></p>
        <h2 className="catalog-name"><Link href={`/resources/${resource.id}`}><NameLines name={resource.name} /></Link></h2>
        <p className="catalog-summary">{resource.summary}</p>
        <div className="resource-card-footer"><span>{resource.period}</span><Link href={`/resources/${resource.id}`}>阅读图文介绍</Link></div>
      </div>
    </article>
  );
}
