"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";

import { categoryLabels } from "@/data/mock-db";
import { DashboardPayload, DistrictAggregate, FilterCategory } from "@/types/kpsemms";

const KPMap = dynamic(() => import("@/components/map/kp-map"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[540px] items-center justify-center rounded-2xl border border-slate-200/70 bg-white/75 text-slate-500 shadow-soft">
      Loading map canvas...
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

      const boysCount = scopedCenters.reduce((sum, center) => sum + center.boysCount, 0);
      const girlsCount = scopedCenters.reduce((sum, center) => sum + center.girlsCount, 0);

      return {
        districtId: district.id,
        districtName: district.name,
        latitude: district.latitude,
        longitude: district.longitude,
        boysCount,
        girlsCount,
        totalCount: boysCount + girlsCount,
        centerCount: scopedCenters.length
      };
    })
    .sort((a, b) => b.totalCount - a.totalCount || a.districtName.localeCompare(b.districtName));
};

export default function KPDashboard() {
  const [payload, setPayload] = useState<DashboardPayload | null>(null);
  const [category, setCategory] = useState<FilterCategory>("ALL");
  const [searchValue, setSearchValue] = useState("");
  const [selectedCenterId, setSelectedCenterId] = useState<number | undefined>(undefined);
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const response = await fetch("/api/kpsemms", { cache: "no-store" });
      const result = (await response.json()) as DashboardPayload;
      setPayload(result);
    };

    void fetchData();
  }, []);

  const filteredCenters = useMemo(() => {
    if (!payload) {
      return [];
    }

    return payload.centers.filter((center) => category === "ALL" || center.category === category);
  }, [category, payload]);

  const districtLeaderboard = useMemo(() => {
    if (!payload) {
      return [];
    }

    const aggregates = buildDistrictAggregates(payload, category);
    const searchTerm = searchValue.trim().toLowerCase();

    if (!searchTerm) {
      return aggregates;
    }

    return aggregates.filter((district) => district.districtName.toLowerCase().includes(searchTerm));
  }, [category, payload, searchValue]);

  const overallTotals = useMemo(() => {
    const boysCount = filteredCenters.reduce((sum, center) => sum + center.boysCount, 0);
    const girlsCount = filteredCenters.reduce((sum, center) => sum + center.girlsCount, 0);

    return {
      boysCount,
      girlsCount,
      totalCount: boysCount + girlsCount,
      centerCount: filteredCenters.length
    };
  }, [filteredCenters]);

  if (!payload) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6 py-10">
        <div className="rounded-2xl border border-slate-200 bg-white/80 px-6 py-4 text-slate-600 shadow-soft">Loading dashboard data...</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 py-4 md:px-6 md:py-6">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4">
        <header className="rounded-2xl border border-slate-300/60 bg-white/80 px-6 py-4 shadow-soft backdrop-blur-md">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 md:text-3xl">KP Special Education Management & Mapping System</h1>
          <p className="mt-1 text-sm text-slate-600 md:text-base">2016-17 live analytics for district and center-level enrollment with dynamic category filters.</p>
        </header>

        <section className="grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
          <aside className="rounded-2xl border border-slate-300/60 bg-panel px-4 py-4 text-slate-50 shadow-soft md:px-5">
            <div className="space-y-3">
              <h2 className="text-lg font-semibold tracking-tight">Analytics Panel</h2>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-xl bg-white/10 p-3">
                  <div className="text-slate-200">Students</div>
                  <div className="mt-1 text-2xl font-semibold text-white">{overallTotals.totalCount}</div>
                </div>
                <div className="rounded-xl bg-white/10 p-3">
                  <div className="text-slate-200">Centers</div>
                  <div className="mt-1 text-2xl font-semibold text-white">{overallTotals.centerCount}</div>
                </div>
              </div>
              <div className="rounded-xl bg-white/10 p-3 text-sm">
                <div className="flex justify-between text-slate-100">
                  <span>Boys</span>
                  <span>{overallTotals.boysCount}</span>
                </div>
                <div className="mt-2 flex justify-between text-slate-100">
                  <span>Girls</span>
                  <span>{overallTotals.girlsCount}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {filterOptions.map((option) => {
                const active = category === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => {
                      setCategory(option);
                      setSelectedCenterId(undefined);
                    }}
                    className={`rounded-full px-3 py-1.5 text-sm transition ${
                      active ? "bg-accent text-white" : "bg-white/10 text-slate-100 hover:bg-white/20"
                    }`}
                  >
                    {categoryLabels[option]}
                  </button>
                );
              })}
            </div>

            <div className="mt-4">
              <label htmlFor="district-search" className="text-sm text-slate-200">
                District Search
              </label>
              <input
                id="district-search"
                type="text"
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                placeholder="Type district name..."
                className="mt-2 w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-slate-300 outline-none ring-accent transition focus:ring-2"
              />
            </div>

            <div className="mt-4">
              <h3 className="text-sm font-medium uppercase tracking-wide text-slate-300">Enrollment Leaderboard</h3>
              <ul className="mt-2 max-h-[42vh] space-y-2 overflow-y-auto pr-1">
                {districtLeaderboard.map((district) => {
                  const topCenter = filteredCenters
                    .filter((center) => center.districtId === district.districtId)
                    .sort((a, b) => b.boysCount + b.girlsCount - (a.boysCount + a.girlsCount))[0];

                  return (
                    <li key={district.districtId}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCenterId(topCenter?.id);
                          setFocusRequest({
                            latitude: topCenter?.latitude ?? district.latitude,
                            longitude: topCenter?.longitude ?? district.longitude,
                            centerId: topCenter?.id
                          });
                        }}
                        className="w-full rounded-xl bg-white/10 px-3 py-2 text-left transition hover:bg-white/20"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-white">{district.districtName}</span>
                          <span className="text-sm text-slate-200">{district.totalCount}</span>
                        </div>
                        <div className="mt-1 text-xs text-slate-300">Centers: {district.centerCount}</div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>

          <section className="rounded-2xl border border-slate-300/60 bg-white/80 p-2 shadow-soft backdrop-blur-md md:p-3">
            <KPMap
              centers={filteredCenters}
              selectedCenterId={selectedCenterId}
              onCenterSelect={setSelectedCenterId}
              focusRequest={focusRequest}
            />
          </section>
        </section>
      </div>
    </main>
  );
}
