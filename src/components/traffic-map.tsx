"use client";

import { useEffect, useRef } from "react";
import type { Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  TRAFFIC_STATUS_META,
  type TrafficMapPoint,
} from "@/lib/traffic-shared";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}

export function TrafficMap({
  points,
  variant = "full",
  className = "h-full w-full",
}: {
  points: TrafficMapPoint[];
  variant?: "mini" | "full";
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const mod = await import("leaflet");
        const L = (mod.default ?? mod) as typeof import("leaflet");
        if (cancelled || !containerRef.current) return;

        if (mapRef.current) {
          mapRef.current.remove();
          mapRef.current = null;
        }

        const isMini = variant === "mini";
        const map = L.map(containerRef.current, {
          center: [-6.215, 106.835],
          zoom: 11,
          minZoom: 10,
          maxZoom: 14,
          zoomControl: !isMini,
          attributionControl: !isMini,
          scrollWheelZoom: !isMini,
          dragging: !isMini,
          doubleClickZoom: !isMini,
          boxZoom: false,
          keyboard: !isMini,
          touchZoom: !isMini,
        });
        mapRef.current = map;

        // Tile resmi OpenStreetMap (tanpa API key) + filter gelap via CSS
        // (.map-tiles-dark di globals.css). Sebelumnya memakai CARTO, namun
        // sekarang tile-nya menampilkan watermark "API KEY REQUIRED".
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
          maxZoom: 19,
          className: "map-tiles-dark",
        }).addTo(map);

        const bounds: [number, number][] = [];

        for (const point of points) {
          const meta = TRAFFIC_STATUS_META[point.status];
          bounds.push([point.lat, point.lon]);

          const marker = L.circleMarker([point.lat, point.lon], {
            radius: isMini ? 7 : 10,
            color: "#06101f",
            weight: 2,
            fillColor: meta.color,
            fillOpacity: 0.95,
          }).addTo(map);

          if (isMini) {
            marker.bindTooltip(`${point.shortName}: ${meta.label}`, {
              direction: "top",
              offset: [0, -6],
              opacity: 0.95,
            });
          } else {
            marker.bindTooltip(`${point.shortName} — ${meta.label}`, {
              direction: "top",
              offset: [0, -10],
              opacity: 0.95,
            });
            marker.bindPopup(
              `<div style="min-width:196px">` +
                `<div style="font-weight:700;font-size:13px;margin-bottom:2px">${escapeHtml(point.name)}</div>` +
                `<div style="color:#93a6c4;font-size:11px;margin-bottom:8px">${escapeHtml(point.area)}</div>` +
                `<div style="display:flex;justify-content:space-between;gap:14px"><span>Kecepatan</span><strong>${point.currentSpeed} km/jam</strong></div>` +
                `<div style="display:flex;justify-content:space-between;gap:14px"><span>Arus bebas</span><span>${point.freeFlowSpeed} km/jam</span></div>` +
                `<div style="display:flex;justify-content:space-between;gap:14px"><span>Indeks</span><strong style="color:${meta.color}">${point.index}/100 · ${meta.label}</strong></div>` +
                (point.roadClosure
                  ? `<div style="margin-top:6px;color:#fca5a5;font-weight:600">Jalan ditutup</div>`
                  : "") +
                `</div>`,
            );
          }
        }

        const fit = () => {
          if (bounds.length > 0) {
            map.fitBounds(L.latLngBounds(bounds), {
              padding: isMini ? [24, 24] : [42, 42],
              animate: false,
            });
          }
        };
        fit();

        // Container bisa berubah ukuran setelah hydrate (grid/streaming);
        // hitung ulang ukuran lalu fit ulang agar semua titik masuk peta.
        const timer = window.setTimeout(() => {
          map.invalidateSize();
          fit();
        }, 220);
        map.once("unload", () => window.clearTimeout(timer));
      } catch (err) {
        console.error("[traffic-map] gagal memuat peta:", err);
      }
    })();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [points, variant]);

  return (
    <div
      ref={containerRef}
      className={className}
      role={variant === "full" ? "region" : "img"}
      aria-label={
        variant === "mini"
          ? "Peta ringkas kepadatan delapan ruas jalan utama Jakarta"
          : "Peta kepadatan lalu lintas delapan ruas jalan utama Jakarta"
      }
    />
  );
}
