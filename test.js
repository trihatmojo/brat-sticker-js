import test from 'node:test';
import assert from 'node:assert/strict';
import { fitTextLayout, estimateTextWidthPx } from './index.js';

test('short phrase wraps cleanly without exceeding 404px width', () => {
  const res = fitTextLayout('apa kabar lu?');
  assert.ok(res.lines.length >= 1);
  for (const line of res.lines) {
    assert.ok(estimateTextWidthPx(line, res.fontSize) <= 404);
  }
});

test('long sentence fits inside 420px height and 404px width', () => {
  const res = fitTextLayout('aku lagi kangen banget sama kamu tapi gengsi bilang');
  assert.ok(res.lines.length * res.lineHeight <= 420);
  for (const line of res.lines) {
    assert.ok(estimateTextWidthPx(line, res.fontSize) <= 404);
  }
});
