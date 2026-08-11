export type Status = 'Alive' | 'Dead' | 'unknown';

export interface CharacterSummary {
  id: number;
  name: string;
  status: Status;
  species: string;
  gender: string;
  image: string;
  locationId: number;
  locationName: string;
  episodeCount: number;
}

export interface CharacterDetail extends CharacterSummary {
  type: string;
  originId: number;
  originName: string;
  firstEpisode: { code: string; name: string } | null;
  lastEpisode: { code: string; name: string } | null;
}

export interface LocationSummary {
  id: number;
  name: string;
  type: string;
  dimension: string;
  residentCount: number;
}

export interface LocationDetail extends LocationSummary {
  shownResidents: number;
  residents: CharacterSummary[];
}

export interface ListResponse<T> {
  count: number;
  pages: number;
  items: T[];
}

export const STATUS_ES: Record<Status, string> = {
  Alive: 'Vivo',
  Dead: 'Muerto',
  unknown: 'Desconocido',
};

export const STATUS_COLOR: Record<Status, string> = {
  Alive: '#55cc44',
  Dead: '#d63d2e',
  unknown: '#9e9e9e',
};

export const SPECIES_CHIPS = [
  'Human',
  'Alien',
  'Humanoid',
  'Robot',
  'Animal',
  'Cronenberg',
  'Mythological Creature',
];

export const SPECIES_ES: Record<string, string> = {
  Human: 'Humano',
  Alien: 'Alien',
  Humanoid: 'Humanoide',
  Robot: 'Robot',
  Animal: 'Animal',
  Cronenberg: 'Cronenberg',
  'Mythological Creature': 'Criatura mítica',
};
