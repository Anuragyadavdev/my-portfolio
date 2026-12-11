// Themes · confetti · skill→project filter · command palette · tilt & magnetic buttons
document.addEventListener('DOMContentLoaded', () => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---------- Colour themes ----------
    const themes = ['neon', 'ocean', 'sunset'];
    window.setTheme = name => {
        const cur = document.documentElement.dataset.theme || 'neon';
        const next = themes.includes(name) ? name : themes[(themes.indexOf(cur) + 1) % themes.length];
        document.documentElement.dataset.theme = next;
        try { localStorage.setItem('theme', next); } catch {}
        return next;
    };
    try { const t = localStorage.getItem('theme'); if (t) document.documentElement.dataset.theme = t; } catch {}
    document.getElementById('themeBtn').onclick = () => window.setTheme();

    // ---------- Confetti (used by `sudo hire anurag`) ----------
    window.confetti = () => {
        if (reduce) return;
        const cols = ['#22d3ee', '#a78bfa', '#f472b6', '#fbbf24', '#34d399'];
        for (let k = 0; k < 90; k++) {
            const p = document.createElement('i'); p.className = 'confetti';
            p.style.cssText = `left:${Math.random() * 100}vw;background:${cols[k % 5]};animation-delay:${Math.random() * .6}s;--dx:${(Math.random() - .5) * 200}px`;
            document.body.appendChild(p); setTimeout(() => p.remove(), 3000);
        }
    };

    // ---------- Click a skill → highlight projects that use it ----------
    const bar = document.getElementById('skillFilter'), cards = document.querySelectorAll('.project-card');
    const key = s => s.toLowerCase().replace(/\.js|\s*css|\s*api[s]?/g, '').trim();
    const clearFilter = () => { bar.hidden = true; cards.forEach(c => c.classList.remove('match', 'nomatch')); };
    document.querySelectorAll('.skill-card').forEach(sc => {
        sc.tabIndex = 0; sc.setAttribute('role', 'button');
        const run = () => {
            const name = sc.querySelector('.skill-name').textContent.trim(), k = key(name);
            let n = 0;
            cards.forEach(c => { const hit = [...c.querySelectorAll('.project-tags span')].some(t => key(t.textContent) === k); n += hit; c.classList.toggle('match', hit); c.classList.toggle('nomatch', !hit); });
            document.getElementById('sfName').textContent = `${name} (${n})`; bar.hidden = false;
            document.getElementById('projects').scrollIntoView({ behavior: 'smooth' });
        };
        sc.addEventListener('click', run); sc.addEventListener('keydown', e => { if (e.key === 'Enter') run(); });
    });
    document.getElementById('sfClear').onclick = clearFilter;

    // ---------- Command palette (Ctrl/⌘ + K) ----------
    const pal = document.getElementById('palette'), pin = document.getElementById('palInput'), plist = document.getElementById('palList');
    const go = id => () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    const cmds = [['Go to About', go('about')], ['Go to Skills', go('skills')], ['Go to Projects', go('projects')], ['Go to DSA visualizer', go('dsa')],
        ['Go to Journey', go('journey')], ['Go to Contact', go('contact')], ['Download resume', () => document.getElementById('resumeDownload').click()],
        ['Change colour theme', () => window.setTheme()], ['Open GitHub', () => open('https://github.com/Anuragyadavdev', '_blank', 'noopener')],
        ['Open LeetCode', () => open('https://leetcode.com/u/ay073501/', '_blank', 'noopener')], ['Open developer console', () => document.getElementById('consoleToggle').click()]];
    let shown = [], sel = 0;
    const draw = () => {
        const q = pin.value.toLowerCase(); shown = cmds.filter(c => c[0].toLowerCase().includes(q)); sel = Math.min(sel, Math.max(shown.length - 1, 0));
        plist.innerHTML = shown.length ? shown.map((c, j) => `<li class="${j === sel ? 'on' : ''}" data-j="${j}">${c[0]}</li>`).join('') : '<li class="empty">No matches. Try “projects” or “theme”.</li>';
    };
    const openPal = () => { pal.hidden = false; pin.value = ''; sel = 0; draw(); pin.focus(); };
    const closePal = () => { pal.hidden = true; };
    const runSel = () => { const c = shown[sel]; closePal(); c?.[1](); };
    document.addEventListener('keydown', e => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? openPal() : closePal(); }
        else if (!pal.hidden && e.key === 'Escape') closePal();
    });
    pin.addEventListener('input', () => { sel = 0; draw(); });
    pin.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown') { sel = (sel + 1) % (shown.length || 1); draw(); e.preventDefault(); }
        if (e.key === 'ArrowUp') { sel = (sel - 1 + shown.length) % (shown.length || 1); draw(); e.preventDefault(); }
        if (e.key === 'Enter') runSel();
    });
    plist.addEventListener('click', e => { const li = e.target.closest('li[data-j]'); if (li) { sel = +li.dataset.j; runSel(); } });
    pal.addEventListener('click', e => { if (e.target === pal) closePal(); });

    // ---------- 3D tilt on project cards & magnetic buttons ----------
    if (reduce || matchMedia('(hover: none)').matches) return;
    cards.forEach(c => {
        c.addEventListener('pointermove', e => { const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
            c.style.transform = `perspective(800px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateY(-4px)`; });
        c.addEventListener('pointerleave', () => c.style.transform = '');
    });
    document.querySelectorAll('.btn-primary').forEach(b => {
        b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect();
            b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px, ${(e.clientY - r.top - r.height / 2) * .35}px)`; });
        b.addEventListener('pointerleave', () => b.style.transform = '');
    });
});
