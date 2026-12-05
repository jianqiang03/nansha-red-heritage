import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { emptyResourceForm, ResourceForm } from "@/components/resource-form";
import { COOKIE_NAME, verifySession } from "@/lib/auth";

export const metadata: Metadata = { title: "新增资源" };

export default async function NewResourcePage() {
  const jar = await cookies();
  if (!(await verifySession(jar.get(COOKIE_NAME)?.value))) redirect("/admin/login?next=/admin/new");
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-serif text-4xl">新增资源</h1>
      <p className="mt-3 leading-8 text-muted-foreground">
        请填写能够核对的内容，并至少附上一条出处。没有把握的数字、开放时间和坐标留空，或明确写成未经核实。
      </p>
      <div className="mt-8">
        <ResourceForm initial={emptyResourceForm} />
      </div>
    </div>
  );
}
