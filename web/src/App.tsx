import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchCharacters, fetchLocations } from './api';
import type { CharacterSummary, LocationSummary } from './types';
import { SPECIES_CHIPS, SPECIES_ES, STATUS_ES } from './types';
import { CharacterCard } from './components/CharacterCard';
import { CharacterDetailPanel } from './components/CharacterDetailPanel';
import { LocationDetailPanel } from './components/LocationDetailPanel';

type Tab = 'characters' | 'locations';

export function App() {
  const [tab, setTab] = useState<Tab>('characters');
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [status, setStatus] = useState('');
  const [species, setSpecies] = useState('');

  const [characters, setCharacters] = useState<CharacterSummary[]>([]);
  const [locations, setLocations] = useState<LocationSummary[]>([]);
  const [count, setCount] = useState(0);
  const [pages, setPages] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedCharacter, setSelectedCharacter] = useState<number | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<number | null>(null);
  const requestSeq = useRef(0);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const load = useCallback(
    async (pageToLoad: number, append: boolean) => {
      const seq = ++requestSeq.current;
      setLoading(true);
      setError('');
      try {
        if (tab === 'characters') {
          const data = await fetchCharacters({
            page: pageToLoad,
            name: debounced,
            status,
            species,
          });
          if (seq !== requestSeq.current) return;
          setCount(data.count);
          setPages(data.pages);
          setCharacters((prev) => (append ? [...prev, ...data.items] : data.items));
        } else {
          const data = await fetchLocations({ page: pageToLoad, name: debounced });
          if (seq !== requestSeq.current) return;
          setCount(data.count);
          setPages(data.pages);
          setLocations((prev) => (append ? [...prev, ...data.items] : data.items));
        }
        setPage(pageToLoad);
      } catch (e) {
        if (seq !== requestSeq.current) return;
        setError(e instanceof Error ? e.message : 'Error inesperado');
      } finally {
        if (seq === requestSeq.current) setLoading(false);
      }
    },
    [tab, debounced, status, species],
  );

  useEffect(() => {
    setCharacters([]);
    setLocations([]);
    load(1, false);
  }, [load]);

  const shownCount = tab === 'characters' ? characters.length : locations.length;

  return (
    <div className="app">
      <header className="header">
        <h1 className="logo">
          <span className="portal" aria-hidden>
            🌀
          </span>
          Explorador del <span className="green">Multiverso</span>
        </h1>
        <input
          className="search"
          type="search"
          placeholder={
            tab === 'characters' ? 'Busca un personaje… (ej: rick)' : 'Busca una ubicación…'
          }
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </header>

      <nav className="tabs">
        <button
          className={`tab ${tab === 'characters' ? 'active' : ''}`}
          onClick={() => setTab('characters')}
        >
          Personajes
        </button>
        <button
          className={`tab ${tab === 'locations' ? 'active' : ''}`}
          onClick={() => setTab('locations')}
        >
          Ubicaciones
        </button>
      </nav>

      {tab === 'characters' && (
        <div className="filters">
          <div className="filter-row">
            {(['', 'alive', 'dead', 'unknown'] as const).map((s) => (
              <button
                key={s || 'all'}
                className={`chip ${status === s ? 'active' : ''} ${s}`}
                onClick={() => setStatus(s)}
              >
                {s === '' ? 'Todos' : STATUS_ES[s === 'alive' ? 'Alive' : s === 'dead' ? 'Dead' : 'unknown']}
              </button>
            ))}
          </div>
          <div className="filter-row">
            {SPECIES_CHIPS.map((sp) => (
              <button
                key={sp}
                className={`chip ${species === sp ? 'active' : ''}`}
                onClick={() => setSpecies(species === sp ? '' : sp)}
              >
                {SPECIES_ES[sp] ?? sp}
              </button>
            ))}
          </div>
        </div>
      )}

      {error && <p className="error">⚠ {error}</p>}

      {tab === 'characters' ? (
        <main className="grid">
          {characters.map((c) => (
            <CharacterCard key={c.id} character={c} onClick={() => setSelectedCharacter(c.id)} />
          ))}
          {loading &&
            Array.from({ length: 10 }, (_, i) => <div key={`s${i}`} className="card skeleton" />)}
        </main>
      ) : (
        <main className="grid locations-grid">
          {locations.map((l) => (
            <button key={l.id} className="location-card" onClick={() => setSelectedLocation(l.id)}>
              <h2>{l.name}</h2>
              <p className="location-type">{l.type}</p>
              <p className="location-dimension">{l.dimension}</p>
              <span className="location-residents">👥 {l.residentCount} residentes</span>
            </button>
          ))}
          {loading &&
            Array.from({ length: 10 }, (_, i) => (
              <div key={`s${i}`} className="location-card skeleton" />
            ))}
        </main>
      )}

      {!loading && shownCount === 0 && !error && (
        <p className="empty">Nada en esta dimensión… prueba otra búsqueda 🛸</p>
      )}

      {!loading && page < pages && (
        <button className="load-more" onClick={() => load(page + 1, true)}>
          Cargar más ({shownCount} de {count})
        </button>
      )}

      {selectedCharacter !== null && (
        <CharacterDetailPanel
          id={selectedCharacter}
          onClose={() => setSelectedCharacter(null)}
          onOpenLocation={(locId) => {
            setSelectedCharacter(null);
            setSelectedLocation(locId);
          }}
        />
      )}

      {selectedLocation !== null && (
        <LocationDetailPanel
          id={selectedLocation}
          onClose={() => setSelectedLocation(null)}
          onOpenCharacter={(charId) => {
            setSelectedLocation(null);
            setSelectedCharacter(charId);
          }}
        />
      )}
    </div>
  );
}
