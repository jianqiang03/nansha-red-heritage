import type { Metadata } from "next";
import Link from "next/link";
import { FilterBar } from "@/components/filter-bar";
import { ResourceCard } from "@/components/resource-card";
import { getResourceCoverPhotos, listFilterOptions, queryResources } from "@/lib/db";
import { catalogOptions, one, resourceHref } from "@/lib/query";

export const metadata: Metadata = { title: "资源名录" };

export default async function ResourcesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters = {
    q: one(params.q).trim(),
    category: one(params.category).trim(),
    township: one(params.township).trim(),
    period: one(params.period).trim(),
    page: Math.max(1, Number(one(params.page)) || 1),
  };
  const result = queryResources(filters);
  const covers = getResourceCoverPhotos(result.items.map((resource) => resource.id));
  const options = catalogOptions(listFilterOptions());

  return (
    <div className="page page-wide page-index">
      <header className="index-head">
        <h1 className="page-title">资源名录</h1>
        <p>共 {result.total} 处</p>
      </header>
      <p className="lede">从海防遗址、革命旧址到纪念场馆，循着图像与史料，认识南沙的历史。按类别、街镇或历史时期，找到你想了解的地方。</p>
      <div className="catalog-layout">
      <aside className="catalog-filters" aria-label="筛选资源">
        <h2>查找资源</h2>
        <FilterBar
          q={filters.q}
          category={filters.category}
          township={filters.township}
          period={filters.period}
          categories={options.categories}
          townships={options.townships}
          periods={options.periods}
        />
      </aside>
      <section className="catalog-results" aria-label="资源列表">
      <p className="results-count">{filters.q || filters.category || filters.township || filters.period ? "筛选结果" : "全部资源"}<span>{result.total} 处</span></p>
      {result.items.length === 0 ? (
        <div className="empty-note">
          <p>没有符合条件的资源。</p>
          <Link href="/resources">清除筛选</Link>
        </div>
      ) : (
        <div className="catalog resource-grid">
          {result.items.map((resource) => (
            <ResourceCard key={resource.id} resource={resource} photo={covers.get(resource.id)} />
          ))}
        </div>
      )}
      {result.pageCount > 1 ? (
        <nav aria-label="分页" className="mt-8 flex items-center justify-between text-base">
          {result.page > 1 ? (
            <Link href={resourceHref(filters, result.page - 1)} className="text-primary underline-offset-4 hover:underline">
              上一页
            </Link>
          ) : (
            <span />
          )}
          <span>
            第 {result.page} / {result.pageCount} 页
          </span>
          {result.page < result.pageCount ? (
            <Link href={resourceHref(filters, result.page + 1)} className="text-primary underline-offset-4 hover:underline">
              下一页
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
      </section>
      </div>
    </div>
  );
}
