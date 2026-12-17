/** Branch / State / City Management. */
import type {
  AccountStatus,
  Branch,
  BranchInput,
  CityInput,
  CityItem,
  LocationListParams,
  Paginated,
  StateInput,
  StateItem,
} from '@/types';
import { ENDPOINTS } from './endpoints';
import { apiRequest, cleanParams, toPaginated } from './request';
import { branches, cities, recountLocations, states } from './sample-data/db';
import { matchesSearch, notFound, paginate } from './sample-data/helpers';

const byName = <T extends { name: string }>(rows: T[]) => [...rows].sort((a, b) => a.name.localeCompare(b.name));

const duplicate = (field: string, label: string) => {
  throw { status: 409, message: `${label} already exists.`, fieldErrors: { [field]: `${label} already exists` } };
};

export const locationsService = {
  /* ───── States ───── */
  states: (params: LocationListParams) =>
    apiRequest<Paginated<StateItem>>(
      { method: 'GET', url: ENDPOINTS.locations.states, params: cleanParams(params) },
      () =>
        paginate(
          byName(states.filter(s => matchesSearch(params.search, s.name, s.code) && (!params.status || s.status === params.status))),
          params,
        ),
      raw => toPaginated<StateItem>(raw, params),
    ),

  /** Every state, for dropdowns (set a large pageSize on the backend or return all). */
  allStates: () =>
    apiRequest<StateItem[]>(
      { method: 'GET', url: ENDPOINTS.locations.states, params: { page: 1, pageSize: 500 } },
      () => byName(states),
      raw => toPaginated<StateItem>(raw, { page: 1, pageSize: 500 }).items,
    ),

  createState: (body: StateInput) =>
    apiRequest<StateItem>({ method: 'POST', url: ENDPOINTS.locations.states, data: body }, () => {
      if (states.some(s => s.name.toLowerCase() === body.name.toLowerCase())) duplicate('name', 'A state with this name');
      const s: StateItem = { ...body, id: `st${Date.now()}`, citiesCount: 0, branchesCount: 0 };
      states.push(s);
      return s;
    }),

  updateState: (id: string, body: StateInput) =>
    apiRequest<StateItem>({ method: 'PUT', url: ENDPOINTS.locations.state(id), data: body }, () => {
      const s = states.find(x => x.id === id) ?? notFound('State');
      Object.assign(s, body);
      recountLocations();
      branches.filter(b => b.stateId === id).forEach(b => (b.stateName = body.name));
      return { ...s };
    }),

  /* ───── Cities ───── */
  cities: (params: LocationListParams) =>
    apiRequest<Paginated<CityItem>>(
      { method: 'GET', url: ENDPOINTS.locations.cities, params: cleanParams(params) },
      () =>
        paginate(
          byName(
            cities.filter(
              c =>
                matchesSearch(params.search, c.name, c.stateName) &&
                (!params.status || c.status === params.status) &&
                (!params.stateId || c.stateId === params.stateId),
            ),
          ),
          params,
        ),
      raw => toPaginated<CityItem>(raw, params),
    ),

  /** Cities of one state (or all), for dropdowns. */
  allCities: (stateId?: string) =>
    apiRequest<CityItem[]>(
      { method: 'GET', url: ENDPOINTS.locations.cities, params: cleanParams({ stateId, page: 1, pageSize: 1000 }) },
      () => byName(cities.filter(c => !stateId || c.stateId === stateId)),
      raw => toPaginated<CityItem>(raw, { page: 1, pageSize: 1000 }).items,
    ),

  createCity: (body: CityInput) =>
    apiRequest<CityItem>({ method: 'POST', url: ENDPOINTS.locations.cities, data: body }, () => {
      if (cities.some(c => c.stateId === body.stateId && c.name.toLowerCase() === body.name.toLowerCase())) {
        duplicate('name', 'This city');
      }
      const state = states.find(s => s.id === body.stateId) ?? notFound('State');
      const c: CityItem = { ...body, id: `ct${Date.now()}`, stateName: state.name, branchesCount: 0 };
      cities.push(c);
      recountLocations();
      return c;
    }),

  updateCity: (id: string, body: CityInput) =>
    apiRequest<CityItem>({ method: 'PUT', url: ENDPOINTS.locations.city(id), data: body }, () => {
      const c = cities.find(x => x.id === id) ?? notFound('City');
      Object.assign(c, body);
      branches
        .filter(b => b.cityId === id)
        .forEach(b => Object.assign(b, { cityName: body.name, stateId: body.stateId, stateName: states.find(s => s.id === body.stateId)?.name ?? b.stateName }));
      recountLocations();
      return { ...c };
    }),

  /* ───── Branches ───── */
  branches: (params: LocationListParams) =>
    apiRequest<Paginated<Branch>>(
      { method: 'GET', url: ENDPOINTS.locations.branches, params: cleanParams(params) },
      () =>
        paginate(
          byName(
            branches.filter(
              b =>
                matchesSearch(params.search, b.name, b.code, b.managerName, b.cityName) &&
                (!params.status || b.status === params.status) &&
                (!params.stateId || b.stateId === params.stateId) &&
                (!params.cityId || b.cityId === params.cityId),
            ),
          ),
          params,
        ),
      raw => toPaginated<Branch>(raw, params),
    ),

  createBranch: (body: BranchInput) =>
    apiRequest<Branch>({ method: 'POST', url: ENDPOINTS.locations.branches, data: body }, () => {
      if (branches.some(b => b.code.toLowerCase() === body.code.toLowerCase())) duplicate('code', 'A branch with this code');
      const city = cities.find(c => c.id === body.cityId) ?? notFound('City');
      const b: Branch = { ...body, id: `br${Date.now()}`, cityName: city.name, stateId: city.stateId, stateName: city.stateName };
      branches.push(b);
      recountLocations();
      return b;
    }),

  updateBranch: (id: string, body: BranchInput) =>
    apiRequest<Branch>({ method: 'PUT', url: ENDPOINTS.locations.branch(id), data: body }, () => {
      const b = branches.find(x => x.id === id) ?? notFound('Branch');
      if (branches.some(x => x.id !== id && x.code.toLowerCase() === body.code.toLowerCase())) duplicate('code', 'A branch with this code');
      const city = cities.find(c => c.id === body.cityId) ?? notFound('City');
      Object.assign(b, body, { cityName: city.name, stateId: city.stateId, stateName: city.stateName });
      recountLocations();
      return { ...b };
    }),

  /** Activate / deactivate any of the three. */
  setStatus: (kind: 'state' | 'city' | 'branch', id: string, status: AccountStatus) => {
    const url = kind === 'state' ? ENDPOINTS.locations.state(id) : kind === 'city' ? ENDPOINTS.locations.city(id) : ENDPOINTS.locations.branch(id);
    return apiRequest<void>({ method: 'PATCH', url: `${url}/status`, data: { status } }, () => {
      const list: { id: string; status: AccountStatus }[] = kind === 'state' ? states : kind === 'city' ? cities : branches;
      (list.find(x => x.id === id) ?? notFound('Item')).status = status;
    });
  },
};
