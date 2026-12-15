import type { Champion } from './champions';

export type Cell = { label: string; value: string; result: 'correct' | 'partial' | 'wrong'; arrow?: '↑' | '↓' };

function exact(label: string, g: string, a: string): Cell {
  return { label, value: g, result: g === a ? 'correct' : 'wrong' };
}

function multi(label: string, g: string[], a: string[]): Cell {
  const same = g.length === a.length && g.every((x) => a.includes(x));
  const overlap = g.some((x) => a.includes(x));
  return { label, value: g.join(', '), result: same ? 'correct' : overlap ? 'partial' : 'wrong' };
}

export function compare(g: Champion, a: Champion): Cell[] {
  return [
    exact('Gender', g.gender, a.gender),
    multi('Lanes', g.lanes, a.lanes),
    multi('Species', g.species, a.species),
    multi('Region', g.region, a.region),
    exact('Resource', g.resource, a.resource),
    exact('Range', g.range, a.range),
    g.year === a.year
      ? { label: 'WR Release', value: String(g.year), result: 'correct' }
      : { label: 'WR Release', value: String(g.year), result: 'wrong', arrow: a.year > g.year ? '↑' : '↓' },
  ];
}
