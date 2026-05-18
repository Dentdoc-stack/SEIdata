"use client";

import "leaflet/dist/leaflet.css";

import L from "leaflet";
import { useEffect, useMemo, useRef } from "react";
import { CircleMarker, MapContainer, TileLayer, Tooltip, Popup, useMap } from "react-leaflet";

import { centerCategoryPalette } from "@/data/mock-db";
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

const minimumRadius = 8;
const maximumRadius = 28;

const calcRadius = (totalCount: number, maxTotal: number): number => {
  if (maxTotal <= 0) {
    return minimumRadius;
  }

  const normalized = Math.sqrt(totalCount / maxTotal);
  return minimumRadius + normalized * (maximumRadius - minimumRadius);
};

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
    if (!focusRequest) {
      return;
    }

    map.flyTo([focusRequest.latitude, focusRequest.longitude], Math.max(map.getZoom(), 8), {
      animate: true,
      duration: 0.8
    });

    if (focusRequest.centerId) {
      const marker = markerRefs.current[focusRequest.centerId];
      marker?.openPopup();
    }
  }, [focusRequest, map, markerRefs]);

  useEffect(() => {
    if (!selectedCenterId) {
      return;
    }

    const marker = markerRefs.current[selectedCenterId];
    if (!marker) {
      return;
    }

    marker.openPopup();
  }, [selectedCenterId, markerRefs]);

  return null;
}

export default function KPMap({ centers, selectedCenterId, onCenterSelect, focusRequest }: KPMapProps) {
  const markerRefs = useRef<Record<number, L.CircleMarker>>({});

  const maxEnrollment = useMemo(() => {
    return centers.reduce((max, center) => Math.max(max, center.boysCount + center.girlsCount), 0);
  }, [centers]);

  return (
    <div className="h-full min-h-[540px] w-full overflow-hidden rounded-2xl">
      <MapContainer center={[34.1, 71.7]} zoom={7} minZoom={6} maxZoom={12} scrollWheelZoom className="z-0">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; CARTO'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />

        {centers.map((center) => {
          const total = center.boysCount + center.girlsCount;
          const boysWidth = total > 0 ? (center.boysCount / total) * 100 : 0;
          const girlsWidth = total > 0 ? (center.girlsCount / total) * 100 : 0;
          const selected = center.id === selectedCenterId;

          return (
            <CircleMarker
              key={center.id}
              center={[center.latitude, center.longitude]}
              radius={calcRadius(total, maxEnrollment)}
              eventHandlers={{
                click: () => onCenterSelect(center.id)
              }}
              pathOptions={{
                fillColor: centerCategoryPalette[center.category],
                color: selected ? "#0f172a" : "#ffffff",
                weight: selected ? 3 : 1.4,
                fillOpacity: selected ? 0.95 : 0.7
              }}
              ref={(marker) => {
                if (!marker) {
                  return;
                }
                markerRefs.current[center.id] = marker;
              }}
            >
              <Tooltip direction="top" offset={[0, -8]} opacity={0.95}>
                {center.name}
              </Tooltip>

              <Popup minWidth={300} maxWidth={320}>
                <div className="space-y-2 text-sm text-slate-800">
                  <h3 className="text-base font-semibold text-slate-900">{center.name}</h3>
                  <p className="text-xs uppercase tracking-wide text-slate-500">Category: {center.category === "MR_PH" ? "MR & PH" : center.category}</p>
                  <p className="text-xs text-slate-600">{center.address}</p>

                  <div>
                    <div className="mb-1 text-xs font-semibold text-slate-600">Gender Split</div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full bg-sky" style={{ width: `${boysWidth}%` }} />
                    </div>
                    <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full bg-warm" style={{ width: `${girlsWidth}%` }} />
                    </div>
                    <div className="mt-1 flex justify-between text-xs text-slate-600">
                      <span>Boys: {center.boysCount}</span>
                      <span>Girls: {center.girlsCount}</span>
                      <span>Total: {total}</span>
                    </div>
                  </div>

                  <div className="rounded-md bg-slate-100 px-2 py-1.5 text-xs text-slate-700">
                    <div>Incharge: {center.inchargeName}</div>
                    <div>Phone: {center.inchargePhone}</div>
                  </div>

                  <a
                    className="inline-flex rounded-md bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white"
                    href={`https://www.google.com/maps?q=${center.latitude},${center.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open in Google Maps
                  </a>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}

        <FocusController focusRequest={focusRequest} selectedCenterId={selectedCenterId} markerRefs={markerRefs} />
      </MapContainer>
    </div>
  );
}
