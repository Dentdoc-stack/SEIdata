"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";

import { categoryLabels } from "@/data/mock-db";
import { Center, DashboardPayload, DistrictAggregate, FilterCategory } from "@/types/kpsemms";

const KPMap = dynamic(() => import("@/components/map/kp-map"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[540px] items-center justify-center text-[var(--ink-mute)]">
      Loading map…
    </div>
  )
});

const filterOptions: FilterCategory[] = ["ALL", "DD", "MR_PH", "VI"];

interface FocusRequest {
  latitude: number;
  longitude: number;
  centerId?: number;
}

const buildDistrictAggregates = (payload: DashboardPayload, category: FilterCategory): DistrictAggregate[] => {
  return payload.districts
    .map((district) => {
      const scopedCenters = payload.centers.filter(
        (center) => center.districtId === district.id && (category === "ALL" || center.category === category)
      );
      const allDistrictCenters = payload.centers.filter((c) => c.districtId === district.id);

      const boysCount = scopedCenters.reduce((sum, center) => sum + center.boysCount, 0);
      const girlsCount = scopedCenters.reduce((sum, center) => sum + center.girlsCount, 0);

      const ddCenters = allDistrictCenters.filter((c) => c.category === "DD");
      const mrCenters = allDistrictCenters.filter((c) => c.category === "MR_PH");
      const viCenters = allDistrictCenters.filter((c) => c.category === "VI");

      return {
        districtId: district.id,
        districtName: district.name,
        latitude: district.latitude,
        longitude: district.longitude,
        boysCount,
        girlsCount,
        totalCount: boysCount + girlsCount,
        centerCount: scopedCenters.length,
        ddCount: ddCenters.reduce((s, c) => s + c.boysCount + c.girlsCount, 0),
        mrCount: mrCenters.reduce((s, c) => s + c.boysCount + c.girlsCount, 0),
        viCount: viCenters.reduce((s, c) => s + c.boysCount + c.girlsCount, 0),
        ddCenterCount: ddCenters.length,
        mrCenterCount: mrCenters.length,
        viCenterCount: viCenters.length
      };
    })
    .sort((a, b) => b.totalCount - a.totalCount || a.districtName.localeCompare(b.districtName));
};

export default function KPDashboard() {
  const [payload, setPayload] = useState<DashboardPayload | null>(null);
  const [fetchError, setFetchError] = useState(false);
  const [category, setCategory] = useState<FilterCategory>("ALL");
  const [searchValue, setSearchValue] = useState("");
  const [selectedCenterId, setSelectedCenterId] = useState<number | undefined>(undefined);
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("/api/kpsemms", { cache: "no-store" });
        if (!response.ok) throw new Error("fetch failed");
        const result = (await response.json()) as DashboardPayload;
        setPayload(result);
      } catch {
        setFetchError(true);
      }
    };
    void fetchData();
  }, []);

  const filteredCenters = useMemo(() => {
    if (!payload) return [];
    return payload.centers.filter((center) => category === "ALL" || center.category === category);
  }, [category, payload]);

  const districtLeaderboard = useMemo(() => {
    if (!payload) return [];
    const aggregates = buildDistrictAggregates(payload, category);
    const searchTerm = searchValue.trim().toLowerCase();
    if (!searchTerm) return aggregates;
    return aggregates.filter((d) => d.districtName.toLowerCase().includes(searchTerm));
  }, [category, payload, searchValue]);

  const overallTotals = useMemo(() => {
    const boysCount = filteredCenters.reduce((sum, c) => sum + c.boysCount, 0);
    const girlsCount = filteredCenters.reduce((sum, c) => sum + c.girlsCount, 0);
    return { boysCount, girlsCount, totalCount: boysCount + girlsCount, centerCount: filteredCenters.length };
  }, [filteredCenters]);

  // Per-category totals for filter button counts
  const categoryCounts = useMemo(() => {
    if (!payload) return { ALL: 0, DD: 0, MR_PH: 0, VI: 0 };
    const all = payload.centers.reduce((s, c) => s + c.boysCount + c.girlsCount, 0);
    const dd = payload.centers.filter((c) => c.category === "DD").reduce((s, c) => s + c.boysCount + c.girlsCount, 0);
    const mr = payload.centers.filter((c) => c.category === "MR_PH").reduce((s, c) => s + c.boysCount + c.girlsCount, 0);
    const vi = payload.centers.filter((c) => c.category === "VI").reduce((s, c) => s + c.boysCount + c.girlsCount, 0);
    return { ALL: all, DD: dd, MR_PH: mr, VI: vi };
  }, [payload]);

  if (fetchError) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6 py-10">
        <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-4 text-red-700">
          Failed to load dashboard data. Please refresh the page.
        </div>
      </main>
    );
  }

  if (!payload) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6 py-10">
        <div className="rounded-xl border border-[var(--line)] bg-white px-6 py-4 text-[var(--ink-mute)]">
          Loading dashboard data…
        </div>
      </main>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden", background: "var(--bg)" }}>

      {/* ── Header ── */}
      <header style={{
        height: 76,
        background: "var(--surface)",
        borderBottom: "1px solid var(--line)",
        padding: "0 28px",
        display: "flex",
        alignItems: "center",
        gap: 24,
        flexShrink: 0,
        zIndex: 100
      }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-heading), Georgia, serif", fontSize: "1.35rem", fontWeight: 600, letterSpacing: "-0.015em", color: "var(--ink)", lineHeight: 1.15 }}>
            Special Education in Khyber Pakhtunkhwa
          </h1>
          <div style={{ fontSize: "0.78rem", color: "var(--ink-mute)", marginTop: 2, letterSpacing: "0.01em" }}>
            District-level enrolment · Social Welfare SEI Data · 2016–17
          </div>
        </div>

        <div style={{ marginLeft: "auto", display: "flex", gap: 0 }}>
          {[
            { v: payload.districts.length, l: "Districts" },
            { v: payload.centers.length, l: "Centres" },
            { v: overallTotals.totalCount.toLocaleString(), l: "Students" }
          ].map(({ v, l }) => (
            <div key={l} style={{ textAlign: "right", padding: "0 16px", borderLeft: "1px solid var(--line)" }}>
              <div style={{ fontFamily: "var(--font-heading), Georgia, serif", fontSize: "1.45rem", fontWeight: 600, lineHeight: 1, color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>{v}</div>
              <div style={{ fontSize: "0.68rem", color: "var(--ink-mute)", textTransform: "uppercase", letterSpacing: "0.08em", marginTop: 4, fontWeight: 500 }}>{l}</div>
            </div>
          ))}
        </div>
      </header>

      {/* ── App body ── */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>

        {/* ── Sidebar ── */}
        <aside style={{
          width: 420,
          background: "var(--surface)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          borderRight: "1px solid var(--line)",
          flexShrink: 0
        }}>

          {/* Controls */}
          <div style={{ padding: "18px 22px 16px", borderBottom: "1px solid var(--line)", background: "var(--surface)" }}>
            {/* Search */}
            <div style={{ position: "relative", marginBottom: 14 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
                style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "var(--ink-mute)", pointerEvents: "none" }}>
                <circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>
              </svg>
              <input
                id="district-search"
                type="text"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search a district…"
                autoComplete="off"
                style={{
                  width: "100%", padding: "10px 14px 10px 38px",
                  border: "1px solid var(--line)", borderRadius: 8,
                  fontFamily: "inherit", fontSize: "0.92rem",
                  color: "var(--ink)", background: "var(--bg)",
                  outline: "none", boxSizing: "border-box"
                }}
              />
            </div>

            {/* Filter buttons */}
            <div style={{ display: "flex", gap: 6 }}>
              {filterOptions.map((option) => {
                const active = category === option;
                let bg = active ? "var(--ink)" : "var(--surface)";
                let color = active ? "#fff" : "var(--ink-soft)";
                let border = active ? "var(--ink)" : "var(--line)";
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => { setCategory(option); setSelectedCenterId(undefined); }}
                    style={{
                      flex: 1, padding: "8px 6px",
                      border: `1px solid ${border}`, background: bg,
                      borderRadius: 7, fontFamily: "inherit",
                      fontSize: "0.78rem", fontWeight: 500,
                      color, cursor: "pointer", transition: "all 0.15s",
                      textAlign: "center"
                    }}
                  >
                    {categoryLabels[option]}
                    <span style={{ display: "block", fontSize: "0.68rem", opacity: 0.7, marginTop: 2, fontWeight: 400 }}>
                      {categoryCounts[option].toLocaleString()}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scale legend */}
          <div style={{ padding: "11px 22px", background: "var(--bg)", borderBottom: "1px solid var(--line)", display: "flex", alignItems: "center", gap: 16, fontSize: "0.74rem", color: "var(--ink-soft)" }}>
            <span style={{ fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", fontSize: "0.68rem", color: "var(--ink-mute)", flexShrink: 0 }}>Scale</span>
            <div style={{ flex: 1 }}>
              <div style={{ height: 10, borderRadius: 5, background: "linear-gradient(90deg, #5eead4 0%, #14b8a6 25%, #f59e0b 55%, #ef4444 100%)" }} />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.68rem", color: "var(--ink-mute)", marginTop: 3 }}>
                <span>0</span><span>200</span><span>500</span><span>880+</span>
              </div>
            </div>
          </div>

          {/* List meta */}
          <div style={{ padding: "9px 22px", fontSize: "0.72rem", color: "var(--ink-mute)", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 500, background: "var(--surface)", borderBottom: "1px solid var(--line-soft)", display: "flex", justifyContent: "space-between" }}>
            <span>{category === "ALL" ? "Ranked by total enrolment" : `Ranked by ${categoryLabels[category]} enrolment`}</span>
            <span>{districtLeaderboard.length} districts</span>
          </div>

          {/* District list */}
          <div className="sidebar-scroll" style={{ flex: 1, overflowY: "auto", background: "var(--surface)" }}>
            {districtLeaderboard.length === 0 ? (
              <div style={{ padding: "40px 22px", textAlign: "center", color: "var(--ink-mute)", fontSize: "0.9rem" }}>No districts match your search.</div>
            ) : (
              districtLeaderboard.map((district, idx) => (
                <DistrictCard
                  key={district.districtId}
                  district={district}
                  rank={idx + 1}
                  category={category}
                  filteredCenters={filteredCenters}
                  onSelect={(lat, lng, centerId) => {
                    setSelectedCenterId(centerId);
                    setFocusRequest({ latitude: lat, longitude: lng, centerId });
                  }}
                />
              ))
            )}
          </div>
        </aside>

        {/* ── Map ── */}
        <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
          <KPMap
            centers={filteredCenters}
            selectedCenterId={selectedCenterId}
            onCenterSelect={setSelectedCenterId}
            focusRequest={focusRequest}
          />
        </div>
      </div>
    </div>
  );
}

/* ── District card sub-component ── */
interface DistrictCardProps {
  district: DistrictAggregate;
  rank: number;
  category: FilterCategory;
  filteredCenters: Center[];
  onSelect: (lat: number, lng: number, centerId?: number) => void;
}

function DistrictCard({ district, rank, category, filteredCenters, onSelect }: DistrictCardProps) {
  const total = district.totalCount;
  const ddPct = total ? (district.ddCount / total) * 100 : 0;
  const mrPct = total ? (district.mrCount / total) * 100 : 0;
  const viPct = total ? (district.viCount / total) * 100 : 0;

  const topCenter = filteredCenters
    .filter((c) => c.districtId === district.districtId)
    .sort((a, b) => (b.boysCount + b.girlsCount) - (a.boysCount + a.girlsCount))[0];

  const headline = category === "ALL" ? total : (category === "DD" ? district.ddCount : category === "MR_PH" ? district.mrCount : district.viCount);

  return (
    <div
      onClick={() => onSelect(
        topCenter?.latitude ?? district.latitude,
        topCenter?.longitude ?? district.longitude,
        topCenter?.id
      )}
      style={{
        padding: "15px 22px", borderBottom: "1px solid var(--line-soft)",
        cursor: "pointer", transition: "background 0.15s"
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg)")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
    >
      {/* Rank + name + headline */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, flex: 1, minWidth: 0 }}>
          <span style={{ fontFamily: "var(--font-heading), Georgia, serif", fontSize: "0.78rem", color: "var(--ink-mute)", fontWeight: 500, width: 26, flexShrink: 0 }}>
            {String(rank).padStart(2, "0")}
          </span>
          <span style={{ fontSize: "0.97rem", fontWeight: 600, color: "var(--ink)", letterSpacing: "-0.01em", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {district.districtName}
          </span>
        </div>
        <span style={{ fontFamily: "var(--font-heading), Georgia, serif", fontSize: "1.2rem", fontWeight: 600, color: "var(--ink)", fontVariantNumeric: "tabular-nums", flexShrink: 0, paddingLeft: 8 }}>
          {headline.toLocaleString()}
        </span>
      </div>

      {/* Stacked bar (only meaningful when showing ALL) */}
      {total > 0 && (
        <div style={{ display: "flex", height: 9, borderRadius: 5, overflow: "hidden", margin: "7px 0 7px 34px", background: "var(--line-soft)" }}>
          {district.ddCount > 0 && <div style={{ width: `${ddPct}%`, height: "100%", background: "var(--dd)" }} title={`D&D: ${district.ddCount}`} />}
          {district.mrCount > 0 && <div style={{ width: `${mrPct}%`, height: "100%", background: "var(--mr)" }} title={`MR & PH: ${district.mrCount}`} />}
          {district.viCount > 0 && <div style={{ width: `${viPct}%`, height: "100%", background: "var(--vi)" }} title={`VI: ${district.viCount}`} />}
        </div>
      )}

      {/* Category breakdown */}
      <div style={{ display: "flex", gap: 12, marginLeft: 34, fontSize: "0.76rem" }}>
        {[
          { color: "var(--dd)", count: district.ddCount, label: "D&D" },
          { color: "var(--mr)", count: district.mrCount, label: "MR&PH" },
          { color: "var(--vi)", count: district.viCount, label: "VI" }
        ].map(({ color, count, label }) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 5, color: "var(--ink-soft)" }}>
            <div style={{ width: 8, height: 8, borderRadius: 2, background: color, flexShrink: 0 }} />
            <span style={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{count}</span>
            <span>{label}</span>
          </div>
        ))}
      </div>

      {/* Footer: boys / girls / centers */}
      <div style={{ display: "flex", gap: 10, marginTop: 9, marginLeft: 34, fontSize: "0.74rem", color: "var(--ink-soft)" }}>
        <span style={{ color: "var(--boy)", fontWeight: 500 }}>♂ {district.boysCount}</span>
        <span style={{ color: "var(--line)" }}>·</span>
        <span style={{ color: "var(--girl)", fontWeight: 500 }}>♀ {district.girlsCount}</span>
        <span style={{ color: "var(--line)" }}>·</span>
        <span>{district.centerCount} {district.centerCount === 1 ? "centre" : "centres"}</span>
      </div>
    </div>
  );
}

