import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import test, { before } from "node:test";
import type { ResourceInput } from "../src/lib/types.ts";
import type * as DbModule from "../src/lib/db";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nansha-test-"));
process.env.DATA_DIR = dir;

let db: typeof DbModule;

before(async () => {
  db = await import("../src/lib/db");
});

const sample = (): ResourceInput => ({
  name: "测试纪念点",
  category: "教育基地",
  township: "南沙街道",
  period: "中国特色社会主义新时代",
  address: "广州市南沙区测试路 1 号",
  summary: "用于验证手动添加、修改和删除的测试条目。",
  description: "这是自动化测试写入的条目，用来确认数据库可以新增、修改、删除，并且在重新打开后仍然保留管理员写入的内容。",
  visitNotes: "测试条目，不对外开放。",
  protectionLevel: "测试",
  latitude: 22.8,
  longitude: 113.5,
  coordNote: "测试坐标，不是实地测绘。",
  featured: false,
  citations: [
    {
      title: "测试出处",
      publisher: "测试",
      publishedOn: "2026-11-22",
      url: "https://example.com/source",
      note: "仅用于功能测试",
    },
  ],
});

test("种子数据齐全且每条都有出处", () => {
  const resources = db.listAllResources();
  assert.equal(resources.length, 15);
  for (const resource of resources) {
    const detail = db.getResource(resource.id);
    assert.ok(detail, resource.id);
    assert.ok(detail.citations.some((citation) => citation.url.startsWith("http")), resource.id);
    assert.ok(detail.description.length > 80, resource.id);
    assert.equal(detail.description.includes("lorem"), false);
  }
  const yang = db.getResource("yang-caisheng-tomb");
  assert.ok(yang?.description.includes("1976年入伍"));
  assert.ok(yang?.description.includes("241平方米"));
  const wu = db.getResource("wu-chaoke-tomb");
  assert.ok(wu?.description.includes("44.51平方米"));
  assert.equal(wu?.description.includes("不选一边"), false);
  const xian = db.getResource("xian-xinghai-memorial");
  assert.ok(xian?.description.includes("2019年1月"));
  assert.equal(xian?.description.includes("出生于湴湄"), false);
  const puzhou = db.getResource("puzhou-fort");
  assert.ok(puzhou?.description.includes("1982年作为虎门炮台的组成部分"));
  const dajiao = db.getResource("dajiao-fort");
  assert.ok(dajiao?.description.includes("广州市海防教育基地主体为大角炮台遗址"));
  const fok = db.getResource("fok-memorial");
  assert.ok(fok);
  assert.equal(fok.address.includes("海滨路"), false);
  assert.equal(fok.address.includes("175"), false);
  assert.equal(fok.latitude, null);
  assert.equal(fok.longitude, null);
  assert.ok(fok.address.includes("天后路88号"));
  assert.ok(fok.visitNotes.includes("周一闭馆"));
  assert.equal(fok.township, "港湾街道");
  assert.ok(fok.citations.some((citation) => citation.url.includes("post_11105373")));
  assert.ok(fok.citations.some((citation) => citation.url.includes("post_9866875")));
  assert.ok(fok.citations.some((citation) => citation.url.includes("post_10809895")));
});

test("旧库缺少纪念馆时只补这一条，不覆盖已有正文", () => {
  const puzhouBefore = db.getResource("puzhou-fort")?.description;
  db.deleteResourceRecord("fok-memorial");
  db.resetDbForTests();
  const raw = new DatabaseSync(path.join(dir, "nansha.db"));
  raw.prepare("DELETE FROM meta WHERE key = ?").run("backfill_fok_memorial");
  raw.close();
  const fok = db.getResource("fok-memorial");
  assert.ok(fok);
  assert.equal(fok.address.includes("海滨路"), false);
  assert.equal(db.getResource("puzhou-fort")?.description, puzhouBefore);
  assert.equal(db.listAllResources().length, 15);
});

test("可以新增、修改、删除，并在重新打开数据库后保留", () => {
  const id = db.saveResourceRecord(null, sample(), [
    { url: "https://example.com/photo.jpg", caption: "测试图片" },
  ]);
  assert.equal(db.getResource(id)?.photos.length, 1);
  db.saveResourceRecord(id, { ...sample(), name: "测试纪念点（已修订）" }, []);
  assert.equal(db.getResource(id)?.name, "测试纪念点（已修订）");
  assert.equal(db.getResource(id)?.photos.length, 0);
  assert.equal(db.getResource(id)?.isSeed, false);

  db.resetDbForTests();
  assert.equal(db.getResource(id)?.name, "测试纪念点（已修订）");
  const removed = db.deleteResourceRecord(id);
  assert.deepEqual(removed, []);
  assert.equal(db.getResource(id), null);
});

test("没有出处或坐标说明时拒绝保存", () => {
  assert.throws(() => db.saveResourceRecord(null, { ...sample(), citations: [] }, []));
  assert.throws(() =>
    db.saveResourceRecord(null, { ...sample(), latitude: 22.1, longitude: 113.2, coordNote: "" }, []),
  );
});

test("删光条目后重启不会把种子数据自动写回", () => {
  for (const resource of db.listAllResources()) db.deleteResourceRecord(resource.id);
  db.resetDbForTests();
  assert.equal(db.listAllResources().length, 0);
});
