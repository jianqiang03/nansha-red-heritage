"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

const links = [
  { href: "/", label: "首页" },
  { href: "/resources", label: "资源名录" },
  { href: "/map", label: "地图" },
  { href: "/sources", label: "资料说明" },
  { href: "/admin", label: "管理" },
];

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="wordmark">
          <span className="brand-seal" aria-hidden="true">南沙</span>
          <span>南沙红色文化资源<small>珠江口的历史与记忆</small></span>
        </Link>
        <nav aria-label="主导航" className="site-nav">
          {links.map((link) => (
            <Link key={link.href} href={link.href} aria-current={(link.href === "/" ? pathname === "/" : pathname.startsWith(link.href)) ? "page" : undefined}>
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
