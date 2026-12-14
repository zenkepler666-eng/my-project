"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { parse, convert, format } = require("../scale.js");

test("1:100 下实际 6 米对应图上 60 毫米", () => {
  assert.equal(convert(6, "m", "mm", 100, "real"), 60);
  assert.equal(convert(60, "mm", "m", 100, "paper"), 6);
});

test("自定义分母、放大比例和零长度", () => {
  assert.equal(convert(12.5, "m", "cm", 125, "real"), 10);
  assert.equal(convert(40, "mm", "cm", 0.5, "real"), 8);
  assert.equal(convert(0, "cm", "mm", 500, "paper"), 0);
});

test("三种长度单位和常用比例均可往返换算", () => {
  for (const from of ["m", "cm", "mm"]) {
    for (const to of ["m", "cm", "mm"]) {
      for (const ratio of [50, 100, 150, 200, 250, 300, 500, 600]) {
        const paper = convert(17.82, from, to, ratio, "real");
        const real = convert(paper, to, from, ratio, "paper");
        assert.ok(Math.abs(real - 17.82) < 1e-12);
      }
    }
  }
});

test("中文全角数字、小数和显示精度", () => {
  assert.equal(parse(" １２．５ "), 12.5);
  assert.equal(parse(".25"), 0.25);
  assert.equal(format(1 / 3), "0.3333333333");
  assert.equal(format(0.1 + 0.2), "0.3");
});

test("无效输入不会被误算为零", () => {
  for (const bad of ["", " ", "12mm", "1:100", "-1", "0x10", "1e999", "1e-999"]) {
    assert.ok(Number.isNaN(parse(bad)));
  }
  for (const ratio of [0, -1, NaN, Infinity]) {
    assert.throws(() => convert(1, "mm", "cm", ratio, "real"), RangeError);
  }
  assert.throws(() => convert(-1, "cm", "mm", 100, "real"), RangeError);
  assert.throws(() => convert(1, "km", "mm", 100, "paper"), RangeError);
  assert.throws(() => convert(1e300, "m", "mm", 1e8, "paper"), RangeError);
});
