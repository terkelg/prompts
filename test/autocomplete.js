'use strict';

const { PassThrough } = require('stream');
const test = require('tape');
const prompt = require('../');

function interact(clearFirst = false) {
  const stdin = new PassThrough();
  const stdout = new PassThrough();
  stdout.columns = 80;
  stdout.resume();
  const calls = [];
  const result = prompt({
    type: 'autocomplete',
    name: 'choice',
    message: 'Pick a choice',
    choices: [{ title: 'Alpha', value: 'a' }, { title: 'Beta', value: 'b' }],
    clearFirst,
    stdin,
    stdout
  }, {
    onSubmit: () => { calls.push('submit'); },
    onCancel: () => { calls.push('cancel'); }
  }).finally(() => {
    stdin.destroy();
    stdout.destroy();
  });

  return {
    calls,
    result,
    key(str, name) {
      stdin.emit('keypress', str, { name, sequence: str });
      // Let autocomplete update its suggestions before sending another key.
      return new Promise(resolve => setImmediate(resolve));
    }
  };
}

test('autocomplete: Escape cancels rather than submitting the highlighted choice', async t => {
  const { calls, result, key } = interact();
  await key('a', 'a');
  await key('\x1b', 'escape');
  t.same(await result, {}, 'does not record a choice');
  t.same(calls, ['cancel'], 'calls only onCancel');
  t.end();
});

test('autocomplete: clearFirst clears a search, and a second Escape cancels', async t => {
  const { calls, result, key } = interact(true);
  await key('b', 'b');
  await key('\x1b', 'escape');
  t.same(calls, [], 'clearing the search does not finish the prompt');
  await key('\x1b', 'escape');
  t.same(await result, {}, 'does not record a choice');
  t.same(calls, ['cancel'], 'calls only onCancel');
  t.end();
});

test('autocomplete: Enter still submits the highlighted match', async t => {
  const { calls, result, key } = interact();
  await key('b', 'b');
  await key('\r', 'return');
  t.same(await result, { choice: 'b' }, 'records the chosen match');
  t.same(calls, ['submit'], 'calls only onSubmit');
  t.end();
});
