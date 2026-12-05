"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-serif text-3xl">页面暂时无法显示</h1>
      <p className="mt-4 leading-8 text-muted-foreground">读取内容时出现问题。可以重试，或稍后再访问。</p>
      <Button type="button" className="mt-6 h-11 px-5 text-base" onClick={() => reset()}>
        重试
      </Button>
    </div>
  );
}
