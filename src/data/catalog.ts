import type { Cinema, Film, FoodItem, TicketType } from '@/types/cinema';

export const FILMS: Film[] = [
  { t: 'Horizonte Perdido', g: 'Ficção • 2h18', c: ['#ff6b3d', '#3a1c71'] },
  { t: 'A Última Maré', g: 'Drama • 1h56', c: ['#2bb3c0', '#0b2a4a'] },
  { t: 'Noite em Fortaleza', g: 'Suspense • 2h04', c: ['#f5c542', '#5a1a2b'] },
];

export const CINEMAS: Cinema[] = [
  { id: 'iguatemi', name: 'UCI Kinoplex Iguatemi Bosque', neighborhood: 'Edson Queiroz' },
  { id: 'parangaba', name: 'UCI Shopping Parangaba', neighborhood: 'Parangaba' },
  { id: 'riomar-fortaleza', name: 'Cinépolis RioMar Fortaleza', neighborhood: 'Papicu' },
  { id: 'riomar-kennedy', name: 'Cinépolis RioMar Kennedy', neighborhood: 'Presidente Kennedy' },
  { id: 'joquei', name: 'Cinépolis Jóquei Fortaleza', neighborhood: 'North Shopping Jóquei' },
  { id: 'via-sul', name: 'Centerplex Via Sul Shopping', neighborhood: 'Sapiranga / Messejana' },
  { id: 'messejana', name: 'Centerplex Grand Shopping Messejana', neighborhood: 'Messejana' },
  { id: 'benfica', name: 'Cinemas Benfica', neighborhood: 'Shopping Benfica' },
];

export const TIMES: string[] = ['14:30', '17:00', '19:45', '22:10'];

export const ROWS = 'ABCDEFGH';
export const COLS = 12;

export const FOOD: FoodItem[] = [
  ['Pipoca média', 19],
  ['Pipoca grande', 26],
  ['Refrigerante', 13],
  ['Combo casal', 52],
  ['Chocolate', 9],
];

export const PRICE: Record<TicketType, number> = { i: 36, m: 18 };

export const STEPS: string[] = [
  'Sessão',
  'Poltronas',
  'Ingressos',
  'Bomboniere',
  'Pagamento',
  'Resumo',
];

export function getUpcomingDays(count = 3): Date[] {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });
}

export function formatDayLabel(d: Date): string {
  return d.toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
  });
}

export function formatBRL(value: number): string {
  return 'R$ ' + value.toFixed(2).replace('.', ',');
}
