(function() {
    const canvas = document.createElement('canvas');
    canvas.id = 'spiral-canvas';
    const ctx = canvas.getContext('2d', { alpha: false });
    const bg = document.querySelector('.bg');
    if (!bg) return;
    bg.innerHTML = '';
    bg.appendChild(canvas);

    const SYMBOLS = ['&', '#', '$', '%', '^', '@', '*', '+', '=', '~', '•', '◦', '·'];
    const symbolCache = new Map();

    function getSymbolImage(char, size) {
        const key = `${char}_${size}`;
        if (!symbolCache.has(key)) {
            const c = document.createElement('canvas');
            const padding = Math.ceil(size / 2);
            c.width = size + padding * 2;
            c.height = size + padding * 2;
            const cCtx = c.getContext('2d', { alpha: true });
            cCtx.font = `${size}px 'Monaco', 'Chicago', 'Courier New', monospace`;
            cCtx.fillStyle = '#ffffff';
            cCtx.textAlign = 'center';
            cCtx.textBaseline = 'middle';
            cCtx.fillText(char, c.width / 2, c.height / 2);
            symbolCache.set(key, c);
        }
        return symbolCache.get(key);
    }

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
        symbolCache.clear();
        spirals = [];
        
        const area = window.innerWidth * window.innerHeight;
        const densityMultiplier = Math.min(1.5, Math.max(0.5, area / (1920 * 1080)));
        
        const spiralCount = Math.floor((4 + Math.random() * 3) * densityMultiplier);
        const maxRadius = Math.sqrt(w * w + h * h) * 0.6;
        
        for (let i = 0; i < spiralCount; i++) {
            const points = [];
            const turns = 4 + Math.random() * 4;
            const steps = Math.floor((1000 + Math.random() * 500) * densityMultiplier);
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
                
                const x = r * Math.cos(t);
                const y = r * Math.sin(t);
                
                if (Math.random() < 0.25 + Math.random() * 0.15) {
                    points.push({
                        x: x,
                        y: y,
                        char: SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
                        size: 6 + Math.floor(Math.random() * 6),
                        rotation: (Math.random() - 0.5) * 0.5,
                        angle: t
                    });
                }
            }
            
            spirals.push({
                points: points,
                speed: (Math.random() - 0.5) * 0.0008,
                offsetX: (Math.random() - 0.5) * w * 0.3,
                offsetY: (Math.random() - 0.5) * h * 0.3,
                direction: Math.random() > 0.5 ? 1 : -1
            });
        }
    }

    function draw() {
        ctx.fillStyle = '#0a0a0a';
        ctx.fillRect(0, 0, w, h);

        const timeVal = time;

        for (let i = 0; i < spirals.length; i++) {
            const spiral = spirals[i];
            const centerX = cx + spiral.offsetX;
            const centerY = cy + spiral.offsetY;
            const spiralRot = timeVal * spiral.speed * spiral.direction;
            const pointRotSpeed = timeVal * spiral.speed * 0.5;

            ctx.save();
            ctx.translate(centerX, centerY);
            ctx.rotate(spiralRot);
            
            for (let j = 0; j < spiral.points.length; j++) {
                const point = spiral.points[j];
                const img = getSymbolImage(point.char, point.size);
                const halfDim = img.width / 2;

                ctx.save();
                ctx.translate(point.x, point.y);
                ctx.rotate(point.angle + point.rotation + pointRotSpeed);
                ctx.drawImage(img, -halfDim, -halfDim);
                ctx.restore();
            }

            ctx.restore();
        }

        time++;
        requestAnimationFrame(draw);
    }

    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            resize();
            generate();
        }, 200);
    });

    resize();
    generate();
    draw();
})();