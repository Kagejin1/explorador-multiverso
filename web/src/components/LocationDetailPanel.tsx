import { useEffect, useState, type CSSProperties } from 'react';
import { fetchLocation } from '../api';
import type { LocationDetail } from '../types';
import { STATUS_COLOR, STATUS_ES } from '../types';

export function LocationDetailPanel({
  id,
  onClose,
  onOpenCharacter,
}: {
  id: number;
  onClose: () => void;
  onOpenCharacter: (characterId: number) => void;
}) {
  const [detail, setDetail] = useState<LocationDetail | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setDetail(null);
    setError('');
    fetchLocation(id)
      .then(setDetail)
      .catch((e) => setError(e instanceof Error ? e.message : 'Error inesperado'));
  }, [id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="overlay" onClick={onClose}>
      <article className="detail wide" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label="Cerrar">
          ✕
        </button>

        {error && <p className="error">⚠ {error}</p>}
        {!detail && !error && <div className="detail-loading">Viajando a la dimensión…</div>}

        {detail && (
          <>
            <header>
              <h2 className="detail-name">{detail.name}</h2>
              <p className="detail-species">
                {detail.type} · {detail.dimension}
              </p>
              <p className="residents-count">
                👥 {detail.residentCount} residentes
                {detail.residentCount > detail.shownResidents &&
                  ` (mostrando ${detail.shownResidents})`}
              </p>
            </header>

            {detail.residents.length === 0 ? (
              <p className="empty">Nadie vive aquí… o nadie ha sobrevivido 💀</p>
            ) : (
              <div className="residents-grid">
                {detail.residents.map((r) => (
                  <button
                    key={r.id}
                    className="resident-card"
                    onClick={() => onOpenCharacter(r.id)}
                    title={`${r.name} — ${STATUS_ES[r.status]}`}
                  >
                    <img src={r.image} alt={r.name} loading="lazy" />
                    <i
                      className="status-dot corner"
                      style={{ '--status-color': STATUS_COLOR[r.status] } as CSSProperties}
                    />
                    <span>{r.name}</span>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </article>
    </div>
  );
}
