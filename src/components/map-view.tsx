"use client";

import { useEffect, useRef } from "react";
import type { Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import type { MapPoint } from "@/lib/types";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function MapView({ points, className }: { points: MapPoint[]; className?: string }) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const signature = points
    .map((point) => `${point.id}:${point.latitude}:${point.longitude}`)
    .join("|");

  useEffect(() => {
    const node = nodeRef.current;
    if (!node) return;
    let map: LeafletMap | null = null;
    let cancelled = false;

    void (async () => {
      const leaflet = await import("leaflet");
      if (cancelled) return;
      map = leaflet.map(node, { scrollWheelZoom: true });
      leaflet
        .tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> 贡献者',
          maxZoom: 18,
        })
        .addTo(map);
      const markers = points.map((point) => {
        const marker = leaflet.circleMarker([point.latitude, point.longitude], {
          radius: 8,
          color: "#5a1414",
          weight: 2,
          fillColor: "#7c1e1e",
          fillOpacity: 0.92,
        });
        marker.bindPopup(
          `<strong>${escapeHtml(point.name)}</strong><br/>${escapeHtml(point.township)} · ${escapeHtml(point.category)}<br/><a href="/resources/${encodeURIComponent(point.id)}">查看详情</a>`,
        );
        return marker;
      });
      const group = leaflet.featureGroup(markers).addTo(map);
      if (points.length === 1) {
        map.setView([points[0].latitude, points[0].longitude], 14);
      } else {
        map.fitBounds(group.getBounds().pad(0.25));
      }
      window.setTimeout(() => map?.invalidateSize(), 0);
    })();

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [signature, points]);

  return <div ref={nodeRef} className={className ?? "h-[28rem] w-full"} />;
}
