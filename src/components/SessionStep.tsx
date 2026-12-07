'use client';

import { CINEMAS, FILMS, TIMES, formatDayLabel } from '@/data/catalog';

interface SessionStepProps {
  film: number | null;
  cinema: number | null;
  day: number;
  time: number | null;
  days: Date[];
  onSelectFilm: (index: number) => void;
  onSelectCinema: (index: number) => void;
  onSelectDay: (index: number) => void;
  onSelectTime: (index: number) => void;
}

export function SessionStep({
  film,
  cinema,
  day,
  time,
  days,
  onSelectFilm,
  onSelectCinema,
  onSelectDay,
  onSelectTime,
}: SessionStepProps) {
  return (
    <section id="s0">
      <h2>Em cartaz hoje</h2>
      <div className="films">
        {FILMS.map((item, i) => (
          <div
            key={item.t}
            className={`film ${film === i ? 'on' : ''}`}
            style={{ background: `linear-gradient(145deg, ${item.c[0]}, ${item.c[1]})` }}
            onClick={() => onSelectFilm(i)}
            role="button"
            tabIndex={0}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectFilm(i);
              }
            }}
          >
            <h3>{item.t}</h3>
            <small>{item.g}</small>
          </div>
        ))}
      </div>

      {film != null ? (
        <>
          <h2 className="sec-title">Shopping em Fortaleza</h2>
          <div className="row">
            {CINEMAS.map((item, i) => (
              <button
                key={item.id}
                type="button"
                className={`chip cinema-chip ${cinema === i ? 'on' : ''}`}
                onClick={() => onSelectCinema(i)}
              >
                <b>{item.name}</b>
                <small>{item.neighborhood}</small>
              </button>
            ))}
          </div>

          <h2>Dia</h2>
          <div className="row">
            {days.map((d, i) => (
              <button
                key={d.toISOString().slice(0, 10)}
                type="button"
                className={`chip ${day === i ? 'on' : ''}`}
                onClick={() => onSelectDay(i)}
              >
                {formatDayLabel(d)}
              </button>
            ))}
          </div>

          <h2>Horário</h2>
          <div className="row">
            {TIMES.map((label, i) => (
              <button
                key={label}
                type="button"
                className={`chip ${time === i ? 'on' : ''}`}
                onClick={() => onSelectTime(i)}
              >
                {label}
              </button>
            ))}
          </div>
        </>
      ) : (
        <p className="mu session-hint">
          Escolha um filme acima para selecionar o shopping em Fortaleza, o dia e o horário.
        </p>
      )}
    </section>
  );
}
