import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { PAGE_SIZE } from "@/lib/constants";
import { SEED_RESOURCES } from "@/lib/seed-data";
import type {
  Citation,
  MapPoint,
  Photo,
  Resource,
  PhotoInput,
  ResourceDetail,
  ResourceFilters,
  ResourceInput,
} from "@/lib/types";

const globalForDb = globalThis as unknown as { nanshaDb?: DatabaseSync };

function dataDir() {
  return process.env.DATA_DIR || path.join(process.cwd(), "data");
}

export function uploadDir() {
  return path.join(dataDir(), "uploads");
}

function databasePath() {
  return path.join(dataDir(), "nansha.db");
}

type ResourceRow = {
  id: string;
  name: string;
  category: string;
  township: string;
  period: string;
  address: string;
  summary: string;
  description: string;
  visit_notes: string;
  protection_level: string;
  latitude: number | null;
  longitude: number | null;
  coord_note: string;
  featured: number;
  is_seed: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

type CitationRow = {
  id: string;
  resource_id: string;
  title: string;
  publisher: string;
  published_on: string;
  url: string;
  note: string;
  sort_order: number;
};

type PhotoRow = {
  id: string;
  resource_id: string;
  url: string;
  caption: string;
  sort_order: number;
};

function mapResource(row: ResourceRow): Resource {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    township: row.township,
    period: row.period,
    address: row.address,
    summary: row.summary,
    description: row.description,
    visitNotes: row.visit_notes,
    protectionLevel: row.protection_level,
    latitude: row.latitude,
    longitude: row.longitude,
    coordNote: row.coord_note,
    featured: row.featured === 1,
    isSeed: row.is_seed === 1,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapCitation(row: CitationRow): Citation {
  return {
    id: row.id,
    resourceId: row.resource_id,
    title: row.title,
    publisher: row.publisher,
    publishedOn: row.published_on,
    url: row.url,
    note: row.note,
    sortOrder: row.sort_order,
  };
}

function mapPhoto(row: PhotoRow): Photo {
  return {
    id: row.id,
    resourceId: row.resource_id,
    url: row.url,
    caption: row.caption,
    sortOrder: row.sort_order,
  };
}

function migrate(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS resources (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      township TEXT NOT NULL,
      period TEXT NOT NULL,
      address TEXT NOT NULL,
      summary TEXT NOT NULL,
      description TEXT NOT NULL,
      visit_notes TEXT NOT NULL DEFAULT '',
      protection_level TEXT NOT NULL DEFAULT '',
      latitude REAL,
      longitude REAL,
      coord_note TEXT NOT NULL DEFAULT '',
      featured INTEGER NOT NULL DEFAULT 0,
      is_seed INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS citations (
      id TEXT PRIMARY KEY,
      resource_id TEXT NOT NULL,
      title TEXT NOT NULL,
      publisher TEXT NOT NULL DEFAULT '',
      published_on TEXT NOT NULL DEFAULT '',
      url TEXT NOT NULL DEFAULT '',
      note TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS photos (
      id TEXT PRIMARY KEY,
      resource_id TEXT NOT NULL,
      url TEXT NOT NULL,
      caption TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_resources_category ON resources(category);
    CREATE INDEX IF NOT EXISTS idx_resources_township ON resources(township);
    CREATE INDEX IF NOT EXISTS idx_resources_period ON resources(period);
  `);
}

const FOK_BACKFILL_KEY = "backfill_fok_memorial";
const UNLOCATED_TOWNSHIP = "街镇未核到";

function insertSeedResource(
  db: DatabaseSync,
  item: (typeof SEED_RESOURCES)[number],
  now: string,
) {
  db.prepare(
    `INSERT INTO resources (
      id, name, category, township, period, address, summary, description,
      visit_notes, protection_level, latitude, longitude, coord_note,
      featured, is_seed, sort_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
  ).run(
    item.id,
    item.name,
    item.category,
    item.township,
    item.period,
    item.address,
    item.summary,
    item.description,
    item.visitNotes,
    item.protectionLevel,
    item.latitude,
    item.longitude,
    item.coordNote,
    item.featured ? 1 : 0,
    item.sortOrder,
    now,
    now,
  );
  const insertCitation = db.prepare(`
    INSERT INTO citations (
      id, resource_id, title, publisher, published_on, url, note, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  item.citations.forEach((citation, index) => {
    insertCitation.run(
      `${item.id}-c${index + 1}`,
      item.id,
      citation.title,
      citation.publisher,
      citation.publishedOn,
      citation.url,
      citation.note,
      index,
    );
  });
}

function seed(db: DatabaseSync) {
  const now = new Date().toISOString();
  db.exec("BEGIN");
  try {
    for (const item of SEED_RESOURCES) insertSeedResource(db, item, now);
    db.prepare("INSERT INTO meta (key, value) VALUES ('seeded', '1')").run();
    db.prepare("INSERT INTO meta (key, value) VALUES (?, '1')").run(FOK_BACKFILL_KEY);
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

function backfillFokMemorial(db: DatabaseSync) {
  const flagged = db.prepare("SELECT value FROM meta WHERE key = ?").get(FOK_BACKFILL_KEY) as
    | { value: string }
    | undefined;
  if (flagged?.value === "1") return;
  const existing = db.prepare("SELECT id FROM resources WHERE id = ?").get("fok-memorial") as
    | { id: string }
    | undefined;
  const item = SEED_RESOURCES.find((entry) => entry.id === "fok-memorial");
  db.exec("BEGIN");
  try {
    if (!existing && item) insertSeedResource(db, item, new Date().toISOString());
    db.prepare("INSERT INTO meta (key, value) VALUES (?, '1')").run(FOK_BACKFILL_KEY);
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

function ensureSeed(db: DatabaseSync) {
  const flagged = db.prepare("SELECT value FROM meta WHERE key = 'seeded'").get() as
    | { value: string }
    | undefined;
  if (flagged?.value === "1") return;
  const count = db.prepare("SELECT COUNT(*) AS c FROM resources").get() as { c: number };
  if (count.c > 0) {
    db.prepare("INSERT INTO meta (key, value) VALUES ('seeded', '1')").run();
    return;
  }
  seed(db);
}

export function getDb() {
  if (!globalForDb.nanshaDb) {
    fs.mkdirSync(dataDir(), { recursive: true });
    fs.mkdirSync(uploadDir(), { recursive: true });
    const db = new DatabaseSync(databasePath(), { enableForeignKeyConstraints: true });
    migrate(db);
    ensureSeed(db);
    backfillFokMemorial(db);
    globalForDb.nanshaDb = db;
  }
  return globalForDb.nanshaDb;
}

export function resetDbForTests() {
  globalForDb.nanshaDb?.close();
  globalForDb.nanshaDb = undefined;
}

function likePattern(value: string) {
  return `%${value.replace(/[\\%_]/g, (character) => `\\${character}`)}%`;
}

export function queryResources(filters: ResourceFilters) {
  const db = getDb();
  const where = ["1 = 1"];
  const params: unknown[] = [];
  if (filters.q) {
    where.push(
      "(name LIKE ? ESCAPE '\\' OR address LIKE ? ESCAPE '\\' OR summary LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\')",
    );
    const pattern = likePattern(filters.q);
    params.push(pattern, pattern, pattern, pattern);
  }
  if (filters.category) {
    where.push("category = ?");
    params.push(filters.category);
  }
  if (filters.township) {
    where.push("township = ?");
    params.push(filters.township);
  }
  if (filters.period) {
    where.push("period = ?");
    params.push(filters.period);
  }
  const clause = where.join(" AND ");
  const total = (
    db.prepare(`SELECT COUNT(*) AS c FROM resources WHERE ${clause}`).get(...params) as {
      c: number;
    }
  ).c;
  const page = Math.max(1, filters.page || 1);
  const offset = (page - 1) * PAGE_SIZE;
  const rows = db
    .prepare(
      `SELECT * FROM resources WHERE ${clause} ORDER BY sort_order ASC, name ASC LIMIT ? OFFSET ?`,
    )
    .all(...params, PAGE_SIZE, offset) as ResourceRow[];
  return {
    items: rows.map(mapResource),
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

export function listFeatured() {
  const rows = getDb()
    .prepare("SELECT * FROM resources WHERE featured = 1 ORDER BY sort_order ASC")
    .all() as ResourceRow[];
  return rows.map(mapResource);
}

export function getResource(id: string): ResourceDetail | null {
  const row = getDb().prepare("SELECT * FROM resources WHERE id = ?").get(id) as
    | ResourceRow
    | undefined;
  if (!row) return null;
  const citations = getDb()
    .prepare("SELECT * FROM citations WHERE resource_id = ? ORDER BY sort_order ASC, title ASC")
    .all(id) as CitationRow[];
  const photos = getDb()
    .prepare("SELECT * FROM photos WHERE resource_id = ? ORDER BY sort_order ASC")
    .all(id) as PhotoRow[];
  return {
    ...mapResource(row),
    citations: citations.map(mapCitation),
    photos: photos.map(mapPhoto),
  };
}

export function listMapPoints(): MapPoint[] {
  const rows = getDb()
    .prepare(
      `SELECT id, name, category, township, latitude, longitude, coord_note
       FROM resources
       WHERE latitude IS NOT NULL AND longitude IS NOT NULL
       ORDER BY sort_order ASC`,
    )
    .all() as Array<{
    id: string;
    name: string;
    category: string;
    township: string;
    latitude: number;
    longitude: number;
    coord_note: string;
  }>;
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    category: row.category,
    township: row.township,
    latitude: row.latitude,
    longitude: row.longitude,
    coordNote: row.coord_note,
  }));
}

export function listAllResources() {
  const rows = getDb()
    .prepare("SELECT * FROM resources ORDER BY sort_order ASC, updated_at DESC")
    .all() as ResourceRow[];
  return rows.map(mapResource);
}

export function listFilterOptions() {
  const db = getDb();
  const column = (name: "category" | "township" | "period") =>
    (db.prepare(`SELECT DISTINCT ${name} AS value FROM resources ORDER BY value`).all() as Array<{
      value: string;
    }>).map((row) => row.value);
  return {
    categories: column("category"),
    townships: column("township").filter((value) => value !== UNLOCATED_TOWNSHIP),
    periods: column("period"),
  };
}

export function getStats() {
  const db = getDb();
  const resources = db.prepare("SELECT COUNT(*) AS c FROM resources").get() as { c: number };
  const townships = db
    .prepare("SELECT COUNT(DISTINCT township) AS c FROM resources WHERE township != ?")
    .get(UNLOCATED_TOWNSHIP) as { c: number };
  const mapped = db
    .prepare(
      "SELECT COUNT(*) AS c FROM resources WHERE latitude IS NOT NULL AND longitude IS NOT NULL",
    )
    .get() as { c: number };
  const citations = db.prepare("SELECT COUNT(*) AS c FROM citations").get() as { c: number };
  return {
    resources: resources.c,
    townships: townships.c,
    mapped: mapped.c,
    citations: citations.c,
  };
}

export function listBibliography() {
  const resources = listAllResources();
  return resources.map((resource) => ({
    id: resource.id,
    name: resource.name,
    citations:
      (
        getDb()
          .prepare(
            "SELECT * FROM citations WHERE resource_id = ? ORDER BY sort_order ASC, title ASC",
          )
          .all(resource.id) as CitationRow[]
      ).map(mapCitation),
  }));
}

function newId(prefix: string) {
  return `${prefix}${crypto.randomUUID().replaceAll("-", "").slice(0, 12)}`;
}

export function validateResource(input: ResourceInput): string | null {
  if (!input.name.trim()) return "请填写资源名称。";
  if (input.name.trim().length > 80) return "名称请控制在 80 字以内。";
  if (!input.category.trim()) return "请填写类别。";
  if (!input.township.trim()) return "请填写街镇。";
  if (!input.period.trim()) return "请填写历史时期。";
  if (!input.address.trim()) return "请填写地址或位置。";
  if (!input.summary.trim()) return "请填写简介，供列表页显示。";
  if (input.summary.trim().length > 240) return "简介请控制在 240 字以内。";
  if (!input.description.trim() || input.description.trim().length < 40) {
    return "请填写不少于 40 字的叙述，并写清依据。";
  }
  if (input.description.length > 8000) return "叙述过长，请精简到 8000 字以内。";
  const hasCoordinate = input.latitude !== null || input.longitude !== null;
  if ((input.latitude === null) !== (input.longitude === null)) {
    return "纬度和经度需要同时填写，或同时留空。";
  }
  if (input.latitude !== null && (input.latitude < -90 || input.latitude > 90)) {
    return "纬度应在 -90 到 90 之间。";
  }
  if (input.longitude !== null && (input.longitude < -180 || input.longitude > 180)) {
    return "经度应在 -180 到 180 之间。";
  }
  if (hasCoordinate && !input.coordNote.trim()) {
    return "填写坐标时，请说明坐标来源或精度，避免把示意点写成测绘点。";
  }
  const citations = input.citations.filter((item) => item.title.trim() || item.url.trim());
  if (citations.length === 0) return "请至少填写一条资料出处。";
  for (const citation of citations) {
    if (!citation.title.trim()) return "每条出处都需要标题。";
    if (citation.url.trim() && !isHttpUrl(citation.url.trim())) {
      return "出处链接只接受 http 或 https 地址。";
    }
  }
  return null;
}

export function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function saveResourceRecord(
  id: string | null,
  input: ResourceInput,
  photos: PhotoInput[],
  options?: { isSeed?: boolean },
) {
  const error = validateResource(input);
  if (error) throw new Error(error);
  const db = getDb();
  const now = new Date().toISOString();
  const resourceId = id ?? newId("r");
  const existing = id
    ? (db.prepare("SELECT is_seed, sort_order, created_at FROM resources WHERE id = ?").get(id) as
        | { is_seed: number; sort_order: number; created_at: string }
        | undefined)
    : undefined;
  if (id && !existing) throw new Error("要修改的资源不存在。");
  const sortOrder = existing
    ? existing.sort_order
    : ((db.prepare("SELECT COALESCE(MAX(sort_order), 0) AS value FROM resources").get() as {
        value: number;
      }).value + 1);
  const citations = input.citations.filter((item) => item.title.trim());
  db.exec("BEGIN");
  try {
    if (existing) {
      db.prepare(
        `UPDATE resources SET
          name = ?, category = ?, township = ?, period = ?, address = ?, summary = ?,
          description = ?, visit_notes = ?, protection_level = ?, latitude = ?, longitude = ?,
          coord_note = ?, featured = ?, updated_at = ?
         WHERE id = ?`,
      ).run(
        input.name.trim(),
        input.category.trim(),
        input.township.trim(),
        input.period.trim(),
        input.address.trim(),
        input.summary.trim(),
        input.description.trim(),
        input.visitNotes.trim(),
        input.protectionLevel.trim(),
        input.latitude,
        input.longitude,
        input.coordNote.trim(),
        input.featured ? 1 : 0,
        now,
        resourceId,
      );
    } else {
      db.prepare(
        `INSERT INTO resources (
          id, name, category, township, period, address, summary, description,
          visit_notes, protection_level, latitude, longitude, coord_note,
          featured, is_seed, sort_order, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        resourceId,
        input.name.trim(),
        input.category.trim(),
        input.township.trim(),
        input.period.trim(),
        input.address.trim(),
        input.summary.trim(),
        input.description.trim(),
        input.visitNotes.trim(),
        input.protectionLevel.trim(),
        input.latitude,
        input.longitude,
        input.coordNote.trim(),
        input.featured ? 1 : 0,
        options?.isSeed ? 1 : 0,
        sortOrder,
        now,
        now,
      );
    }
    db.prepare("DELETE FROM citations WHERE resource_id = ?").run(resourceId);
    const insertCitation = db.prepare(
      `INSERT INTO citations (id, resource_id, title, publisher, published_on, url, note, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    citations.forEach((citation, index) => {
      insertCitation.run(
        newId("c"),
        resourceId,
        citation.title.trim(),
        citation.publisher.trim(),
        citation.publishedOn.trim(),
        citation.url.trim(),
        citation.note.trim(),
        index,
      );
    });
    db.prepare("DELETE FROM photos WHERE resource_id = ?").run(resourceId);
    const insertPhoto = db.prepare(
      `INSERT INTO photos (id, resource_id, url, caption, sort_order) VALUES (?, ?, ?, ?, ?)`,
    );
    photos.forEach((photo, index) => {
      insertPhoto.run(newId("p"), resourceId, photo.url, photo.caption.trim(), index);
    });
    db.exec("COMMIT");
  } catch (cause) {
    db.exec("ROLLBACK");
    throw cause;
  }
  return resourceId;
}

export function deleteResourceRecord(id: string) {
  const db = getDb();
  const photos = db.prepare("SELECT url FROM photos WHERE resource_id = ?").all(id) as Array<{
    url: string;
  }>;
  const result = db.prepare("DELETE FROM resources WHERE id = ?").run(id);
  if (result.changes === 0) throw new Error("要删除的资源不存在。");
  return photos.map((photo) => photo.url);
}

export function localUploadName(url: string) {
  if (!url.startsWith("/api/media/")) return null;
  const name = decodeURIComponent(url.slice("/api/media/".length));
  if (!/^[\w.-]+$/.test(name)) return null;
  return name;
}

/** First administrator-supplied photo for each visible card, in one query. */
export function getResourceCoverPhotos(ids: string[]): Map<string, Photo> {
  if (!ids.length) return new Map();
  const rows = getDb().prepare(
    `SELECT * FROM photos WHERE resource_id IN (${ids.map(() => "?").join(",")}) ORDER BY sort_order ASC, id ASC`,
  ).all(...ids) as PhotoRow[];
  const covers = new Map<string, Photo>();
  for (const row of rows) {
    const photo = mapPhoto(row);
    if (!covers.has(photo.resourceId)) covers.set(photo.resourceId, photo);
  }
  return covers;
}
