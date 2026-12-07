(() => {
  "use strict";

  function init() {
    const canvas = document.querySelector("canvas#page-diagram");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const chinese = document.documentElement.lang.toLowerCase().startsWith("zh");

    const ink = "#262721";
    const vermilion = "#f34b20";
    const paper = "#fbfaf5";
    const cols = 8;
    const rows = 3;
    const grid = { u: 0.054, v: 0.081, width: 0.892, height: 0.837 };

    // Coordinates locate a point on a plate, with depth measured down the stack.
    const point = (u, v, depth) => [
      177 + 143 * u - 113 * v,
      30 + 47 * u + 57 * v + depth,
    ];
    const gridPoint = (col, row, depth = 0) =>
      point(
        grid.u + (grid.width * col) / cols,
        grid.v + (grid.height * row) / rows,
        depth,
      );

    function path(points, close, fill, stroke, width) {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (const p of points.slice(1)) ctx.lineTo(...p);
      if (close) ctx.closePath();
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.stroke();
      }
    }

    const line = (a, b, color = ink, width = 0.7) =>
      path([a, b], false, null, color, width);

    function plate(depth, top) {
      const pt = (u, v, z = 0) => point(u, v, depth + z);
      const thickness = 4;
      const front = [
        pt(0, 1),
        pt(1, 1),
        pt(1, 1, thickness),
        pt(0, 1, thickness),
      ];
      const right = [
        pt(1, 1),
        pt(1, 0),
        pt(1, 0, thickness),
        pt(1, 1, thickness),
      ];
      path(front, true, "#e4e2d9", ink, 0.95);
      path(right, true, "#d7d6cb", ink, 0.95);
      for (let i = 1; i < 48; i++) {
        line(pt(i / 48, 1), pt((i + 0.6) / 48, 1, thickness), "#5f6057", 0.42);
      }
      for (let i = 1; i < 34; i++) {
        line(pt(1, i / 34), pt(1, (i + 0.55) / 34, thickness), "#57584f", 0.46);
      }
      path([pt(0, 0), pt(1, 0), pt(1, 1), pt(0, 1)], true, paper, ink, 1.05);

      // Etched rim and contacts remain visible between the exploded layers.
      path(
        [
          pt(0.016, 0.026),
          pt(0.984, 0.026),
          pt(0.984, 0.974),
          pt(0.016, 0.974),
        ],
        true,
        null,
        "#6c6d61",
        0.45,
      );
      for (let i = 0; i < 12; i++) {
        const u = 0.082 + i * 0.073;
        line(pt(u, 0.953), pt(u + 0.034, 0.953), "#3f4138", 0.87);
      }

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const g = (x, y) => gridPoint(c + x, r + y, depth);
          const selected = top && r === 0 && (c === 3 || c === 7);
          const corners = [
            g(0.035, 0.037),
            g(0.966, 0.037),
            g(0.966, 0.966),
            g(0.035, 0.966),
          ];
          path(
            corners,
            true,
            selected ? vermilion : "#f1f0e8",
            selected ? ink : "#68685d",
            0.6,
          );
          // Each bank has fine parallel word lines, leaving a gap at its terminals.
          for (const t of [0.24, 0.36, 0.48, 0.6, 0.72]) {
            line(g(0.18, t), g(0.8, t), selected ? "#b13719" : "#a2a194", 0.38);
          }
        }
      }
      for (const [u, v] of [
        [0.028, 0.064],
        [0.972, 0.064],
        [0.028, 0.934],
        [0.972, 0.934],
      ]) {
        const [x, y] = pt(u, v);
        ctx.beginPath();
        ctx.ellipse(x, y, 1.05, 0.48, 0, 0, Math.PI * 2);
        ctx.fillStyle = ink;
        ctx.fill();
      }
    }

    function callout(label, from, elbow, end, align) {
      path([from, elbow, end], false, null, ink, 0.85);
      ctx.beginPath();
      ctx.arc(...from, 1.55, 0, Math.PI * 2);
      ctx.fillStyle = ink;
      ctx.fill();
      ctx.font =
        '11px "SFMono-Regular", Consolas, "Liberation Mono", "PingFang SC", "Microsoft YaHei", monospace';
      ctx.textAlign = align;
      ctx.textBaseline = "middle";
      ctx.fillText(label, end[0] + (align === "left" ? 5 : -5), end[1]);
    }

    function draw() {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const dpr = window.devicePixelRatio || 1;
      const w = Math.round(width * dpr),
        h = Math.round(height * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const scale = Math.min(w / 430, h / 225);
      ctx.setTransform(
        scale,
        0,
        0,
        scale,
        (w - 430 * scale) / 2,
        (h - 225 * scale) / 2,
      );
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      // Sparse registration lines show the alignment of the separated plates.
      ctx.setLineDash([1.4, 2.7]);
      for (const [u, v] of [
        [0, 1],
        [1, 1],
        [1, 0],
      ]) {
        line(point(u, v, 5), point(u, v, 68), "#8d8e82", 0.66);
      }
      ctx.setLineDash([]);
      for (const layer of [55, 43, 29, 0]) plate(layer, layer === 0);
      callout(chinese ? "第 3 页" : "Page 3", gridPoint(3.5, 0.47), [167, 17], [108, 17], "right");
      callout(chinese ? "第 7 页" : "Page 7", gridPoint(7.5, 0.48), [329, 53], [354, 53], "left");
      callout(
        chinese ? "每页 4 KiB" : "4 KiB / page",
        gridPoint(6.5, 2.89, 55),
        [162, 207],
        [134, 207],
        "right",
      );
    }

    new ResizeObserver(draw).observe(canvas);
    window.addEventListener("resize", draw, { passive: true });
    draw();
  }

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init);
  else init();
})();
