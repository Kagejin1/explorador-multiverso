import { Injectable, NotFoundException } from '@nestjs/common';

const API = 'https://rickandmortyapi.com/api';
const CACHE_TTL_MS = 60 * 60 * 1000;
const MAX_RESIDENTS = 30;

interface RawCharacter {
  id: number;
  name: string;
  status: 'Alive' | 'Dead' | 'unknown';
  species: string;
  type: string;
  gender: string;
  origin: { name: string; url: string };
  location: { name: string; url: string };
  image: string;
  episode: string[];
}

interface RawLocation {
  id: number;
  name: string;
  type: string;
  dimension: string;
  residents: string[];
}

interface RawEpisode {
  id: number;
  name: string;
  episode: string;
  air_date: string;
}

interface Paged<T> {
  info: { count: number; pages: number };
  results: T[];
}

const EMPTY_PAGE: Paged<never> = { info: { count: 0, pages: 0 }, results: [] };

@Injectable()
export class MultiverseService {
  private cache = new Map<string, { value: unknown; expires: number }>();

  private async fetchJson<T>(url: string, emptyOn404 = false): Promise<T> {
    const hit = this.cache.get(url);
    if (hit && hit.expires > Date.now()) return hit.value as T;
    const res = await fetch(url);
    if (res.status === 404 && emptyOn404) return EMPTY_PAGE as T;
    if (!res.ok) {
      throw new NotFoundException(`La API de Rick and Morty respondió ${res.status}`);
    }
    const value = (await res.json()) as T;
    this.cache.set(url, { value, expires: Date.now() + CACHE_TTL_MS });
    return value;
  }

  private idFromUrl(url: string): number {
    const match = url.match(/\/(\d+)\/?$/);
    return match ? Number(match[1]) : 0;
  }

  private toCharacterSummary(c: RawCharacter) {
    return {
      id: c.id,
      name: c.name,
      status: c.status,
      species: c.species,
      gender: c.gender,
      image: c.image,
      locationId: this.idFromUrl(c.location.url),
      locationName: c.location.name,
      episodeCount: c.episode.length,
    };
  }

  async characters(params: {
    page: number;
    name?: string;
    status?: string;
    species?: string;
    gender?: string;
  }) {
    const query = new URLSearchParams({ page: String(params.page) });
    if (params.name) query.set('name', params.name);
    if (params.status) query.set('status', params.status);
    if (params.species) query.set('species', params.species);
    if (params.gender) query.set('gender', params.gender);

    const data = await this.fetchJson<Paged<RawCharacter>>(
      `${API}/character?${query}`,
      true,
    );
    return {
      count: data.info.count,
      pages: data.info.pages,
      items: data.results.map((c) => this.toCharacterSummary(c)),
    };
  }

  async character(id: number) {
    const c = await this.fetchJson<RawCharacter>(`${API}/character/${id}`);

    const firstUrl = c.episode[0];
    const lastUrl = c.episode[c.episode.length - 1];
    const [first, last] = await Promise.all([
      firstUrl ? this.fetchJson<RawEpisode>(firstUrl) : null,
      lastUrl && lastUrl !== firstUrl ? this.fetchJson<RawEpisode>(lastUrl) : null,
    ]);

    return {
      ...this.toCharacterSummary(c),
      type: c.type,
      originId: this.idFromUrl(c.origin.url),
      originName: c.origin.name,
      firstEpisode: first ? { code: first.episode, name: first.name } : null,
      lastEpisode: last ? { code: last.episode, name: last.name } : null,
    };
  }

  async locations(params: { page: number; name?: string }) {
    const query = new URLSearchParams({ page: String(params.page) });
    if (params.name) query.set('name', params.name);

    const data = await this.fetchJson<Paged<RawLocation>>(`${API}/location?${query}`, true);
    return {
      count: data.info.count,
      pages: data.info.pages,
      items: data.results.map((l) => ({
        id: l.id,
        name: l.name,
        type: l.type,
        dimension: l.dimension,
        residentCount: l.residents.length,
      })),
    };
  }

  async location(id: number) {
    const l = await this.fetchJson<RawLocation>(`${API}/location/${id}`);
    const residentIds = l.residents
      .map((url) => this.idFromUrl(url))
      .filter((n) => n > 0)
      .slice(0, MAX_RESIDENTS);

    let residents: ReturnType<MultiverseService['toCharacterSummary']>[] = [];
    if (residentIds.length === 1) {
      const single = await this.fetchJson<RawCharacter>(`${API}/character/${residentIds[0]}`);
      residents = [this.toCharacterSummary(single)];
    } else if (residentIds.length > 1) {
      const batch = await this.fetchJson<RawCharacter[]>(
        `${API}/character/${residentIds.join(',')}`,
      );
      residents = batch.map((c) => this.toCharacterSummary(c));
    }

    return {
      id: l.id,
      name: l.name,
      type: l.type,
      dimension: l.dimension,
      residentCount: l.residents.length,
      shownResidents: residents.length,
      residents,
    };
  }
}
