'use strict';

const { PassThrough } = require('stream');
const test = require('tape');
const prompt = require('../');

function submitNumber(input) {
  const stdin = new PassThrough();
  const answer = prompt({
    type: 'number',
    name: 'value',
    message: 'Choose a value',
    min: 0,
    max: 10,
    increment: 3,
    stdin,
    stdout: new PassThrough(),
  });
  stdin.end(`${input}\r`);
  return answer;
}

test('number prompt keeps arrow-key increments within bounds', async t => {
  t.plan(4);
  const up = '\x1b[A';
  const down = '\x1b[B';

  t.same(await submitNumber(`9${up}${up}`), { value: 10 }, 'cannot step past the maximum');
  t.same(await submitNumber(`1${down}${down}`), { value: 0 }, 'cannot step below the minimum');
  t.same(await submitNumber(`4${up}`), { value: 7 }, 'increases by the configured step within bounds');
  t.same(await submitNumber(`4${down}`), { value: 1 }, 'decreases by the configured step within bounds');
});
