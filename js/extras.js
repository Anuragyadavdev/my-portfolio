// Project architecture explorer · live LeetCode/GitHub stats · working contact form
document.addEventListener('DOMContentLoaded', () => {
    const LEETCODE_USER = 'ay073501', GITHUB_USER = 'Anuragyadavdev';
    const FORMSPREE_ID = ''; // create a free form at formspree.io and paste its ID (e.g. 'xyzabcd') here

    // ---------- Architecture explorer ----------
    // Order a card's layers with data-arch="React|Spring Boot|MySQL" (falls back to its tags)
    const roles = {
        'React': 'Frontend UI: components, state and routing in the browser.',
        'Tailwind': 'Styling layer: utility classes for a responsive UI.',
        'Node.js': 'Server runtime: handles requests and business logic.',
        'Spring Boot': 'Backend: REST controllers, services and validation.',
        'REST API': 'Contract between client and server over HTTP/JSON.',
        'MySQL': 'Relational database: tables, joins and transactions.',
        'MongoDB': 'Document database: flexible JSON-like records.',
        'Firebase': 'Managed backend: auth, database and hosting.',
        'Spring Security': 'Authentication and access control for every request.',
        'Gemini API': 'AI layer: generates insights from application data.'
    };
    const cols = ['#22d3ee', '#a78bfa', '#f472b6', '#fbbf24', '#34d399'];
    const modal = document.getElementById('archModal'), flow = document.getElementById('archFlow'), info = document.getElementById('archInfo');
    let opener = null;
    const close = () => { modal.hidden = true; opener?.focus(); };
    document.querySelectorAll('.arch-btn').forEach(btn => btn.addEventListener('click', () => {
        const card = btn.closest('.project-card');
        const layers = card.dataset.arch ? card.dataset.arch.split('|') : [...card.querySelectorAll('.project-tags span')].map(s => s.textContent.trim());
        document.getElementById('archTitle').textContent = card.querySelector('.project-title').textContent + ' · architecture';
        flow.innerHTML = ['Browser', ...layers].map((l, i) =>
            `<button class="arch-node" style="--c:${cols[i % 5]}" data-i="${i}">${l}</button>`).join('<span class="arch-arrow">↓</span>');
        flow.querySelectorAll('.arch-node').forEach(n => {
            const show = () => { flow.querySelectorAll('.arch-node').forEach(x => x.classList.toggle('on', x === n));
                info.innerHTML = `<b style="color:${n.style.getPropertyValue('--c')}">${n.textContent}</b> — ${n.textContent === 'Browser' ? 'The user opens the app and sends a request.' : roles[n.textContent] || 'Part of the project stack.'}`; };
            n.addEventListener('mouseenter', show); n.addEventListener('focus', show); n.addEventListener('click', show);
        });
        info.textContent = 'Hover or tap a layer to see what it does.';
        opener = btn; modal.hidden = false; document.getElementById('archClose').focus();
    }));
    document.getElementById('archClose').onclick = close;
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) close(); });

    // ---------- Live stats (keep static values if an API is down) ----------
    fetch(`https://alfa-leetcode-api.onrender.com/${LEETCODE_USER}/solved`).then(r => r.ok ? r.json() : Promise.reject())
        .then(d => {
            if (!d.solvedProblem) return;
            document.getElementById('lcTotal').textContent = d.solvedProblem;
            const t = d.solvedProblem, seg = [['Easy', d.easySolved, '#34d399'], ['Medium', d.mediumSolved, '#fbbf24'], ['Hard', d.hardSolved, '#f472b6']];
            document.getElementById('lcBar').innerHTML = seg.map(([n, v, c]) => `<i style="width:${v / t * 100}%;background:${c}" title="${n}: ${v}"></i>`).join('')
                + `<small>${seg.map(([n, v]) => `${n} ${v}`).join(' · ')}</small>`;
        }).catch(() => {});
    const gh = `https://api.github.com/users/${GITHUB_USER}`;
    fetch(gh).then(r => r.json()).then(u => { if (u.public_repos != null) document.getElementById('ghRepos').textContent = u.public_repos; }).catch(() => {});
    fetch(`${gh}/repos?sort=updated&per_page=3`).then(r => r.json()).then(rs => {
        if (!Array.isArray(rs)) throw 0;
        document.getElementById('ghList').innerHTML = rs.map(r => `<a href="${r.html_url}" target="_blank" rel="noopener noreferrer">${r.name}<small>${r.language || ''}</small></a>`).join('');
    }).catch(() => { document.getElementById('ghList').innerHTML = `<a href="https://github.com/${GITHUB_USER}" target="_blank" rel="noopener noreferrer">View my GitHub</a>`; });

    // ---------- Contact form ----------
    const form = document.getElementById('contactForm'), status = document.getElementById('formStatus');
    form?.addEventListener('submit', async e => {
        e.preventDefault();
        const data = new FormData(form), btn = form.querySelector('button');
        if (!FORMSPREE_ID) { // no backend yet: open the visitor's email app with the message filled in
            location.href = `mailto:ay073501@gmail.com?subject=${encodeURIComponent('Portfolio message from ' + data.get('name'))}&body=${encodeURIComponent(data.get('message') + '\n\n— ' + data.get('name') + ' (' + data.get('email') + ')')}`;
            return;
        }
        btn.disabled = true; status.textContent = 'Sending…';
        try {
            const r = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
            if (!r.ok) throw 0;
            form.reset(); status.textContent = 'Message sent. I’ll reply within a day or two.'; form.classList.add('sent');
            setTimeout(() => form.classList.remove('sent'), 1500);
        } catch { status.textContent = 'Couldn’t send. Email me directly at ay073501@gmail.com.'; }
        btn.disabled = false;
    });
});
