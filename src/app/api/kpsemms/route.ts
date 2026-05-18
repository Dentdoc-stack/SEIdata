import { NextRequest, NextResponse } from "next/server";

import { getDashboardPayload } from "@/data/mock-db";
import { FilterCategory } from "@/types/kpsemms";

const isValidCategory = (value: string | null): value is FilterCategory => {
  return value === "ALL" || value === "DD" || value === "MR_PH" || value === "VI";
};

export async function GET(request: NextRequest) {
  const categoryParam = request.nextUrl.searchParams.get("category");
  const category: FilterCategory = isValidCategory(categoryParam) ? categoryParam : "ALL";

  return NextResponse.json(getDashboardPayload(category), {
    headers: {
      "Cache-Control": "no-store"
    }
  });
}
