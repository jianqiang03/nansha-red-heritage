import type { Metadata } from "next";
import Link from "next/link";
import { NameLines, Phrases } from "@/components/inscription";
import { MapView } from "@/components/map-view";
import { listMapPoints } from "@/lib/db";

export const metadata: Metadata = { title: "地图" };

export default function MapPage() {
  const points = listMapPoints();
  return (
    <div className="page page-wide">
      <h1 className="page-title">资源地图</h1>
      <p className="lede">
        <Phrases text="只标出填写了坐标的资源。底图来自 OpenStreetMap，不需要商业地图密钥。政府公文公布的坐标、公开地图上的地名点和景区范围中心，精度并不相同，每条详情页都写了坐标说明。没有坐标的烈士墓、旧址和公园不在这里标点，以免把村庄中心误当成墓址。" />
      </p>
      {points.length === 0 ? (
        <p className="empty-note">目前没有可以上图的资源。</p>
      ) : (
        <div className="mt-6">
          <MapView points={points} className="h-[32rem] w-full md:h-[40rem]" />
        </div>
      )}
      <ul className="catalog">
        {points.map((point) => (
          <li key={point.id} className="catalog-entry">
            <h2 className="catalog-name">
              <Link href={`/resources/${point.id}`}>
                <NameLines name={point.name} />
              </Link>
            </h2>
            <p className="catalog-summary">{point.coordNote}</p>
            <p className="catalog-meta">
              <span>{point.township}</span>
              <span>{point.category}</span>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
