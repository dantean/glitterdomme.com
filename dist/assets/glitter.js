(() => {
  const layer = document.createElement("canvas");
  layer.width = 1920;
  layer.height = 1080;
  layer.className = "glitter";
  layer.setAttribute("aria-hidden", "true");
  document.body.prepend(layer);
  const ctx = layer.getContext("2d");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const gold = ["#daa43c", "#ffcf60", "#ffe398", "#efb94e"];
  let seed = 237;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  // Build each angular fleck once. Only its opacity changes during playback.
  const flecks = Array.from({length: 1600}, () => {
    const x = random() * layer.width;
    const y = random() * layer.height;
    const radius = .55 + random() ** 2 * .93;
    const angle = random() * Math.PI;
    const shape = new Path2D();
    for (let i = 0; i < 5; i++) {
      const a = angle + i * Math.PI * 2 / 5;
      const r = radius * (.78 + random() * .32);
      shape.lineTo(x + r * Math.cos(a), y + r * Math.sin(a));
    }
    shape.closePath();
    return {shape, color: gold[Math.floor(random() * gold.length)],
      phase: random() * Math.PI * 2, speed: .0025 + random() * .003,
      peak: .45 + random() * .43};
  });

  let frame, last = -Infinity;
  function draw(time) {
    if (time - last >= 32) {
      last = time;
      ctx.clearRect(0, 0, layer.width, layer.height);
      for (const f of flecks) {
        const light = .5 + .5 * Math.sin(time * f.speed + f.phase);
        ctx.globalAlpha = .16 + f.peak * light ** 4 * .95;
        ctx.fillStyle = f.color;
        ctx.fill(f.shape);
      }
    }
    if (!motion.matches) frame = requestAnimationFrame(draw);
  }
  function restart() {
    cancelAnimationFrame(frame);
    last = -Infinity;
    draw(performance.now());
  }
  motion.addEventListener("change", restart);
  restart();
})();
