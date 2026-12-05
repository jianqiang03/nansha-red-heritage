"use client";

import { deleteResource } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function DeleteResourceButton({ id, name }: { id: string; name: string }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="destructive" className="h-11 px-4 text-base" />}>
        删除这条资源
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>删除「{name}」？</DialogTitle>
          <DialogDescription>
            删除后，公开页面不再显示这条资源，已上传的图片也会一并移除。此操作不能撤销。
          </DialogDescription>
        </DialogHeader>
        <form action={deleteResource}>
          <input type="hidden" name="id" value={id} />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" type="button" className="h-11" />}>
              取消
            </DialogClose>
            <Button type="submit" variant="destructive" className="h-11">
              确认删除
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
