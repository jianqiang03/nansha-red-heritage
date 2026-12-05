import { Fragment } from "react";
import { ArticleIllustration } from "@/components/article-illustration";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NameLines, Phrases } from "@/components/inscription";
import { MapView } from "@/components/map-view";
import { ResourceVisual } from "@/components/resource-visual";
import { resourceVisual } from "@/lib/resource-visuals";
import { PhotoFigure } from "@/components/photo-figure";
import { getResource } from "@/lib/db";
import { one } from "@/lib/query";

type RouteParams = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: RouteParams): Promise<Metadata> {
  const resource = getResource((await params).id);
  return { title: resource?.name ?? "未找到资源" };
}

function paragraphs(text: string) {
  return text
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export default async function ResourcePage({ params, searchParams }: RouteParams) {
  const resource = getResource((await params).id);
  if (!resource) notFound();
  const story = paragraphs(resource.description);
  const saved = one((await searchParams).saved) === "1";
  const point =
    resource.latitude !== null && resource.longitude !== null
      ? [
          {
            id: resource.id,
            name: resource.name,
            category: resource.category,
            township: resource.township,
            latitude: resource.latitude,
            longitude: resource.longitude,
            coordNote: resource.coordNote,
          },
        ]
      : [];

  return (
    <article className="page page-wide resource-detail">
      <p className="back-link">
        <Link href="/resources">资源名录</Link>
      </p>
      {saved ? (
        <p className="mt-4 max-w-xl bg-card px-4 py-3" role="status">
          已保存，这条资源现在可以在公开页面查看。
          <Link href="/admin">返回管理</Link>
        </p>
      ) : null}
      <header className="detail-heading">
      <h1 className="page-title">
        <NameLines name={resource.name} />
      </h1>
      <p className="exhibit-caption">
        <span>{resource.township}</span>
        <span>{resource.category}</span>
        <span>{resource.period}</span>
      </p>
      <p className="lede">
        <Phrases text={resource.summary} />
      </p>
      </header>
      <div className="detail-hero">
        <ResourceVisual visual={resourceVisual(resource, resource.photos[0])} name={resource.name} />
        <aside className="detail-facts" aria-label="资源概览">
          <h2>基本信息</h2>
          <dl>
            <div><dt>资源类别</dt><dd>{resource.category}</dd></div>
            <div><dt>所在街镇</dt><dd>{resource.township}</dd></div>
            <div><dt>历史时期</dt><dd>{resource.period}</dd></div>
            {resource.protectionLevel ? <div><dt>保护与认定</dt><dd>{resource.protectionLevel}</dd></div> : null}
            <div><dt>资料依据</dt><dd>{resource.citations.length} 条出处，见文末来源</dd></div>
          </dl>
          <a href="#visit" className="primary-link">查看位置与参观信息</a>
        </aside>
      </div>
      <nav className="detail-nav" aria-label="本页目录">
        <a href="#history">历史沿革</a><a href="#visit">位置与参观</a><a href="#references">资料出处</a>
      </nav>
      <div className="detail-content">
      {resource.photos.length > 1 ? (
        <section>
          <h2 className="block-title">更多影像</h2>
          <div className="photo-stack">
            {resource.photos.slice(1).map((photo) => (
              <PhotoFigure
                key={photo.id}
                src={photo.url}
                alt={photo.caption || resource.name}
                caption={photo.caption}
              />
            ))}
          </div>
        </section>
      ) : null}

      <section id="history" className="detail-section">
        <div className="detail-section-heading"><h2 className="block-title">历史沿革</h2><span>据公开资料整理</span></div>
        <div className="prose">
          {story.map((paragraph, index) => (
            <Fragment key={index}>
              {paragraph.includes("\n") ? <section className="story-chapter">
                <h3>{paragraph.slice(0, paragraph.indexOf("\n"))}</h3>
                <p><Phrases text={paragraph.slice(paragraph.indexOf("\n") + 1)} /></p>
              </section> : <p><Phrases text={paragraph} /></p>}
              {index === Math.min(1, story.length - 1) ? (
                <ArticleIllustration resourceId={resource.id} />
              ) : null}
            </Fragment>
          ))}
        </div>
      </section>

      <section id="visit" className="detail-section visit-section">
        <h2 className="block-title">位置与参观</h2>
        <p className="prose">
          <Phrases text={resource.address} />
        </p>
        {resource.visitNotes ? (
          <p className="prose">
            <Phrases text={resource.visitNotes} />
          </p>
        ) : null}
        {point.length > 0 ? (
          <div className="mt-4">
            <MapView points={point} className="mt-4 h-72 w-full max-w-3xl" />
            {resource.coordNote ? (
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{resource.coordNote}</p>
            ) : null}
          </div>
        ) : null}
      </section>

      <section id="references" className="detail-section references-section">
        <div className="detail-section-heading"><h2 className="block-title">资料出处</h2><span>{resource.citations.length} 条参考资料</span></div>
        <ol className="citation-list">
          {resource.citations.map((citation) => (
            <li key={citation.id}>
              <p className="font-medium">{citation.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {[citation.publisher, citation.publishedOn].filter(Boolean).join("，")}
              </p>
              {citation.note ? <p className="mt-2 leading-7">{citation.note}</p> : null}
              {citation.url ? (
                <a
                  href={citation.url}
                  className="mt-2 inline-block break-all text-primary underline-offset-4 hover:underline"
                  rel="noreferrer"
                >
                  阅读原始资料
                </a>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">这条出处暂未填写链接。</p>
              )}
            </li>
          ))}
        </ol>
      </section>
      </div>
      <p className="mt-8 text-sm text-muted-foreground">
        本页整理信息最近更新于 {formatTime(resource.updatedAt)}。
      </p>
    </article>
  );
}

function formatTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
