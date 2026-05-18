export type CenterCategory = "DD" | "MR_PH" | "VI";

export type FilterCategory = CenterCategory | "ALL";

export interface District {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
}

export interface Center {
  id: number;
  districtId: number;
  name: string;
  category: CenterCategory;
  address: string;
  latitude: number;
  longitude: number;
  boysCount: number;
  girlsCount: number;
  inchargeName: string;
  inchargePhone: string;
}

export interface DistrictAggregate {
  districtId: number;
  districtName: string;
  latitude: number;
  longitude: number;
  boysCount: number;
  girlsCount: number;
  totalCount: number;
  centerCount: number;
  ddCount: number;
  mrCount: number;
  viCount: number;
  ddCenterCount: number;
  mrCenterCount: number;
  viCenterCount: number;
}

export interface DashboardPayload {
  districts: District[];
  centers: Center[];
  districtAggregates: DistrictAggregate[];
}
