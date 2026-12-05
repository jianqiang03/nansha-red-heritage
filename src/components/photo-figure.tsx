"use client";

import { useState } from "react";

export function PhotoFigure({
  src,
  alt,
  caption,
}: {
  src: string;
  alt: string;
  caption?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <figure className="overflow-hidden border border-border bg-card">
      {failed ? (
        <div className="flex min-h-48 items-center justify-center px-4 text-center text-sm text-muted-foreground">
          图片暂时无法显示
        </div>
      ) : (
        // 上传图片和外部链接不经过图片优化服务，避免远程域名配置。
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          className="max-h-[32rem] w-full object-contain bg-muted"
          onError={() => setFailed(true)}
        />
      )}
      {caption ? <figcaption className="px-3 py-2 text-sm leading-6">{caption}</figcaption> : null}
    </figure>
  );
}
