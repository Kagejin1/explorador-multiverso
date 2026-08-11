import { useEffect, useState, type CSSProperties } from 'react';
import { fetchCharacter } from '../api';
import type { CharacterDetail } from '../types';
import { STATUS_COLOR, STATUS_ES } from '../types';

export function CharacterDetailPanel({
  id,
  onClose,
  onOpenLocation,
}: {
  id: number;
  onClose: () => void;
  onOpenLocation: (locationId: number) => void;
}) {
  const [detail, setDetail] = useState<CharacterDetail | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setDetail(null);
    setError('');
    fetchCharacter(id)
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
      <article className="detail" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label="Cerrar">
          ✕
        </button>

        {error && <p className="error">⚠ {error}</p>}
        {!detail && !error && <div className="detail-loading">Abriendo portal…</div>}

        {detail && (
          <>
            <header className="detail-header">
              <img className="detail-image" src={detail.image} alt={detail.name} />
              <div>
                <h2 className="detail-name">{detail.name}</h2>
                <span
                  className="status-pill inline"
                  style={{ '--status-color': STATUS_COLOR[detail.status] } as CSSProperties}
                >
                  <i className="status-dot" />
                  {STATUS_ES[detail.status]}
                </span>
                <p className="detail-species">
                  {detail.species}
                  {detail.type ? ` · ${detail.type}` : ''} · {detail.gender}
                </p>
              </div>
            </header>

            <dl className="detail-list">
              <div className="detail-item">
                <dt>Origen</dt>
                <dd>
                  {detail.originId > 0 ? (
                    <button className="link" onClick={() => onOpenLocation(detail.originId)}>
                      {detail.originName}
                    </button>
                  ) : (
                    detail.originName
                  )}
                </dd>
              </div>
              <div className="detail-item">
                <dt>Última ubicación</dt>
                <dd>
                  {detail.locationId > 0 ? (
                    <button className="link" onClick={() => onOpenLocation(detail.locationId)}>
                      {detail.locationName}
                    </button>
                  ) : (
                    detail.locationName
                  )}
                </dd>
              </div>
              <div className="detail-item">
                <dt>Episodios</dt>
                <dd>{detail.episodeCount}</dd>
              </div>
              {detail.firstEpisode && (
                <div className="detail-item">
                  <dt>Primera aparición</dt>
                  <dd>
                    {detail.firstEpisode.code} — {detail.firstEpisode.name}
                  </dd>
                </div>
              )}
              {detail.lastEpisode && (
                <div className="detail-item">
                  <dt>Última aparición</dt>
                  <dd>
                    {detail.lastEpisode.code} — {detail.lastEpisode.name}
                  </dd>
                </div>
              )}
            </dl>
          </>
        )}
      </article>
    </div>
  );
}
