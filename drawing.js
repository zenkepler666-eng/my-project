"use strict";

// 以建筑左前角为原点，将模型坐标投影到 SVG。尺寸标注单独更新。
(() => {
  const group = document.getElementById("building");
  const project = ([x, y, z]) => [89 + 23 * (x + y), 192 + 11.5 * (x - y) - 21 * z];
  const front = "#275bd1", side = "#1646b9", top = "#4576e1";

  function draw(points, fill = "none", width = 1, opacity = 1, dash = "") {
    const shape = document.createElementNS(group.namespaceURI, fill === "none" ? "polyline" : "polygon");
    const coords = points.map(p => project(p).map(v => v.toFixed(2)).join(","));
    shape.setAttribute("points", coords.join(" "));
    shape.setAttribute("fill", fill);
    shape.setAttribute("stroke", "white");
    shape.setAttribute("stroke-width", width);
    shape.setAttribute("stroke-linejoin", "round");
    shape.setAttribute("opacity", opacity);
    if (dash) shape.setAttribute("stroke-dasharray", dash);
    group.append(shape);
  }

  function slab(x, y, z, w, d, h, colors = [front, side, top]) {
    const a = x + w, b = y + d, c = z + h;
    draw([[x,y,z],[a,y,z],[a,y,c],[x,y,c]], colors[0]);
    draw([[a,y,z],[a,b,z],[a,b,c],[a,y,c]], colors[1]);
    draw([[x,y,c],[a,y,c],[a,b,c],[x,b,c]], colors[2]);
  }

  function glazing(x, y, z, w, d, h, bays) {
    slab(x, y, z, w, d, h, ["#1c4dc2", "#123eaa", top]);
    for (let i = 1; i < bays; i++) {
      const u = x + w * i / bays;
      draw([[u,y,z],[u,y,z+h]], "none", .85, .84);
    }
    for (let i = 1; i < 7; i++) {
      const v = y + d * i / 7;
      draw([[x+w,v,z],[x+w,v,z+h]], "none", .85, .74);
    }
    const lintel = z + h * .77;
    draw([[x,y,lintel],[x+w,y,lintel],[x+w,y+d,lintel]], "none", .8, .8);
  }

  // 地面、基座和入口台阶
  for (const x of [-.45, 8.45]) draw([[x,-2.1,0],[x,8,0]], "none", .8, .55, "5 5");
  for (const y of [-.6, 7]) draw([[-1.6,y,0],[10,y,0]], "none", .8, .55, "5 5");
  slab(-.45, -.6, -.12, 8.9, 7.6, .28);
  for (let i = 0; i < 3; i++) slab(2.2, -1.38 + .26*i, -.12 + .09*i, 3.5, .27, .09);
  // 通透首层和外柱
  glazing(.36, .55, .16, 7.3, 5.7, 2.08, 10);
  slab(.05, .12, .16, 1.54, 5.98, 2.08);
  for (const x of [0, 2, 5.95, 7.87]) slab(x, 0, .16, .13, .16, 2.08);
  for (const y of [2.1, 4.25, 6.35]) slab(7.87, y, .16, .13, .16, 2.08);
  // 二层悬挑、玻璃和竖向遮阳
  slab(-.22, -.25, 2.24, 8.5, 6.94, .29);
  glazing(.24, .25, 2.53, 7.71, 6.02, 2.12, 12);
  slab(.04, .02, 2.53, 2.76, 6.47, 2.12);
  for (let i = 0; i < 14; i++) {
    const x = .1 + i * .19;
    draw([[x,.02,2.53],[x,.02,4.65]], "none", .85, .8);
  }
  for (let i = 0; i < 12; i++) {
    const y = .13 + i * .55;
    draw([[7.95,y,2.53],[8.19,y,2.53],[8.19,y,4.65],[7.95,y,4.65]], "#3569dd", .85);
  }
  slab(7.73, .02, 2.53, .4, .3, 2.12);
  // 屋顶女儿墙和天窗
  slab(-.22, -.25, 4.65, 8.5, 6.94, .32);
  draw([[.03,.01,4.97],[8.03,.01,4.97],[8.03,6.43,4.97],[.03,6.43,4.97]], front, .85);
  slab(2.1, 2.1, 4.97, 3.8, 2.2, .22);
  for (let i = 1; i < 6; i++) {
    const x = 2.1 + 3.8*i/6;
    draw([[x,2.1,5.19],[x,4.3,5.19]], "none", .8, .9);
  }
})();
