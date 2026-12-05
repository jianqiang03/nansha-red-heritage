import { CATEGORIES, PERIODS, TOWNSHIPS } from "@/lib/constants";

export function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export function mergeOptions(preset: readonly string[], current: string[]) {
  return [...new Set([...preset, ...current])];
}

export function catalogOptions(current: {
  categories: string[];
  townships: string[];
  periods: string[];
}) {
  return {
    categories: mergeOptions(CATEGORIES, current.categories),
    townships: mergeOptions(TOWNSHIPS, current.townships),
    periods: mergeOptions(PERIODS, current.periods),
  };
}

export function resourceHref(
  filters: { q: string; category: string; township: string; period: string },
  page: number,
) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  if (filters.township) params.set("township", filters.township);
  if (filters.period) params.set("period", filters.period);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/resources?${query}` : "/resources";
}
