// =========================================
// MAIN.JS - Navigation, Animations, Interactions
// =========================================

document.addEventListener('DOMContentLoaded', function() {
    
    // ---------- Navigation ----------
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    
    if (hamburger) {
        hamburger.addEventListener('click', function() {
            this.classList.toggle('active');
            navLinks.classList.toggle('open');
        });
    }
    
    // Close nav on link click (mobile)
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', function() {
            hamburger.classList.remove('active');
            navLinks.classList.remove('open');
        });
    });
    
    // ---------- Navbar scroll effect ----------
    const navbar = document.getElementById('navbar');
    let lastScroll = 0;
    
    window.addEventListener('scroll', function() {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 50) {
            navbar.style.background = 'rgba(10, 10, 15, 0.95)';
            navbar.style.borderBottom = '1px solid rgba(255, 255, 255, 0.08)';
        } else {
            navbar.style.background = 'rgba(10, 10, 15, 0.85)';
            navbar.style.borderBottom = '1px solid rgba(255, 255, 255, 0.06)';
        }
        
        lastScroll = currentScroll;
    });
    
    // ---------- Hero Terminal Animation (dynamic) ----------
    function initHeroTerminal() {
        const terminalBody = document.getElementById('heroTerminal');
        if (!terminalBody) return;
        
        const lines = [
            { prompt: '$', cmd: 'whoami', output: 'anurag-yadav <span class="highlight">// Software Developer</span>', delay: 100 },
            { prompt: '$', cmd: 'current_focus', output: 'Full Stack Development <span class="highlight">+</span> Cloud <span class="highlight">+</span> AI', delay: 300 },
            { prompt: '$', cmd: 'problems_solved', output: '<span class="highlight">500+</span> DSA Problems', delay: 500 },
            { prompt: '$', cmd: 'status', output: '🚀 Building <span class="highlight">|</span> 📚 Learning <span class="highlight">|</span> 💡 Creating', delay: 700 },
            { prompt: '$', cmd: '<span style="color: var(--text-muted);">_</span>', output: '', delay: 900, isCursor: true }
        ];
        
        terminalBody.innerHTML = '';
        
        lines.forEach((line, index) => {
            const div = document.createElement('div');
            div.className = 'terminal-line';
            div.style.animationDelay = (index * 0.2) + 's';
            
            const promptSpan = document.createElement('span');
            promptSpan.className = 'prompt';
            promptSpan.textContent = line.prompt;
            
            const cmdSpan = document.createElement('span');
            cmdSpan.className = 'cmd';
            cmdSpan.innerHTML = line.cmd;
            
            div.appendChild(promptSpan);
            div.appendChild(cmdSpan);
            
            if (line.output) {
                const outputSpan = document.createElement('span');
                outputSpan.className = 'output';
                outputSpan.innerHTML = line.output;
                div.appendChild(outputSpan);
            }
            
            if (line.isCursor) {
                const cursor = document.createElement('span');
                cursor.className = 'terminal-cursor';
                div.appendChild(cursor);
            }
            
            terminalBody.appendChild(div);
        });
    }
    
    initHeroTerminal();
    
    // ---------- Scroll Reveal (Intersection Observer) ----------
    const revealElements = document.querySelectorAll(
        '.section, .stat-card, .skill-card, .project-card, .journey-step, .dsa-category, .featured-item'
    );
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    revealElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
    
    // ---------- Project demo videos ----------
    // Drop files into assets/videos/ named project-1.mp4, project-2.mp4, project-3.mp4 (matching card order).
    // A YouTube link also works: data-video="https://youtu.be/VIDEO_ID". No file = "Demo video coming soon".
    const vModal = document.getElementById('videoModal'), vHolder = document.getElementById('videoHolder');
    let vOpener = null;
    const ytId = u => (u.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) || [])[1];
    const openVideo = (src, title, btn) => {
        const yt = ytId(src);
        vHolder.innerHTML = yt
            ? `<iframe src="https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0" allow="autoplay; fullscreen" allowfullscreen title="${title} demo"></iframe>`
            : `<video src="${src}" controls autoplay playsinline></video>`;
        document.getElementById('videoTitle').textContent = title + ' · demo';
        vOpener = btn; vModal.hidden = false; document.getElementById('videoClose').focus();
    };
    const closeVideo = () => { vModal.hidden = true; vHolder.innerHTML = ''; vOpener?.focus(); };
    document.getElementById('videoClose').onclick = closeVideo;
    vModal.addEventListener('click', e => { if (e.target === vModal) closeVideo(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !vModal.hidden) closeVideo(); });

    document.querySelectorAll('.project-card').forEach(card => {
        const src = (card.dataset.video || '').trim(), preview = card.querySelector('.project-preview');
        const title = card.querySelector('.project-title').textContent.trim();
        const enable = thumbHTML => {
            preview.innerHTML = `${thumbHTML}<button class="play-btn" aria-label="Play ${title} demo video"><i class="fas fa-play"></i><span>Watch demo</span></button>`;
            const thumb = preview.querySelector('video');
            if (thumb) { // silent live preview on hover
                card.addEventListener('mouseenter', () => thumb.play().catch(() => {}));
                card.addEventListener('mouseleave', () => thumb.pause());
            }
            const btn = preview.querySelector('.play-btn');
            btn.addEventListener('click', () => openVideo(src, title, btn));
            preview.classList.add('has-video');
        };
        if (!src) return;
        const yt = ytId(src);
        if (yt) return enable(`<img class="project-video" src="https://img.youtube.com/vi/${yt}/hqdefault.jpg" alt="" />`);
        // only switch to the player once the file actually loads; a missing file keeps the placeholder
        const probe = document.createElement('video');
        Object.assign(probe, { muted: true, loop: true, playsInline: true, preload: 'metadata', className: 'project-video' });
        probe.addEventListener('loadeddata', () => { probe.currentTime = Math.min(1, probe.duration / 4 || 0); enable(''); preview.prepend(probe); }, { once: true });
        probe.src = src + '#t=1';
    });

    // ---------- Links not ready yet ----------
    document.querySelectorAll('.project-card a[href="#"]').forEach(a => {
        a.classList.add('is-soon');
        a.title = 'Link coming soon';
        a.addEventListener('click', ev => ev.preventDefault());
    });

    // ---------- Cursor colour glow ----------
    document.addEventListener('pointermove', ev => {
        document.body.style.setProperty('--mx', ev.clientX + 'px');
        document.body.style.setProperty('--my', ev.clientY + 'px');
    });
    
    // ---------- Resume Button ----------
    // const resumeBtn = document.getElementById('resumeBtn');
    // const resumeDownload = document.getElementById('resumeDownload');
    
    // if (resumeBtn) {
    //     resumeBtn.addEventListener('click', function(e) {
    //         e.preventDefault();
    //         alert('📄 Resume download will be available once you add your PDF file.\n\nPlace your resume at: assets/resume.pdf');
    //     });
    // }
    
    // if (resumeDownload) {
    //     resumeDownload.addEventListener('click', function(e) {
    //         e.preventDefault();
    //         alert('📄 Resume download will be available once you add your PDF file.\n\nPlace your resume at: assets/resume.pdf');
    //     });
    // }
    
    // ---------- Social Links (placeholder) ----------
    const socialLinks = {
        githubLink: 'https://github.com/Anuragyadavdev',
        linkedinLink: 'https://www.linkedin.com/in/anurag-yadav-0a51022a1/',
        leetcodeLink: 'https://leetcode.com/u/ay073501/',
        gfgLink: 'https://www.geeksforgeeks.org/profile/ay073p91f',
        githubContact: 'https://github.com/Anuragyadavdev',
        linkedinContact: 'https://www.linkedin.com/in/anurag-yadav-0a51022a1/',
        leetcodeContact: 'https://leetcode.com/u/ay073501/',
        gfgContact: 'https://www.geeksforgeeks.org/profile/ay073p91f'
    };
    
    Object.keys(socialLinks).forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.href = socialLinks[id];
        }
    });
    
    console.log('🚀 Anurag Yadav | Portfolio loaded successfully!');
    console.log('💡 Tip: Click the terminal icon in the bottom-right for an interactive console.');
});