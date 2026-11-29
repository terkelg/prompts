'use strict';

const test = require('tape');
const Milliseconds = require('../lib/dateparts/milliseconds');

test('fractional second masks', t => {
  for (const [token, rendered, typed, millis, step] of [
    ['S', '7', '6', 600, 100],
    ['SS', '78', '06', 60, 10],
    ['SSS', '789', '006', 6, 1],
    ['SSSS', '7890', '0069', 6, 1]
  ]) {
    const date = new Date(789);
    const part = new Milliseconds({ token, date });
    t.equal(part.toString(), rendered, token + ' displays the leading fractional digits');
    part.setTo(typed);
    t.equal(date.getTime(), millis, token + ' interprets the typed fraction');
    part.up();
    t.equal(date.getTime(), millis + step, token + ' increments one editable digit');
    part.down();
    t.equal(date.getTime(), millis, token + ' decrements one editable digit');
  }
  t.end();
});
