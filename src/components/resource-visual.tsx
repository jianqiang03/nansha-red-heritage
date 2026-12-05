"use client";

import { useState } from "react";
import type { ResourceVisual as Visual } from "@/lib/resource-visuals";

export function ResourceVisual({ visual, name, compact = false }: { visual: Visual; name: string; compact?: boolean }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  return (
    <figure className={`resource-visual visual-${visual.kind}${compact ? " visual-compact" : ""}`}>
      <div className="resource-visual-image">
        {failedSrc === visual.src ? <p className="visual-unavailable">图片暂时无法显示，可继续阅读下方介绍。</p> : visual.backgroundPosition ? (
          <span className="visual-sprite" style={{ backgroundImage: `url("${visual.src}")`, backgroundSize: "200% 300%", backgroundPosition: visual.backgroundPosition }} role="img" aria-label={visual.caption} />
        ) : visual.position ? (
          <span className={`visual-sprite sprite-${visual.position}`} style={{ backgroundImage: `url("${visual.src}")` }} role="img" aria-label={visual.caption} />
        ) : (
          // Public archives and administrator uploads use their original image URLs.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={visual.src} alt={visual.caption || name} loading="lazy" decoding="async" onError={() => setFailedSrc(visual.src)} />
        )}
        <span className="visual-type">{visual.kind === "illustration" ? "主题示意" : "资料图片"}</span>
      </div>
      <figcaption>{visual.caption}{visual.sourceUrl ? <a href={visual.sourceUrl} target="_blank" rel="noreferrer">图片出处</a> : null}</figcaption>
    </figure>
  );
}
