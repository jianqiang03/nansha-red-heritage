import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { COOKIE_NAME, verifySession } from "@/lib/auth";
import { one } from "@/lib/query";

export const metadata: Metadata = { title: "管理员登录" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const jar = await cookies();
  if (await verifySession(jar.get(COOKIE_NAME)?.value)) redirect("/admin");
  const next = one((await searchParams).next);
  const target = next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin";
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-serif text-3xl">管理员登录</h1>
      <p className="mt-3 leading-8 text-muted-foreground">
        浏览名录不需要密码。只有新增、修改和删除资源时才使用管理员密码。密码来自环境变量 ADMIN_PASSWORD。
      </p>
      <div className="mt-6 border border-border bg-card p-5">
        <LoginForm next={target} />
      </div>
    </div>
  );
}
