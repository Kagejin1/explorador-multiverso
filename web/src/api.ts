import type {
  CharacterDetail,
  CharacterSummary,
  ListResponse,
  LocationDetail,
  LocationSummary,
} from './types';

async function get<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Error ${res.status} al consultar ${url}`);
  return res.json() as Promise<T>;
}

export function fetchCharacters(params: {
  page?: number;
  name?: string;
  status?: string;
  species?: string;
  gender?: string;
}): Promise<ListResponse<CharacterSummary>> {
  const query = new URLSearchParams({ page: String(params.page ?? 1) });
  if (params.name) query.set('name', params.name);
  if (params.status) query.set('status', params.status);
  if (params.species) query.set('species', params.species);
  if (params.gender) query.set('gender', params.gender);
  return get(`/api/characters?${query}`);
}

export function fetchCharacter(id: number): Promise<CharacterDetail> {
  return get(`/api/characters/${id}`);
}

export function fetchLocations(params: {
  page?: number;
  name?: string;
}): Promise<ListResponse<LocationSummary>> {
  const query = new URLSearchParams({ page: String(params.page ?? 1) });
  if (params.name) query.set('name', params.name);
  return get(`/api/locations?${query}`);
}

export function fetchLocation(id: number): Promise<LocationDetail> {
  return get(`/api/locations/${id}`);
}
