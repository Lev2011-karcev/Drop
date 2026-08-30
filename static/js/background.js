(function() {
  const canvas = document.createElement('canvas');
  canvas.id = 'spiral-canvas';
  const ctx = canvas.getContext('2d');
  const bg = document.querySelector('.bg');
  if (!bg) return;
  bg.innerHTML = '';
  bg.appendChild(canvas);

  const SYMBOLS = ['&', '#', '$', '%', '^', '@', '*', '+', '=', '~', '•', '◦', '·'];
  let w, h, cx, cy;
  let spirals = [];
  let time = 0;

  function resize() {
    const pixelScale = 0.5;
    w = canvas.width = Math.floor(window.innerWidth * pixelScale);
    h = canvas.height = Math.floor(window.innerHeight * pixelScale);
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    canvas.style.imageRendering = 'pixelated';
    ctx.imageSmoothingEnabled = false;
    cx = w / 2;
    cy = h / 2;
  }

  function generate() {
    spirals = [];
    const spiralCount = 3 + Math.floor(Math.random() * 4);
    const maxRadius = Math.sqrt(w * w + h * h) * 0.6;

    for (let i = 0; i < spiralCount; i++) {
      const points = [];
      const turns = 3 + Math.random() * 5;
      const steps = 800 + Math.floor(Math.random() * 400);
      const startAngle = Math.random() * Math.PI * 2;
      const spiralType = Math.random();
      const a = 5 + Math.random() * 20;
      const b = (maxRadius / (turns * Math.PI * 2)) * (0.5 + Math.random() * 0.8);
      
      for (let j = 0; j <= steps; j++) {
        const t = (j / steps) * turns * Math.PI * 2 + startAngle;
        let r;
        if (spiralType < 0.5) {
          r = a + b * t;
        } else {
          r = a * Math.exp(b * t / 10);
        }
        if (r > maxRadius) break;
        const x = cx + r * Math.cos(t);
        const y = cy + r * Math.sin(t);
        if (Math.random() < 0.15 + Math.random() * 0.1) {
          points.push({
            x: x,
            y: y,
            char: SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
            size: 6 + Math.floor(Math.random() * 6),
            alpha: 1,
            rotation: (Math.random() - 0.5) * 0.5,
            angle: t
          });
        }
      }
      
      const offsetX = (Math.random() - 0.5) * w * 0.3;
      const offsetY = (Math.random() - 0.5) * h * 0.3;
      
      spirals.push({
        points: points,
        speed: (Math.random() - 0.5) * 0.0008,
        offsetX: offsetX,
        offsetY: offsetY,
        direction: Math.random() > 0.5 ? 1 : -1,
        baseRadius: a
      });
    }
  }

  function draw() {
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, w, h);

    spirals.forEach(spiral => {
      const centerX = cx + spiral.offsetX;
      const centerY = cy + spiral.offsetY;
      
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(time * spiral.speed * spiral.direction);
      ctx.translate(-centerX, -centerY);

      spiral.points.forEach(point => {
        const x = centerX + (point.x - centerX);
        const y = centerY + (point.y - centerY);
        
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(point.angle + point.rotation + time * spiral.speed * 0.5);
        ctx.font = `${point.size}px 'Monaco', 'Chicago', 'Courier New', monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(point.char, 0, 0);
        ctx.restore();
      });

      ctx.restore();
    });

    time++;
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => {
    resize();
    generate();
  });

  resize();
  generate();
  draw();
})();