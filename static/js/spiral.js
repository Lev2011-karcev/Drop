(function() {
    const canvas = document.createElement('canvas');
    canvas.id = 'spiral-canvas';
    const ctx = canvas.getContext('2d');
    
    const bg = document.querySelector('.bg');
    if (!bg) return;
    bg.innerHTML = '';
    bg.appendChild(canvas);
    
    let w, h, cx, cy;
    let spirals = [];
    let craters = [];
    let time = 0;
    
    const palettes = [
        ['#050508', '#0f0f1a', '#1e1e2e', '#3a3a55', '#a0a0b8', '#e8e8f0'],
        ['#08080c', '#12121c', '#1f1f30', '#353550', '#b0b0c8', '#ffffff'],
        ['#0a0a0f', '#151520', '#252538', '#404060', '#9090a8', '#f0f0ff'],
    ];
    
    let palette = palettes[0];
    
    function resize() {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
        cx = w / 2;
        cy = h / 2;
    }
    
    function generate() {
        palette = palettes[Math.floor(Math.random() * palettes.length)];
        spirals = [];
        craters = [];
        
        const count = 3 + Math.floor(Math.random() * 3);
        
        for (let s = 0; s < count; s++) {
            const pts = [];
            const turns = 5 + Math.random() * 6;
            const steps = 1000;
            const a = 25 + Math.random() * 35;
            const b = 6 + Math.random() * 10;
            const offset = Math.random() * Math.PI * 2;
            
            for (let i = 0; i <= steps; i++) {
                const t = (i / steps) * turns * Math.PI * 2 + offset;
                const r = a + b * t;
                pts.push({
                    x: cx + r * Math.cos(t),
                    y: cy + r * Math.sin(t),
                    thick: 0.8 + (i / steps) * 3.5 * (0.5 + Math.random()),
                    alpha: 0.15 + Math.random() * 0.35
                });
                
                if (Math.random() < 0.025 && i > 60) {
                    craters.push({
                        x: cx + r * Math.cos(t),
                        y: cy + r * Math.sin(t),
                        r: 2 + Math.random() * 10,
                        shade: Math.random() > 0.5 ? palette[1] : palette[2],
                        opacity: 0.08 + Math.random() * 0.25
                    });
                }
            }
            
            spirals.push({
                pts,
                color: palette[2 + Math.floor(Math.random() * 3)],
                speed: (Math.random() - 0.5) * 0.0015,
                glow: Math.random() > 0.5
            });
        }
    }
    
    function draw() {
        ctx.fillStyle = palette[0];
        ctx.fillRect(0, 0, w, h);
        
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        
        spirals.forEach(sp => {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(time * sp.speed);
            ctx.translate(-cx, -cy);
            
            ctx.beginPath();
            sp.pts.forEach((p, i) => {
                if (i === 0) ctx.moveTo(p.x, p.y);
                else ctx.lineTo(p.x, p.y);
            });
            ctx.strokeStyle = sp.color;
            ctx.lineWidth = 1.5;
            ctx.lineCap = 'round';
            ctx.globalAlpha = 0.25;
            ctx.stroke();
            
            sp.pts.forEach((p, i) => {
                if (i >= sp.pts.length - 1) return;
                const next = sp.pts[i + 1];
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(next.x, next.y);
                ctx.lineWidth = p.thick;
                ctx.globalAlpha = p.alpha * 0.6;
                ctx.stroke();
            });
            
            ctx.restore();
        });
        
        craters.forEach(c => {
            ctx.beginPath();
            ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
            ctx.fillStyle = c.shade;
            ctx.globalAlpha = c.opacity;
            ctx.fill();
            
            ctx.beginPath();
            ctx.arc(c.x - c.r * 0.25, c.y - c.r * 0.25, c.r * 0.35, 0, Math.PI * 2);
            ctx.fillStyle = palette[4];
            ctx.globalAlpha = c.opacity * 0.9;
            ctx.fill();
        });
        
        ctx.restore();
        
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 180);
        g.addColorStop(0, 'rgba(220,220,240,0.06)');
        g.addColorStop(0.6, 'rgba(160,160,200,0.02)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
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