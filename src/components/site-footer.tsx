import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <p>
          本站公开展示广州市南沙区红色文化资源。种子内容据政府网站、党史方志部门和公开报道整理，发现与公文或碑刻不一致时，以主管部门公布的文本为准。
        </p>
        <p>
          <Link href="/sources">查看资料说明</Link>
        </p>
      </div>
    </footer>
  );
}
