"use strict";

const get = id => document.getElementById(id);
const fields = ["real", "paper"];
const other = key => key === "real" ? "paper" : "real";
const unit = key => get(key + "-unit").value;
const presetValues = [50, 100, 150, 200, 250, 300, 500, 600];
const buttons = [];
let source = "real";
let value = 6;
let valueUnit = "m";
let toastTimer;

function notify(text) {
  clearTimeout(toastTimer);
  get("toast").textContent = text;
  toastTimer = setTimeout(() => { get("toast").textContent = ""; }, 2200);
}

function quantity(n, u) {
  return Scale.format(n) + " " + u;
}

// 单位切换时始终从用户输入的原始数值计算，避免把显示舍入带回下一次计算。
function render(updateSource = false) {
  const ratio = Scale.parse(get("ratio").value);
  const validRatio = ratio > 0;
  const dest = other(source);
  const validValue = Number.isFinite(value) && value >= 0;
  const error = get("error");
  let issue = "";

  get("ratio").setAttribute("aria-invalid", String(!validRatio));
  for (const key of fields) {
    get(key).setAttribute("aria-invalid", String(key === source && !validValue));
  }
  buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(presetValues[i] === ratio)));
  get("drawing-scale").textContent = validRatio ? "1 : " + Scale.format(ratio) : "—";
  if (!validRatio) issue = "比例尺分母必须是大于 0 的数字。";
  else if (!validValue) issue = "请输入大于或等于 0 的长度。";

  try {
    if (updateSource && validValue) {
      get(source).value = Scale.format(Scale.convert(value, valueUnit, unit(source), 1, source));
    }
    if (!issue) {
      const result = Scale.convert(value, valueUnit, unit(dest), ratio, source);
      const input = Scale.convert(value, valueUnit, unit(dest), 1, source);
      const real = source === "real" ? Scale.convert(value, valueUnit, unit("real"), 1, source) : result;
      get(dest).value = Scale.format(result);
      const dimension = get("dimension-text");
      dimension.textContent = quantity(real, unit("real"));
      dimension.style.fontSize = Math.min(16, 270 / dimension.textContent.length) + "px";
      const operator = source === "real" ? " ÷ " : " × ";
      const exact = [input, result, ratio].every(n => Number(Scale.format(n)) === n);
      get("formula").textContent = quantity(input, unit(dest)) + operator +
        Scale.format(ratio) + (exact ? " = " : " ≈ ") + quantity(result, unit(dest));
    }
  } catch (err) {
    if (!(err instanceof RangeError)) throw err;
    issue = err.message;
  }

  error.textContent = issue;
  if (issue) {
    get(dest).value = "";
    get("formula").textContent = "—";
    get("dimension-text").textContent = "—";
  }
  document.querySelectorAll(".copy").forEach(button => {
    button.disabled = Boolean(issue);
  });
}

for (const n of presetValues) {
  const button = document.createElement("button");
  button.textContent = "1:" + n;
  button.addEventListener("click", () => {
    get("ratio").value = String(n);
    render();
  });
  buttons.push(button);
  get("presets").append(button);
}

for (const key of fields) {
  get(key).addEventListener("input", () => {
    source = key;
    value = Scale.parse(get(key).value);
    valueUnit = unit(key);
    render();
  });
  get(key + "-unit").addEventListener("change", () => render(key === source));
}
get("ratio").addEventListener("input", () => render());
get("reset").addEventListener("click", () => {
  source = "real";
  value = 6;
  valueUnit = "m";
  get("real-unit").value = "m";
  get("paper-unit").value = "mm";
  get("ratio").value = "100";
  render(true);
  notify("已恢复默认比例和尺寸");
});

for (const button of document.querySelectorAll(".copy")) {
  button.addEventListener("click", async () => {
    const key = button.dataset.for;
    const text = get(key).value + " " + unit(key);
    try {
      await navigator.clipboard.writeText(text);
      notify("已复制 " + text);
    } catch {
      get(key).select();
      notify("已选中数值，请手动复制");
    }
  });
}

get("help").addEventListener("click", () => get("guide").showModal());
render();
