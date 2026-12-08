const canvas = document.querySelector('#field');
const context = canvas.getContext('2d');

if (context) {
  const drawField = () => {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;

    const resolution = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * resolution);
    canvas.height = Math.round(height * resolution);
    context.setTransform(resolution, 0, 0, resolution, 0, 0);

    const centerX = width * 0.5;
    const centerY = height * 0.48;
    const scale = Math.min(width, height) * 0.26;

    context.fillStyle = '#c1d68122';
    for (let x = 20; x < width - 14; x += 16) {
      for (let y = 20; y < height - 34; y += 16) {
        context.fillRect(x, y, 1, 1);
      }
    }

    const points = [];
    const turns = Math.PI * 2;
    for (let step = 0; step < 310; step++) {
      const angle = step / 310 * turns;
      const curveRadius = 1 + 0.38 * Math.cos(3 * angle);
      const curveX = curveRadius * Math.cos(2 * angle);
      const curveY = curveRadius * Math.sin(2 * angle);
      const curveZ = 0.44 * Math.sin(3 * angle);

      for (let strand = 0; strand < 22; strand++) {
        const offset = strand / 22 * turns + angle * 5;
        const radius = 0.17 + 0.05 * Math.cos(angle * 7);
        const x = curveX + radius * Math.cos(2 * angle) * Math.cos(offset);
        const y = curveY + radius * Math.sin(2 * angle) * Math.cos(offset);
        const z = curveZ + radius * Math.sin(offset);
        const tiltedY = y * 0.79 - z * 0.61;
        const depth = y * 0.61 + z * 0.79;
        const perspective = 1 / (1 - depth * 0.19);
        const screenX = x * 0.88 + tiltedY * 0.47;
        const screenY = tiltedY * 0.88 - x * 0.47;
        points.push({
          x: centerX + screenX * scale * perspective,
          y: centerY + screenY * scale * perspective,
          depth,
        });
      }
    }

    points.sort((first, second) => first.depth - second.depth);
    for (const point of points) {
      const light = Math.min(1, Math.max(0, (point.depth + 1.25) / 2.5));
      const size = (0.55 + light * 1.15) * Math.max(0.8, scale / 110);
      context.fillStyle = `rgba(${Math.round(150 + light * 79)}, ${Math.round(184 + light * 71)}, ${Math.round(52 + light * 75)}, ${0.22 + light * 0.72})`;
      context.fillRect(point.x, point.y, size, size);
    }
  };

  if ('ResizeObserver' in window) {
    new ResizeObserver(drawField).observe(canvas);
  } else {
    window.addEventListener('resize', drawField);
    drawField();
  }
}
