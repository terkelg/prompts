'use strict';

const test = require('tape');
const { PassThrough, Writable } = require('stream');
const prompt = require('../');

const strip = s => s.replace(/\x1b\[[0-9;?]*[A-Za-z]|\x1b[78]/g, '');

function fakeIO() {
  const stdin = new PassThrough();
  let out = '';
  const stdout = new Writable({
    write(chunk, enc, cb) { out += chunk; cb(); }
  });
  stdout.columns = 80;
  return { stdin, stdout, output: () => strip(out) };
}

const tick = () => new Promise(resolve => setTimeout(resolve, 20));

test('format result is reflected in the logged value', async t => {
  const io = fakeIO();
  let calls = 0;
  const pending = prompt([
    {
      type: 'text', name: 'value', message: 'name?',
      format: v => { calls++; return 'bar'; },
      stdin: io.stdin, stdout: io.stdout
    },
    {
      type: 'number', name: 'age', message: 'age?',
      format: async v => 100,
      stdin: io.stdin, stdout: io.stdout
    }
  ]);

  await tick();
  io.stdin.write('foo\r');
  await tick();
  t.ok(io.output().includes('✔ name? … bar'), 'text prompt logs the formatted value');

  io.stdin.write('42\r');
  const answers = await pending;
  t.same(answers, { value: 'bar', age: 100 }, 'answers hold the formatted values');
  t.ok(io.output().includes('✔ age? … 100'), 'number prompt logs the formatted value');
  t.equal(calls, 1, 'format is only invoked once');
  t.end();
});

test('format returning a non-primitive keeps the raw logged value', async t => {
  const io = fakeIO();
  const pending = prompt({
    type: 'text', name: 'value', message: 'name?',
    format: v => ({ upper: v.toUpperCase() }),
    stdin: io.stdin, stdout: io.stdout
  });

  await tick();
  io.stdin.write('foo\r');
  const answers = await pending;
  t.same(answers, { value: { upper: 'FOO' } }, 'answer is the formatted object');
  t.ok(io.output().includes('✔ name? … foo'), 'logged value stays readable');
  t.end();
});

test('formatted password stays masked in the logged value', async t => {
  const io = fakeIO();
  const pending = prompt({
    type: 'password', name: 'secret', message: 'secret?',
    format: v => 'formatted-secret',
    stdin: io.stdin, stdout: io.stdout
  });

  await tick();
  io.stdin.write('hunter2\r');
  const answers = await pending;
  t.same(answers, { secret: 'formatted-secret' }, 'answer is the formatted value');
  t.notOk(io.output().includes('formatted-secret'), 'formatted value is not leaked');
  t.notOk(io.output().includes('hunter2'), 'raw value is not leaked');
  t.end();
});
