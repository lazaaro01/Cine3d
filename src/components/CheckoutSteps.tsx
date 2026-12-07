'use client';

import { CINEMAS, FILMS, FOOD, PRICE, TIMES, formatBRL, formatDayLabel } from '@/data/catalog';
import { parseSeatKey, seatId } from '@/lib/seats';
import type { AppState, TicketType } from '@/types/cinema';

interface CheckoutStepsProps {
  state: AppState;
  days: Date[];
  total: number;
  onGoToSeats: () => void;
  onSetTicketType: (seatKey: string, ticketType: TicketType) => void;
  onUpdateFood: (foodIndex: number, delta: number) => void;
  onSetPayment: (method: 'pix' | 'card') => void;
}

export function CheckoutSteps({
  state,
  days,
  total,
  onGoToSeats,
  onSetTicketType,
  onUpdateFood,
  onSetPayment,
}: CheckoutStepsProps) {
  const backLink = (
    <p>
      <a
        href="#"
        className="back-link"
        onClick={e => {
          e.preventDefault();
          onGoToSeats();
        }}
      >
        ← Voltar à sala e trocar poltronas
      </a>
    </p>
  );

  return (
    <section id="dyn" className="mid">
      {state.step === 2 && (
        <>
          <h2>Tipo de ingresso</h2>
          {backLink}
          <div className="card">
            {state.sel.map(k => {
              const [r, c] = parseSeatKey(k);
              const t = state.type[k] || 'i';
              return (
                <div key={k} className="li">
                  <span>
                    Poltrona <b>{seatId(r, c)}</b>
                  </span>
                  <button
                    type="button"
                    className={`chip ${t === 'i' ? 'on' : ''}`}
                    onClick={() => onSetTicketType(k, 'i')}
                  >
                    Inteira {formatBRL(PRICE.i)}
                  </button>
                  <button
                    type="button"
                    className={`chip ${t === 'm' ? 'on' : ''}`}
                    onClick={() => onSetTicketType(k, 'm')}
                  >
                    Meia {formatBRL(PRICE.m)}
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}

      {state.step === 3 && (
        <>
          <h2>Bomboniere</h2>
          {backLink}
          <div className="card">
            {FOOD.map((item, i) => (
              <div key={item[0]} className="li">
                <span>
                  {item[0]}
                  <br />
                  <small className="mu">{formatBRL(item[1])}</small>
                </span>
                <div className="qty">
                  <button type="button" onClick={() => onUpdateFood(i, -1)}>
                    −
                  </button>
                  <b>{state.food[i] || 0}</b>
                  <button type="button" onClick={() => onUpdateFood(i, 1)}>
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {state.step === 4 && (
        <>
          <h2>Pagamento</h2>
          {backLink}
          <div className="card">
            <p className="mu no-top">
              Ambiente de demonstração: nenhum pagamento real é feito.
            </p>
            <div className="row">
              <button
                type="button"
                className={`chip ${state.pay === 'pix' ? 'on' : ''}`}
                onClick={() => onSetPayment('pix')}
              >
                Pix
              </button>
              <button
                type="button"
                className={`chip ${state.pay === 'card' ? 'on' : ''}`}
                onClick={() => onSetPayment('card')}
              >
                Cartão
              </button>
            </div>
            {state.pay === 'card' ? (
              <>
                <input type="text" placeholder="Nome no cartão" />
                <input type="text" placeholder="Número (simulado)" inputMode="numeric" />
              </>
            ) : (
              <p>Um QR Code fictício seria exibido aqui. Toque em “Pagar” para simular a confirmação.</p>
            )}
            <p className="no-bottom">
              Total: <b>{formatBRL(total)}</b>
            </p>
          </div>
        </>
      )}

      {state.step === 5 && state.film != null && state.cinema != null && state.time != null && (
        <>
          <div className="ok">🎟️</div>
          <h2 className="center-title">Compra confirmada!</h2>
          <div className="card">
            <p className="no-top">
              <b>{FILMS[state.film].t}</b>
              <br />
              {CINEMAS[state.cinema].name} ({CINEMAS[state.cinema].neighborhood})
              <br />
              {formatDayLabel(days[state.day])} às {TIMES[state.time]} · Sala 3
            </p>
            {state.sel.map(k => {
              const [r, c] = parseSeatKey(k);
              const t = state.type[k] || 'i';
              return (
                <div key={k} className="li">
                  <span>
                    Poltrona {seatId(r, c)} · {t === 'm' ? 'Meia' : 'Inteira'}
                  </span>
                  <b>{formatBRL(PRICE[t])}</b>
                </div>
              );
            })}
            {FOOD.map((item, i) =>
              state.food[i] ? (
                <div key={item[0]} className="li">
                  <span>
                    {state.food[i]}× {item[0]}
                  </span>
                  <b>{formatBRL(state.food[i] * item[1])}</b>
                </div>
              ) : null,
            )}
            <div className="li">
              <span>
                <b>Total</b> ({state.pay === 'pix' ? 'Pix' : 'Cartão'})
              </span>
              <b>{formatBRL(total)}</b>
            </div>
            <p className="mu no-bottom">Pedido {state.code} · protótipo, sem cobrança real.</p>
          </div>
        </>
      )}
    </section>
  );
}
