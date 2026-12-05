import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const selectClass = "filter-control";

export function FilterBar({
  q,
  category,
  township,
  period,
  categories,
  townships,
  periods,
}: {
  q: string;
  category: string;
  township: string;
  period: string;
  categories: string[];
  townships: string[];
  periods: string[];
}) {
  return (
    <form method="get" action="/resources" className="filter-form">
      <div className="filter-field filter-field-grow">
        <Label htmlFor="q">搜索</Label>
        <Input id="q" name="q" defaultValue={q} placeholder="名称、地址或叙述" className="filter-control" />
      </div>
      <div className="filter-field">
        <Label htmlFor="category">类别</Label>
        <select id="category" name="category" defaultValue={category} className={selectClass}>
          <option value="">全部类别</option>
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>
      <div className="filter-field">
        <Label htmlFor="township">街镇</Label>
        <select id="township" name="township" defaultValue={township} className={selectClass}>
          <option value="">全部街镇</option>
          {townships.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>
      <div className="filter-field">
        <Label htmlFor="period">历史时期</Label>
        <select id="period" name="period" defaultValue={period} className={selectClass}>
          <option value="">全部时期</option>
          {periods.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>
      <div className="filter-actions">
        <Button type="submit" className="filter-text">
          筛选
        </Button>
        <Button variant="outline" className="filter-text" render={<Link href="/resources" />}>
          清除条件
        </Button>
      </div>
    </form>
  );
}
