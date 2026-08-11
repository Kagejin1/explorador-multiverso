import type { CSSProperties } from 'react';
import type { CharacterSummary } from '../types';
import { STATUS_COLOR, STATUS_ES } from '../types';

export function CharacterCard({
  character,
  onClick,
}: {
  character: CharacterSummary;
  onClick: () => void;
}) {
  return (
    <button className="card" onClick={onClick}>
      <div className="card-image-wrap">
        <img className="card-image" src={character.image} alt={character.name} loading="lazy" />
        <span
          className={`status-pill ${character.status === 'Alive' ? 'pulse' : ''}`}
          style={{ '--status-color': STATUS_COLOR[character.status] } as CSSProperties}
        >
          <i className="status-dot" />
          {STATUS_ES[character.status]}
        </span>
      </div>
      <div className="card-body">
        <h2 className="card-name">{character.name}</h2>
        <p className="card-species">{character.species}</p>
        <p className="card-location" title="Última ubicación conocida">
          📍 {character.locationName}
        </p>
      </div>
    </button>
  );
}
