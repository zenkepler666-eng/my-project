"use strict";

// 所有长度先折算到毫米。保留输入端的精度，只在显示时舍入。
const Scale = (() => {
  const factors = new Map([["mm", 1], ["cm", 10], ["m", 1000]]);

  function parse(text) {
    const value = String(text).normalize("NFKC").trim();
    if (!/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value)) return NaN;
    const n = Number(value);
    if (n === 0 && /[1-9]/.test(value.split(/e/i)[0])) return NaN;
    return Number.isFinite(n) ? n : NaN;
  }

  function convert(value, from, to, ratio, source) {
    if (!factors.has(from) || !factors.has(to) ||
        !["real", "paper"].includes(source) || !Number.isFinite(ratio) ||
        ratio <= 0 || !Number.isFinite(value) || value < 0) {
      throw new RangeError("请检查长度、单位和比例尺");
    }
    const inputMM = value * factors.get(from);
    const resultMM = source === "real" ? inputMM / ratio : inputMM * ratio;
    const result = resultMM / factors.get(to);
    if (!Number.isFinite(result) || (result === 0 && value !== 0)) {
      throw new RangeError("数值超出换算范围");
    }
    return result;
  }

  function format(n) {
    return Number(n.toPrecision(10)).toString();
  }

  return { parse, convert, format };
})();

if (typeof module !== "undefined") module.exports = Scale;
