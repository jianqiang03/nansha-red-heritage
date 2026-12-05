"use client";

import { useState } from "react";
import { useActionState } from "react";
import { saveResource, type FormState } from "@/lib/actions";
import { CATEGORIES, PERIODS, TOWNSHIPS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type CitationDraft = {
  title: string;
  publisher: string;
  publishedOn: string;
  url: string;
  note: string;
};

type PhotoDraft = { url: string; caption: string };

export type ResourceFormInitial = {
  id?: string;
  name: string;
  category: string;
  township: string;
  period: string;
  address: string;
  summary: string;
  description: string;
  visitNotes: string;
  protectionLevel: string;
  latitude: string;
  longitude: string;
  coordNote: string;
  featured: boolean;
  citations: CitationDraft[];
  photos: PhotoDraft[];
};

const emptyCitation = (): CitationDraft => ({
  title: "",
  publisher: "",
  publishedOn: "",
  url: "",
  note: "",
});

export const emptyResourceForm: ResourceFormInitial = {
  name: "",
  category: "",
  township: "",
  period: "",
  address: "",
  summary: "",
  description: "",
  visitNotes: "",
  protectionLevel: "",
  latitude: "",
  longitude: "",
  coordNote: "",
  featured: false,
  citations: [emptyCitation()],
  photos: [],
};

const selectClass =
  "h-11 w-full rounded-lg border border-input bg-card px-3 text-base text-foreground";

function choiceState(value: string, options: readonly string[]) {
  if (!value) return { selected: "", custom: "" };
  if (options.includes(value)) return { selected: value, custom: "" };
  return { selected: "__custom", custom: value };
}

export function ResourceForm({ initial }: { initial: ResourceFormInitial }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveResource, {});
  const [category, setCategory] = useState(choiceState(initial.category, CATEGORIES));
  const [township, setTownship] = useState(choiceState(initial.township, TOWNSHIPS));
  const [period, setPeriod] = useState(choiceState(initial.period, PERIODS));
  const [citations, setCitations] = useState<CitationDraft[]>(
    initial.citations.length > 0 ? initial.citations : [emptyCitation()],
  );
  const [photos, setPhotos] = useState(initial.photos.map((photo) => ({ ...photo, keep: true })));
  const [urlPhotos, setUrlPhotos] = useState<PhotoDraft[]>([{ url: "", caption: "" }]);

  return (
    <form action={action} className="grid gap-8">
      {initial.id ? <input type="hidden" name="id" value={initial.id} /> : null}
      <input type="hidden" name="citationsJson" value={JSON.stringify(citations)} />
      <input
        type="hidden"
        name="keptPhotosJson"
        value={JSON.stringify(
          photos.filter((photo) => photo.keep).map(({ url, caption }) => ({ url, caption })),
        )}
      />
      <input type="hidden" name="urlPhotosJson" value={JSON.stringify(urlPhotos)} />
      {state.error ? (
        <p role="alert" className="border border-destructive bg-card px-4 py-3 text-destructive">
          {state.error}
        </p>
      ) : null}

      <section className="grid gap-4">
        <h2 className="font-serif text-2xl">基本信息</h2>
        <div>
          <Label htmlFor="name">名称（必填）</Label>
          <Input id="name" name="name" required maxLength={80} defaultValue={initial.name} className="mt-2" />
        </div>
        <ChoiceField
          label="类别"
          name="category"
          options={CATEGORIES}
          state={category}
          onChange={setCategory}
        />
        <ChoiceField
          label="街镇"
          name="township"
          options={TOWNSHIPS}
          state={township}
          onChange={setTownship}
        />
        <ChoiceField label="历史时期" name="period" options={PERIODS} state={period} onChange={setPeriod} />
        <div>
          <Label htmlFor="address">地址或位置（必填）</Label>
          <Input id="address" name="address" required defaultValue={initial.address} className="mt-2" />
        </div>
        <div>
          <Label htmlFor="protectionLevel">保护身份或设施性质</Label>
          <Input
            id="protectionLevel"
            name="protectionLevel"
            defaultValue={initial.protectionLevel}
            placeholder="例如：全国重点文物保护单位。未能核实就写明未核实"
            className="mt-2"
          />
        </div>
        <label className="flex items-center gap-3 text-base">
          <input type="checkbox" name="featured" value="1" defaultChecked={initial.featured} className="size-4" />
          在首页作为重点资源展示
        </label>
      </section>

      <section className="grid gap-4">
        <h2 className="font-serif text-2xl">文字</h2>
        <div>
          <Label htmlFor="summary">列表简介（必填）</Label>
          <Textarea
            id="summary"
            name="summary"
            required
            maxLength={240}
            defaultValue={initial.summary}
            className="mt-2 min-h-24"
          />
        </div>
        <div>
          <Label htmlFor="description">叙述（必填）</Label>
          <Textarea
            id="description"
            name="description"
            required
            defaultValue={initial.description}
            className="mt-2 min-h-64"
            placeholder="写清地点、史事和依据。不同来源不一致时并列说明，不要把推测写成定论。"
          />
        </div>
        <div>
          <Label htmlFor="visitNotes">参观说明</Label>
          <Textarea
            id="visitNotes"
            name="visitNotes"
            defaultValue={initial.visitNotes}
            className="mt-2"
            placeholder="只写已经核实的开放信息。不知道开放时间就不要编造。"
          />
        </div>
      </section>

      <section className="grid gap-4">
        <h2 className="font-serif text-2xl">位置坐标</h2>
        <p className="text-sm leading-7 text-muted-foreground">
          没有可靠坐标就留空。示意性的地图点必须在说明里写清来源和误差，不能冒充测绘坐标。
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="latitude">纬度</Label>
            <Input id="latitude" name="latitude" inputMode="decimal" defaultValue={initial.latitude} className="mt-2" />
          </div>
          <div>
            <Label htmlFor="longitude">经度</Label>
            <Input id="longitude" name="longitude" inputMode="decimal" defaultValue={initial.longitude} className="mt-2" />
          </div>
        </div>
        <div>
          <Label htmlFor="coordNote">坐标说明</Label>
          <Textarea id="coordNote" name="coordNote" defaultValue={initial.coordNote} className="mt-2" />
        </div>
      </section>

      <section className="grid gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-serif text-2xl">资料出处</h2>
          <Button
            type="button"
            variant="outline"
            className="h-11"
            onClick={() => setCitations((items) => [...items, emptyCitation()])}
          >
            增加一条出处
          </Button>
        </div>
        {citations.map((citation, index) => (
          <fieldset key={index} className="grid gap-3 border border-border p-4">
            <legend className="px-1 text-sm">出处 {index + 1}</legend>
            <Label htmlFor={`citation-title-${index}`}>标题</Label>
            <Input
              id={`citation-title-${index}`}
              value={citation.title}
              onChange={(event) => updateCitation(index, "title", event.target.value)}
            />
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <Label htmlFor={`citation-publisher-${index}`}>发布机构</Label>
                <Input
                  id={`citation-publisher-${index}`}
                  value={citation.publisher}
                  onChange={(event) => updateCitation(index, "publisher", event.target.value)}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor={`citation-date-${index}`}>日期</Label>
                <Input
                  id={`citation-date-${index}`}
                  value={citation.publishedOn}
                  onChange={(event) => updateCitation(index, "publishedOn", event.target.value)}
                  placeholder="2025-11-20"
                  className="mt-2"
                />
              </div>
            </div>
            <Label htmlFor={`citation-url-${index}`}>链接</Label>
            <Input
              id={`citation-url-${index}`}
              value={citation.url}
              onChange={(event) => updateCitation(index, "url", event.target.value)}
              placeholder="https://"
            />
            <Label htmlFor={`citation-note-${index}`}>引用说明</Label>
            <Textarea
              id={`citation-note-${index}`}
              value={citation.note}
              onChange={(event) => updateCitation(index, "note", event.target.value)}
              className="min-h-20"
            />
            {citations.length > 1 ? (
              <Button
                type="button"
                variant="outline"
                className="h-10 justify-self-start"
                onClick={() => setCitations((items) => items.filter((_, itemIndex) => itemIndex !== index))}
              >
                移除此条
              </Button>
            ) : null}
          </fieldset>
        ))}
      </section>

      <section className="grid gap-4">
        <h2 className="font-serif text-2xl">图片</h2>
        {photos.length > 0 ? (
          <ul className="grid gap-4">
            {photos.map((photo, index) => (
              <li key={`${photo.url}-${index}`} className="grid gap-3 border border-border p-4 md:grid-cols-[8rem_1fr]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.url} alt="" className="h-28 w-full object-cover" />
                <div className="grid gap-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={photo.keep}
                      onChange={(event) =>
                        setPhotos((items) =>
                          items.map((item, itemIndex) =>
                            itemIndex === index ? { ...item, keep: event.target.checked } : item,
                          ),
                        )
                      }
                    />
                    保留这张图片
                  </label>
                  <Label htmlFor={`photo-caption-${index}`}>说明</Label>
                  <Input
                    id={`photo-caption-${index}`}
                    value={photo.caption}
                    onChange={(event) =>
                      setPhotos((items) =>
                        items.map((item, itemIndex) =>
                          itemIndex === index ? { ...item, caption: event.target.value } : item,
                        ),
                      )
                    }
                  />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">目前没有图片。</p>
        )}
        <div className="grid gap-3">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg">图片链接</h3>
            <Button
              type="button"
              variant="outline"
              className="h-10"
              onClick={() => setUrlPhotos((items) => [...items, { url: "", caption: "" }])}
            >
              增加链接
            </Button>
          </div>
          {urlPhotos.map((photo, index) => (
            <div key={index} className="grid gap-2 md:grid-cols-2">
              <Input
                aria-label={`图片链接 ${index + 1}`}
                value={photo.url}
                placeholder="https:// 图片地址"
                onChange={(event) =>
                  setUrlPhotos((items) =>
                    items.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, url: event.target.value } : item,
                    ),
                  )
                }
              />
              <Input
                aria-label={`图片说明 ${index + 1}`}
                value={photo.caption}
                placeholder="图片说明，可留空"
                onChange={(event) =>
                  setUrlPhotos((items) =>
                    items.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, caption: event.target.value } : item,
                    ),
                  )
                }
              />
            </div>
          ))}
        </div>
        <div>
          <Label htmlFor="photoFiles">从本机上传</Label>
          <Input id="photoFiles" name="photoFiles" type="file" accept="image/jpeg,image/png,image/gif,image/webp" multiple className="mt-2" />
          <p className="mt-2 text-sm text-muted-foreground">JPG、PNG、GIF 或 WebP，单张不超过 3MB，每条资源合计不超过 8 张。</p>
        </div>
        <div>
          <Label htmlFor="photoFileCaption">本次上传图片的说明</Label>
          <Input id="photoFileCaption" name="photoFileCaption" className="mt-2" placeholder="将用于这次新上传的全部图片，可留空" />
        </div>
      </section>

      <div className="sticky bottom-0 border-t border-border bg-background py-4">
        <Button type="submit" className="h-11 px-6 text-base" disabled={pending}>
          {pending ? "正在保存…" : "保存并发布到公开页面"}
        </Button>
      </div>
    </form>
  );

  function updateCitation(index: number, key: keyof CitationDraft, value: string) {
    setCitations((items) =>
      items.map((item, itemIndex) => (itemIndex === index ? { ...item, [key]: value } : item)),
    );
  }
}

function ChoiceField({
  label,
  name,
  options,
  state,
  onChange,
}: {
  label: string;
  name: string;
  options: readonly string[];
  state: { selected: string; custom: string };
  onChange: (value: { selected: string; custom: string }) => void;
}) {
  return (
    <div>
      <Label htmlFor={name}>{label}（必填）</Label>
      <select
        id={name}
        name={name}
        value={state.selected}
        onChange={(event) => onChange({ ...state, selected: event.target.value })}
        className={`${selectClass} mt-2`}
        required
      >
        <option value="">请选择</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
        <option value="__custom">其他（自行填写）</option>
      </select>
      {state.selected === "__custom" ? (
        <Input
          name={`${name}Custom`}
          value={state.custom}
          onChange={(event) => onChange({ ...state, custom: event.target.value })}
          className="mt-2"
          placeholder={`填写${label}`}
          required
        />
      ) : null}
    </div>
  );
}
