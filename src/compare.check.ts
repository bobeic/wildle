// Run: node --experimental-strip-types src/compare.check.ts
import assert from 'node:assert';
import { compare } from './compare.ts';

const base = {
  id: 'a', name: 'A', lanes: ['top', 'jungle'], gender: 'Male', species: ['Human'], region: ['Ionia', 'Noxus'],
  resource: 'Mana', range: 'Melee', year: 2022,
};
const col = (cells: ReturnType<typeof compare>, label: string) => cells.find((c) => c.label === label)!;

assert.ok(compare(base, base).every((c) => c.result === 'correct'));

const r = compare({ ...base, lanes: ['jungle'], region: ['Noxus'], gender: 'Female', year: 2020 }, base);
assert.equal(col(r, 'Lanes').result, 'partial');
assert.equal(col(r, 'Region').result, 'partial');
assert.equal(col(r, 'Gender').result, 'wrong');
assert.equal(col(r, 'WR Release').arrow, '↑'); // answer released later than the guess
assert.equal(col(compare({ ...base, year: 2024 }, base), 'WR Release').arrow, '↓');
assert.equal(col(compare({ ...base, species: ['Yordle'] }, base), 'Species').result, 'wrong');
assert.equal(col(compare({ ...base, lanes: ['jungle', 'top'] }, base), 'Lanes').result, 'correct');
console.log('ok');
