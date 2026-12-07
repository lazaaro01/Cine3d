'use client';

import { useState } from 'react';
import { COLS, ROWS } from '@/data/catalog';
import {
  calculateSeatMetrics,
  findBestSeat,
  hasFrontOccupant,
  parseSeatKey,
  seatId,
  seatKey,
} from '@/lib/seats';
import { CinemaScene3D } from '@/components/CinemaScene3D';
import type { ViewMode } from '@/types/cinema';

interface SeatStepProps {
  isActive: boolean;
  film: number | null;
  occupied: Set<string>;
  selected: string[];
  activeSeat: string | null;
  viewMode: ViewMode;
  onToggleSeat: (key: string) => void;
  onActivateSeat: (key: string) => void;
  onSelectAlternative: (key: string) => void;
  onChangeViewMode: (mode: ViewMode) => void;
}

export function SeatStep({
  isActive,
  film,
  occupied,
  selected,
  activeSeat,
  viewMode,
  onToggleSeat,
  onActivateSeat,
  onSelectAlternative,
  onChangeViewMode,
}: SeatStepProps) {
  const [mobileTab, setMobileTab] = useState<'map' | '3d'>('map');

  const renderSeatInfo = () => {
    if (!activeSeat) {
      return (
        <div className="card info-card">
          Toque em uma poltrona livre para ver a sala do ponto de vista dela.
        </div>
      );
    }

    const [r, c] = parseSeatKey(activeSeat);
    const metrics = calculateSeatMetrics(r, c);
    const warnings: string[] = [];

    if (hasFrontOccupant(r, c, occupied)) {
      warnings.push('👤 Há alguém sentado logo à frente: parte da imagem pode ficar encoberta.');
    }
    if (metrics.p.z < 7) {
      warnings.push('Assento muito próximo da tela: você vai olhar bastante para cima.');
    }
    if (Math.abs(metrics.p.x) > 3.6) {
      warnings.push('Assento lateral: a imagem chega em ângulo.');
    }

    const best = warnings.length || metrics.sc < 6.5 ? findBestSeat(occupied, selected) : null;
    const suggestion = best && best.s > metrics.sc ? best : null;

    return (
      <div className="card info-card">
        <b>Poltrona {seatId(r, c)}</b>
        <div className="met">
          <div>
            <b>{metrics.dist.toFixed(1)} m</b>
            <small>distância da tela</small>
          </div>
          <div>
            <b>{metrics.fov.toFixed(0)}%</b>
            <small>do campo de visão</small>
          </div>
          <div>
            <b>{metrics.top.toFixed(0)}°</b>
            <small>ângulo até o topo</small>
          </div>
          <div>
            <b>{metrics.sc.toFixed(1)}</b>
            <small>nota estimada</small>
          </div>
        </div>
        {warnings.length > 0 ? (
          warnings.map(msg => (
            <div key={msg} className="warn">
              {msg}
            </div>
          ))
        ) : (
          <div className="warn good">Boa posição: sem alertas para este lugar.</div>
        )}
        {suggestion && (
          <div className="warn good">
            Sugestão: a poltrona <b>{seatId(suggestion.r, suggestion.c)}</b> (nota{' '}
            {calculateSeatMetrics(suggestion.r, suggestion.c).sc.toFixed(1)}) tende a oferecer uma
            experiência melhor.{' '}
            <button
              type="button"
              className="btn sm"
              onClick={() => onSelectAlternative(suggestion.k)}
            >
              Ver {seatId(suggestion.r, suggestion.c)}
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <section id="s1" className={isActive ? '' : 'hide'}>
      <h2>Escolha suas poltronas</h2>
      <p className="mu seat-sub">
        Selecione até 6 lugares e veja a sala do ponto de vista de cada um antes de pagar.
      </p>
      <div className="tabs">
        <button
          type="button"
          className={`chip ${mobileTab === 'map' ? 'on' : ''}`}
          onClick={() => setMobileTab('map')}
        >
          🪑 Mapa
        </button>
        <button
          type="button"
          className={`chip ${mobileTab === '3d' ? 'on' : ''}`}
          onClick={() => setMobileTab('3d')}
        >
          👁 Visão 3D
        </button>
      </div>
      <div className={`seatwrap t-${mobileTab}`} id="sw">
        <div className="card pmap">
          <div className="scr" />
          <div className="scrl">TELA</div>
          <div className="map">
            {Array.from({ length: ROWS.length }, (_, r) => (
              <div key={ROWS[r]} className="mr">
                <i>{ROWS[r]}</i>
                {Array.from({ length: COLS }, (_, c) => {
                  const k = seatKey(r, c);
                  const isOcc = occupied.has(k);
                  const cls = isOcc
                    ? 'o'
                    : k === activeSeat
                      ? 'act'
                      : selected.includes(k)
                        ? 'sel'
                        : '';
                  return (
                    <span key={k} style={{ display: 'contents' }}>
                      {c === 6 && <span className="gap" />}
                      <button
                        type="button"
                        className={`s ${cls}`}
                        disabled={isOcc}
                        aria-label={`Poltrona ${seatId(r, c)}`}
                        onClick={() => onToggleSeat(k)}
                      >
                        {c + 1}
                      </button>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="leg">
            <span className="leg-free">Livre</span>
            <span className="leg-occ">Ocupada</span>
            <span className="leg-sel">Escolhida</span>
            <span className="leg-act">Em visualização</span>
          </div>
          <div id="chips" className="row chips-row">
            {selected.length > 0 ? (
              selected.map(k => {
                const [r, c] = parseSeatKey(k);
                return (
                  <button
                    key={k}
                    type="button"
                    className={`chip ${k === activeSeat ? 'on' : ''}`}
                    onClick={() => onActivateSeat(k)}
                  >
                    {seatId(r, c)} · ver
                  </button>
                );
              })
            ) : (
              <span className="mu">Nenhuma poltrona escolhida ainda.</span>
            )}
          </div>
        </div>
        <div className="p3d">
          <CinemaScene3D
            film={film}
            occupied={occupied}
            selected={selected}
            activeSeat={activeSeat}
            viewMode={viewMode}
            isActive={isActive}
            onChangeViewMode={onChangeViewMode}
          />
          <div id="info">{renderSeatInfo()}</div>
        </div>
      </div>
    </section>
  );
}
