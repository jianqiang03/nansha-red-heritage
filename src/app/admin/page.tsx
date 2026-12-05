import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { logout } from "@/lib/actions";
import { COOKIE_NAME, verifySession } from "@/lib/auth";
import { listAllResources } from "@/lib/db";
import { one } from "@/lib/query";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "资源管理" };

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const jar = await cookies();
  if (!(await verifySession(jar.get(COOKIE_NAME)?.value))) redirect("/admin/login");
  const resources = listAllResources();
  const deleted = one((await searchParams).deleted) === "1";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl">资源管理</h1>
          <p className="mt-2 text-muted-foreground">共 {resources.length} 条。保存后立即出现在公开页面。</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button className="h-11 px-4 text-base" render={<Link href="/admin/new" />}>
            新增资源
          </Button>
          <form action={logout}>
            <Button type="submit" variant="outline" className="h-11 px-4 text-base">
              退出
            </Button>
          </form>
        </div>
      </div>
      {deleted ? (
        <p role="status" className="mt-4 border border-border bg-card px-4 py-3">
          已删除。
        </p>
      ) : null}
      <div className="mt-6 overflow-x-auto border border-border">
        <table className="w-full min-w-[40rem] text-left text-base">
          <thead className="bg-muted text-sm">
            <tr>
              <th className="px-3 py-3 font-medium">名称</th>
              <th className="px-3 py-3 font-medium">街镇</th>
              <th className="px-3 py-3 font-medium">类别</th>
              <th className="px-3 py-3 font-medium">来源</th>
              <th className="px-3 py-3 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {resources.map((resource) => (
              <tr key={resource.id} className="border-t border-border">
                <td className="px-3 py-3">{resource.name}</td>
                <td className="px-3 py-3">{resource.township}</td>
                <td className="px-3 py-3">{resource.category}</td>
                <td className="px-3 py-3">{resource.isSeed ? "初始整理" : "后续增补"}</td>
                <td className="px-3 py-3">
                  <Link href={`/admin/${resource.id}/edit`} className="text-primary underline-offset-4 hover:underline">
                    编辑
                  </Link>
                  <Link href={`/resources/${resource.id}`} className="ml-4 text-primary underline-offset-4 hover:underline">
                    公开页
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
