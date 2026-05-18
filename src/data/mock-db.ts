import {
  Center,
  CenterCategory,
  DashboardPayload,
  District,
  DistrictAggregate,
  FilterCategory
} from "@/types/kpsemms";

export const districts: District[] = [
  { id: 1, name: "Abbottabad", latitude: 34.1463, longitude: 73.2114 },
  { id: 2, name: "Bannu", latitude: 32.989, longitude: 70.6056 },
  { id: 3, name: "Buner", latitude: 34.5133, longitude: 72.4964 },
  { id: 4, name: "Charsadda", latitude: 34.1483, longitude: 71.7308 },
  { id: 5, name: "Chitral", latitude: 35.8518, longitude: 71.7864 },
  { id: 6, name: "Dera Ismail Khan", latitude: 31.8314, longitude: 70.9019 },
  { id: 7, name: "Dir Upper", latitude: 35.2043, longitude: 71.9274 },
  { id: 8, name: "Haripur", latitude: 33.994, longitude: 72.9336 },
  { id: 9, name: "Kohat", latitude: 33.5869, longitude: 71.4414 },
  { id: 10, name: "Lower Dir", latitude: 34.8657, longitude: 71.8929 },
  { id: 11, name: "Malakand", latitude: 34.5629, longitude: 71.9313 },
  { id: 12, name: "Mansehra", latitude: 34.3292, longitude: 73.1956 },
  { id: 13, name: "Mardan", latitude: 34.1986, longitude: 72.0404 },
  { id: 14, name: "Nowshera", latitude: 34.0126, longitude: 71.9746 },
  { id: 15, name: "Peshawar", latitude: 34.015, longitude: 71.5249 },
  { id: 16, name: "Swabi", latitude: 34.12, longitude: 72.47 },
  { id: 17, name: "Swat", latitude: 35.2227, longitude: 72.4258 }
];

export const centers: Center[] = [
  { id: 1001, districtId: 10, name: "Govt School for Deaf ,Timergara, Dir Lower", category: "DD", address: "Govt School for Deaf, Rest House Road, Near Thana, Timergara Dir Lower", latitude: 34.8577, longitude: 71.8829, boysCount: 59, girlsCount: 10, inchargeName: "Sultani Room", inchargePhone: "3419901459" },
  { id: 1002, districtId: 11, name: "Govt Institute for Deaf & Dumb, Malakand", category: "DD", address: "Govt Institute for Deaf & Dumb, Dargi(Kharaqi), Malakand Agency", latitude: 34.5549, longitude: 71.9213, boysCount: 73, girlsCount: 10, inchargeName: "Syed Muhammad Younas", inchargePhone: "0333-9812684" },
  { id: 1003, districtId: 15, name: "Govt: School for Deaf & Dump Children Gulbahar, Peshawar", category: "DD", address: "Gulbahar, Peshawar", latitude: 34.007, longitude: 71.5149, boysCount: 192, girlsCount: 0, inchargeName: "Ahmad saleem", inchargePhone: "919239317" },
  { id: 1004, districtId: 6, name: "Govt Institute for Deaf & Dumb, D.I.Khan", category: "DD", address: "Opp Grid Station Khalid Bin Walid Street Islamia Colony DIKhan", latitude: 31.8234, longitude: 70.8919, boysCount: 16, girlsCount: 11, inchargeName: "M Safdar Abbas", inchargePhone: "3339962442" },
  { id: 1005, districtId: 17, name: "SEC,HIC, Makan Bagh ,SAIDU SHAREEF, SWAT", category: "DD", address: "Special Education Centre, near old Tablighi Markaz, Makan Bagh, Sadu Sharif Swat", latitude: 35.2147, longitude: 72.4158, boysCount: 118, girlsCount: 37, inchargeName: "KIRAMAT Ullah", inchargePhone: "9469240227" },
  { id: 1006, districtId: 10, name: "Government School for Hearing Impaired, MUNDA ,Dir Lower", category: "DD", address: "Govt School for Hearing Childern, near Tora Ghundi Chauni, Munda Dir Lower", latitude: 34.8765, longitude: 71.8804, boysCount: 28, girlsCount: 4, inchargeName: "Umar Zada", inchargePhone: "0345-2908059" },
  { id: 1007, districtId: 12, name: "Govt School for Deaf Children, Mansehra", category: "DD", address: "Dab No 1 Mansehra opposite Fatima-uz-Zahoora School, MANSHERA.", latitude: 34.3212, longitude: 73.1856, boysCount: 25, girlsCount: 17, inchargeName: "BIBI YASMIN", inchargePhone: "3005967946" },
  { id: 1008, districtId: 15, name: "National Spe Edu HIC Center ,Peshawar", category: "DD", address: "National Spe Edu HIC. Phase-5 Hayatabad, Peshawar", latitude: 34.0258, longitude: 71.5124, boysCount: 205, girlsCount: 60, inchargeName: "Nazeer Shah", inchargePhone: "091-9217257" },
  { id: 1009, districtId: 2, name: "Govt School for Deaf Children, Bannu", category: "DD", address: "Govt Institue of Deaf, Old Railway Station, near Dr Mir Daud Dental Clinc, Bannu", latitude: 32.981, longitude: 70.5956, boysCount: 29, girlsCount: 18, inchargeName: "Rizwan Ullah", inchargePhone: "3135868250" },
  { id: 1010, districtId: 13, name: "National SP ED HIC Center, Mardan", category: "DD", address: "National SPl Education Centre, Sheikh Maltoon Town Mardan", latitude: 34.1906, longitude: 72.0304, boysCount: 93, girlsCount: 29, inchargeName: "Said Ali Bakhsh", inchargePhone: "0937-881011" },
  { id: 1011, districtId: 1, name: "Govt Institute for deaf children, Abbottabad", category: "DD", address: "Govt Institute for deaf children, Choti Bandi, Street No 2 Abbottabad", latitude: 34.1383, longitude: 73.2014, boysCount: 19, girlsCount: 4, inchargeName: "", inchargePhone: "9929310116" },
  { id: 1012, districtId: 9, name: "GHS for deaf, Kohat", category: "DD", address: "GHS for deaf, Phase-2 KDA Kohat", latitude: 33.5789, longitude: 71.4314, boysCount: 104, girlsCount: 35, inchargeName: "Noman Ali Arif Quereshi", inchargePhone: "0333-9313487" },
  { id: 1013, districtId: 15, name: "Govt GHS for Deaf Children (Girls), Yakatoot Pesh", category: "DD", address: "Govt GHS for Deaf Children,Yakatoot Pesh", latitude: 34.0042, longitude: 71.5374, boysCount: 0, girlsCount: 118, inchargeName: "Shaheen Bano", inchargePhone: "3352323523" },
  { id: 1014, districtId: 8, name: "Govt School for Deaf Children, Haripur", category: "DD", address: "Govt School for Dead Children, Haripur", latitude: 33.986, longitude: 72.9236, boysCount: 118, girlsCount: 0, inchargeName: "Rubina Mahmood", inchargePhone: "995621060" },
  { id: 1015, districtId: 3, name: "Govt School for Hearing Impaired Centre Buner", category: "DD", address: "Swar Bazar Bunner", latitude: 34.5053, longitude: 72.4864, boysCount: 0, girlsCount: 0, inchargeName: "M Iqbal", inchargePhone: "0315-9932249" },
  { id: 1016, districtId: 13, name: "Govt Institute for Deaf Children (Male) Mardan", category: "DD", address: "Govt School for Deaf Children (Male), Takhbahi, Mardan", latitude: 34.2094, longitude: 72.0279, boysCount: 49, girlsCount: 25, inchargeName: "Yasmeen Arya", inchargePhone: "0314-5714155" },
  { id: 1017, districtId: 13, name: "Govt School for Deaf & Dumb Children (Female) Mardan", category: "DD", address: "Govt School for Dead Female Children, Mardan", latitude: 34.1878, longitude: 72.0529, boysCount: 0, girlsCount: 15, inchargeName: "Hassan Zeb", inchargePhone: "0313-9994725" },
  { id: 1018, districtId: 9, name: "Govt School for Deaf & Dumb Children (Female) Kohat", category: "DD", address: "School for Hearing Impaired Children (Female) KDA Kohat", latitude: 33.5977, longitude: 71.4289, boysCount: 0, girlsCount: 8, inchargeName: "M Tariq", inchargePhone: "0334-8994710" },
  { id: 1019, districtId: 1, name: "MR & PH Aggregate Center - Abbottabad", category: "MR_PH", address: "District-level aggregate (derived from HTML baseline)", latitude: 34.1571, longitude: 73.1989, boysCount: 54, girlsCount: 26, inchargeName: "", inchargePhone: "" },
  { id: 1020, districtId: 1, name: "Visually Impaired Aggregate Center - Abbottabad", category: "VI", address: "District-level aggregate (derived from HTML baseline)", latitude: 34.1355, longitude: 73.2239, boysCount: 21, girlsCount: 10, inchargeName: "", inchargePhone: "" },
  { id: 1021, districtId: 2, name: "MR & PH Aggregate Center - Bannu", category: "MR_PH", address: "District-level aggregate (derived from HTML baseline)", latitude: 32.9998, longitude: 70.5931, boysCount: 59, girlsCount: 3, inchargeName: "", inchargePhone: "" },
  { id: 1022, districtId: 4, name: "Visually Impaired Aggregate Center - Charsadda", category: "VI", address: "District-level aggregate (derived from HTML baseline)", latitude: 34.1403, longitude: 71.7208, boysCount: 27, girlsCount: 7, inchargeName: "", inchargePhone: "" },
  { id: 1023, districtId: 5, name: "MR & PH Aggregate Center - Chitral", category: "MR_PH", address: "District-level aggregate (derived from HTML baseline)", latitude: 35.8438, longitude: 71.7764, boysCount: 41, girlsCount: 0, inchargeName: "", inchargePhone: "" },
  { id: 1024, districtId: 6, name: "MR & PH Aggregate Center - Dera Ismail Khan", category: "MR_PH", address: "District-level aggregate (derived from HTML baseline)", latitude: 31.8422, longitude: 70.8894, boysCount: 26, girlsCount: 4, inchargeName: "", inchargePhone: "" },
  { id: 1025, districtId: 6, name: "Visually Impaired Aggregate Center - Dera Ismail Khan", category: "VI", address: "District-level aggregate (derived from HTML baseline)", latitude: 31.8206, longitude: 70.9144, boysCount: 41, girlsCount: 6, inchargeName: "", inchargePhone: "" },
  { id: 1026, districtId: 7, name: "MR & PH Aggregate Center - Dir Upper", category: "MR_PH", address: "District-level aggregate (derived from HTML baseline)", latitude: 35.1963, longitude: 71.9174, boysCount: 43, girlsCount: 11, inchargeName: "", inchargePhone: "" },
  { id: 1027, districtId: 8, name: "MR & PH Aggregate Center - Haripur", category: "MR_PH", address: "District-level aggregate (derived from HTML baseline)", latitude: 34.0048, longitude: 72.9211, boysCount: 45, girlsCount: 0, inchargeName: "", inchargePhone: "" },
  { id: 1028, districtId: 9, name: "MR & PH Aggregate Center - Kohat", category: "MR_PH", address: "District-level aggregate (derived from HTML baseline)", latitude: 33.5761, longitude: 71.4539, boysCount: 23, girlsCount: 9, inchargeName: "", inchargePhone: "" },
  { id: 1029, districtId: 9, name: "Visually Impaired Aggregate Center - Kohat", category: "VI", address: "District-level aggregate (derived from HTML baseline)", latitude: 33.6005, longitude: 71.4564, boysCount: 10, girlsCount: 4, inchargeName: "", inchargePhone: "" },
  { id: 1030, districtId: 12, name: "MR & PH Aggregate Center - Mansehra", category: "MR_PH", address: "District-level aggregate (derived from HTML baseline)", latitude: 34.34, longitude: 73.1831, boysCount: 30, girlsCount: 8, inchargeName: "", inchargePhone: "" },
  { id: 1031, districtId: 13, name: "MR & PH Aggregate Center - Mardan", category: "MR_PH", address: "District-level aggregate (derived from HTML baseline)", latitude: 34.2122, longitude: 72.0554, boysCount: 57, girlsCount: 9, inchargeName: "", inchargePhone: "" },
  { id: 1032, districtId: 13, name: "Visually Impaired Aggregate Center - Mardan", category: "VI", address: "District-level aggregate (derived from HTML baseline)", latitude: 34.185, longitude: 72.0254, boysCount: 27, girlsCount: 5, inchargeName: "", inchargePhone: "" },
  { id: 1033, districtId: 14, name: "MR & PH Aggregate Center - Nowshera", category: "MR_PH", address: "District-level aggregate (derived from HTML baseline)", latitude: 34.0046, longitude: 71.9646, boysCount: 37, girlsCount: 36, inchargeName: "", inchargePhone: "" },
  { id: 1034, districtId: 15, name: "MR & PH Aggregate Center - Peshawar", category: "MR_PH", address: "District-level aggregate (derived from HTML baseline)", latitude: 34.0286, longitude: 71.5399, boysCount: 205, girlsCount: 26, inchargeName: "", inchargePhone: "" },
  { id: 1035, districtId: 15, name: "Visually Impaired Aggregate Center - Peshawar", category: "VI", address: "District-level aggregate (derived from HTML baseline)", latitude: 34.0014, longitude: 71.5099, boysCount: 63, girlsCount: 8, inchargeName: "", inchargePhone: "" },
  { id: 1036, districtId: 16, name: "Visually Impaired Aggregate Center - Swabi", category: "VI", address: "District-level aggregate (derived from HTML baseline)", latitude: 34.112, longitude: 72.46, boysCount: 17, girlsCount: 0, inchargeName: "", inchargePhone: "" },
  { id: 1037, districtId: 17, name: "Visually Impaired Aggregate Center - Swat", category: "VI", address: "District-level aggregate (derived from HTML baseline)", latitude: 35.2335, longitude: 72.4133, boysCount: 22, girlsCount: 0, inchargeName: "", inchargePhone: "" }
];

const matchesCategory = (center: Center, category: FilterCategory): boolean => {
  if (category === "ALL") {
    return true;
  }

  return center.category === category;
};

export const filterCenters = (category: FilterCategory): Center[] => {
  return centers.filter((center) => matchesCategory(center, category));
};

export const buildDistrictAggregates = (category: FilterCategory): DistrictAggregate[] => {
  const scopedCenters = filterCenters(category);
  // Always need all-category centers for breakdown counts
  const allCenters = centers;

  return districts
    .map((district) => {
      const districtCenters = scopedCenters.filter((center) => center.districtId === district.id);
      const allDistrictCenters = allCenters.filter((center) => center.districtId === district.id);

      const boysCount = districtCenters.reduce((sum, center) => sum + center.boysCount, 0);
      const girlsCount = districtCenters.reduce((sum, center) => sum + center.girlsCount, 0);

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
        centerCount: districtCenters.length,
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

export const getDashboardPayload = (category: FilterCategory = "ALL"): DashboardPayload => {
  const districtAggregates = buildDistrictAggregates(category);
  const scopedCenters = filterCenters(category);

  return {
    districts,
    centers: scopedCenters,
    districtAggregates
  };
};

export const categoryLabels: Record<FilterCategory, string> = {
  ALL: "All",
  DD: "D&D",
  MR_PH: "MR & PH",
  VI: "VI"
};

export const centerCategoryPalette: Record<CenterCategory, string> = {
  DD: "#14b8a6",
  MR_PH: "#f59e0b",
  VI: "#ef4444"
};
