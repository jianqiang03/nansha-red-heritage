"use client";

import { useActionState } from "react";
import { login, type FormState } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(login, {});
  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="next" value={next} />
      {state.error ? (
        <p role="alert" className="border border-destructive px-3 py-2 text-destructive">
          {state.error}
        </p>
      ) : null}
      <div>
        <Label htmlFor="password">管理员密码</Label>
        <Input id="password" name="password" type="password" autoComplete="current-password" required className="mt-2" />
      </div>
      <Button type="submit" className="h-11 text-base" disabled={pending}>
        {pending ? "正在验证…" : "进入管理"}
      </Button>
    </form>
  );
}
