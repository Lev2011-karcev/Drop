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
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    cx = w / 2;
    cy = h / 2;
  }

  function generate() {
    spirals = [];
    const spiralCount = 3 + Math.floor(Math.random() * 4); // 3-6 спиралей
    const maxRadius = Math.sqrt(w * w + h * h) * 0.6;

    for (let i = 0; i < spiralCount; i++) {
      const points = [];
      const turns = 3 + Math.random() * 5; // 3-8 витков
      const steps = 800 + Math.floor(Math.random() * 400);
      const startAngle = Math.random() * Math.PI * 2;
      const spiralType = Math.random(); // 0-0.5: Архимедова, 0.5-1: логарифмическая
      
      // Параметры спирали
      const a = 5 + Math.random() * 20; // начальный радиус
      const b = (maxRadius / (turns * Math.PI * 2)) * (0.5 + Math.random() * 0.8);
      
      for (let j = 0; j <= steps; j++) {
        const t = (j / steps) * turns * Math.PI * 2 + startAngle;
        let r;
        
        if (spiralType < 0.5) {
          // Архимедова спираль: r = a + b*θ
          r = a + b * t;
        } else {
          // Логарифмическая спираль: r = a*e^(b*θ)
          r = a * Math.exp(b * t / 10);
        }
        
        // Ограничиваем радиус
        if (r > maxRadius) break;
        
        const x = cx + r * Math.cos(t);
        const y = cy + r * Math.sin(t);
        
        // Добавляем символы с вероятностью
        if (Math.random() < 0.15 + Math.random() * 0.1) {
          points.push({
            x: x,
            y: y,
            char: SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
            size: 8 + Math.random() * 12,
            alpha: 0.2 + Math.random() * 0.6,
            rotation: (Math.random() - 0.5) * 0.5,
            angle: t
          });
        }
      }
      
      // Смещение центра для каждой спирали
      const offsetX = (Math.random() - 0.5) * w * 0.3;
      const offsetY = (Math.random() - 0.5) * h * 0.3;
      
      spirals.push({
        points: points,
        color: `rgba(255, 255, 255, ${0.3 + Math.random() * 0.5})`,
        speed: (Math.random() - 0.5) * 0.0008,
        offsetX: offsetX,
        offsetY: offsetY,
        direction: Math.random() > 0.5 ? 1 : -1,
        baseRadius: a
      });
    }
  }

  function draw() {
    ctx.fillStyle = '#050508';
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
        ctx.font = `${point.size}px 'IBM Plex Mono', monospace`;
        ctx.fillStyle = `rgba(255, 255, 255, ${point.alpha})`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(point.char, 0, 0);
        ctx.restore();
      });

      ctx.restore();
    });

    // Лёгкий градиент по центру
    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.7);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.02)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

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