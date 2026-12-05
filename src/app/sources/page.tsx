import type { Metadata } from "next";
import Link from "next/link";
import { NameLines } from "@/components/inscription";
import { listBibliography } from "@/lib/db";

export const metadata: Metadata = { title: "资料说明" };

export default function SourcesPage() {
  const bibliography = listBibliography();
  return (
    <div className="page">
      <h1 className="page-title">资料说明</h1>
      <div className="prose mt-6 space-y-4">
        <p>本站介绍南沙区海防遗址、革命旧址、烈士纪念设施及相关文化场馆，内容依据政府部门公开文件、党史文献和权威媒体报道整理。本站为文化教育展示网站。</p>
        <p>各资源页面附参考资料，历史沿革、保护身份及参观信息以相应主管部门和场馆发布的内容为依据。最近一轮内容核对时间为2026年12月5日。</p>
        <p>地图采用 OpenStreetMap。点位用于位置浏览，文物及纪念设施的保护范围以正式公布的保护范围图为准。</p>
      </div>
      <h2 className="block-title">各条目出处</h2>
      <div className="mt-4 space-y-6">
        {bibliography.map((resource) => (
          <section key={resource.id}>
            <h3 className="source-name">
              <Link href={`/resources/${resource.id}`}>
                <NameLines name={resource.name} />
              </Link>
            </h3>
            <ul className="mt-2 space-y-2">
              {resource.citations.map((citation) => (
                <li key={citation.id} className="leading-7">
                  {citation.url ? (
                    <a href={citation.url} className="text-primary underline-offset-4 hover:underline" rel="noreferrer">
                      {citation.title}
                    </a>
                  ) : (
                    citation.title
                  )}
                  <span className="text-muted-foreground">
                    {" "}
                    {[citation.publisher, citation.publishedOn].filter(Boolean).join("，")}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
