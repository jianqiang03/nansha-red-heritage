"use server";

import fs from "node:fs/promises";
import path from "node:path";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  COOKIE_NAME,
  SESSION_MAX_AGE,
  adminPassword,
  createSessionToken,
  passwordsMatch,
  verifySession,
} from "@/lib/auth";
import {
  deleteResourceRecord,
  getResource,
  isHttpUrl,
  localUploadName,
  saveResourceRecord,
  validateResource,
} from "@/lib/db";
import type { CitationInput, PhotoInput, ResourceInput } from "@/lib/types";

export type FormState = { error?: string };

const attempts = new Map<string, { count: number; reset: number }>();

function clientAddress(headerList: Headers) {
  return (
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerList.get("x-real-ip") ||
    "local"
  );
}

function tooManyAttempts(address: string) {
  const current = attempts.get(address);
  if (!current || current.reset < Date.now()) return false;
  return current.count >= 20;
}

function recordFailure(address: string) {
  const now = Date.now();
  const current = attempts.get(address);
  if (!current || current.reset < now) {
    attempts.set(address, { count: 1, reset: now + 10 * 60 * 1000 });
    return;
  }
  current.count += 1;
}

function clearFailures(address: string) {
  attempts.delete(address);
}

async function assertAdmin() {
  const jar = await cookies();
  const ok = await verifySession(jar.get(COOKIE_NAME)?.value);
  if (!ok) redirect("/admin/login");
}

function readText(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function parseCoordinate(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const number = Number(trimmed);
  return Number.isFinite(number) ? number : Number.NaN;
}

function isRedirectError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    String((error as { digest?: string }).digest).startsWith("NEXT_REDIRECT")
  );
}

function parsePhotoList(raw: string): PhotoInput[] {
  if (!raw.trim()) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("图片数据无法读取，请重新填写。");
  }
  if (!Array.isArray(parsed)) throw new Error("图片数据无法读取，请重新填写。");
  return parsed
    .map((item) => {
      const record = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
      return {
        url: String(record.url ?? "").trim(),
        caption: String(record.caption ?? ""),
      };
    })
    .filter((item) => item.url);
}

function parseCitations(raw: string): CitationInput[] {
  if (!raw.trim()) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("出处数据无法读取，请重新填写。");
  }
  if (!Array.isArray(parsed)) throw new Error("出处数据无法读取，请重新填写。");
  return parsed.map((item) => {
    const record = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
    return {
      title: String(record.title ?? ""),
      publisher: String(record.publisher ?? ""),
      publishedOn: String(record.publishedOn ?? ""),
      url: String(record.url ?? ""),
      note: String(record.note ?? ""),
    };
  });
}

function choice(formData: FormData, name: string) {
  const selected = readText(formData, name).trim();
  if (selected === "__custom") return readText(formData, `${name}Custom`).trim();
  return selected;
}

function resourceFromForm(formData: FormData): ResourceInput {
  const latitude = parseCoordinate(readText(formData, "latitude"));
  const longitude = parseCoordinate(readText(formData, "longitude"));
  if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
    throw new Error("坐标请填写数字，例如 22.794444。");
  }
  return {
    name: readText(formData, "name"),
    category: choice(formData, "category"),
    township: choice(formData, "township"),
    period: choice(formData, "period"),
    address: readText(formData, "address"),
    summary: readText(formData, "summary"),
    description: readText(formData, "description"),
    visitNotes: readText(formData, "visitNotes"),
    protectionLevel: readText(formData, "protectionLevel"),
    latitude,
    longitude,
    coordNote: readText(formData, "coordNote"),
    featured: formData.get("featured") === "1",
    citations: parseCitations(readText(formData, "citationsJson")),
  };
}

function sniff(buffer: Buffer) {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: "jpg", type: "image/jpeg" };
  }
  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return { ext: "png", type: "image/png" };
  }
  const head = buffer.subarray(0, 6).toString("ascii");
  if (head === "GIF87a" || head === "GIF89a") return { ext: "gif", type: "image/gif" };
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: "webp", type: "image/webp" };
  }
  return null;
}

async function storeUpload(file: File) {
  if (file.size <= 0) return null;
  if (file.size > 3 * 1024 * 1024) throw new Error("单张图片不能超过 3MB。");
  const bytes = Buffer.from(await file.arrayBuffer());
  const kind = sniff(bytes);
  if (!kind) throw new Error("只接受 JPG、PNG、GIF 或 WebP 图片。");
  const name = `${crypto.randomUUID().replaceAll("-", "")}.${kind.ext}`;
  const uploadsRoot = path.join(process.cwd(), "data", "uploads");
  await fs.mkdir(uploadsRoot, { recursive: true });
  await fs.writeFile(path.join(uploadsRoot, name), bytes);
  return `/api/media/${name}`;
}

async function removeUpload(url: string) {
  const name = localUploadName(url);
  if (!name) return;
  await fs.rm(path.join(process.cwd(), "data", "uploads", name), { force: true });
}

function refreshCatalog(id?: string) {
  revalidatePath("/", "layout");
  if (id) revalidatePath(`/resources/${id}`);
}

export async function login(_state: FormState, formData: FormData): Promise<FormState> {
  const headerList = await headers();
  const address = clientAddress(headerList);
  if (tooManyAttempts(address)) {
    return { error: "尝试次数过多，请十分钟后再试。" };
  }
  const password = readText(formData, "password");
  if (!passwordsMatch(password, adminPassword())) {
    recordFailure(address);
    return { error: "密码不正确。" };
  }
  clearFailures(address);
  const jar = await cookies();
  jar.set(COOKIE_NAME, await createSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "1",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  const next = readText(formData, "next");
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function logout() {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
  redirect("/admin/login");
}

export async function saveResource(state: FormState, formData: FormData): Promise<FormState> {
  await assertAdmin();
  const createdFiles: string[] = [];
  try {
    const input = resourceFromForm(formData);
    const validation = validateResource(input);
    if (validation) return { error: validation };
    const id = readText(formData, "id").trim();
    const existing = id ? getResource(id) : null;
    if (id && !existing) return { error: "要修改的资源不存在。" };

    const kept = parsePhotoList(readText(formData, "keptPhotosJson"));
    const urlPhotos = parsePhotoList(readText(formData, "urlPhotosJson"));

    const photos: PhotoInput[] = [];
    for (const photo of kept) {
      if (!photo.url) continue;
      if (photo.url.startsWith("/api/media/")) {
        if (!localUploadName(photo.url)) return { error: "图片地址无效。" };
        photos.push(photo);
      } else if (isHttpUrl(photo.url)) {
        photos.push({ url: photo.url, caption: photo.caption });
      } else {
        return { error: "已有图片地址无效。" };
      }
    }
    for (const photo of urlPhotos) {
      if (!isHttpUrl(photo.url)) return { error: "图片链接只接受 http 或 https 地址。" };
      photos.push(photo);
    }
    const files = formData
      .getAll("photoFiles")
      .filter((item): item is File => item instanceof File && item.size > 0);
    const fileCaption = readText(formData, "photoFileCaption");
    for (const file of files) {
      const url = await storeUpload(file);
      if (!url) continue;
      createdFiles.push(url);
      photos.push({ url, caption: fileCaption });
    }
    if (photos.length > 8) return { error: "每条资源最多 8 张图片。" };

    const savedId = saveResourceRecord(id || null, input, photos);
    const previousUrls = new Set(existing?.photos.map((photo) => photo.url) ?? []);
    const nextUrls = new Set(photos.map((photo) => photo.url));
    for (const url of previousUrls) {
      if (!nextUrls.has(url)) await removeUpload(url);
    }
    refreshCatalog(savedId);
    redirect(`/resources/${savedId}?saved=1`);
  } catch (error) {
    if (isRedirectError(error)) throw error;
    await Promise.all(createdFiles.map((url) => removeUpload(url)));
    return { error: error instanceof Error ? error.message : "保存失败，请稍后再试。" };
  }
}

export async function deleteResource(formData: FormData) {
  await assertAdmin();
  const id = readText(formData, "id");
  const urls = deleteResourceRecord(id);
  await Promise.all(urls.map((url) => removeUpload(url)));
  refreshCatalog();
  redirect("/admin?deleted=1");
}
