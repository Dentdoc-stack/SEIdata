#!/usr/bin/env python3
import csv
import re
from pathlib import Path
from typing import Dict, List, Tuple

CSV_PATH = Path("/workspaces/SEIdata/true-data.csv")
HTML_PATH = Path("/workspaces/SEIdata/KP_Special_Education_Map_1.html")
OUT_PATH = Path("/workspaces/SEIdata/src/data/mock-db.ts")

DISTRICT_NORMALIZATION = {
    "d.i khan": "Dera Ismail Khan",
    "d.i.khan": "Dera Ismail Khan",
    "dera ismail khan": "Dera Ismail Khan",
    "lower dir": "Lower Dir",
    "dir lower": "Lower Dir",
    "bunner": "Buner",
    "buner": "Buner",
}


def sanitize(text: str) -> str:
    text = text.replace("\xa0", " ").strip()
    text = re.sub(r"\s+", " ", text)
    return text


def normalize_district(name: str) -> str:
    value = sanitize(name)
    key = value.lower()
    if key in DISTRICT_NORMALIZATION:
        return DISTRICT_NORMALIZATION[key]
    return value


def parse_int(value: str) -> int:
    cleaned = re.sub(r"[^0-9-]", "", value or "")
    if not cleaned:
        return 0
    return int(cleaned)


def find_table_start(rows: List[List[str]]) -> int:
    for idx, row in enumerate(rows):
        if len(row) > 6 and sanitize(row[2]).lower() == "city" and sanitize(row[3]).lower() == "center name":
            return idx
    raise RuntimeError("Could not locate enrollment table header in CSV")


def parse_html_districts() -> List[Dict[str, object]]:
    if not HTML_PATH.exists():
        raise FileNotFoundError(f"HTML baseline not found: {HTML_PATH}")

    html_text = HTML_PATH.read_text(encoding="utf-8")
    match = re.search(r"const\s+districts\s*=\s*\[(.*?)\];", html_text, re.S)
    if not match:
        raise RuntimeError("Could not locate `const districts = [...]` in HTML baseline")

    block = match.group(1)
    object_blocks = re.findall(r"\{([^{}]+)\}", block)
    parsed: List[Dict[str, object]] = []

    for obj in object_blocks:
        fields: Dict[str, str] = {}
        for part in obj.split(","):
            if ":" not in part:
                continue
            key, value = part.split(":", 1)
            fields[key.strip()] = value.strip().strip('"')

        name = sanitize(fields.get("name", ""))
        if not name:
            continue

        parsed.append(
            {
                "name": name,
                "lat": float(fields.get("lat", "0") or 0),
                "lng": float(fields.get("lng", "0") or 0),
                "dd": parse_int(fields.get("dd", "0")),
                "mr": parse_int(fields.get("mr", "0")),
                "vi": parse_int(fields.get("vi", "0")),
                "boys": parse_int(fields.get("boys", "0")),
                "girls": parse_int(fields.get("girls", "0")),
            }
        )

    if len(parsed) != 17:
        raise RuntimeError(f"Expected 17 districts from HTML baseline, found {len(parsed)}")

    return parsed


def compute_center_coordinates(
    district_coords: Dict[str, Tuple[float, float]], district_name: str, district_index: int
) -> Tuple[float, float]:
    base_lat, base_lon = district_coords[district_name]
    angle = district_index % 6
    lat_offset = 0.008 * (1 if angle % 2 == 0 else -1) * (1 + (angle // 2) * 0.35)
    lon_offset = 0.01 * (1 if angle in (0, 3, 4) else -1) * (1 + (angle // 2) * 0.25)
    return round(base_lat + lat_offset, 6), round(base_lon + lon_offset, 6)


def to_ts_string(value: str) -> str:
    escaped = value.replace("\\", "\\\\").replace('"', '\\"')
    return f'"{escaped}"'


def build_typescript(rows: List[List[str]]) -> str:
    html_districts = parse_html_districts()
    district_names = [d["name"] for d in html_districts]
    district_coords: Dict[str, Tuple[float, float]] = {
        d["name"]: (float(d["lat"]), float(d["lng"])) for d in html_districts
    }
    district_targets: Dict[str, Dict[str, int]] = {
        d["name"]: {
            "dd": int(d["dd"]),
            "mr": int(d["mr"]),
            "vi": int(d["vi"]),
            "boys": int(d["boys"]),
            "girls": int(d["girls"]),
        }
        for d in html_districts
    }

    start = find_table_start(rows)
    centers: List[Dict[str, object]] = []
    district_center_count: Dict[str, int] = {}
    dd_gender_by_district: Dict[str, Dict[str, int]] = {}

    row_idx = start + 1
    center_id = 1001

    while row_idx < len(rows):
        row = rows[row_idx]
        center_name = sanitize(row[3] if len(row) > 3 else "")
        if center_name.upper() == "TOTAL":
            break

        city = sanitize(row[2] if len(row) > 2 else "")
        boys = parse_int(row[4] if len(row) > 4 else "0")
        girls = parse_int(row[5] if len(row) > 5 else "0")

        if city and center_name:
            district_name = normalize_district(city)
            if district_name not in district_coords:
                row_idx += 1
                continue

            contact_row = rows[row_idx + 1] if row_idx + 1 < len(rows) else []
            address = sanitize(contact_row[15] if len(contact_row) > 15 else "")
            incharge_name = sanitize(contact_row[16] if len(contact_row) > 16 else "")
            incharge_phone = sanitize(contact_row[17] if len(contact_row) > 17 else "")

            district_center_count[district_name] = district_center_count.get(district_name, 0) + 1
            latitude, longitude = compute_center_coordinates(
                district_coords, district_name, district_center_count[district_name]
            )

            if district_name not in dd_gender_by_district:
                dd_gender_by_district[district_name] = {"boys": 0, "girls": 0}
            dd_gender_by_district[district_name]["boys"] += boys
            dd_gender_by_district[district_name]["girls"] += girls

            centers.append(
                {
                    "id": center_id,
                    "district": district_name,
                    "name": center_name,
                    "category": "DD",
                    "address": address,
                    "lat": latitude,
                    "lon": longitude,
                    "boys": boys,
                    "girls": girls,
                    "incharge": incharge_name,
                    "phone": incharge_phone,
                }
            )
            center_id += 1

        row_idx += 1

    # Add synthetic MR/VI centers at district level so categories match baseline totals.
    for district_name in district_names:
        target = district_targets[district_name]
        dd_boys = dd_gender_by_district.get(district_name, {}).get("boys", 0)
        dd_girls = dd_gender_by_district.get(district_name, {}).get("girls", 0)

        remaining_total = target["mr"] + target["vi"]
        remaining_boys = max(0, target["boys"] - dd_boys)
        remaining_girls = max(0, target["girls"] - dd_girls)

        if remaining_total > 0:
            boys_ratio = remaining_boys / max(1, (remaining_boys + remaining_girls))
        else:
            boys_ratio = 0.5

        for category_key, label in (("mr", "MR & PH"), ("vi", "Visually Impaired")):
            category_total = target[category_key]
            if category_total <= 0:
                continue

            boys_count = int(round(category_total * boys_ratio))
            girls_count = category_total - boys_count

            district_center_count[district_name] = district_center_count.get(district_name, 0) + 1
            latitude, longitude = compute_center_coordinates(
                district_coords, district_name, district_center_count[district_name]
            )

            centers.append(
                {
                    "id": center_id,
                    "district": district_name,
                    "name": f"{label} Aggregate Center - {district_name}",
                    "category": "MR_PH" if category_key == "mr" else "VI",
                    "address": "District-level aggregate (derived from HTML baseline)",
                    "lat": latitude,
                    "lon": longitude,
                    "boys": boys_count,
                    "girls": girls_count,
                    "incharge": "",
                    "phone": "",
                }
            )
            center_id += 1

    district_id_map = {name: idx + 1 for idx, name in enumerate(district_names)}

    district_lines = []
    for name in district_names:
        lat, lon = district_coords[name]
        district_lines.append(
            f'  {{ id: {district_id_map[name]}, name: {to_ts_string(name)}, latitude: {lat}, longitude: {lon} }}'
        )

    center_lines = []
    for center in centers:
        district_id = district_id_map[center["district"]]
        center_lines.append(
            "  { "
            f'id: {center["id"]}, districtId: {district_id}, name: {to_ts_string(center["name"])}, '
            f'category: {to_ts_string(center["category"])}, '
            f'address: {to_ts_string(center["address"])}, latitude: {center["lat"]}, longitude: {center["lon"]}, '
            f'boysCount: {center["boys"]}, girlsCount: {center["girls"]}, '
            f'inchargeName: {to_ts_string(center["incharge"])}, inchargePhone: {to_ts_string(center["phone"])} '
            "}"
        )

    return f'''import {{
  Center,
  CenterCategory,
  DashboardPayload,
  District,
  DistrictAggregate,
  FilterCategory
}} from "@/types/kpsemms";

export const districts: District[] = [
{",\n".join(district_lines)}
];

export const centers: Center[] = [
{",\n".join(center_lines)}
];

const matchesCategory = (center: Center, category: FilterCategory): boolean => {{
  if (category === "ALL") {{
    return true;
  }}

  return center.category === category;
}};

export const filterCenters = (category: FilterCategory): Center[] => {{
  return centers.filter((center) => matchesCategory(center, category));
}};

export const buildDistrictAggregates = (category: FilterCategory): DistrictAggregate[] => {{
  const scopedCenters = filterCenters(category);

  return districts
    .map((district) => {{
      const districtCenters = scopedCenters.filter((center) => center.districtId === district.id);
      const boysCount = districtCenters.reduce((sum, center) => sum + center.boysCount, 0);
      const girlsCount = districtCenters.reduce((sum, center) => sum + center.girlsCount, 0);

      return {{
        districtId: district.id,
        districtName: district.name,
        latitude: district.latitude,
        longitude: district.longitude,
        boysCount,
        girlsCount,
        totalCount: boysCount + girlsCount,
        centerCount: districtCenters.length
      }};
    }})
    .sort((a, b) => b.totalCount - a.totalCount || a.districtName.localeCompare(b.districtName));
}};

export const getDashboardPayload = (category: FilterCategory = "ALL"): DashboardPayload => {{
  const districtAggregates = buildDistrictAggregates(category);
  const scopedCenters = filterCenters(category);

  return {{
    districts,
    centers: scopedCenters,
    districtAggregates
  }};
}};

export const categoryLabels: Record<FilterCategory, string> = {{
  ALL: "All",
  DD: "D&D",
  MR_PH: "MR & PH",
  VI: "VI"
}};

export const centerCategoryPalette: Record<CenterCategory, string> = {{
  DD: "#0ea5e9",
  MR_PH: "#f59e0b",
  VI: "#10b981"
}};
'''


def main() -> None:
    if not CSV_PATH.exists():
        raise FileNotFoundError(f"CSV not found: {CSV_PATH}")

    with CSV_PATH.open("r", encoding="utf-8-sig", newline="") as infile:
        rows = list(csv.reader(infile))

    ts_content = build_typescript(rows)
    OUT_PATH.write_text(ts_content, encoding="utf-8")

    print(f"Wrote parsed data module: {OUT_PATH}")


if __name__ == "__main__":
    main()
