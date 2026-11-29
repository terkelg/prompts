'use strict';

const DatePart = require('./datepart');

class Milliseconds extends DatePart {
  constructor(opts={}) {
    super(opts);
  }

  get step() {
    return 10 ** Math.max(3 - this.token.length, 0);
  }

  up() {
    this.date.setMilliseconds(this.date.getMilliseconds() + this.step);
  }

  down() {
    this.date.setMilliseconds(this.date.getMilliseconds() - this.step);
  }

  setTo(val) {
    const fraction = val.slice(-this.token.length);
    this.date.setMilliseconds(Number(fraction.padEnd(3, '0').slice(0, 3)));
  }

  toString() {
    const millis = String(this.date.getMilliseconds()).padStart(3, '0');
    return millis.padEnd(this.token.length, '0').slice(0, this.token.length);
  }
}

module.exports = Milliseconds;
