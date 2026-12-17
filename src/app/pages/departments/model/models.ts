export interface DepartmentItem {
  id: number;
  name: string;
  locationId: number;
  locationName: string;
}

export interface LocationItem {
  id: number;
  name: string;
}

export interface CreateDepartmentPayload {
  name: string;
  locationId: number | null;
}
