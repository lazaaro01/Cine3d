'use client';

import { useMemo, useState } from 'react';
import { CINEMAS, FILMS, STEPS, TIMES, formatDayLabel, getUpcomingDays } from '@/data/catalog';
import { calculateOccupancy, parseSeatKey, seatId } from '@/lib/seats';
import { SeatStep } from '@/components/SeatStep';
import { SessionStep } from '@/components/SessionStep';
import type { AppState, StepIndex, ViewMode } from '@/types/cinema';

const INITIAL_STATE: AppState = {
  step: 0,
  film: null,
  cinema: null,
  day: 0,
  time: null,
  sel: [],
  act: null,
  view: 'seat',
};

export function CineVideoApp() {
  const [state, setState] = useState<AppState>(INITIAL_STATE);
  const days = useMemo(() => getUpcomingDays(3), []);

  const occupied = useMemo(
    () => calculateOccupancy(state.film, state.cinema, state.day, state.time),
    [state.film, state.cinema, state.day, state.time],
  );

  const sessionReady = state.film != null && state.cinema != null && state.time != null;

  const goToStep = (nextStep: StepIndex) => {
    setState(prev => {
      if (nextStep === 1) {
        const nextOcc = calculateOccupancy(prev.film, prev.cinema, prev.day, prev.time);
        const filteredSel = prev.sel.filter(k => !nextOcc.has(k));
        const nextAct = filteredSel.includes(prev.act || '') ? prev.act : filteredSel[0] || null;
        return { ...prev, step: nextStep, sel: filteredSel, act: nextAct };
      }
      return { ...prev, step: nextStep };
    });
    window.scrollTo(0, 0);
  };

  const handleToggleSeat = (key: string) => {
    if (occupied.has(key)) return;
    setState(prev => {
      const idx = prev.sel.indexOf(key);
      if (idx >= 0) {
        const nextSel = prev.sel.filter(item => item !== key);
        const nextAct = nextSel.includes(prev.act || '')
          ? prev.act
          : nextSel[nextSel.length - 1] || null;
        return { ...prev, sel: nextSel, act: nextAct };
      }
      if (prev.sel.length >= 6) {
        window.alert('Máximo de 6 poltronas selecionadas para comparação.');
        return prev;
      }
      return { ...prev, sel: [...prev.sel, key], act: key };
    });
  };

  const handleSelectAlternative = (key: string) => {
    setState(prev => ({
      ...prev,
      act: key,
      sel: !prev.sel.includes(key) && prev.sel.length < 6 ? [...prev.sel, key] : prev.sel,
    }));
  };

  const activeSeatLabel = state.act
    ? (() => {
        const [r, c] = parseSeatKey(state.act);
        return seatId(r, c);
      })()
    : null;

  const sessionSummary =
    sessionReady && state.film != null && state.cinema != null && state.time != null
      ? `${FILMS[state.film].t} · ${CINEMAS[state.cinema].name} · ${formatDayLabel(days[state.day])} ${TIMES[state.time]}`
      : 'Selecione o filme, o shopping em Fortaleza e o horário';

  return (
    <>
      <header>
        <div className="logo">
          CINE <b>VIDEO</b> 🎬
        </div>
        <nav id="nav">
          {STEPS.map((label, i) => {
            const disabled = i === 1 && !sessionReady;
            return (
              <button
                key={label}
                type="button"
                className={state.step === i ? 'on' : ''}
                disabled={disabled}
                onClick={() => !disabled && goToStep(i as StepIndex)}
              >
                {i + 1}. {label}
              </button>
            );
          })}
        </nav>
      </header>

      <main>
        {state.step === 0 && (
          <SessionStep
            film={state.film}
            cinema={state.cinema}
            day={state.day}
            time={state.time}
            days={days}
            onSelectFilm={film => setState(prev => ({ ...prev, film, sel: [], act: null }))}
            onSelectCinema={cinema => setState(prev => ({ ...prev, cinema, sel: [], act: null }))}
            onSelectDay={day => setState(prev => ({ ...prev, day, sel: [], act: null }))}
            onSelectTime={time => setState(prev => ({ ...prev, time, sel: [], act: null }))}
          />
        )}

        <SeatStep
          isActive={state.step === 1}
          film={state.film}
          cinema={state.cinema}
          day={state.day}
          time={state.time}
          days={days}
          occupied={occupied}
          selected={state.sel}
          activeSeat={state.act}
          viewMode={state.view}
          onToggleSeat={handleToggleSeat}
          onActivateSeat={act => setState(prev => ({ ...prev, act }))}
          onSelectAlternative={handleSelectAlternative}
          onChangeViewMode={(view: ViewMode) => setState(prev => ({ ...prev, view }))}
          onChangeSession={() => goToStep(0)}
        />
      </main>

      <div className="bar">
        <div className="tot">
          <small>{state.step === 0 ? 'Sessão' : 'Em visualização'}</small>
          <span className="bar-summary">
            {state.step === 0
              ? sessionSummary
              : activeSeatLabel
                ? `Poltrona ${activeSeatLabel} (${state.sel.length} selecionada${state.sel.length === 1 ? '' : 's'})`
                : 'Toque em uma poltrona livre para visualizar em 3D'}
          </span>
        </div>
        {state.step === 0 ? (
          <button
            type="button"
            className="btn"
            id="bn"
            disabled={!sessionReady}
            onClick={() => goToStep(1)}
          >
            Ver sala em 3D
          </button>
        ) : (
          <button type="button" className="btn g" id="bb" onClick={() => goToStep(0)}>
            Trocar sessão
          </button>
        )}
      </div>
    </>
  );
}
