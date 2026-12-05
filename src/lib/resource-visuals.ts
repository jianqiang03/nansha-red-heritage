import { resourceIllustration } from "@/lib/resource-illustrations";
import type { Photo, Resource } from "@/lib/types";

export type ResourceVisual = {
  src: string;
  caption: string;
  kind: "photo" | "illustration";
  position?: "left" | "center" | "right";
  sourceUrl?: string;
  backgroundPosition?: string;
};

const photographs: Record<string, ResourceVisual> = {
  "puzhou-fort": {
    src: "/images/resources/puzhou.png",
    caption: "蒲洲山炮台 · 摄影：陈小铁 / 印象南沙",
    kind: "photo",
    sourceUrl: "https://www.gzns.gov.cn/zwgk/zjns/whdy/content/post_10226406.html",
  },
  "shanghengdang-fort": {
    src: "/images/resources/shanghengdang.png",
    caption: "上横档岛炮台 · 摄影：陈小铁 / 印象南沙",
    kind: "photo",
    sourceUrl: "https://www.gzns.gov.cn/zwgk/zjns/whdy/content/post_10281726.html",
  },
};

export function resourceVisual(resource: Resource, photo?: Photo): ResourceVisual {
  if (photo) return { src: photo.url, caption: photo.caption || `${resource.name} · 资料配图`, kind: "photo" };
  if (photographs[resource.id]) return photographs[resource.id];
  const illustration = resourceIllustration(resource.id);
  if (illustration) return { ...illustration, kind: "illustration" };
  const coastal = resource.category === "海防遗址";
  const memorial = resource.category === "纪念场馆";
  return {
    src: coastal || memorial ? "/images/heritage-vignettes.png" : "/images/resources/themes.png",
    position: coastal ? (resource.id === "dajiao-fort" ? "left" : "center") : memorial ? "right" : resource.category === "教育基地" ? "center" : resource.category === "革命旧址" ? "right" : "left",
    kind: "illustration",
    caption: `${resource.category}主题插画 · AI 生成，非该地点实景`,
  };
}
