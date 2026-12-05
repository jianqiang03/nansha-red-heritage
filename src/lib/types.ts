export type Citation = {
  id: string;
  resourceId: string;
  title: string;
  publisher: string;
  publishedOn: string;
  url: string;
  note: string;
  sortOrder: number;
};

export type Photo = {
  id: string;
  resourceId: string;
  url: string;
  caption: string;
  sortOrder: number;
};

export type Resource = {
  id: string;
  name: string;
  category: string;
  township: string;
  period: string;
  address: string;
  summary: string;
  description: string;
  visitNotes: string;
  protectionLevel: string;
  latitude: number | null;
  longitude: number | null;
  coordNote: string;
  featured: boolean;
  isSeed: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type ResourceDetail = Resource & {
  photos: Photo[];
  citations: Citation[];
};

export type CitationInput = {
  title: string;
  publisher: string;
  publishedOn: string;
  url: string;
  note: string;
};

export type PhotoInput = {
  url: string;
  caption: string;
};

export type ResourceInput = {
  name: string;
  category: string;
  township: string;
  period: string;
  address: string;
  summary: string;
  description: string;
  visitNotes: string;
  protectionLevel: string;
  latitude: number | null;
  longitude: number | null;
  coordNote: string;
  featured: boolean;
  citations: CitationInput[];
};

export type ResourceFilters = {
  q: string;
  category: string;
  township: string;
  period: string;
  page: number;
};

export type MapPoint = {
  id: string;
  name: string;
  category: string;
  township: string;
  latitude: number;
  longitude: number;
  coordNote: string;
};
