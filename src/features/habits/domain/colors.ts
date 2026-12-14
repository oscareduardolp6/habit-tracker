/* Paleta de Loop. Se guarda el color del tema claro (es el que sale en su CSV) y
   se pinta con el del tema oscuro, que sí contrasta sobre negro. */

const PALETTE: readonly (readonly [stored: string, shown: string])[] = [
  ['#D32F2F', '#EF9A9A'],
  ['#E64A19', '#FFAB91'],
  ['#F57C00', '#FFCC80'],
  ['#FF8F00', '#FFECB3'],
  ['#F9A825', '#FFF59D'],
  ['#AFB42B', '#E6EE9C'],
  ['#7CB342', '#C5E1A5'],
  ['#388E3C', '#69F0AE'],
  ['#00897B', '#80CBC4'],
  ['#00ACC1', '#80DEEA'],
  ['#039BE5', '#81D4FA'],
  ['#1976D2', '#64B5F6'],
  ['#303F9F', '#9FA8DA'],
  ['#5E35B1', '#B39DDB'],
  ['#8E24AA', '#CE93D8'],
  ['#D81B60', '#F48FB1'],
  ['#5D4037', '#BCAAA4'],
  ['#303030', '#F5F5F5'],
  ['#757575', '#E0E0E0'],
  ['#AAAAAA', '#9E9E9E'],
];

export const HABIT_COLORS: readonly string[] = PALETTE.map(([stored]) => stored);

export const DEFAULT_COLOR = '#388E3C';

/** El color con el que se pinta; uno fuera de la paleta se usa tal cual. */
export const displayColor = (stored: string): string =>
  PALETTE.find(([s]) => s === stored.toUpperCase())?.[1] ?? stored;
