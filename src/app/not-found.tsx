import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-serif text-3xl">没有找到这一页</h1>
      <p className="mt-4 leading-8 text-muted-foreground">
        链接可能已失效，或这条资源已被管理员删除。
      </p>
      <Button className="mt-6 h-11 px-5 text-base" render={<Link href="/resources" />}>
        返回资源名录
      </Button>
    </div>
  );
}
