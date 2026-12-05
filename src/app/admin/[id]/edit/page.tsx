import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { DeleteResourceButton } from "@/components/delete-resource-button";
import { ResourceForm, type ResourceFormInitial } from "@/components/resource-form";
import { COOKIE_NAME, verifySession } from "@/lib/auth";
import { getResource } from "@/lib/db";

export const metadata: Metadata = { title: "编辑资源" };

export default async function EditResourcePage({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  const jar = await cookies();
  if (!(await verifySession(jar.get(COOKIE_NAME)?.value))) {
    redirect(`/admin/login?next=/admin/${id}/edit`);
  }
  const resource = getResource(id);
  if (!resource) notFound();
  const initial: ResourceFormInitial = {
    id: resource.id,
    name: resource.name,
    category: resource.category,
    township: resource.township,
    period: resource.period,
    address: resource.address,
    summary: resource.summary,
    description: resource.description,
    visitNotes: resource.visitNotes,
    protectionLevel: resource.protectionLevel,
    latitude: resource.latitude === null ? "" : String(resource.latitude),
    longitude: resource.longitude === null ? "" : String(resource.longitude),
    coordNote: resource.coordNote,
    featured: resource.featured,
    citations: resource.citations.map((citation) => ({
      title: citation.title,
      publisher: citation.publisher,
      publishedOn: citation.publishedOn,
      url: citation.url,
      note: citation.note,
    })),
    photos: resource.photos.map((photo) => ({ url: photo.url, caption: photo.caption })),
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1 className="font-serif text-4xl">编辑资源</h1>
        <DeleteResourceButton id={resource.id} name={resource.name} />
      </div>
      <div className="mt-8">
        <ResourceForm initial={initial} />
      </div>
    </div>
  );
}
