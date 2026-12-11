// DSA visualizer: each entry builds a list of frames {html, note}.
document.addEventListener('DOMContentLoaded', () => {
    const stage = document.getElementById('vizStage'), note = document.getElementById('vizNote'),
          title = document.getElementById('vizTitle'), playBtn = document.getElementById('vizPlay');
    if (!stage) return;
    const cell = (v, cls = '', sub = '') => `<div class="vc ${cls}"><span>${v}</span>${sub ? `<small>${sub}</small>` : ''}</div>`;
    const row = (arr, f) => `<div class="vrow">${arr.map((v, i) => f(v, i)).join('')}</div>`;
    const F = (html, n) => ({ html, note: n });

    // node-link renderer for trees & graphs
    const drawGraph = (pos, edges, state, extra = '') => {
        const lines = edges.map(([a, b]) => `<line x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[b][0]}" y2="${pos[b][1]}" />`).join('');
        const circ = Object.keys(pos).map(k => `<g class="gn ${state[k] || ''}"><circle cx="${pos[k][0]}" cy="${pos[k][1]}" r="18"/><text x="${pos[k][0]}" y="${pos[k][1] + 5}">${k}</text></g>`).join('');
        return `<svg viewBox="0 0 400 230" class="vgraph">${lines}${circ}</svg>${extra}`;
    };
    const G = { A: [200, 30], B: [90, 110], C: [310, 110], D: [40, 200], E: [160, 200], F: [270, 200], G: [370, 200] };
    const GE = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'F'], ['C', 'G'], ['E', 'F']];
    const adj = {}; GE.forEach(([a, b]) => { (adj[a] ??= []).push(b); (adj[b] ??= []).push(a); });
    Object.values(adj).forEach(l => l.sort());
    const traverse = (useStack) => {
        const out = [], seen = new Set(['A']), ds = ['A'], st = {};
        while (ds.length) {
            const u = useStack ? ds.pop() : ds.shift();
            st[u] = 'cur';
            out.push(F(drawGraph(G, GE, { ...st }, `<p class="vds">${useStack ? 'Stack' : 'Queue'}: [${ds.join(', ')}]</p>`), `Visit ${u}`));
            st[u] = 'done';
            (useStack ? [...adj[u]].reverse() : adj[u]).forEach(v => { if (!seen.has(v)) { seen.add(v); ds.push(v); st[v] = 'wait'; } });
        }
        out.push(F(drawGraph(G, GE, st), `Done — every node reached in O(V + E)`));
        return out;
    };

    // "Try your own input": numbers + target fields feed the array-based visualizations
    const numIn = document.getElementById('vizNums'), tgtIn = document.getElementById('vizTarget');
    const nums = def => { const v = (numIn.value.match(/-?\d+/g) || []).map(Number).slice(0, 12); return v.length > 1 ? v : def; };
    const tgt = def => tgtIn.value.trim() === '' ? def : Number(tgtIn.value);
    const custom = ['arrays', 'sorting', 'binarysearch', 'twopointers', 'hashing'];
    const viz = {
        arrays: ['Arrays · find max', () => { const a = nums([7, 3, 9, 1, 5, 8]); let m = 0; return a.map((v, i) => { if (v > a[m]) m = i; return F(row(a, (x, j) => cell(x, j === i ? 'cur' : j === m ? 'ok' : '', j)), `arr[${i}] = ${v} · best so far = ${a[m]} (O(1) index access)`); }); }],
        strings: ['Strings · palindrome check', () => { const s = 'RACECAR'.split(''), f = []; for (let l = 0, r = s.length - 1; l <= r; l++, r--) f.push(F(row(s, (c, j) => cell(c, j === l || j === r ? 'cur' : j < l || j > r ? 'ok' : '')), `s[${l}] = ${s[l]}, s[${r}] = ${s[r]} → match`)); f.push(F(row(s, c => cell(c, 'ok')), 'Palindrome ✓')); return f; }],
        linkedlist: ['Linked List · traversal', () => { const n = [3, 7, 1, 9]; return [...n.map((v, i) => F(`<div class="vrow ll">${n.map((x, j) => cell(x, j === i ? 'cur' : j < i ? 'ok' : '')).join('<i class="arr">→</i>')}<i class="arr">→</i>${cell('∅', 'nil')}</div>`, `head${'.next'.repeat(i)} = ${v}`))]; }],
        trees: ['Binary Search Tree · inorder', () => { const P = { 8: [200, 30], 4: [100, 100], 12: [300, 100], 2: [50, 190], 6: [150, 190], 10: [250, 190], 14: [350, 190] }, E = [[8, 4], [8, 12], [4, 2], [4, 6], [12, 10], [12, 14]], ord = [2, 4, 6, 8, 10, 12, 14], st = {}, out = []; ord.forEach(k => { st[k] = 'cur'; out.push(F(drawGraph(P, E, { ...st }), `Visit ${k} · output: ${ord.slice(0, ord.indexOf(k) + 1).join(' ')}`)); st[k] = 'done'; }); out.push(F(drawGraph(P, E, st), 'Inorder of a BST gives sorted order')); return out; }],
        graphs: ['Graph · BFS', () => traverse(false)],
        graphalgo: ['Graph Algorithms · DFS', () => traverse(true)],
        dp: ['Dynamic Programming · Fibonacci', () => { const d = [0, 1], f = []; for (let i = 2; i < 9; i++) { d[i] = d[i - 1] + d[i - 2]; f.push(F(row(d, (v, j) => cell(v, j === i ? 'cur' : j >= i - 2 && j < i ? 'ok' : '', j)), `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${d[i]}`)); } return f; }],
        binarysearch: ['Binary Search · find target', () => { const a = [...new Set(nums([2, 5, 8, 12, 16, 23, 38, 56, 72, 91]))].sort((x, y) => x - y), T = tgt(23), f = []; let lo = 0, hi = a.length - 1; while (lo <= hi) { const m = (lo + hi) >> 1, h = a[m] === T; f.push(F(row(a, (v, j) => cell(v, j === m ? (h ? 'ok' : 'cur') : j < lo || j > hi ? 'dim' : '', j === lo ? 'lo' : j === hi ? 'hi' : '')), h ? `Found ${T} at index ${m}` : `mid = ${a[m]} ${a[m] < T ? '< T → go right' : '> 23 → go left'}`)); if (h) break; a[m] < T ? lo = m + 1 : hi = m - 1; } return f; }],
        recursion: ['Recursion · call stack of fact(4)', () => { const f = [], stk = []; const show = n => f.push(F(`<div class="vstack">${stk.map((s, i) => cell(s, i === stk.length - 1 ? 'cur' : '')).reverse().join('')}</div>`, n)); for (let i = 4; i >= 1; i--) { stk.push(`fact(${i})`); show(i > 1 ? `fact(${i}) calls fact(${i - 1})` : 'Base case: fact(1) = 1'); } let r = 1; for (let i = 2; i <= 4; i++) { stk.pop(); r *= i; stk[stk.length - 1] = `fact(${i}) = ${r}`; show(`Return ${r}`); } return f; }],
        sorting: ['Sorting · bubble sort', () => { const a = nums([5, 2, 8, 1, 6, 3]).slice(0, 10), mx = Math.max(...a.map(Math.abs), 1), f = []; const bars = (hi, sorted) => `<div class="vbars">${a.map((v, j) => `<div class="vb ${hi.includes(j) ? 'cur' : j >= sorted ? 'ok' : ''}" style="height:${Math.abs(v) / mx * 110 + 16}px">${v}</div>`).join('')}</div>`; for (let i = 0; i < a.length; i++) for (let j = 0; j < a.length - 1 - i; j++) { const sw = a[j] > a[j + 1]; if (sw) [a[j], a[j + 1]] = [a[j + 1], a[j]]; f.push(F(bars([j, j + 1], a.length - i), sw ? `Swap → ${a[j]}, ${a[j + 1]}` : `${a[j]} ≤ ${a[j + 1]}, no swap`)); } f.push(F(bars([], 0), 'Sorted in O(n²)')); return f; }],
        hashing: ['Hashing · key % 5', () => { const ks = nums([12, 7, 22, 15, 9, 17]).map(Math.abs), b = [[], [], [], [], []]; return ks.map(k => { b[k % 5].push(k); return F(`<div class="vbuckets">${b.map((l, i) => `<div><small>${i}</small>${l.map(x => cell(x, x === k ? 'cur' : 'ok')).join('')}</div>`).join('')}</div>`, `${k} % 5 = ${k % 5}${b[k % 5].length > 1 ? ' → collision, chained' : ''}`); }); }],
        twopointers: ['Two Pointers · pair with target sum', () => { const a = nums([1, 3, 4, 6, 8, 10, 13]).sort((x, y) => x - y), T = tgt(14), f = []; let l = 0, r = a.length - 1; while (l < r) { const s = a[l] + a[r]; f.push(F(row(a, (v, j) => cell(v, j === l || j === r ? (s === T ? 'ok' : 'cur') : j < l || j > r ? 'dim' : '', j === l ? 'L' : j === r ? 'R' : '')), s === T ? `${a[l]} + ${a[r]} = ${T} ✓` : `${a[l]} + ${a[r]} = ${s} ${s < T ? '→ move L' : '→ move R'}`)); if (s === T) break; s < T ? l++ : r--; } return f; }]
    };

    let frames = [], i = 0, timer = null, cur = 'arrays';
    const render = () => { stage.innerHTML = frames[i].html; note.textContent = `Step ${i + 1}/${frames.length} · ${frames[i].note}`; };
    const stop = () => { clearInterval(timer); timer = null; playBtn.textContent = 'Play'; };
    const step = () => { if (i < frames.length - 1) { i++; render(); } else stop(); };
    const load = key => { stop(); cur = key; document.getElementById('vizInput').hidden = !custom.includes(key); const [t, build] = viz[key]; title.textContent = t; frames = build(); i = 0; render(); };
    playBtn.onclick = () => { if (timer) return stop(); if (i >= frames.length - 1) { i = 0; render(); } timer = setInterval(step, 2100 - speed.value); playBtn.textContent = 'Pause'; };
    const speed = document.getElementById('vizSpeed');
    speed.oninput = () => { if (timer) { clearInterval(timer); timer = setInterval(step, 2100 - speed.value); } };
    document.getElementById('vizBack').onclick = () => { stop(); if (i > 0) { i--; render(); } };
    document.getElementById('vizStep').onclick = () => { stop(); step(); };
    document.getElementById('vizRun').onclick = () => { load(cur); playBtn.click(); };
    document.getElementById('vizReset').onclick = () => { stop(); i = 0; render(); };

    const cats = document.querySelectorAll('.dsa-category');
    cats.forEach(c => {
        c.tabIndex = 0;
        const pick = () => { cats.forEach(x => x.classList.remove('active')); c.classList.add('active'); load(c.dataset.algo); };
        c.addEventListener('click', pick);
        c.addEventListener('keydown', e => { if (e.key === 'Enter') pick(); });
    });
    cats[0]?.click();
});
