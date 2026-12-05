import fs from "node:fs/promises";
import path from "node:path";
import { uploadDir } from "@/lib/db";

function contentType(name: string, bytes: Buffer) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8) return "image/jpeg";
  if (bytes.length >= 4 && bytes[0] === 0x89 && bytes[1] === 0x50) return "image/png";
  if (bytes.subarray(0, 4).toString("ascii") === "GIF8") return "image/gif";
  if (bytes.subarray(0, 4).toString("ascii") === "RIFF") return "image/webp";
  if (name.endsWith(".jpg")) return "image/jpeg";
  if (name.endsWith(".png")) return "image/png";
  if (name.endsWith(".gif")) return "image/gif";
  if (name.endsWith(".webp")) return "image/webp";
  return "application/octet-stream";
}

export async function GET(_request: Request, context: { params: Promise<{ name: string }> }) {
  const name = (await context.params).name;
  if (!/^[\w.-]+$/.test(name)) {
    return new Response("未找到图片", { status: 404 });
  }
  const filePath = path.join(uploadDir(), name);
  const bytes = await fs.readFile(filePath).catch(() => null);
  if (!bytes) return new Response("未找到图片", { status: 404 });
  return new Response(bytes, {
    headers: {
      "Content-Type": contentType(name, bytes),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
