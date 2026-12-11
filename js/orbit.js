// Hero orbit: interactive tech map. Edit `nodes` to change what orbits.
document.addEventListener('DOMContentLoaded', () => {
    const svg = document.getElementById('orbitSvg');
    const cap = document.getElementById('orbitCaption');
    if (!svg) return;
    const C = 300, R = 225, NS = 'http://www.w3.org/2000/svg';
    const nodes = [
        ['React', 'Frontend UIs', '#22d3ee', 'skills'],
        ['Spring Boot', 'Backend & REST APIs', '#34d399', 'skills'],
        ['DSA', '500+ problems solved', '#fbbf24', 'dsa'],
        ['MySQL', 'Databases', '#60a5fa', 'skills'],
        ['Projects', 'Full-stack builds', '#f472b6', 'projects'],
        ['Cloud', 'Currently exploring', '#a78bfa', 'journey'],
        ['Gen AI', 'Currently exploring', '#fb7185', 'journey']
    ];
    const el = (t, a, p = svg) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); p.appendChild(n); return n; };
    [130, 225].forEach(r => el('circle', { cx: C, cy: C, r, class: 'ring' }));
    const groups = nodes.map(([name, info, col, target], i) => {
        const a = -Math.PI / 2 + i * 2 * Math.PI / nodes.length;
        const x = C + R * Math.cos(a), y = C + R * Math.sin(a);
        const bend = (i % 2 ? 1 : -1) * 40;
        const mx = (C + x) / 2 + bend * Math.sin(a), my = (C + y) / 2 - bend * Math.cos(a);
        const g = el('g', { class: 'onode', tabindex: 0, role: 'button', 'aria-label': `${name}: ${info}`, style: `--c:${col}` });
        el('path', { id: 'op' + i, d: `M${C},${C} Q${mx},${my} ${x},${y}`, class: 'olink' }, g);
        const pk = el('circle', { r: 4, class: 'packet' }, g);
        el('animateMotion', { dur: (2.4 + i * 0.35) + 's', repeatCount: 'indefinite', begin: '-' + (i * 0.3) + 's' }, pk)
            .appendChild(document.createElementNS(NS, 'mpath')).setAttribute('href', '#op' + i);
        el('circle', { cx: x, cy: y, r: 26, class: 'odot' }, g);
        el('circle', { cx: x + 12 * Math.cos(a), cy: y + 12 * Math.sin(a), r: 7, class: 'okey' }, g);
        const below = y > C;
        const tx = el('text', { x, y: below ? y + 50 : y - 40, class: 'olabel', 'text-anchor': 'middle' }, g);
        tx.textContent = name;
        const pick = () => { svg.classList.add('focus'); groups.forEach(o => o.classList.toggle('on', o === g)); cap.innerHTML = `<b style="color:${col}">${name}</b> — ${info}`; };
        g.addEventListener('mouseenter', pick); g.addEventListener('focus', pick);
        g.addEventListener('mouseleave', () => { svg.classList.remove('focus'); g.classList.remove('on'); });
        const go = () => document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
        g.addEventListener('click', go);
        g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
        return g;
    });
    // gentle parallax tilt following the pointer
    const box = document.getElementById('orbit');
    box.addEventListener('pointermove', e => {
        const b = box.getBoundingClientRect();
        const dx = (e.clientX - b.left) / b.width - .5, dy = (e.clientY - b.top) / b.height - .5;
        svg.style.transform = `rotateX(${-dy * 10}deg) rotateY(${dx * 10}deg)`;
    });
    box.addEventListener('pointerleave', () => svg.style.transform = '');
});
