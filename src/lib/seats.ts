import { COLS, FOOD, PRICE, ROWS } from '@/data/catalog';
import type { BestSeatSuggestion, SeatMetrics, SeatPosition, TicketType } from '@/types/cinema';

export function seatId(r: number, c: number): string {
  return ROWS[r] + (c + 1);
}

export function seatKey(r: number, c: number): string {
  return `${r},${c}`;
}

export function parseSeatKey(key: string): [number, number] {
  const [r, c] = key.split(',').map(Number);
  return [r, c];
}

export function getSeatPosition(r: number, c: number): SeatPosition {
  return {
    x: (c - 5.5) * 0.95 + (c < 6 ? -0.5 : 0.5),
    y: r * 0.28,
    z: 5 + r * 1.15,
  };
}

export function calculateSeatMetrics(r: number, c: number): SeatMetrics {
  const p = getSeatPosition(r, c);
  const eyeY = p.y + 1.1;
  const h = ((Math.atan2(5.5 - p.x, p.z) + Math.atan2(5.5 + p.x, p.z)) * 180) / Math.PI;
  const top = (Math.atan((5.4 - eyeY) / p.z) * 180) / Math.PI;
  const dist = Math.hypot(p.x, p.z);
  let sc = 10 - Math.abs(h - 52) * 0.09 - Math.max(0, top - 28) * 0.12 - Math.abs(p.x) * 0.2;
  sc = Math.max(2, Math.min(9.9, sc));
  return { dist, h, fov: (h / 120) * 100, top, sc, p };
}

export function hasFrontOccupant(r: number, c: number, occupied: Set<string>): boolean {
  return (
    r > 0 &&
    (occupied.has(seatKey(r - 1, c)) ||
      (occupied.has(seatKey(r - 1, c - 1)) && c > 0) ||
      occupied.has(seatKey(r - 1, c + 1)))
  );
}

export function findBestSeat(
  occupied: Set<string>,
  selected: string[],
): BestSeatSuggestion | null {
  let best: BestSeatSuggestion | null = null;
  for (let r = 0; r < ROWS.length; r++) {
    for (let c = 0; c < COLS; c++) {
      const k = seatKey(r, c);
      if (occupied.has(k) || selected.includes(k)) continue;
      const s = calculateSeatMetrics(r, c).sc - (hasFrontOccupant(r, c, occupied) ? 1 : 0);
      if (!best || s > best.s) {
        best = { s, r, c, k };
      }
    }
  }
  return best;
}

export function calculateOccupancy(
  film: number | null,
  cinema: number | null,
  day: number,
  time: number | null,
): Set<string> {
  let a = ((film ?? 0) + 1) * 10000 + ((cinema ?? 0) + 1) * 1000 + day * 100 + (time || 0) * 10 + 7;
  const nextRand = () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const occupied = new Set<string>();
  for (let r = 0; r < ROWS.length; r++) {
    for (let c = 0; c < COLS; c++) {
      if (nextRand() < 0.32) occupied.add(seatKey(r, c));
    }
  }
  return occupied;
}

export function calculateOrderTotal(
  selected: string[],
  ticketTypes: Record<string, TicketType>,
  foodQuantities: Record<number, number>,
): number {
  let total = 0;
  for (const k of selected) {
    total += PRICE[ticketTypes[k] || 'i'];
  }
  FOOD.forEach((item, index) => {
    total += (foodQuantities[index] || 0) * item[1];
  });
  return total;
}
