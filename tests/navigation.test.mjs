import test from 'node:test';
import assert from 'node:assert/strict';
import { sectionIndex } from '../src/lib/navigation.ts';

const starts = [100, 800, 1800, 4200, 5600, 7200];
const at = y => sectionIndex(starts, y, 300, 6800);

test('scroll spy handles both ends, overscroll and a short final section', () => {
  assert.equal(at(-30), 0);
  assert.equal(at(0), 0);
  assert.equal(at(6799.5), 5);
  assert.equal(at(7000), 5);
});

test('reading line follows both directions, tall sections and skipped anchors', () => {
  assert.deepEqual([499,500,1500,3899,3900,5300,1500,499].map(at), [0,1,2,2,3,4,2,0]);
  assert.equal(sectionIndex(starts, 500, 180, 7200), 0);
});
