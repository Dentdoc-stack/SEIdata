"use client";

import "leaflet/dist/leaflet.css";

import L from "leaflet";
import { useEffect, useMemo, useRef } from "react";
import { CircleMarker, MapContainer, TileLayer, Tooltip, Popup, useMap } from "react-leaflet";

import { Center } from "@/types/kpsemms";

interface FocusRequest {
  latitude: number;
  longitude: number;
  centerId?: number;
}

interface KPMapProps {
  centers: Center[];
  selectedCenterId?: number;
  onCenterSelect: (centerId: number) => void;
  focusRequest: FocusRequest | null;
}

const MIN_RADIUS = 7;
const MAX_RADIUS = 28;

/** Radius using square-root normalisation; zero-enrollment centres still render at MIN_RADIUS. */
const calcRadius = (total: number, maxTotal: number): number => {
  if (total <= 0 || maxTotal <= 0) return MIN_RADIUS;
  return MIN_RADIUS + Math.sqrt(total / maxTotal) * (MAX_RADIUS - MIN_RADIUS);
};

/**
 * Value-based colour gradient matching the HTML prototype:
 *   very low  → #5eead4 (light teal)
 *   low       → #14b8a6 (teal)
 *   medium    → #f59e0b (amber)
 *   high      → #ef4444 (red)
 */
const bubbleColor = (total: number, maxTotal: number): string => {
  if (total <= 0 || maxTotal <= 0) return "#cfd4dc";
  const t = total / maxTotal;
  if (t < 0.15) return "#5eead4";
  if (t < 0.35) return "#14b8a6";
  if (t < 0.60) return "#f59e0b";
  return "#ef4444";
};

const overlayLegend = [
  { color: "#5eead4", label: "Low (under 40)" },
  { color: "#14b8a6", label: "Moderate (40–100)" },
  { color: "#f59e0b", label: "High (100–155)" },
  { color: "#ef4444", label: "Very high (155+)" },
];

function FocusController({
  focusRequest,
  selectedCenterId,
  markerRefs
}: {
  focusRequest: FocusRequest | null;
  selectedCenterId?: number;
  markerRefs: React.MutableRefObject<Record<number, L.CircleMarker>>;
}) {
  const map = useMap();

  useEffect(() => {
    if (!focusRequest) return;
    map.flyTo([focusRequest.latitude, focusRequest.longitude], Math.max(map.getZoom(), 9), {
      animate: true,
      duration: 0.8
    });
    if (focusRequest.centerId) {
      const marker = markerRefs.current[focusRequest.centerId];
      marker?.openPopup();
    }
  }, [focusRequest, map, markerRefs]);

  useEffect(() => {
    if (!selectedCenterId) return;
    const marker = markerRefs.current[selectedCenterId];
    marker?.openPopup();
  }, [selectedCenterId, markerRefs]);

  return null;
}

export default function KPMap({ centers, selectedCenterId, onCenterSelect, focusRequest }: KPMapProps) {
  const markerRefs = useRef<Record<number, L.CircleMarker>>({});

  const maxEnrollment = useMemo(
    () => centers.reduce((max, c) => Math.max(max, c.boysCount + c.girlsCount), 0),
    [centers]
  );

  return (
    <div style={{ width: "100%", height: "100%", minHeight: 540, position: "relative" }}>
      <MapContainer
        center={[34.1, 71.7]}
        zoom={7}
        minZoom={6}
        maxZoom={13}
        scrollWheelZoom
        style={{ width: "100%", height: "100%", minHeight: 540 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; CARTO'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />

        {centers.map((center) => {
          const total = center.boysCount + center.girlsCount;
          const boyPct = total > 0 ? Math.round((center.boysCount / total) * 100) : 50;
          const girlPct = total > 0 ? 100 - boyPct : 50;
          const selected = center.id === selectedCenterId;
          const radius = calcRadius(total, maxEnrollment);
          const fillColor = bubbleColor(total, maxEnrollment);

          const catLabel = center.category === "MR_PH" ? "MR & PH" : center.category;
          const catBg =
            center.category === "DD" ? "#ccfbf1" :
            center.category === "MR_PH" ? "#fef3c7" : "#fee2e2";
          const catColor =
            center.category === "DD" ? "#0f766e" :
            center.category === "MR_PH" ? "#b45309" : "#b91c1c";

          return (
            <CircleMarker
              key={center.id}
              center={[center.latitude, center.longitude]}
              radius={radius}
              eventHandlers={{ click: () => onCenterSelect(center.id) }}
              pathOptions={{
                fillColor,
                color: selected ? "#1a1f2e" : "#ffffff",
                weight: selected ? 3 : 2,
                fillOpacity: selected ? 0.95 : 0.82,
                opacity: 1
              }}
              ref={(marker) => {
                if (!marker) return;
                markerRefs.current[center.id] = marker;
              }}
            >
              <Tooltip direction="top" offset={[0, -radius - 2]} opacity={0.95}>
                <span style={{ fontWeight: 600 }}>{center.name}</span>
              </Tooltip>

              <Popup minWidth={280} maxWidth={320}>
                {/* Popup uses inline styles + hardcoded fallbacks so CSS vars resolve inside Leaflet's DOM */}
                <div style={{ minWidth: 280, fontFamily: "Inter, system-ui, sans-serif" }}>

                  {/* Dark header */}
                  <div style={{ padding: "16px 18px 14px", background: "#1a1f2e", color: "#fff" }}>
                    <div style={{ fontFamily: "Fraunces, Georgia, serif", fontSize: "1.05rem", fontWeight: 600, letterSpacing: "-0.01em", lineHeight: 1.25 }}>
                      {center.name}
                    </div>
                    <div style={{ fontSize: "0.68rem", opacity: 0.55, marginTop: 5, textTransform: "uppercase", letterSpacing: "0.09em", fontWeight: 500 }}>
                      Khyber Pakhtunkhwa · 2016–17
                    </div>
                  </div>

                  {/* Hero — total students */}
                  <div style={{ padding: "12px 18px", background: "#fafaf7", display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: "1px solid #e8e6e0" }}>
                    <div style={{ fontSize: "0.7rem", color: "#8a90a3", textTransform: "uppercase", letterSpacing: "0.09em", fontWeight: 500 }}>
                      Total Students
                    </div>
                    <div style={{ fontFamily: "Fraunces, Georgia, serif", fontSize: "1.85rem", fontWeight: 600, lineHeight: 1, color: "#1a1f2e", fontVariantNumeric: "tabular-nums" }}>
                      {total}
                    </div>
                  </div>

                  {/* Body */}
                  <div style={{ padding: "14px 18px" }}>

                    {/* Category chip */}
                    <div style={{ marginBottom: 12 }}>
                      <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: "0.68rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", background: catBg, color: catColor }}>
                        {catLabel}
                      </span>
                    </div>

                    {/* Gender split */}
                    <div style={{ marginBottom: 12 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "#8a90a3", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6, fontWeight: 500 }}>
                        <span>Gender split</span>
                        <span>{boyPct}% / {girlPct}%</span>
                      </div>
                      <div style={{ display: "flex", height: 8, borderRadius: 4, overflow: "hidden", background: "#e8e6e0" }}>
                        <div style={{ width: `${boyPct}%`, height: "100%", background: "#1e40af" }} />
                        <div style={{ width: `${girlPct}%`, height: "100%", background: "#be185d" }} />
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.84rem", marginTop: 6 }}>
                        <span style={{ color: "#1e40af", fontWeight: 600 }}>♂ {center.boysCount} boys</span>
                        <span style={{ color: "#be185d", fontWeight: 600 }}>♀ {center.girlsCount} girls</span>
                      </div>
                    </div>

                    {/* Meta rows */}
                    <div style={{ paddingTop: 10, borderTop: "1px solid #e8e6e0", display: "flex", flexDirection: "column", gap: 5 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem" }}>
                        <span style={{ color: "#8a90a3" }}>Incharge</span>
                        <span style={{ color: "#1a1f2e", fontWeight: 500 }}>{center.inchargeName || "N/A"}</span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem" }}>
                        <span style={{ color: "#8a90a3" }}>Phone</span>
                        <span style={{ color: "#1a1f2e", fontWeight: 500 }}>{center.inchargePhone || "N/A"}</span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem" }}>
                        <span style={{ color: "#8a90a3" }}>Coordinates</span>
                        <span style={{ color: "#1a1f2e", fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>
                          {center.latitude.toFixed(4)}, {center.longitude.toFixed(4)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Footer — Google Maps CTA */}
                  <div style={{ padding: "12px 18px", background: "#fafaf7", borderTop: "1px solid #e8e6e0" }}>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${center.latitude},${center.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                      style={{ display: "block", textAlign: "center", padding: 10, background: "#1a1f2e", color: "#fff", borderRadius: 7, textDecoration: "none", fontSize: "0.84rem", fontWeight: 500 }}
                    >
                      📍 Open in Google Maps
                    </a>
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}

        <FocusController focusRequest={focusRequest} selectedCenterId={selectedCenterId} markerRefs={markerRefs} />
      </MapContainer>

      {/* "How to read this map" overlay — sibling to MapContainer, z-index above Leaflet UI */}
      <div
        style={{
          position: "absolute",
          bottom: 28,
          left: 20,
          zIndex: 1000,
          background: "#ffffff",
          borderRadius: 10,
          padding: "14px 18px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
          maxWidth: 250,
          border: "1px solid #e8e6e0",
          pointerEvents: "none"
        }}
      >
        <div style={{ fontFamily: "Fraunces, Georgia, serif", fontSize: "0.9rem", fontWeight: 600, marginBottom: 8, color: "#1a1f2e" }}>
          How to read this map
        </div>
        <p style={{ fontSize: "0.74rem", color: "#4a5168", lineHeight: 1.5, marginBottom: 10 }}>
          Each circle is a special education centre. <strong>Size</strong> and <strong>colour</strong> scale with enrolment. Click for details.
        </p>
        {overlayLegend.map(({ color, label }) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.74rem", color: "#4a5168", marginBottom: 5 }}>
            <div style={{ width: 13, height: 13, borderRadius: "50%", border: "2px solid #fff", boxShadow: "0 0 0 1px #e8e6e0", background: color, flexShrink: 0 }} />
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}
