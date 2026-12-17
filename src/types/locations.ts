import type { AccountStatus, ID, ListParams } from './common';

/** Branch / State / City management. `status` INACTIVE hides it from the apps' pickers. */
export interface StateItem {
  id: ID;
  name: string;
  code: string;
  status: AccountStatus;
  citiesCount: number;
  branchesCount: number;
}

export interface CityItem {
  id: ID;
  name: string;
  stateId: ID;
  stateName: string;
  status: AccountStatus;
  branchesCount: number;
}

export interface Branch {
  id: ID;
  name: string;
  code: string;
  stateId: ID;
  stateName: string;
  cityId: ID;
  cityName: string;
  address: string;
  managerName?: string;
  phone?: string;
  email?: string;
  status: AccountStatus;
}

export interface StateInput {
  name: string;
  code: string;
  status: AccountStatus;
}

export interface CityInput {
  name: string;
  stateId: ID;
  status: AccountStatus;
}

export interface BranchInput {
  name: string;
  code: string;
  cityId: ID;
  address: string;
  managerName?: string;
  phone?: string;
  email?: string;
  status: AccountStatus;
}

export interface LocationListParams extends ListParams {
  status?: AccountStatus;
  stateId?: ID;
  cityId?: ID;
}
