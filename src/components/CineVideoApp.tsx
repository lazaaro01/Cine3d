'use client';

import { useMemo, useState } from 'react';
import { STEPS, formatBRL, getUpcomingDays } from '@/data/catalog';
import { calculateOccupancy, calculateOrderTotal } from '@/lib/seats';
import { CheckoutSteps } from '@/components/CheckoutSteps';
import { SeatStep } from '@/components/SeatStep';
import { SessionStep } from '@/components/SessionStep';
import type { AppState, StepIndex, TicketType, ViewMode } from '@/types/cinema';

const INITIAL_STATE: AppState = {
  step: 0,
  film: null,
  cinema: null,
  day: 0,
  time: null,
  sel: [],
  act: null,
  type: {},
  food: {},
  pay: 'pix',
  view: 'seat',
  code: '',
};

export function CineVideoApp() {
  const [state, setState] = useState<AppState>(INITIAL_STATE);
  const days = useMemo(() => getUpcomingDays(3), []);

  const occupied = useMemo(
    () => calculateOccupancy(state.film, state.cinema, state.day, state.time),
    [state.film, state.cinema, state.day, state.time],
  );

  const total = useMemo(
    () => calculateOrderTotal(state.sel, state.type, state.food),
    [state.sel, state.type, state.food],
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
        window.alert('Máximo de 6 poltronas por pedido.');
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

  const handleNext = () => {
    if (state.step === 5) {
      setState(INITIAL_STATE);
      window.scrollTo(0, 0);
      return;
    }
    if (state.step === 4) {
      const code = 'CV' + Math.random().toString(36).slice(2, 8).toUpperCase();
      setState(prev => ({ ...prev, step: 5, code }));
      window.scrollTo(0, 0);
      return;
    }
    goToStep((state.step + 1) as StepIndex);
  };

  const nextLabel =
    state.step === 0
      ? 'Escolher poltronas'
      : state.step === 4
        ? 'Pagar (simulado)'
        : state.step === 5
          ? 'Novo pedido'
          : 'Continuar';

  const nextDisabled =
    (state.step === 0 && !sessionReady) || (state.step === 1 && state.sel.length === 0);

  return (
    <>
      <header>
        <div className="logo">
          CINE <b>VIDEO</b> 🎬
        </div>
        <nav id="nav">
          {STEPS.map((label, i) => {
            const disabled =
              (i > state.step && !(i === 1 && sessionReady)) || state.step === 5;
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
          occupied={occupied}
          selected={state.sel}
          activeSeat={state.act}
          viewMode={state.view}
          onToggleSeat={handleToggleSeat}
          onActivateSeat={act => setState(prev => ({ ...prev, act }))}
          onSelectAlternative={handleSelectAlternative}
          onChangeViewMode={(view: ViewMode) => setState(prev => ({ ...prev, view }))}
        />

        {state.step >= 2 && (
          <CheckoutSteps
            state={state}
            days={days}
            total={total}
            onGoToSeats={() => goToStep(1)}
            onSetTicketType={(seatKey: string, ticketType: TicketType) =>
              setState(prev => ({
                ...prev,
                type: { ...prev.type, [seatKey]: ticketType },
              }))
            }
            onUpdateFood={(foodIndex: number, delta: number) =>
              setState(prev => ({
                ...prev,
                food: {
                  ...prev.food,
                  [foodIndex]: Math.max(0, (prev.food[foodIndex] || 0) + delta),
                },
              }))
            }
            onSetPayment={pay => setState(prev => ({ ...prev, pay }))}
          />
        )}
      </main>

      <div className="bar">
        <div className="tot">
          <small id="bl">Total</small>
          <b id="bt">{formatBRL(total)}</b>
        </div>
        <button
          type="button"
          className={`btn g ${state.step === 0 || state.step === 5 ? 'back-hidden' : ''}`}
          id="bb"
          onClick={() => goToStep((state.step - 1) as StepIndex)}
        >
          Voltar
        </button>
        <button
          type="button"
          className="btn"
          id="bn"
          disabled={nextDisabled}
          onClick={handleNext}
        >
          {nextLabel}
        </button>
      </div>
    </>
  );
}
