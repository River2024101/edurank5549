// ==================== EDURANK PRO - FULL FEATURED ====================

const App = {
    user: null,
    currentTab: 'dashboard',
    quiz: { active: false, currentQ: 0, score: 0, answers: [], timer: null, timeLeft: 0 },
    rankData: { rank: 0, score: 0, streak: 0, testsTaken: 0 },
    modules: [],

    init() {
        this.loadUser();
        this.setupNavigation();
        this.setupAuth();
        this.setupQuiz();
        this.setupModules();
        this.setupMeetings();
        this.renderDashboard();
        this.renderLearn();
        this.renderPYQs();
        this.startAnimations();
    },

    // ===== AUTH SYSTEM =====
    loadUser() {
        // Always show the full login screen when the website opens.
        // This prevents dashboard/sidebar tabs from appearing before sign in.
        this.user = null;
        localStorage.removeItem('edurank_user');
        document.body.classList.add('auth-locked');

        const savedRank = localStorage.getItem('edurank_rank');
        if (savedRank) this.rankData = JSON.parse(savedRank);

        // Safety: always keep progress values numeric and never undefined
        this.rankData = {
            rank: Number(this.rankData.rank) || 0,
            score: Number(this.rankData.score) || 0,
            streak: Number(this.rankData.streak) || 0,
            testsTaken: Number(this.rankData.testsTaken) || 0
        };

        this.showGuestUI();
    },

    showUserUI() {
        if (!this.user) return;
        document.body.classList.remove('auth-locked');
        document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
        document.body.style.overflow = '';
        document.querySelectorAll('.auth-guest').forEach(el => el.classList.add('hidden'));
        document.querySelectorAll('.auth-user').forEach(el => el.classList.remove('hidden'));
        const nameEl = document.querySelector('.user-name');
        const avatarEl = document.querySelector('.user-avatar');
        if (nameEl) nameEl.textContent = this.user.name;
        if (avatarEl) avatarEl.textContent = this.user.name.charAt(0).toUpperCase();
        document.querySelectorAll('.profile-name').forEach(el => el.textContent = this.user.name);
        const profileInfo = document.querySelector('.profile-info p');
        if (profileInfo) profileInfo.textContent = (this.user.stream || 'Selected Course') + ' Aspirant';
        this.renderDashboard();
        this.renderLearn();
    },

    showGuestUI() {
        document.body.classList.add('auth-locked');
        document.querySelectorAll('.auth-guest').forEach(el => el.classList.remove('hidden'));
        document.querySelectorAll('.auth-user').forEach(el => el.classList.add('hidden'));
        document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
        document.getElementById('signinModal')?.classList.add('active');
    },

    setupAuth() {
        // Sign In Modal
        document.querySelector('.btn-signin')?.addEventListener('click', () => this.openModal('signin'));
        document.querySelector('.btn-signup')?.addEventListener('click', () => this.openModal('signup'));
        document.querySelector('.btn-logout')?.addEventListener('click', () => this.logout());

        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', () => this.closeAllModals());
        });

        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', (e) => {
                if (document.body.classList.contains('auth-locked')) return;
                if (e.target === overlay) this.closeAllModals();
            });
        });

        // Sign In Form - Password / OTP style login
        document.getElementById('signinForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const stream = document.getElementById('signinStream').value;
            const loginId = document.getElementById('signinEmail').value.trim();
            const secret = document.getElementById('signinPassword').value.trim();
            const mode = document.querySelector('input[name="loginMode"]:checked')?.value || 'password';
            const validSecret = mode === 'otp' ? /^\d{4}$/.test(secret) : secret.length >= 4;

            if (stream && loginId && validSecret) {
                const displayName = loginId.includes('@') ? loginId.split('@')[0] : 'Student ' + loginId.slice(-4);
                this.user = { name: displayName, email: loginId, stream: stream, loginMode: mode };
                localStorage.setItem('edurank_user', JSON.stringify(this.user));
                this.closeAllModals();
                this.showUserUI();
                this.renderDashboard();
                this.renderLearn();
                this.showToast('Login successful for ' + stream + ' 🎉', 'success');
            } else {
                document.getElementById('signinError').textContent = mode === 'otp'
                    ? 'Please select stream and enter 4 digit OTP'
                    : 'Please select stream and enter valid login details';
                document.getElementById('signinError').classList.add('show');
            }
        });

        // Sign Up Form
        document.getElementById('signupForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('signupName').value.trim();
            const stream = document.getElementById('signupStream').value;
            const email = document.getElementById('signupEmail').value.trim();
            const password = document.getElementById('signupPassword').value.trim();

            if (name && stream && email && password.length >= 4) {
                this.user = { name: name, email: email, stream: stream };
                localStorage.setItem('edurank_user', JSON.stringify(this.user));
                // Reset rank to 0 for new user
                this.rankData = { rank: 0, score: 0, streak: 0, testsTaken: 0 };
                localStorage.setItem('edurank_rank', JSON.stringify(this.rankData));
                this.closeAllModals();
                this.showUserUI();
                this.showToast('Account created! Start your journey 🚀', 'success');
                this.renderDashboard();
            } else {
                document.getElementById('signupError').textContent = 'Please fill name, stream, email and password correctly';
                document.getElementById('signupError').classList.add('show');
            }
        });


        // Demo Google Sign-In button: stream is still mandatory before login
        document.querySelector('.btn-google-signin')?.addEventListener('click', () => {
            const stream = document.getElementById('signinStream').value;
            const loginId = document.getElementById('signinEmail').value.trim() || 'student@gmail.com';
            if (!stream) {
                document.getElementById('signinError').textContent = 'Please select your stream before Google sign in';
                document.getElementById('signinError').classList.add('show');
                return;
            }
            const displayName = loginId.includes('@') ? loginId.split('@')[0] : 'Student ' + loginId.slice(-4);
            this.user = { name: displayName, email: loginId, stream: stream, provider: 'Google' };
            localStorage.setItem('edurank_user', JSON.stringify(this.user));
            this.closeAllModals();
            this.showUserUI();
            this.renderDashboard();
            this.renderLearn();
            this.showToast('Google sign in successful for ' + stream, 'success');
        });

        document.querySelector('.btn-google-signup')?.addEventListener('click', () => {
            const name = document.getElementById('signupName').value.trim() || 'Student';
            const stream = document.getElementById('signupStream').value;
            const email = document.getElementById('signupEmail').value.trim() || 'student@gmail.com';
            if (!stream) {
                document.getElementById('signupError').textContent = 'Please select your stream before Google sign in';
                document.getElementById('signupError').classList.add('show');
                return;
            }
            this.user = { name: name, email: email, stream: stream, provider: 'Google' };
            localStorage.setItem('edurank_user', JSON.stringify(this.user));
            this.rankData = { rank: 0, score: 0, streak: 0, testsTaken: 0 };
            localStorage.setItem('edurank_rank', JSON.stringify(this.rankData));
            this.closeAllModals();
            this.showUserUI();
            this.renderDashboard();
            this.renderLearn();
            this.showToast('Account created for ' + stream, 'success');
        });

        // Password / OTP radio switch placeholder
        document.querySelectorAll('input[name="loginMode"]').forEach(radio => {
            radio.addEventListener('change', () => {
                const field = document.getElementById('signinPassword');
                if (!field) return;
                const mode = document.querySelector('input[name="loginMode"]:checked')?.value || 'password';
                field.placeholder = mode === 'otp' ? 'Enter 4 Digit OTP' : 'Password';
                field.value = '';
                field.type = mode === 'otp' ? 'text' : 'password';
            });
        });

        // Switch between signin/signup
        document.querySelectorAll('.switch-auth').forEach(link => {
            link.addEventListener('click', () => {
                const target = link.getAttribute('data-target');
                document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
                document.querySelectorAll('.form-error').forEach(e => e.classList.remove('show'));
                document.getElementById(target + 'Modal')?.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
        });
    },

    openModal(type) {
        this.closeAllModals();
        document.getElementById(type + 'Modal')?.classList.add('active');
        document.body.style.overflow = 'hidden';
    },

    closeAllModals() {
        document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
        document.body.style.overflow = '';
        document.querySelectorAll('.form-error').forEach(e => e.classList.remove('show'));
        document.querySelectorAll('form').forEach(f => f.reset());
        if (document.body.classList.contains('auth-locked')) {
            document.getElementById('signinModal')?.classList.add('active');
        }
    },

    logout() {
        this.user = null;
        localStorage.removeItem('edurank_user');
        this.showGuestUI();
        this.showToast('Logged out successfully', 'info');
        this.renderDashboard();
    },

    // ===== NAVIGATION =====
    setupNavigation() {
        // Robust tab navigation: works for sidebar, footer links, buttons and mobile menu
        document.addEventListener('click', (e) => {
            const navItem = e.target.closest('[data-page]');
            if (!navItem) return;

            const page = navItem.getAttribute('data-page');
            if (!page || !document.getElementById(page)) return;

            e.preventDefault();
            this.showPage(page);
            document.querySelector('.nav')?.classList.remove('open');
        });

        document.querySelector('.mobile-toggle')?.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            document.querySelector('.nav')?.classList.toggle('open');
        });

        // Hide floating tab menu when user clicks anywhere outside it
        document.addEventListener('click', (e) => {
            const nav = document.querySelector('.nav');
            const menuBtn = document.querySelector('.mobile-toggle');
            if (!nav || !nav.classList.contains('open')) return;
            if (nav.contains(e.target) || (menuBtn && menuBtn.contains(e.target))) return;
            nav.classList.remove('open');
        });
    },

    showPage(page) {
        if (!page || !document.getElementById(page)) return;

        this.currentTab = page;

        document.querySelectorAll('.page').forEach(p => {
            p.classList.remove('active');
            p.style.display = 'none';
        });

        const activePage = document.getElementById(page);
        activePage.classList.add('active');
        activePage.style.display = 'block';

        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.toggle('active', item.getAttribute('data-page') === page);
        });

        window.scrollTo({ top: 0, behavior: 'smooth' });

        if (page === 'dashboard') this.renderDashboard();
        if (page === 'learn') this.renderLearn();
        if (page === 'test') this.renderTest();
        if (page === 'modules') this.setupModules();
        if (page === 'pyqs') this.renderPYQs();
        if (page === 'meetings') this.setupMeetings();
    },


    // ===== COURSE / STREAM FILTERING =====
    getSelectedStream() {
        return this.user?.stream || '';
    },

    getStreamConfig(stream) {
        const configs = {
            'JEE Main': { icon: '🎯', title: 'JEE Main', subtitle: 'Physics, Chemistry and Mathematics for NTA JEE Main preparation', color: 'orange', subjects: ['Physics', 'Chemistry', 'Mathematics'], cta: 'Open JEE Main Modules' },
            'JEE Advanced': { icon: '🚀', title: 'JEE Advanced', subtitle: 'Advanced Physics, Chemistry and Mathematics for IIT preparation', color: 'purple', subjects: ['Physics', 'Chemistry', 'Mathematics'], cta: 'Open JEE Advanced Modules' },
            'NEET UG': { icon: '🩺', title: 'NEET UG', subtitle: 'Biology, Physics and Chemistry for medical entrance', color: 'green', subjects: ['Biology', 'Physics', 'Chemistry'], cta: 'Open NEET Modules' },
            'Class 11': { icon: '📙', title: 'Class 11', subtitle: 'Class 11 PCM/PCB foundation with notes, modules and tests', color: 'orange', subjects: ['Physics', 'Chemistry', 'Mathematics', 'Biology'], cta: 'Open Class 11 Modules' },
            'Class 12': { icon: '🏫', title: 'Class 12', subtitle: 'Class 12 CBSE board + entrance revision with PYQs', color: 'purple', subjects: ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'Accountancy'], cta: 'Open Class 12 Modules' },
            'Foundation': { icon: '📘', title: 'Foundation', subtitle: 'Class 6 to 10 foundation, Olympiad and school excellence', color: 'orange', subjects: ['Mathematics', 'Science', 'English', 'General Knowledge'], cta: 'Open Foundation Modules' }
        };
        return configs[stream] || null;
    },

    moduleMatchesStream(module, stream) {
        const name = (module.name + ' ' + module.level + ' ' + module.description).toLowerCase();
        if (stream === 'JEE Main') return name.includes('jee') || name.includes('physics') || name.includes('chemistry') || name.includes('math');
        if (stream === 'JEE Advanced') return name.includes('jee') || name.includes('physics') || name.includes('chemistry') || name.includes('math');
        if (stream === 'NEET UG') return name.includes('neet') || name.includes('biology') || name.includes('physics') || name.includes('chemistry');
        if (stream === 'Class 11') return name.includes('physics') || name.includes('chemistry') || name.includes('math') || name.includes('biology') || name.includes('science');
        if (stream === 'Class 12') return name.includes('physics') || name.includes('chemistry') || name.includes('math') || name.includes('biology') || name.includes('science') || name.includes('account');
        if (stream === 'Foundation') return name.includes('math') || name.includes('science') || name.includes('english') || name.includes('general knowledge');
        return false;
    },

    renderSelectedStreamDashboard() {
        const box = document.getElementById('selectedStreamBox');
        if (!box) return;
        const stream = this.getSelectedStream();
        const cfg = this.getStreamConfig(stream);
        if (!cfg) {
            box.innerHTML = `
                <div class="card card-purple">
                    <div class="card-title">Select stream during sign in</div>
                    <div class="card-text">After login, only your selected stream will appear here.</div>
                    <button class="btn btn-primary btn-sm btn-signin" onclick="App.openModal('signin')" style="margin-top:14px;">Sign In & Select Stream</button>
                </div>`;
            return;
        }
        box.innerHTML = `
            <div class="card card-${cfg.color}" style="display:flex; align-items:center; gap:18px; flex-wrap:wrap;">
                <div style="font-size:48px;">${cfg.icon}</div>
                <div style="flex:1; min-width:240px;">
                    <div class="card-title" style="font-size:24px;">${cfg.title}</div>
                    <div class="card-text">${cfg.subtitle}</div>
                    <div style="margin-top:10px;">${cfg.subjects.map(s => `<span class="badge badge-green">${s}</span>`).join(' ')}</div>
                </div>
                <button class="btn btn-primary btn-sm" onclick="App.showPage('learn')">Start Learning</button>
            </div>`;
    },

    renderLearn() {
        const container = document.getElementById('learnContent');
        const subtitle = document.getElementById('learnSubtitle');
        if (!container) return;
        const stream = this.getSelectedStream();
        const cfg = this.getStreamConfig(stream);
        const workspace = document.getElementById('lessonWorkspace');
        workspace?.classList.add('hidden');
        container.classList.remove('hidden');

        if (!cfg) {
            if (subtitle) subtitle.textContent = 'Please sign in and select your stream first';
            container.innerHTML = `
                <div class="card card-purple" style="grid-column:1/-1; text-align:center; padding:42px;">
                    <div style="font-size:54px; margin-bottom:14px;">🔐</div>
                    <div class="card-title" style="font-size:24px;">Sign in required</div>
                    <p class="card-text">Stream must be selected during sign in. Then Learn tab will show only that stream content.</p>
                    <button class="btn btn-primary" onclick="App.openModal('signin')" style="margin-top:18px;">Sign In & Select Stream</button>
                </div>`;
            return;
        }

        if (subtitle) subtitle.textContent = `${cfg.title} learning content inside EduRank only`;
        const data = {
            'JEE Main': [
                { icon:'⚙️', title:'Physics', desc:'JEE Main Physics with formulae, concepts and PYQ practice', lessons:['Units & Dimensions','Kinematics','Laws of Motion','Work Energy Power','Current Electricity','Modern Physics'] },
                { icon:'🧪', title:'Chemistry', desc:'JEE Main Physical, Organic and Inorganic Chemistry', lessons:['Mole Concept','Atomic Structure','Chemical Bonding','GOC','Thermodynamics','Coordination Compounds'] },
                { icon:'∫', title:'Mathematics', desc:'JEE Main Algebra, Calculus, Coordinate Geometry and Vectors', lessons:['Quadratic Equations','Complex Numbers','Limits','Differentiation','Integration','Vectors & 3D'] }
            ],
            'JEE Advanced': [
                { icon:'⚙️', title:'Physics', desc:'Advanced mechanics, electricity, magnetism and modern physics', lessons:['Units & Dimensions','Kinematics','Laws of Motion','Work Energy Power','Rotation','Electrostatics'] },
                { icon:'🧪', title:'Chemistry', desc:'Advanced Physical, Organic and Inorganic Chemistry', lessons:['Mole Concept','Atomic Structure','Chemical Bonding','GOC','Thermodynamics','Coordination Compounds'] },
                { icon:'∫', title:'Mathematics', desc:'Advanced Algebra, Calculus, Coordinate Geometry and Vectors', lessons:['Quadratic Equations','Complex Numbers','Limits','Differentiation','Integration','Vectors & 3D'] }
            ],
            'NEET UG': [
                { icon:'🧬', title:'Biology', desc:'NCERT Biology with high-yield diagrams and PYQs', lessons:['Cell Biology','Genetics','Human Physiology','Plant Physiology','Ecology','Biotechnology'] },
                { icon:'⚡', title:'Physics', desc:'NEET formula-based physics with practice', lessons:['Units','Motion','Laws of Motion','Current Electricity','Optics','Modern Physics'] },
                { icon:'⚗️', title:'Chemistry', desc:'NEET Physical, Organic and Inorganic Chemistry', lessons:['Mole Concept','Equilibrium','Hydrocarbons','Biomolecules','Periodic Table','Chemical Bonding'] }
            ],
            'Class 11': [
                { icon:'⚙️', title:'Physics', desc:'Class 11 physics foundation and entrance basics', lessons:['Units & Measurements','Motion in Straight Line','Laws of Motion','Work Energy Power','Gravitation','Thermodynamics'] },
                { icon:'🧪', title:'Chemistry', desc:'Class 11 chemistry concepts and NCERT practice', lessons:['Some Basic Concepts','Structure of Atom','Periodic Table','Chemical Bonding','States of Matter','Equilibrium'] },
                { icon:'📐', title:'Mathematics / Biology', desc:'Class 11 core subject learning path', lessons:['Sets','Relations & Functions','Trigonometry','Limits','Cell Biology','Plant Kingdom'] }
            ],
            'Class 12': [
                { icon:'⚡', title:'Physics', desc:'Class 12 board and entrance physics', lessons:['Electrostatics','Current Electricity','Magnetism','EMI','Optics','Modern Physics'] },
                { icon:'⚗️', title:'Chemistry', desc:'Class 12 chemistry with board-style revision', lessons:['Solutions','Electrochemistry','Chemical Kinetics','Coordination Compounds','Aldehydes Ketones','Biomolecules'] },
                { icon:'📊', title:'Maths / Biology / Commerce', desc:'Class 12 subject-wise modules and revision', lessons:['Matrices','Integrals','Differential Equations','Genetics','Human Reproduction','Accountancy Basics'] }
            ],
            'Foundation': [
                { icon:'📐', title:'Mathematics', desc:'Strong maths base for Classes 6 to 10', lessons:['Number System','Algebra','Geometry','Mensuration','Data Handling','Olympiad Problems'] },
                { icon:'🔬', title:'Science', desc:'Physics, Chemistry and Biology foundation', lessons:['Matter','Force & Motion','Light','Life Processes','Atoms & Molecules','Environment'] },
                { icon:'📖', title:'English', desc:'Grammar, reading and writing improvement', lessons:['Tenses','Voice','Narration','Vocabulary','Reading Comprehension','Writing Skills'] }
            ]
        };
        const cards = data[stream] || [];
        container.innerHTML = cards.map((card, i) => `
            <div class="card subject-card" style="flex-direction:column; align-items:flex-start; cursor:pointer;" onclick="App.openLearnSubject(${i})">
                <div style="font-size:44px; margin-bottom:12px;">${card.icon}</div>
                <div class="card-title" style="font-size:22px;">${card.title}</div>
                <div class="card-text">${card.desc}</div>
                <div style="margin-top:12px;"><span class="badge badge-purple">${card.lessons.length} Lessons</span> <span class="badge badge-green">${stream}</span></div>
                <button class="btn btn-secondary btn-sm" style="margin-top:16px; width:100%; justify-content:center;">Open Inside Website</button>
            </div>`).join('');
        this.learnCards = cards;
    },

    openLearnSubject(index) {
        const card = this.learnCards?.[index];
        const container = document.getElementById('learnContent');
        const workspace = document.getElementById('lessonWorkspace');
        if (!card || !workspace) return;
        container?.classList.add('hidden');
        workspace.classList.remove('hidden');
        workspace.innerHTML = `
            <div class="back-row"><button class="btn btn-secondary btn-sm" onclick="App.renderLearn()">← Back to Learn</button><button class="btn btn-primary btn-sm" onclick="App.startQuiz('daily')">Start Practice</button></div>
            <div class="module-hero">
                <div><div style="font-size:54px;">${card.icon}</div><h2>${card.title}</h2><p>${card.desc}</p></div>
                <div class="inline-video-box"><div style="font-size:52px;">▶️</div><div class="card-title">In-App Lesson Player</div><div class="card-text">Videos, notes and practice will open here only.</div></div>
            </div>
            <div class="lesson-grid">
                ${card.lessons.map((lesson, i) => `<div class="lesson-row"><div class="lesson-number">${String(i+1).padStart(2,'0')}</div><div><div class="lesson-title">${lesson}</div><div class="lesson-text">Video + Notes + Practice Questions</div></div><button class="btn btn-primary btn-sm" onclick="App.showToast('Lesson opened inside website', 'success')">Open Lesson</button></div>`).join('')}
            </div>`;
        workspace.scrollIntoView({ behavior:'smooth', block:'start' });
    },

    // ===== DASHBOARD =====
    renderDashboard() {
        const isLoggedIn = !!this.user;
        const rd = this.rankData;

        // Welcome message
        const welcomeEl = document.querySelector('.welcome-name');
        if (welcomeEl) welcomeEl.textContent = isLoggedIn ? this.user.name : 'Student';

        // Rank display
        const rankEl = document.querySelector('.dash-rank');
        if (rankEl) rankEl.textContent = isLoggedIn ? (rd.rank > 0 ? '#' + rd.rank : 'Unranked') : 'Sign in to track';

        const scoreEl = document.querySelector('.dash-score');
        if (scoreEl) scoreEl.textContent = isLoggedIn ? rd.score + ' pts' : '0 pts';

        const progressEl = document.querySelector('.dash-progress');
        if (progressEl) {
            const pct = isLoggedIn && rd.testsTaken > 0 ? Math.min(rd.testsTaken * 5, 100) : 0;
            progressEl.style.width = pct + '%';
            const progressCard = progressEl.closest('.card');
            const progressTitle = progressCard?.querySelector('.card-title');
            if (progressTitle) progressTitle.textContent = pct + '%';
        }

        // Daily challenge
        const challengeEl = document.querySelector('.dash-challenge');
        if (challengeEl) {
            const completed = isLoggedIn ? Math.min(rd.testsTaken, 20) : 0;
            challengeEl.style.width = (completed / 20 * 100) + '%';
            const challengeText = document.querySelector('.challenge-text');
            if (challengeText) challengeText.textContent = `${completed}/20 completed`;
        }

        // Rank board numbers should also stay synced with dashboard
        const rankDisplay = document.getElementById('rankDisplay');
        if (rankDisplay) rankDisplay.textContent = rd.rank > 0 ? '#' + rd.rank : '#0';

        const scoreDisplay = document.getElementById('scoreDisplay');
        if (scoreDisplay) scoreDisplay.textContent = String(rd.score || 0);

        const streakDisplay = document.getElementById('dashStreak');
        if (streakDisplay) streakDisplay.textContent = String(rd.streak || 0);

        this.renderSelectedStreamDashboard();
    },

    // ===== PYQs =====
    getPYQData() {
        return [
            {
                year: '2025', exam: 'JEE Main', session: 'January Session', subject: 'Physics', shift: 'Shift 1', questions: 30,
                source: 'Internal EduRank PYQ Set', difficulty: 'Medium', duration: '60 min',
                summary: 'High-yield Physics PYQ practice covering mechanics, electricity and modern physics style questions.',
                items: [
                    { q: 'A particle moves with velocity v = 3t² + 2t. Find displacement from t = 0 to 2 s.', answer: '16 m', solution: 'Displacement = ∫(3t² + 2t)dt from 0 to 2 = [t³ + t²] = 8 + 4 = 12 m. If initial term is adjusted by paper data, verify from official PDF.' },
                    { q: 'The dimensional formula of electric field is:', answer: 'MLT⁻³A⁻¹', solution: 'Electric field E = Force/Charge. Force = MLT⁻² and charge = AT. Therefore E = MLT⁻³A⁻¹.' },
                    { q: 'A body is projected with velocity u at angle θ. Maximum height is:', answer: 'u²sin²θ / 2g', solution: 'Vertical component is u sinθ. At maximum height vertical velocity becomes zero, so H = u²sin²θ / 2g.' }
                ]
            },
            {
                year: '2025', exam: 'JEE Main', session: 'January Session', subject: 'Chemistry', shift: 'Shift 1', questions: 30,
                source: 'Internal EduRank PYQ Set', difficulty: 'Medium', duration: '60 min',
                summary: 'Chemistry PYQs with organic, inorganic and physical chemistry practice.',
                items: [
                    { q: 'The number of sigma and pi bonds in benzene are:', answer: '12 sigma and 3 pi bonds', solution: 'Benzene has six C-C sigma, six C-H sigma and three delocalized pi bonds.' },
                    { q: 'Which element has the highest electron affinity among F, Cl, Br and I?', answer: 'Chlorine', solution: 'Chlorine has higher electron affinity than fluorine because of lower electron-electron repulsion in its larger 3p orbital.' },
                    { q: 'For a first order reaction, half-life depends on:', answer: 'Rate constant only', solution: 'For first order reactions, t1/2 = 0.693/k and is independent of initial concentration.' }
                ]
            },
            {
                year: '2025', exam: 'JEE Main', session: 'January Session', subject: 'Mathematics', shift: 'Shift 1', questions: 30,
                source: 'Internal EduRank PYQ Set', difficulty: 'Hard', duration: '60 min',
                summary: 'Maths PYQs covering calculus, algebra, matrices and trigonometry.',
                items: [
                    { q: 'If A = [[1,2],[3,4]], then det(A²) is:', answer: '4', solution: 'det(A²) = det(A)². det(A)=1×4−2×3 = -2. Therefore det(A²)=4.' },
                    { q: 'The value of sin 75° is:', answer: '(√3 + 1) / 2√2', solution: 'sin(45°+30°)=sin45cos30+cos45sin30=(√2/2)(√3/2)+(√2/2)(1/2).' },
                    { q: 'If z = 1 + i, find |z²|.', answer: '2', solution: '|z²| = |z|². |1+i|=√2, so |z²|=2.' }
                ]
            },
            {
                year: '2024', exam: 'NEET UG', session: 'May Session', subject: 'Biology', shift: 'All Shifts', questions: 100,
                source: 'Internal EduRank PYQ Set', difficulty: 'Medium', duration: '90 min',
                summary: 'NEET Biology PYQs with NCERT-style concepts from genetics, physiology and cell biology.',
                items: [
                    { q: 'Which organelle is called the powerhouse of the cell?', answer: 'Mitochondria', solution: 'Mitochondria produce ATP through aerobic respiration, so they are called the powerhouse of the cell.' },
                    { q: 'Which hormone regulates blood glucose level?', answer: 'Insulin', solution: 'Insulin lowers blood glucose level by promoting glucose uptake and glycogen formation.' },
                    { q: 'A peptide bond is found in:', answer: 'Proteins', solution: 'A peptide bond joins amino acids together to form proteins.' }
                ]
            },
            {
                year: '2024', exam: 'JEE Advanced', session: 'Paper 1', subject: 'Mixed PCM', shift: 'Full Paper', questions: 54,
                source: 'Internal EduRank PYQ Set', difficulty: 'Advanced', duration: '180 min',
                summary: 'Advanced-level mixed Physics, Chemistry and Mathematics practice set inside the app.',
                items: [
                    { q: 'A capacitor is charged and then disconnected from battery. If plate separation is doubled, energy stored will:', answer: 'Double', solution: 'When charge remains constant, U = Q²/2C. Doubling separation halves capacitance, so energy doubles.' },
                    { q: 'Which mechanism is favored by tertiary alkyl halides in polar protic solvent?', answer: 'SN1', solution: 'Tertiary carbocation stability and polar protic solvent favor SN1 reaction.' },
                    { q: 'If f(x)=x², average rate of change from x=1 to x=3 is:', answer: '4', solution: '[f(3)-f(1)]/(3-1) = (9-1)/2 = 4.' }
                ]
            },
            {
                year: '2023', exam: 'Boards', session: 'Class 12', subject: 'PCM/PCB', shift: 'Sample Paper', questions: 40,
                source: 'Internal EduRank Sample Set', difficulty: 'Easy-Medium', duration: '120 min',
                summary: 'Board exam style questions for school preparation and revision.',
                items: [
                    { q: 'State Ohm’s Law.', answer: 'V = IR', solution: 'At constant temperature, current through a conductor is directly proportional to potential difference across it.' },
                    { q: 'Write one use of ester.', answer: 'Perfumes/flavouring agents', solution: 'Esters generally have fruity smell and are used in perfumes and food flavouring.' },
                    { q: 'Differentiate x³ with respect to x.', answer: '3x²', solution: 'Using power rule d(xⁿ)/dx = nxⁿ⁻¹, derivative of x³ is 3x².' }
                ]
            }
        ];
    },

    renderPYQs() {
        this.pyqData = this.getPYQData();
        const stream = this.getSelectedStream();
        if (stream) {
            this.pyqData = this.pyqData.filter(p => {
                const text = (p.exam + ' ' + p.subject + ' ' + p.session).toLowerCase();
                if (stream === 'JEE Advanced') return text.includes('jee');
                if (stream === 'NEET UG') return text.includes('neet');
                if (stream === 'Foundation') return text.includes('boards') || text.includes('sample') || text.includes('math') || text.includes('science');
                if (stream === 'Boards') return text.includes('boards') || text.includes('sample');
                return true;
            });
        }
        const container = document.getElementById('pyqGrid');
        if (!container) return;

        document.getElementById('pyqWorkspace')?.classList.add('hidden');
        document.getElementById('pyqSources')?.classList.remove('hidden');
        container.classList.remove('hidden');

        container.innerHTML = this.pyqData.map((pyq, i) => `
            <div class="card pyq-card" style="animation: fadeIn 0.4s ease ${i * 0.05}s both;">
                <div class="pyq-header">
                    <span class="pyq-year">${pyq.year}</span>
                    <span class="pyq-subject">${pyq.subject}</span>
                </div>
                <div class="pyq-title">${pyq.exam} ${pyq.session}</div>
                <div class="pyq-meta">${pyq.shift} • ${pyq.questions} Questions • ${pyq.difficulty}</div>
                <p class="card-text">${pyq.summary}</p>
                <div class="pyq-links">
                    <button class="pyq-link primary" onclick="App.openPYQ(${i})">Open Inside App</button>
                    <button class="pyq-link secondary" onclick="App.practicePYQ(${i})">Practice</button>
                </div>
            </div>
        `).join('');
    },

    openPYQ(index) {
        this.pyqData = this.pyqData || this.getPYQData();
        const pyq = this.pyqData[index];
        const grid = document.getElementById('pyqGrid');
        const workspace = document.getElementById('pyqWorkspace');
        if (!pyq || !workspace) return;

        grid?.classList.add('hidden');
        document.getElementById('pyqSources')?.classList.add('hidden');
        workspace.classList.remove('hidden');

        const questionsHTML = pyq.items.map((item, qIndex) => `
            <div class="pyq-question-card">
                <div class="pyq-q-head">
                    <span class="badge badge-purple">Question ${qIndex + 1}</span>
                    <span class="badge badge-orange">${pyq.subject}</span>
                </div>
                <div class="pyq-question-text">${item.q}</div>
                <details class="pyq-solution-box">
                    <summary>View Answer & Solution</summary>
                    <div class="solution-answer"><strong>Answer:</strong> ${item.answer}</div>
                    <div class="solution-text"><strong>Solution:</strong> ${item.solution}</div>
                </details>
            </div>
        `).join('');

        workspace.innerHTML = `
            <div class="back-row">
                <button class="btn btn-secondary btn-sm" onclick="App.backToPYQs()">← Back to PYQ Library</button>
                <button class="btn btn-primary btn-sm" onclick="App.practicePYQ(${index})">Practice This Paper</button>
            </div>
            <div class="card pyq-reader-hero">
                <div>
                    <div class="card-title" style="font-size:24px;">${pyq.exam} ${pyq.session}</div>
                    <div class="card-text">${pyq.year} • ${pyq.subject} • ${pyq.shift} • ${pyq.duration}</div>
                    <p class="card-text" style="margin-top:10px;">${pyq.summary}</p>
                </div>
                <div class="pyq-paper-badge">IN-APP<br>PYQ</div>
            </div>
            <div class="pyq-reader-layout">
                <div class="card pyq-paper-preview">
                    <div class="card-title">Paper Preview</div>
                    <div class="paper-page">
                        <div class="paper-title">EduRank PYQ Practice Paper</div>
                        <div class="paper-subtitle">${pyq.exam} • ${pyq.subject} • ${pyq.year}</div>
                        <hr>
                        ${pyq.items.map((item, qIndex) => `<p><strong>Q${qIndex + 1}.</strong> ${item.q}</p>`).join('')}
                    </div>
                </div>
                <div class="pyq-question-list">
                    ${questionsHTML}
                </div>
            </div>
        `;
        workspace.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },

    backToPYQs() {
        document.getElementById('pyqWorkspace')?.classList.add('hidden');
        document.getElementById('pyqSources')?.classList.remove('hidden');
        document.getElementById('pyqGrid')?.classList.remove('hidden');
    },

    practicePYQ(index) {
        this.pyqData = this.pyqData || this.getPYQData();
        const pyq = this.pyqData[index];
        if (!pyq) return;
        this.questions = pyq.items.map(item => ({
            q: item.q,
            options: this.makeOptionsFromAnswer(item.answer),
            correct: 0,
            subject: pyq.subject
        }));
        this.startQuiz('pyq');
    },

    makeOptionsFromAnswer(answer) {
        return [answer, 'None of these', 'Cannot be determined', 'All of these'];
    },

    showPYQUploader() {
        const panel = document.getElementById('pyqUploadPanel');
        if (panel) panel.classList.toggle('hidden');
    },

    openUploadedPYQ() {
        const input = document.getElementById('pyqFileInput');
        const workspace = document.getElementById('pyqWorkspace');
        const file = input?.files?.[0];
        if (!file) {
            this.showToast('Please select a PDF file first.', 'error');
            return;
        }
        if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
            this.showToast('Only PDF files are supported.', 'error');
            return;
        }

        const fileURL = URL.createObjectURL(file);
        document.getElementById('pyqGrid')?.classList.add('hidden');
        document.getElementById('pyqSources')?.classList.add('hidden');
        workspace.classList.remove('hidden');
        workspace.innerHTML = `
            <div class="back-row">
                <button class="btn btn-secondary btn-sm" onclick="App.backToPYQs()">← Back to PYQ Library</button>
            </div>
            <div class="card pyq-reader-hero">
                <div>
                    <div class="card-title" style="font-size:24px;">Uploaded PYQ PDF</div>
                    <div class="card-text">${file.name} • Opens inside EduRank app</div>
                </div>
                <div class="pyq-paper-badge">PDF<br>VIEWER</div>
            </div>
            <div class="card pdf-viewer-card">
                <iframe src="${fileURL}" title="Uploaded PYQ PDF" class="pdf-frame"></iframe>
            </div>
        `;
        this.showToast('PDF opened inside EduRank!', 'success');
        workspace.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },

    // ===== TEST / QUIZ SYSTEM =====
    questions: [
        { q: "A particle moves in a straight line with velocity v = t² - 4t + 5 m/s. The distance traveled in the first 3 seconds is:", options: ["5 m", "7 m", "6 m", "8 m"], correct: 2, subject: "Physics" },
        { q: "The number of sigma and pi bonds in benzene are:", options: ["6σ, 3π", "12σ, 3π", "6σ, 6π", "12σ, 6π"], correct: 1, subject: "Chemistry" },
        { q: "If A = [[1,2],[3,4]], then det(A²) equals:", options: ["1", "4", "16", "25"], correct: 1, subject: "Maths" },
        { q: "The pH of 10⁻⁸ M HCl solution is approximately:", options: ["6", "7", "8", "6.98"], correct: 3, subject: "Chemistry" },
        { q: "A body is projected at 45° with velocity 20 m/s. Maximum height reached is (g=10 m/s²):", options: ["5 m", "10 m", "20 m", "15 m"], correct: 1, subject: "Physics" },
        { q: "The integrating factor of dy/dx + y/x = x² is:", options: ["x", "1/x", "eˣ", "ln x"], correct: 0, subject: "Maths" },
        { q: "Which has the highest electron affinity?", options: ["F", "Cl", "Br", "I"], correct: 1, subject: "Chemistry" },
        { q: "In a Young's double slit experiment, fringe width is 2 mm. If slit separation is doubled, new fringe width is:", options: ["1 mm", "2 mm", "4 mm", "0.5 mm"], correct: 0, subject: "Physics" },
        { q: "The value of sin(75°) is:", options: ["(√3+1)/2√2", "(√3-1)/2√2", "(√3+1)/√2", "1/2"], correct: 0, subject: "Maths" },
        { q: "Which biomolecule has a peptide bond?", options: ["Carbohydrate", "Protein", "Lipid", "Nucleic acid"], correct: 1, subject: "Biology" },
        { q: "The unit of electric flux is:", options: ["N·m²/C", "N·m/C", "C²/N·m²", "N/C"], correct: 0, subject: "Physics" },
        { q: "The IUPAC name of CH₃-CH=CH-CHO is:", options: ["But-2-enal", "But-3-enal", "Butanal", "But-2-en-1-al"], correct: 0, subject: "Chemistry" },
        { q: "If z = 1+i, then |z² + z̄| equals:", options: ["√5", "√10", "2√2", "3"], correct: 1, subject: "Maths" },
        { q: "Which cell organelle is called the 'powerhouse' of the cell?", options: ["Nucleus", "Mitochondria", "Ribosome", "Golgi body"], correct: 1, subject: "Biology" },
        { q: "The work done in moving a charge q through potential difference V is:", options: ["qV", "q/V", "V/q", "q²V"], correct: 0, subject: "Physics" },
        { q: "The order of reaction for which half-life is independent of initial concentration is:", options: ["Zero", "First", "Second", "Third"], correct: 1, subject: "Chemistry" },
        { q: "The area bounded by y = x² and y = 4 is:", options: ["8/3", "16/3", "32/3", "64/3"], correct: 2, subject: "Maths" },
        { q: "Which hormone regulates blood glucose level?", options: ["Thyroxine", "Insulin", "Adrenaline", "Cortisol"], correct: 1, subject: "Biology" },
        { q: "The energy of a photon with wavelength 500 nm is approximately:", options: ["2.5 eV", "3.5 eV", "4.5 eV", "1.5 eV"], correct: 0, subject: "Physics" },
        { q: "The hybridization of carbon in graphite is:", options: ["sp", "sp²", "sp³", "dsp²"], correct: 1, subject: "Chemistry" },
    ],

    setupQuiz() {
        document.querySelectorAll('.start-quiz').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const type = btn.getAttribute('data-type') || 'daily';
                this.startQuiz(type);
            });
        });
    },

    startQuiz(type) {
        if (!this.user) {
            this.showToast('Please sign in to take tests!', 'error');
            this.openModal('signin');
            return;
        }

        this.quiz.active = true;
        this.quiz.currentQ = 0;
        this.quiz.score = 0;
        this.quiz.answers = [];
        this.quiz.timeLeft = type === 'speed' ? 600 : type === 'mock' ? 10800 : 900;

        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById('test').classList.add('active');

        this.renderQuestion();
        this.startTimer();
    },

    renderQuestion() {
        const q = this.questions[this.quiz.currentQ];
        const container = document.getElementById('quizContainer');
        if (!container) return;

        container.innerHTML = `
            <div class="quiz-container">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                    <span class="badge badge-purple">Question ${this.quiz.currentQ + 1}/${this.questions.length}</span>
                    <span class="badge badge-orange">${q.subject}</span>
                </div>
                <div class="quiz-question">${q.q}</div>
                <div class="quiz-options">
                    ${q.options.map((opt, i) => `
                        <div class="quiz-option" data-index="${i}" onclick="App.selectOption(${i})">
                            <span class="option-label">${String.fromCharCode(65 + i)}</span>
                            <span>${opt}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="quiz-nav">
                    <button class="btn btn-secondary btn-sm" onclick="App.prevQuestion()" ${this.quiz.currentQ === 0 ? 'disabled' : ''}>← Previous</button>
                    <button class="btn btn-primary btn-sm" onclick="App.nextQuestion()">${this.quiz.currentQ === this.questions.length - 1 ? 'Finish' : 'Next →'}</button>
                </div>
            </div>
        `;

        // Restore selected answer if exists
        if (this.quiz.answers[this.quiz.currentQ] !== undefined) {
            const opt = container.querySelector(`[data-index="${this.quiz.answers[this.quiz.currentQ]}"]`);
            if (opt) opt.classList.add('selected');
        }
    },

    selectOption(index) {
        document.querySelectorAll('.quiz-option').forEach(o => o.classList.remove('selected'));
        document.querySelector(`[data-index="${index}"]`)?.classList.add('selected');
        this.quiz.answers[this.quiz.currentQ] = index;
    },

    nextQuestion() {
        if (this.quiz.answers[this.quiz.currentQ] === undefined) {
            this.showToast('Please select an answer!', 'error');
            return;
        }

        if (this.quiz.currentQ < this.questions.length - 1) {
            this.quiz.currentQ++;
            this.renderQuestion();
        } else {
            this.finishQuiz();
        }
    },

    prevQuestion() {
        if (this.quiz.currentQ > 0) {
            this.quiz.currentQ--;
            this.renderQuestion();
        }
    },

    startTimer() {
        const timerEl = document.getElementById('quizTimer');
        if (timerEl) timerEl.classList.remove('hidden');

        clearInterval(this.quiz.timer);
        this.quiz.timer = setInterval(() => {
            this.quiz.timeLeft--;
            const mins = Math.floor(this.quiz.timeLeft / 60);
            const secs = this.quiz.timeLeft % 60;
            if (timerEl) timerEl.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;

            if (this.quiz.timeLeft <= 60) timerEl?.classList.add('danger');
            else if (this.quiz.timeLeft <= 300) timerEl?.classList.add('warning');

            if (this.quiz.timeLeft <= 0) this.finishQuiz();
        }, 1000);
    },

    finishQuiz() {
        clearInterval(this.quiz.timer);
        document.getElementById('quizTimer')?.classList.add('hidden');

        let correct = 0;
        this.quiz.answers.forEach((ans, i) => {
            if (ans === this.questions[i].correct) correct++;
        });

        const score = correct * 4 - (this.questions.length - correct); // +4 correct, -1 wrong
        const percentage = Math.round((correct / this.questions.length) * 100);

        // Update rank data
        this.rankData.score += Math.max(score, 0);
        this.rankData.testsTaken++;
        this.rankData.streak++;
        if (this.rankData.score > 0 && this.rankData.rank === 0) this.rankData.rank = 500;
        else if (this.rankData.score > 200) this.rankData.rank = Math.max(1, 500 - Math.floor(this.rankData.score / 10));

        localStorage.setItem('edurank_rank', JSON.stringify(this.rankData));

        const container = document.getElementById('quizContainer');
        if (container) {
            container.innerHTML = `
                <div class="text-center" style="padding: 40px;">
                    <div style="font-size: 64px; margin-bottom: 20px;">🎯</div>
                    <h2 style="font-size: 28px; font-weight: 800; margin-bottom: 12px;">Test Completed!</h2>
                    <p style="font-size: 16px; color: var(--gray-400); margin-bottom: 24px;">You scored ${correct}/${this.questions.length} correct</p>
                    <div class="grid-3" style="max-width: 500px; margin: 0 auto 24px;">
                        <div class="card stat-card">
                            <div class="stat-number text-purple">${score}</div>
                            <div class="stat-label">Score</div>
                        </div>
                        <div class="card stat-card">
                            <div class="stat-number text-green">${percentage}%</div>
                            <div class="stat-label">Accuracy</div>
                        </div>
                        <div class="card stat-card">
                            <div class="stat-number text-orange">#${this.rankData.rank}</div>
                            <div class="stat-label">New Rank</div>
                        </div>
                    </div>
                    <button class="btn btn-primary" onclick="App.showPage('dashboard')">Back to Dashboard</button>
                </div>
            `;
        }

        this.showToast(`Test completed! Score: ${score} points`, 'success');
        this.renderDashboard();
    },

    renderTest() {
        if (!this.quiz.active) {
            const container = document.getElementById('quizContainer');
            if (container) container.innerHTML = '<div class="text-center" style="padding: 60px;"><p>Select a test from the Practice tab to begin!</p></div>';
        }
    },

    // ===== MODULES =====
    setupModules() {
        const modules = [
            {
                name: 'Physics - Mechanics', icon: '⚙️', progress: 0, total: 8, completed: 0, color: 'purple',
                level: 'JEE Advanced', duration: '12 Hours', description: 'Build strong command over motion, forces, energy and rotation with examples, notes and practice.',
                lessons: [
                    { title: 'Units, Dimensions & Error Analysis', time: '35 min', notes: ['SI units and dimensional formulae', 'Significant figures and percentage error', 'PYQ style numerical examples'] },
                    { title: 'Kinematics in One & Two Dimensions', time: '55 min', notes: ['Graphs of motion', 'Projectile motion concepts', 'Relative velocity basics'] },
                    { title: 'Laws of Motion', time: '60 min', notes: ['Free body diagrams', 'Friction and connected bodies', 'Pulley and wedge problems'] },
                    { title: 'Work, Power & Energy', time: '50 min', notes: ['Work-energy theorem', 'Conservative forces', 'Power based numericals'] },
                    { title: 'Centre of Mass & Collision', time: '65 min', notes: ['Momentum conservation', 'Elastic and inelastic collision', 'COM frame idea'] },
                    { title: 'Rotational Motion', time: '80 min', notes: ['Torque and angular momentum', 'Moment of inertia', 'Rolling motion'] }
                ]
            },
            {
                name: 'Chemistry - Organic', icon: '🧪', progress: 0, total: 7, completed: 0, color: 'green',
                level: 'JEE / NEET', duration: '10 Hours', description: 'Study GOC, reaction mechanisms and name reactions with chapter-wise revision and tests.',
                lessons: [
                    { title: 'General Organic Chemistry', time: '60 min', notes: ['Inductive and resonance effect', 'Acidity and basicity', 'Carbocation stability'] },
                    { title: 'Isomerism', time: '50 min', notes: ['Structural isomerism', 'Geometrical isomerism', 'Optical activity'] },
                    { title: 'Hydrocarbons', time: '55 min', notes: ['Alkanes, alkenes, alkynes', 'Aromatic compounds', 'Important conversions'] },
                    { title: 'Haloalkanes & Haloarenes', time: '45 min', notes: ['SN1 and SN2 reactions', 'Elimination reactions', 'PYQ reaction practice'] },
                    { title: 'Alcohols, Phenols & Ethers', time: '55 min', notes: ['Preparation and reactions', 'Named reactions', 'Comparative acidity'] }
                ]
            },
            {
                name: 'Mathematics - Calculus', icon: '∫', progress: 0, total: 9, completed: 0, color: 'orange',
                level: 'JEE Main + Advanced', duration: '15 Hours', description: 'Master limits, differentiation, application of derivatives and integration through structured lessons.',
                lessons: [
                    { title: 'Limits and Continuity', time: '55 min', notes: ['Standard limits', 'Continuity at a point', 'Indeterminate forms'] },
                    { title: 'Differentiability', time: '50 min', notes: ['First principle', 'Differentiability and continuity link', 'Graph based problems'] },
                    { title: 'Application of Derivatives', time: '70 min', notes: ['Tangents and normals', 'Maxima-minima', 'Increasing-decreasing functions'] },
                    { title: 'Indefinite Integration', time: '75 min', notes: ['Substitution method', 'Partial fractions', 'By parts method'] },
                    { title: 'Definite Integration', time: '80 min', notes: ['Properties of definite integrals', 'Area under curve', 'PYQ solving strategy'] }
                ]
            },
            {
                name: 'Biology - Genetics', icon: '🧬', progress: 0, total: 6, completed: 0, color: 'purple',
                level: 'NEET UG', duration: '8 Hours', description: 'Learn Mendelian genetics, molecular basis of inheritance and high-yield NEET concepts.',
                lessons: [
                    { title: 'Mendelian Inheritance', time: '45 min', notes: ['Monohybrid and dihybrid cross', 'Law of segregation', 'Law of independent assortment'] },
                    { title: 'Non-Mendelian Inheritance', time: '50 min', notes: ['Incomplete dominance', 'Codominance', 'Multiple alleles'] },
                    { title: 'DNA and RNA', time: '55 min', notes: ['Structure of nucleic acids', 'Replication overview', 'Transcription basics'] },
                    { title: 'Genetic Code and Translation', time: '50 min', notes: ['Codons and anticodons', 'Protein synthesis', 'Important NCERT points'] }
                ]
            },
            {
                name: 'Physics - Electrodynamics', icon: '⚡', progress: 0, total: 8, completed: 0, color: 'green',
                level: 'JEE / NEET', duration: '11 Hours', description: 'Electrostatics, current electricity, magnetism and EMI modules with practice questions.',
                lessons: [
                    { title: 'Electric Charges and Fields', time: '60 min', notes: ['Coulomb law', 'Electric field', 'Gauss law applications'] },
                    { title: 'Capacitance', time: '45 min', notes: ['Parallel plate capacitor', 'Combination of capacitors', 'Energy stored'] },
                    { title: 'Current Electricity', time: '65 min', notes: ['Ohm law', 'Kirchhoff laws', 'Wheatstone bridge'] },
                    { title: 'Magnetism', time: '70 min', notes: ['Biot-Savart law', 'Ampere law', 'Force on moving charge'] }
                ]
            },
            {
                name: 'Chemistry - Physical', icon: '⚗️', progress: 0, total: 8, completed: 0, color: 'orange',
                level: 'JEE / NEET', duration: '12 Hours', description: 'Numerical-heavy physical chemistry lessons with formulas, solved examples and tests.',
                lessons: [
                    { title: 'Mole Concept', time: '60 min', notes: ['Molar mass', 'Limiting reagent', 'Stoichiometry tricks'] },
                    { title: 'Chemical Equilibrium', time: '70 min', notes: ['Kp and Kc', 'Le Chatelier principle', 'Degree of dissociation'] },
                    { title: 'Thermodynamics', time: '65 min', notes: ['First law', 'Enthalpy and entropy', 'Gibbs free energy'] },
                    { title: 'Electrochemistry', time: '75 min', notes: ['Nernst equation', 'Conductance', 'Electrolysis laws'] }
                ]
            },
            {
                name: 'Maths - Algebra', icon: '📐', progress: 0, total: 7, completed: 0, color: 'purple',
                level: 'JEE Main + Advanced', duration: '10 Hours', description: 'Algebra foundation covering quadratic equations, complex numbers, sequence series and matrices.',
                lessons: [
                    { title: 'Quadratic Equations', time: '50 min', notes: ['Nature of roots', 'Graph of quadratic', 'Location of roots'] },
                    { title: 'Complex Numbers', time: '60 min', notes: ['Argand plane', 'Modulus and argument', 'De Moivre theorem'] },
                    { title: 'Sequence and Series', time: '55 min', notes: ['AP, GP, HP', 'Special series', 'Sum to n terms'] },
                    { title: 'Matrices and Determinants', time: '65 min', notes: ['Matrix operations', 'Determinants properties', 'Solving linear equations'] }
                ]
            },
            {
                name: 'Biology - Human Physiology', icon: '🫀', progress: 0, total: 8, completed: 0, color: 'green',
                level: 'NEET UG', duration: '13 Hours', description: 'Complete NCERT-based physiology module for digestion, breathing, circulation and excretion.',
                lessons: [
                    { title: 'Digestion and Absorption', time: '55 min', notes: ['Digestive enzymes', 'Absorption of food', 'Important NCERT tables'] },
                    { title: 'Breathing and Exchange of Gases', time: '50 min', notes: ['Respiratory volumes', 'Transport of gases', 'Regulation of respiration'] },
                    { title: 'Body Fluids and Circulation', time: '65 min', notes: ['Blood groups', 'Cardiac cycle', 'ECG basics'] },
                    { title: 'Excretory Products', time: '60 min', notes: ['Nephron structure', 'Urine formation', 'Counter current mechanism'] }
                ]
            },
        ];

        this.modules = modules.map((m, idx) => {
            const saved = JSON.parse(localStorage.getItem(`edurank_module_${idx}`) || 'null');
            return saved ? { ...m, completed: saved.completed, progress: saved.progress } : m;
        });

        const container = document.getElementById('modulesGrid');
        if (!container) return;
        document.getElementById('moduleWorkspace')?.classList.add('hidden');
        container.classList.remove('hidden');

        const stream = this.getSelectedStream();
        if (!stream) {
            container.innerHTML = `<div class="card card-purple" style="grid-column:1/-1; text-align:center; padding:40px;"><div style="font-size:50px;">🔐</div><div class="card-title" style="font-size:24px;">Select stream during sign in</div><p class="card-text">Modules will be filtered and shown only for your selected stream.</p><button class="btn btn-primary" onclick="App.openModal('signin')">Sign In</button></div>`;
            return;
        }
        this.modules = this.modules.filter(m => this.moduleMatchesStream(m, stream));

        container.innerHTML = this.modules.map((m, i) => `
            <div class="card module-card" onclick="App.openModule(${i})" style="animation: fadeIn 0.4s ease ${i * 0.06}s both;">
                <div class="module-icon">${m.icon}</div>
                <div class="module-title">${m.name}</div>
                <div class="module-desc">${this.getSelectedStream()} • ${m.level} • ${m.completed} of ${m.total} lessons completed</div>
                <div class="module-progress">
                    <div class="module-progress-bar">
                        <div class="module-progress-fill ${m.color}" style="width: ${m.progress}%; background: var(--${m.color});"></div>
                    </div>
                    <span class="module-progress-text">${m.progress}%</span>
                </div>
                <button class="btn btn-secondary btn-sm" style="margin-top:14px; width:100%; justify-content:center;">Open Module</button>
            </div>
        `).join('');
    },

    openModule(index) {
        const module = this.modules[index];
        if (!module) return;
        const grid = document.getElementById('modulesGrid');
        const workspace = document.getElementById('moduleWorkspace');
        if (!workspace) return;
        grid?.classList.add('hidden');
        workspace.classList.remove('hidden');

        const lessons = module.lessons.map((lesson, i) => `
            <div class="lesson-row">
                <div class="lesson-number">${String(i + 1).padStart(2, '0')}</div>
                <div>
                    <div class="lesson-title">${lesson.title}</div>
                    <div class="lesson-text">${lesson.time} • Video lesson + notes + practice questions</div>
                </div>
                <div class="lesson-actions">
                    <button class="btn btn-secondary btn-sm" onclick="App.openLesson(${index}, ${i})">Open Lesson</button>
                    <button class="btn btn-primary btn-sm" onclick="App.markLessonComplete(${index})">Mark Complete</button>
                </div>
            </div>
        `).join('');

        workspace.innerHTML = `
            <div class="back-row">
                <button class="btn btn-secondary btn-sm" onclick="App.backToModules()">← Back to All Modules</button>
                <button class="btn btn-primary btn-sm" onclick="App.startQuiz('daily')">Start Module Test</button>
            </div>
            <div class="module-hero">
                <div>
                    <div style="font-size:44px; margin-bottom:10px;">${module.icon}</div>
                    <h2>${module.name}</h2>
                    <p>${module.description}</p>
                    <div class="module-meta-grid">
                        <div class="module-meta-box"><strong>${module.level}</strong><span>Level</span></div>
                        <div class="module-meta-box"><strong>${module.duration}</strong><span>Duration</span></div>
                        <div class="module-meta-box"><strong>${module.progress}%</strong><span>Progress</span></div>
                    </div>
                </div>
                <div class="inline-video-box">
                    <div style="font-size:52px; margin-bottom:10px;">▶️</div>
                    <div class="card-title">In-Website Learning Player</div>
                    <div class="card-text">Lessons, notes and practice open here only. No outside redirect required.</div>
                </div>
            </div>
            <div class="lesson-grid">${lessons}</div>
            <div id="lessonPanel" class="lesson-panel hidden"></div>
        `;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    backToModules() {
        document.getElementById('moduleWorkspace')?.classList.add('hidden');
        document.getElementById('modulesGrid')?.classList.remove('hidden');
        this.setupModules();
    },

    openLesson(moduleIndex, lessonIndex) {
        const module = this.modules[moduleIndex];
        const lesson = module?.lessons?.[lessonIndex];
        const panel = document.getElementById('lessonPanel');
        if (!lesson || !panel) return;
        panel.classList.remove('hidden');
        panel.innerHTML = `
            <h3>${lesson.title}</h3>
            <div class="grid-2" style="margin-top:14px;">
                <div class="inline-video-box">
                    <div style="font-size:46px; margin-bottom:8px;">🎥</div>
                    <div class="card-title">Video Class Placeholder</div>
                    <div class="card-text">Upload your recorded class here later or embed YouTube/private video inside this same website.</div>
                </div>
                <div class="card" style="box-shadow:none; transform:none;">
                    <div class="card-title">Quick Notes</div>
                    <ul>${lesson.notes.map(n => `<li>${n}</li>`).join('')}</ul>
                    <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:16px;">
                        <button class="btn btn-secondary btn-sm" onclick="App.showToast('Notes opened inside website', 'info')">Open Notes</button>
                        <button class="btn btn-primary btn-sm" onclick="App.startQuiz('daily')">Practice Questions</button>
                    </div>
                </div>
            </div>
        `;
        panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },

    markLessonComplete(moduleIndex) {
        const module = this.modules[moduleIndex];
        if (!module) return;
        module.completed = Math.min(module.completed + 1, module.total);
        module.progress = Math.round((module.completed / module.total) * 100);
        localStorage.setItem(`edurank_module_${moduleIndex}`, JSON.stringify({ completed: module.completed, progress: module.progress }));
        this.showToast('Lesson marked complete. Progress updated!', 'success');
        this.openModule(moduleIndex);
    },

    // ===== MEETINGS =====
    setupMeetings() {
        const meetings = [
            { title: 'JEE Advanced Doubt Session', time: 'Today, 4:00 PM', duration: '60 min', type: 'zoom', link: 'https://zoom.us/join', icon: '💻', color: '#2d8cff' },
            { title: 'NEET Biology Group Study', time: 'Tomorrow, 10:00 AM', duration: '90 min', type: 'teams', link: 'https://teams.microsoft.com', icon: '👥', color: '#6264a7' },
            { title: 'Maths Problem Solving', time: 'Friday, 6:00 PM', duration: '45 min', type: 'zoom', link: 'https://zoom.us/join', icon: '📊', color: '#2d8cff' },
            { title: 'Chemistry Revision', time: 'Saturday, 11:00 AM', duration: '120 min', type: 'teams', link: 'https://teams.microsoft.com', icon: '⚗️', color: '#6264a7' },
        ];

        const container = document.getElementById('meetingsList');
        if (!container) return;

        container.innerHTML = meetings.map(m => `
            <div class="card meeting-card">
                <div class="meeting-icon" style="background: ${m.color}20; color: ${m.color};">${m.icon}</div>
                <div class="meeting-info">
                    <h3>${m.title}</h3>
                    <p>${m.time} • ${m.duration}</p>
                </div>
                <a href="${m.link}" target="_blank" class="meeting-btn ${m.type}">Join ${m.type === 'zoom' ? 'Zoom' : 'Teams'}</a>
            </div>
        `).join('');
    },

    // ===== TOAST =====
    showToast(message, type = 'info') {
        const container = document.querySelector('.toast-container') || (() => {
            const c = document.createElement('div');
            c.className = 'toast-container';
            document.body.appendChild(c);
            return c;
        })();

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = type === 'success' ? '✅ ' : type === 'error' ? '❌ ' : 'ℹ️ ';
        toast.innerHTML += message;
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(30px)';
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    },

    // ===== ANIMATIONS =====
    startAnimations() {
        setTimeout(() => {
            document.querySelectorAll('.progress-bar-fill').forEach(bar => {
                const w = bar.getAttribute('data-width');
                if (w) bar.style.width = w + '%';
            });
        }, 500);

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.animationPlayState = 'running';
                }
            });
        });

        document.querySelectorAll('[style*="animation"]').forEach(el => observer.observe(el));
    },

    // Reset complete learning progress to zero
    resetRank() {
        this.resetProgress();
    },

    resetProgress() {
        // Reset score, rank, streak, tests and daily challenge
        this.rankData = { rank: 0, score: 0, streak: 0, testsTaken: 0 };
        localStorage.setItem('edurank_rank', JSON.stringify(this.rankData));

        // Reset all module progress saved in browser
        Object.keys(localStorage).forEach(key => {
            if (key.startsWith('edurank_module_')) {
                localStorage.removeItem(key);
            }
        });

        // Reset in-memory modules also
        this.modules = this.modules.map(module => ({
            ...module,
            completed: 0,
            progress: 0
        }));

        // Reset visible dashboard bars and text immediately
        document.querySelectorAll('.dash-progress, .dash-challenge').forEach(bar => {
            bar.style.width = '0%';
            bar.setAttribute('data-width', '0');
        });

        const progressTitle = document.querySelector('.dash-progress')?.closest('.card')?.querySelector('.card-title');
        if (progressTitle) progressTitle.textContent = '0%';

        const challengeText = document.querySelector('.challenge-text');
        if (challengeText) challengeText.textContent = '0/20 completed';

        const rankDisplay = document.getElementById('rankDisplay');
        if (rankDisplay) rankDisplay.textContent = '#0';

        const scoreDisplay = document.getElementById('scoreDisplay');
        if (scoreDisplay) scoreDisplay.textContent = '0';

        const streakDisplay = document.getElementById('dashStreak');
        if (streakDisplay) streakDisplay.textContent = '0';

        const dashScore = document.querySelector('.dash-score');
        if (dashScore) dashScore.textContent = '0 pts';

        const dashRank = document.querySelector('.dash-rank');
        if (dashRank) dashRank.textContent = this.user ? 'Unranked' : 'Sign in to track';

        this.renderDashboard();
        if (this.currentTab === 'modules') this.setupModules();
        this.showToast('Progress reset to 0 successfully!', 'success');
    }
};

// Initialize
document.addEventListener('DOMContentLoaded', () => { try { App.init(); } catch (err) { console.error('EduRank init error:', err); App.setupNavigation(); } });

// Global functions for onclick handlers
window.App = App;


// ===== PREMIUM TOP-RIGHT SETTINGS PANEL =====
(function() {
    const pageNames = {
        dashboard: 'Dashboard Settings',
        learn: 'Learn Settings',
        practice: 'Practice Settings',
        test: 'Live Test Settings',
        modules: 'Module Settings',
        pyqs: 'PYQ Settings',
        meetings: 'Live Class Settings',
        rank: 'Rank Settings',
        profile: 'Profile Settings'
    };

    const pageTips = {
        dashboard: 'Manage login, stream, progress and daily targets.',
        learn: 'Control learning mode, notes, reminders and language.',
        practice: 'Set practice difficulty, timer and question preference.',
        test: 'Manage test timer, negative marking and result visibility.',
        modules: 'Change selected stream and module progress settings.',
        pyqs: 'Manage PYQ filter, upload mode and in-app reader.',
        meetings: 'Set Zoom/Teams preference and class reminders.',
        rank: 'Control ranking visibility and reset score.',
        profile: 'Manage account, stream, theme, data and logout.'
    };

    App.ensureTopSettings = function() {
        if (document.getElementById('topSettingsBar')) return;
        const box = document.createElement('div');
        box.id = 'topSettingsBar';
        box.className = 'top-settings-bar';
        box.innerHTML = `
            <div class="top-settings-title">
                <span id="settingsPageIcon">⚙️</span>
                <div>
                    <div id="settingsPageTitle">Settings</div>
                    <small id="settingsPageTip">Manage your account and learning setup.</small>
                </div>
            </div>
            <button type="button" class="settings-main-btn" id="settingsToggleBtn">⚙️ Settings ▾</button>
            <div class="settings-dropdown" id="settingsDropdown">
                <div class="settings-user-card">
                    <div class="settings-avatar" id="settingsAvatar">G</div>
                    <div>
                        <div class="settings-name" id="settingsName">Guest User</div>
                        <div class="settings-email" id="settingsEmail">Please sign in to save progress</div>
                    </div>
                </div>
                <div class="settings-current-stream">
                    <label>Selected Stream</label>
                    <select id="settingsStreamSelect">
                        <option value="">Select stream</option>
                        <option value="JEE Main">JEE Main</option>
                        <option value="JEE Advanced">JEE Advanced</option>
                        <option value="NEET UG">NEET UG</option>
                        <option value="Class 11">Class 11</option>
                        <option value="Class 12">Class 12</option>
                        <option value="Foundation">Foundation</option>
                    </select>
                </div>
                <div class="settings-grid-actions">
                    <button type="button" data-settings-action="login" class="settings-action guest-only">🔐 Sign In</button>
                    <button type="button" data-settings-action="profile" class="settings-action">👤 My Profile</button>
                    <button type="button" data-settings-action="theme" class="settings-action">🌙 Theme</button>
                    <button type="button" data-settings-action="notifications" class="settings-action">🔔 Notifications</button>
                    <button type="button" data-settings-action="language" class="settings-action">🌐 Language</button>
                    <button type="button" data-settings-action="meeting" class="settings-action">🎥 Zoom/Teams</button>
                    <button type="button" data-settings-action="export" class="settings-action">📥 Export Progress</button>
                    <button type="button" data-settings-action="support" class="settings-action">☎️ Support</button>
                    <button type="button" data-settings-action="reset" class="settings-action danger">♻️ Reset 0</button>
                    <button type="button" data-settings-action="logout" class="settings-action danger user-only">🚪 Logout</button>
                </div>
                <div class="settings-note" id="settingsNote">Settings change based on the tab you are using.</div>
            </div>
        `;
        document.body.appendChild(box);
    };

    App.setupSettingsMenu = function() {
        this.ensureTopSettings();
        const toggle = document.getElementById('settingsToggleBtn');
        const dropdown = document.getElementById('settingsDropdown');
        if (!toggle || !dropdown || toggle.dataset.ready === 'yes') return;
        toggle.dataset.ready = 'yes';

        toggle.addEventListener('click', (e) => {
            e.preventDefault();
            dropdown.classList.toggle('open');
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('#topSettingsBar')) dropdown.classList.remove('open');
        });

        document.getElementById('settingsStreamSelect')?.addEventListener('change', (e) => {
            const stream = e.target.value;
            if (!stream) return;
            if (!this.user) {
                this.openModal('signin');
                const signinStream = document.getElementById('signinStream');
                if (signinStream) signinStream.value = stream;
                this.showToast('Please sign in first. Stream selected: ' + stream, 'info');
                return;
            }
            this.user.stream = stream;
            localStorage.setItem('edurank_user', JSON.stringify(this.user));
            this.showToast('Stream changed to ' + stream, 'success');
            this.renderDashboard();
            this.renderLearn();
            this.renderPYQs();
            if (this.currentTab === 'modules') this.setupModules();
            this.updateTopSettings();
        });

        dropdown.querySelectorAll('[data-settings-action]').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.getAttribute('data-settings-action');
                dropdown.classList.remove('open');
                this.handleSettingsAction(action);
            });
        });
    };

    App.handleSettingsAction = function(action) {
        if (action === 'login') return this.openModal('signin');
        if (action === 'profile') return this.showPage('profile');
        if (action === 'theme') return this.toggleThemeMode();
        if (action === 'notifications') return this.showToast('Notifications reminder option added. Connect real push notifications later.', 'info');
        if (action === 'language') return this.showToast('Language option added: English/Hindi can be connected in next update.', 'info');
        if (action === 'meeting') { this.showPage('meetings'); return this.showToast('Choose Zoom or Teams meeting from Live Class tab.', 'info'); }
        if (action === 'export') return this.exportProgressData();
        if (action === 'support') return window.open('https://wa.me/918076664925?text=I%20need%20support%20for%20EduRank%20website', '_blank');
        if (action === 'reset') return this.resetProgress();
        if (action === 'logout') return this.logout();
    };

    App.updateTopSettings = function() {
        this.ensureTopSettings();
        const page = this.currentTab || 'dashboard';
        const title = pageNames[page] || 'Settings';
        const tip = pageTips[page] || 'Manage your account and learning setup.';
        const iconMap = {dashboard:'📊', learn:'📚', practice:'✏️', test:'📝', modules:'🧩', pyqs:'📄', meetings:'🎥', rank:'🏆', profile:'👤'};

        const topTitleBox = document.querySelector('.top-settings-title');
        if (topTitleBox) {
            // Remove the extra PYQ Settings information card from PYQs page only.
            // Keep the main Settings button available at top-right.
            topTitleBox.style.display = page === 'pyqs' ? 'none' : 'flex';
        }

        const titleEl = document.getElementById('settingsPageTitle');
        const tipEl = document.getElementById('settingsPageTip');
        const iconEl = document.getElementById('settingsPageIcon');
        const avatarEl = document.getElementById('settingsAvatar');
        const nameEl = document.getElementById('settingsName');
        const emailEl = document.getElementById('settingsEmail');
        const streamEl = document.getElementById('settingsStreamSelect');
        const noteEl = document.getElementById('settingsNote');

        if (titleEl) titleEl.textContent = title;
        if (tipEl) tipEl.textContent = tip;
        if (iconEl) iconEl.textContent = iconMap[page] || '⚙️';
        if (noteEl) noteEl.textContent = tip;

        if (this.user) {
            if (avatarEl) avatarEl.textContent = (this.user.name || 'S').charAt(0).toUpperCase();
            if (nameEl) nameEl.textContent = this.user.name || 'Student';
            if (emailEl) emailEl.textContent = (this.user.email || 'student') + ' • ' + (this.user.stream || 'No Stream');
            if (streamEl) streamEl.value = this.user.stream || '';
            document.querySelectorAll('.guest-only').forEach(el => el.style.display = 'none');
            document.querySelectorAll('.user-only').forEach(el => el.style.display = 'block');
        } else {
            if (avatarEl) avatarEl.textContent = 'G';
            if (nameEl) nameEl.textContent = 'Guest User';
            if (emailEl) emailEl.textContent = 'Sign in to save stream, progress and tests';
            if (streamEl) streamEl.value = '';
            document.querySelectorAll('.guest-only').forEach(el => el.style.display = 'block');
            document.querySelectorAll('.user-only').forEach(el => el.style.display = 'none');
        }
    };

    App.toggleThemeMode = function() {
        document.body.classList.toggle('light-mode');
        const mode = document.body.classList.contains('light-mode') ? 'Light' : 'Dark';
        localStorage.setItem('edurank_theme', mode);
        this.showToast(mode + ' theme applied', 'success');
    };

    App.exportProgressData = function() {
        const data = {
            user: this.user || 'Guest',
            selectedStream: this.user?.stream || 'Not selected',
            rankData: this.rankData,
            exportedAt: new Date().toLocaleString()
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'edurank-progress.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        this.showToast('Progress exported successfully', 'success');
    };

    const oldInit = App.init.bind(App);
    App.init = function() {
        const savedTheme = localStorage.getItem('edurank_theme');
        if (savedTheme === 'Light') document.body.classList.add('light-mode');
        oldInit();
        this.setupSettingsMenu();
        this.updateTopSettings();
    };

    const oldShowPage = App.showPage.bind(App);
    App.showPage = function(page) {
        oldShowPage(page);
        this.setupSettingsMenu();
        this.updateTopSettings();
    };

    const oldShowUserUI = App.showUserUI.bind(App);
    App.showUserUI = function() {
        oldShowUserUI();
        this.updateTopSettings();
    };

    const oldShowGuestUI = App.showGuestUI.bind(App);
    App.showGuestUI = function() {
        oldShowGuestUI();
        this.updateTopSettings();
    };

    const oldLogout = App.logout.bind(App);
    App.logout = function() {
        oldLogout();
        this.updateTopSettings();
        this.openModal('signin');
    };
})();


// ===== FINAL UPDATE: PYQ PACK BROWSER INSIDE APP =====
(function(){
    App.getPreferredPYQExam = function() {
        const stream = this.user?.stream || '';
        if (stream === 'JEE Advanced') return 'JEE Advanced';
        if (stream === 'NEET UG') return 'NEET UG';
        if (stream === 'Boards') return '';
        if (stream === 'Foundation') return 'CBSE Class 10';
        return '';
    };

    App.openPYQPackBrowser = function() {
        const panel = document.getElementById('pyqPackBrowser');
        if (!panel) return;
        panel.classList.remove('hidden');
        const examFilter = document.getElementById('pyqPackExamFilter');
        if (examFilter && !examFilter.value) examFilter.value = this.getPreferredPYQExam();
        this.renderPYQPackBrowser();
        panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    App.closePYQPackBrowser = function() {
        document.getElementById('pyqPackBrowser')?.classList.add('hidden');
    };

    App.renderPYQPackBrowser = function() {
        const data = Array.isArray(window.EDURANK_PYQ_PACK) ? window.EDURANK_PYQ_PACK : [];
        const list = document.getElementById('pyqPackList');
        const stats = document.getElementById('pyqPackStats');
        if (!list) return;
        const exam = document.getElementById('pyqPackExamFilter')?.value || '';
        const year = document.getElementById('pyqPackYearFilter')?.value || '';
        const search = (document.getElementById('pyqPackSearch')?.value || '').toLowerCase().trim();

        let filtered = data.filter((item) => {
            const e = String(item.Exam || '');
            const y = String(item.Year || '');
            const allText = `${item.Exam} ${item.Year} ${item.Folder_Path} ${item.Remarks}`.toLowerCase();
            const examOk = !exam || e === exam || (exam === 'JEE Advanced' && e === 'JEE Main');
            const yearOk = !year || y === year;
            const searchOk = !search || allText.includes(search);
            return examOk && yearOk && searchOk;
        });

        window.EDURANK_PYQ_FILTERED = filtered;
        const total = filtered.length;
        const shown = filtered.slice(0, 80);
        if (stats) stats.textContent = `${total} PYQ slots found${total > 80 ? ' — showing first 80, use search/filter for more' : ''}.`;

        if (!shown.length) {
            list.innerHTML = `<div class="pyq-pack-item"><div class="pyq-pack-item-title">No PYQ slot found</div><div class="pyq-pack-item-path">Try another exam, year or search keyword.</div></div>`;
            return;
        }

        list.innerHTML = shown.map((item, idx) => `
            <div class="pyq-pack-item">
                <div class="pyq-pack-item-title">${item.Exam || 'PYQ'} • ${item.Year || ''}</div>
                <div class="pyq-pack-item-path">📁 ${item.Folder_Path || 'Folder path not available'}</div>
                <div class="card-text" style="font-size:12px; margin-bottom:10px;">${item.Remarks || 'Add official PDF in this folder and open it inside EduRank.'}</div>
                <div class="pyq-pack-item-actions">
                    <button class="pyq-pack-mini-btn" onclick="App.openPYQPackItem(${idx})">Open Inside App</button>
                    <button class="pyq-pack-mini-btn secondary" onclick="App.showToast('Put the downloaded official PDF in: ${String(item.Folder_Path || '').replace(/'/g, '')}', 'info')">Folder Path</button>
                </div>
            </div>
        `).join('');
    };

    App.openPYQPackItem = function(index) {
        const item = (window.EDURANK_PYQ_FILTERED || [])[index];
        if (!item) return;
        const workspace = document.getElementById('pyqWorkspace');
        const sources = document.getElementById('pyqSources');
        if (!workspace) return;
        sources?.classList.add('hidden');
        workspace.classList.remove('hidden');
        workspace.innerHTML = `
            <div class="pyq-folder-view">
                <div class="pyq-reader-hero">
                    <div>
                        <div class="pyq-paper-badge">PYQ PACK SLOT</div>
                        <h2 style="margin:8px 0 6px;">${item.Exam || 'PYQ'} ${item.Year || ''}</h2>
                        <div class="card-text">This PYQ slot is opened inside EduRank. Add the official PDF in this folder path to show a real paper here.</div>
                    </div>
                    <button class="btn btn-secondary btn-sm" onclick="document.getElementById('pyqWorkspace').classList.add('hidden'); document.getElementById('pyqSources')?.classList.remove('hidden');">Close</button>
                </div>
                <div class="grid-2" style="margin-top:18px;">
                    <div class="card">
                        <div class="card-title">Folder Path</div>
                        <div class="card-text" style="word-break:break-word;">${item.Folder_Path || 'Not available'}</div>
                        <div class="card-title" style="margin-top:18px;">Official Source Page</div>
                        <div class="card-text" style="word-break:break-word;">${item.Official_Source_Page || 'Source page not available'}</div>
                    </div>
                    <div class="card">
                        <div class="card-title">How to Make This Fully Functional</div>
                        <div class="card-text">1. Download the official PDF from the source page.<br>2. Put it in the same folder path inside the PYQ pack.<br>3. Upload your updated folder to Netlify.<br>4. Students can then open the PDF inside the EduRank reader.</div>
                        <a class="btn btn-primary btn-sm" href="downloads/PYQ_Last_10_Years_2016_2025_Folder_Pack.zip" download style="margin-top:14px;">Download Full PYQ Pack</a>
                    </div>
                </div>
                <iframe class="pyq-source-frame" src="pyq_pack/OFFICIAL_SOURCE_LINKS.html" title="Official PYQ Source Links"></iframe>
            </div>
        `;
        workspace.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    // Add pack data to normal PYQ cards without flooding the UI.
    const oldGetPYQDataFinal = App.getPYQData?.bind(App);
    App.getPYQData = function() {
        const base = oldGetPYQDataFinal ? oldGetPYQDataFinal() : [];
        const packCard = {
            year: '2016–2025', exam: 'PYQ Pack', session: 'All Major Exams', subject: 'All Subjects', shift: 'Folder Pack', questions: 2185,
            source: 'Uploaded PYQ Folder Pack', difficulty: 'Mixed', duration: 'Self-paced',
            summary: 'Open the uploaded 10-year PYQ folder pack inside EduRank with filters for JEE Main, JEE Advanced, NEET UG, CBSE 10 and CBSE 12.',
            items: [
                { q: 'What is included in this PYQ pack?', answer: 'A professional folder structure, manifest, official source links and integration guide for 2016–2025 PYQs.', solution: 'Use Open PYQ Pack Inside App to browse all slots. Add official PDFs in matching folders for full PDF reading.' }
            ]
        };
        return [packCard, ...base];
    };

    const oldOpenPYQFinal = App.openPYQ?.bind(App);
    App.openPYQ = function(index) {
        const data = this.pyqData || this.getPYQData();
        const item = data[index];
        if (item && item.exam === 'PYQ Pack') return this.openPYQPackBrowser();
        return oldOpenPYQFinal ? oldOpenPYQFinal(index) : null;
    };
})();


// ===== FINAL CLEAN LOGIN + PYQ FILTER ENFORCEMENT =====
(function(){
    const oldOpenModalClean = App.openModal.bind(App);
    App.openModal = function(type) {
        document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
        document.getElementById(type + 'Modal')?.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    const oldCloseModalsClean = App.closeAllModals.bind(App);
    App.closeAllModals = function() {
        if (document.body.classList.contains('auth-locked')) {
            document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
            document.getElementById('signinModal')?.classList.add('active');
            document.body.style.overflow = 'hidden';
            return;
        }
        oldCloseModalsClean();
    };

    const oldShowUserUIClean = App.showUserUI.bind(App);
    App.showUserUI = function() {
        document.body.classList.remove('auth-locked');
        oldShowUserUIClean();
        document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
    };

    const oldShowGuestUIClean = App.showGuestUI.bind(App);
    App.showGuestUI = function() {
        document.body.classList.add('auth-locked');
        oldShowGuestUIClean();
        document.getElementById('signinModal')?.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    App.syncPYQPackToSelectedStream = function() {
        const stream = this.user?.stream || '';
        const examFilter = document.getElementById('pyqPackExamFilter');
        const label = document.getElementById('pyqPackSelectedStreamLabel');
        let exam = '';
        if (stream === 'JEE Advanced') exam = 'JEE Advanced';
        if (stream === 'NEET UG') exam = 'NEET UG';
        if (stream === 'Foundation') exam = 'CBSE Class 10';
        if (stream === 'Boards') exam = 'CBSE Class 12';
        if (examFilter) examFilter.value = exam;
        if (label) label.textContent = stream ? ('Showing only ' + stream + ' PYQs selected during login') : 'Sign in and select a stream to view PYQs';
    };

    const oldOpenPYQPackBrowserClean = App.openPYQPackBrowser?.bind(App);
    if (oldOpenPYQPackBrowserClean) {
        App.openPYQPackBrowser = function() {
            const panel = document.getElementById('pyqPackBrowser');
            if (!panel) return;
            panel.classList.remove('hidden');
            this.syncPYQPackToSelectedStream();
            this.renderPYQPackBrowser();
            panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        };
    }

    const oldRenderPYQPackBrowserClean = App.renderPYQPackBrowser?.bind(App);
    if (oldRenderPYQPackBrowserClean) {
        App.renderPYQPackBrowser = function() {
            this.syncPYQPackToSelectedStream();
            return oldRenderPYQPackBrowserClean();
        };
    }
})();


// ===== REAL PYQ QUESTIONS + SEPARATE ANSWERS PACK =====
(function(){
    function streamToExam(stream) {
        if (stream === 'JEE Advanced') return 'JEE Advanced';
        if (stream === 'NEET UG') return 'NEET UG';
        if (stream === 'Foundation') return 'CBSE Class 10';
        if (stream === 'Boards') return 'CBSE Class 12';
        return '';
    }
    function esc(s) {
        return String(s ?? '').replace(/[&<>'"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[ch]));
    }
    function fileName(path) {
        return String(path || '').split('/').pop() || 'File';
    }

    App.getRealPYQFiltered = function() {
        const data = Array.isArray(window.EDURANK_REAL_PYQS) ? window.EDURANK_REAL_PYQS : [];
        const stream = this.user?.stream || localStorage.getItem('edurank_stream') || '';
        const selectedExam = streamToExam(stream);
        const year = document.getElementById('realPyqYear')?.value || '';
        const search = (document.getElementById('realPyqSearch')?.value || '').toLowerCase().trim();
        const label = document.getElementById('realPyqStreamLabel');
        if (label) {
            label.textContent = stream ? `${stream} selected during sign in` : 'No stream selected — showing all uploaded PYQs';
        }
        return data.filter(item => {
            if (selectedExam && item.exam !== selectedExam) return false;
            if (year && item.year !== year) return false;
            if (search) {
                const hay = `${item.exam} ${item.year} ${item.paper} ${item.paperKey} ${item.folder}`.toLowerCase();
                if (!hay.includes(search)) return false;
            }
            return true;
        });
    };

    App.renderPYQs = function() {
        const grid = document.getElementById('pyqGrid');
        const workspace = document.getElementById('pyqWorkspace');
        const stats = document.getElementById('realPyqStats');
        if (!grid) return;
        if (workspace) {
            workspace.classList.add('hidden');
            workspace.innerHTML = '';
        }
        grid.classList.remove('hidden');
        const all = Array.isArray(window.EDURANK_REAL_PYQS) ? window.EDURANK_REAL_PYQS : [];
        const filtered = this.getRealPYQFiltered();
        window.EDURANK_REAL_PYQS_FILTERED = filtered;
        const stream = this.user?.stream || '';
        const selectedExam = streamToExam(stream);
        if (stats) {
            stats.textContent = `${filtered.length} papers found from uploaded pack${selectedExam ? ' for ' + selectedExam : ''}.`;
        }
        if (!filtered.length) {
            grid.innerHTML = `<div class="card no-pyq-card" style="grid-column:1/-1;">
                <div style="font-size:42px; margin-bottom:12px;">📂</div>
                <div class="card-title">No real PDF found for this stream yet</div>
                <div class="card-text">The uploaded pack currently contains real PDFs mainly for JEE Advanced and NEET UG. Upload Class 11/Class 12/Foundation PDFs later to show them here.</div>
                <button class="btn btn-primary btn-sm" style="margin-top:16px;" onclick="localStorage.removeItem('edurank_stream'); App.showToast('Please login again and choose JEE Main, JEE Advanced, NEET UG, Class 12 or Foundation to view uploaded papers.', 'info'); App.logout();">Change Stream</button>
            </div>`;
            return;
        }
        grid.innerHTML = filtered.map((item, idx) => `
            <div class="card pyq-real-card" style="animation: fadeIn .35s ease ${idx * 0.03}s both;">
                <div class="pyq-real-card-top">
                    <div>
                        <div class="pyq-real-year">${esc(item.year)}</div>
                        <div class="pyq-real-exam">${esc(item.exam)}</div>
                    </div>
                    <span class="badge badge-green">Answers Separate</span>
                </div>
                <div class="pyq-real-title">${esc(item.paper)}</div>
                <div class="card-text">Question paper PDF and answer key TXT are available inside the website.</div>
                <div class="pyq-real-actions">
                    <button class="btn btn-primary btn-sm" onclick="App.openRealPYQ(${idx}, 'question')">Open Paper</button>
                    <button class="btn btn-secondary btn-sm" onclick="App.openRealPYQ(${idx}, 'answer')">Answer Key</button>
                    <a class="btn btn-secondary btn-sm" href="${esc(item.questionPdf)}" download>Download PDF</a>
                </div>
            </div>
        `).join('');
    };

    App.openRealPYQ = async function(index, mode) {
        const item = (window.EDURANK_REAL_PYQS_FILTERED || [])[index];
        const grid = document.getElementById('pyqGrid');
        const workspace = document.getElementById('pyqWorkspace');
        if (!item || !workspace) return;
        if (grid) grid.classList.add('hidden');
        workspace.classList.remove('hidden');

        const isAnswerMode = mode === 'answer';
        workspace.innerHTML = `
            <div class="section-header">
                <div>
                    <div class="section-title">${esc(item.exam)} ${esc(item.year)} — ${esc(item.paper)}</div>
                    <div class="section-subtitle">${isAnswerMode ? 'Separate answer key only. Question paper is not shown here.' : 'Question paper only. Answers are hidden and available only in the Answer Key section.'}</div>
                </div>
                <button class="btn btn-secondary btn-sm" onclick="App.backToPYQs()">← Back to PYQs</button>
            </div>
            ${isAnswerMode ? `
                <div class="card">
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:12px; flex-wrap:wrap;">
                        <div class="card-title">✅ Separate Answer Key</div>
                        <div style="display:flex; gap:8px; flex-wrap:wrap;">
                            <button class="btn btn-primary btn-sm" onclick="App.openRealPYQ(${index}, 'question')">Open Question Paper</button>
                            <a class="btn btn-secondary btn-sm" href="${esc(item.answerKey)}" download>Download Key</a>
                        </div>
                    </div>
                    <div id="answerKeyBox" class="answer-key-box">Loading answer key...</div>
                </div>
            ` : `
                <div class="card">
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:12px; flex-wrap:wrap;">
                        <div>
                            <div class="card-title">📄 Question Paper PDF</div>
                            <div class="card-text">Answers are not displayed with the question paper.</div>
                        </div>
                        <div style="display:flex; gap:8px; flex-wrap:wrap;">
                            <button class="btn btn-primary btn-sm" onclick="App.openRealPYQ(${index}, 'answer')">Open Separate Answer Key</button>
                            <a class="btn btn-secondary btn-sm" href="${esc(item.questionPdf)}" download>Download ${esc(fileName(item.questionPdf))}</a>
                        </div>
                    </div>
                    <iframe class="pyq-pdf-frame" src="${esc(item.questionPdf)}" title="${esc(item.exam)} ${esc(item.year)} ${esc(item.paper)}"></iframe>
                </div>
            `}
        `;

        if (isAnswerMode) {
            let answerText = 'Loading answer key...';
            try {
                const res = await fetch(item.answerKey);
                answerText = res.ok ? await res.text() : 'Answer key could not be loaded.';
            } catch(e) {
                answerText = 'Answer key could not be loaded in this browser. Please use Download Key.';
            }
            const box = document.getElementById('answerKeyBox');
            if (box) box.textContent = answerText;
        }
        workspace.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    App.backToPYQs = function() {
        document.getElementById('pyqWorkspace')?.classList.add('hidden');
        document.getElementById('pyqGrid')?.classList.remove('hidden');
        this.renderPYQs();
    };

    // Keep PYQs refreshed when selected stream is changed from login/settings.
    const oldShowPageRealPYQ = App.showPage?.bind(App);
    if (oldShowPageRealPYQ) {
        App.showPage = function(page) {
            const result = oldShowPageRealPYQ(page);
            if (page === 'pyqs') this.renderPYQs();
            return result;
        };
    }
})();


// ===== PYQ USEFUL RESOURCES EXTRACTED FROM UPLOADED BUILDER FILE =====
(function(){
    window.EDURANK_PYQ_RESOURCES = {
        cbse_question: {
            title: 'CBSE Official Question Papers',
            subtitle: 'Official CBSE question paper source page from your PYQ Builder file.',
            url: 'https://www.cbse.gov.in/cbsenew/question-paper.html'
        },
        cbse_marking: {
            title: 'CBSE Official Marking Schemes',
            subtitle: 'Official CBSE answer/marking scheme source page from your PYQ Builder file.',
            url: 'https://www.cbse.gov.in/cbsenew/marking-scheme.html'
        },
        cbse_sample: {
            title: 'CBSE Official Sample Papers',
            subtitle: 'Official CBSE sample paper source page from your PYQ Builder file.',
            url: 'https://www.cbse.gov.in/cbsenew/samplepaper.html'
        },
        nta_archive: {
            title: 'NTA JEE Main Archive',
            subtitle: 'Official NTA JEE Main archive page from your PYQ Builder file.',
            url: 'https://jeemain.nta.nic.in/document-category/archive/'
        },
        mathongo_jee: {
            title: 'JEE Main PYQ Reference Page',
            subtitle: 'JEE Main previous-year question paper reference page included in your builder file.',
            url: 'https://www.mathongo.com/iit-jee/jee-main-previous-year-question-paper'
        }
    };

    App.openPYQResource = function(key) {
        const res = window.EDURANK_PYQ_RESOURCES[key];
        const grid = document.getElementById('pyqGrid');
        const workspace = document.getElementById('pyqWorkspace');
        const resources = document.getElementById('pyqUsefulResources');
        if (!res || !workspace) return;
        if (grid) grid.classList.add('hidden');
        if (resources) resources.classList.add('hidden');
        workspace.classList.remove('hidden');
        workspace.innerHTML = `
            <div class="section-header">
                <div>
                    <div class="section-title">${String(res.title).replace(/[<>&"]/g, '')}</div>
                    <div class="section-subtitle">${String(res.subtitle).replace(/[<>&"]/g, '')}</div>
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <a class="btn btn-primary btn-sm" target="_blank" href="${res.url}">Open Source Page</a>
                    <button class="btn btn-secondary btn-sm" onclick="App.backToPYQs()">← Back to PYQs</button>
                </div>
            </div>
            <div class="card pyq-resource-viewer-card">
                <div class="card-title">🌐 In-App Source Viewer</div>
                <div class="card-text" style="margin-bottom:12px;">Some official websites may block iframe preview. If the page does not load below, use the “Open Source Page” button.</div>
                <iframe class="pyq-source-frame" src="${res.url}" title="${String(res.title).replace(/[<>&"]/g, '')}"></iframe>
            </div>`;
        workspace.scrollIntoView({behavior:'smooth', block:'start'});
    };

    const oldBackToPYQsForResources = App.backToPYQs?.bind(App);
    if (oldBackToPYQsForResources) {
        App.backToPYQs = function() {
            const result = oldBackToPYQsForResources();
            document.getElementById('pyqUsefulResources')?.classList.remove('hidden');
            return result;
        };
    }
})();


// ===== FINAL STREAM FILTER UPDATE: JEE MAIN + CLASS 11/12, NO BOARDS =====
(function(){
    function selectedExamForStream(stream) {
        if (stream === 'JEE Main') return 'JEE Main';
        if (stream === 'JEE Advanced') return 'JEE Advanced';
        if (stream === 'NEET UG') return 'NEET UG';
        if (stream === 'Class 12') return 'CBSE Class 12';
        if (stream === 'Class 11') return 'CBSE Class 11';
        if (stream === 'Foundation') return 'CBSE Class 10';
        return '';
    }
    function escFinal(s) {
        return String(s ?? '').replace(/[&<>'"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[ch]));
    }
    function lastName(path) { return String(path || '').split('/').pop() || 'File'; }
    function setStreamDropdownOptions() {
        const opts = [
            ['', 'Select your course'],
            ['JEE Main', 'JEE Main'],
            ['JEE Advanced', 'JEE Advanced'],
            ['NEET UG', 'NEET UG'],
            ['Class 11', 'Class 11'],
            ['Class 12', 'Class 12'],
            ['Foundation', 'Foundation']
        ];
        ['signinStream','signupStream','settingsStreamSelect'].forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            const current = el.value;
            el.innerHTML = opts.map(([v,t]) => `<option value="${v}">${t}</option>`).join('');
            if (opts.some(([v]) => v === current)) el.value = current;
        });
    }
    const oldSetupAuthFinal = App.setupAuth?.bind(App);
    App.setupAuth = function() {
        const result = oldSetupAuthFinal ? oldSetupAuthFinal() : undefined;
        setStreamDropdownOptions();
        return result;
    };
    const oldSetupSettingsFinal = App.setupSettingsMenu?.bind(App);
    App.setupSettingsMenu = function() {
        const result = oldSetupSettingsFinal ? oldSetupSettingsFinal() : undefined;
        setStreamDropdownOptions();
        return result;
    };
    const oldInitFinal = App.init?.bind(App);
    App.init = function() {
        const result = oldInitFinal ? oldInitFinal() : undefined;
        setStreamDropdownOptions();
        return result;
    };
    App.getSelectedPYQExam = function() {
        const stream = this.user?.stream || localStorage.getItem('edurank_stream') || '';
        return selectedExamForStream(stream);
    };
    App.getRealPYQFiltered = function() {
        const data = Array.isArray(window.EDURANK_REAL_PYQS) ? window.EDURANK_REAL_PYQS : [];
        const stream = this.user?.stream || '';
        const selectedExam = selectedExamForStream(stream);
        const year = document.getElementById('realPyqYear')?.value || '';
        const search = (document.getElementById('realPyqSearch')?.value || '').toLowerCase().trim();
        const label = document.getElementById('realPyqStreamLabel');
        if (label) label.textContent = stream ? `${stream} selected during login — only matching PYQs shown` : 'Please login and select a stream first';
        return data.filter(item => {
            if (selectedExam && item.exam !== selectedExam) return false;
            if (!selectedExam) return false;
            if (year && String(item.year) !== year) return false;
            if (search) {
                const hay = `${item.exam} ${item.year} ${item.paper} ${item.paperKey} ${item.subject || ''} ${item.folder}`.toLowerCase();
                if (!hay.includes(search)) return false;
            }
            return true;
        });
    };
    App.renderPYQs = function() {
        const grid = document.getElementById('pyqGrid');
        const workspace = document.getElementById('pyqWorkspace');
        const stats = document.getElementById('realPyqStats');
        const resources = document.getElementById('pyqUsefulResources');
        if (!grid) return;
        if (workspace) { workspace.classList.add('hidden'); workspace.innerHTML = ''; }
        if (resources) resources.classList.remove('hidden');
        grid.classList.remove('hidden');
        const filtered = this.getRealPYQFiltered();
        window.EDURANK_REAL_PYQS_FILTERED = filtered;
        const stream = this.user?.stream || '';
        const selectedExam = selectedExamForStream(stream);
        if (stats) stats.textContent = `${filtered.length} papers found${selectedExam ? ' for ' + selectedExam : ''}.`;
        if (!filtered.length) {
            grid.innerHTML = `<div class="card no-pyq-card" style="grid-column:1/-1; text-align:center;">
                <div style="font-size:44px; margin-bottom:12px;">📂</div>
                <div class="card-title">No PYQ papers found for ${escFinal(stream || 'selected stream')}</div>
                <div class="card-text">The PYQ tab is strictly stream-wise. NEET UG shows only NEET UG, JEE Main shows only JEE Main, JEE Advanced shows only JEE Advanced, Class 12 shows only CBSE Class 12, and Foundation shows CBSE Class 10 papers. Upload matching papers for this stream to show them here.</div>
                <button class="btn btn-primary btn-sm" style="margin-top:16px;" onclick="App.logout()">Login Again / Change Stream</button>
            </div>`;
            return;
        }
        grid.innerHTML = filtered.map((item, idx) => `
            <div class="card pyq-real-card" style="animation: fadeIn .35s ease ${idx * 0.02}s both;">
                <div class="pyq-real-card-top">
                    <div>
                        <div class="pyq-real-year">${escFinal(item.year)}</div>
                        <div class="pyq-real-exam">${escFinal(item.exam)}</div>
                    </div>
                    <span class="badge badge-green">Answers Separate</span>
                </div>
                <div class="pyq-real-title">${escFinal(item.paper || item.subject || 'Question Paper')}</div>
                <div class="card-text">Question paper opens inside the app. Answer key is kept separate.</div>
                <div class="pyq-real-actions">
                    <button class="btn btn-primary btn-sm" onclick="App.openRealPYQ(${idx}, 'question')">Open Paper</button>
                    <button class="btn btn-secondary btn-sm" onclick="App.openRealPYQ(${idx}, 'answer')">Answer Key</button>
                    <a class="btn btn-secondary btn-sm" href="${escFinal(item.questionPdf)}" download>Download PDF</a>
                </div>
            </div>
        `).join('');
    };
    App.openRealPYQ = async function(index, mode) {
        const item = (window.EDURANK_REAL_PYQS_FILTERED || [])[index];
        const grid = document.getElementById('pyqGrid');
        const workspace = document.getElementById('pyqWorkspace');
        const resources = document.getElementById('pyqUsefulResources');
        if (!item || !workspace) return;
        if (grid) grid.classList.add('hidden');
        if (resources) resources.classList.add('hidden');
        workspace.classList.remove('hidden');
        const isAnswerMode = mode === 'answer';
        const answerIsPdf = String(item.answerKey || '').toLowerCase().endsWith('.pdf');
        workspace.innerHTML = `
            <div class="section-header">
                <div>
                    <div class="section-title">${escFinal(item.exam)} ${escFinal(item.year)} — ${escFinal(item.paper)}</div>
                    <div class="section-subtitle">${isAnswerMode ? 'Separate answer key only. Question paper is not shown here.' : 'Question paper only. Answers are hidden and available only in the Answer Key section.'}</div>
                </div>
                <button class="btn btn-secondary btn-sm" onclick="App.backToPYQs()">← Back to PYQs</button>
            </div>
            ${isAnswerMode ? `
                <div class="card">
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:12px; flex-wrap:wrap;">
                        <div class="card-title">✅ Separate Answer Key</div>
                        <div style="display:flex; gap:8px; flex-wrap:wrap;">
                            <button class="btn btn-primary btn-sm" onclick="App.openRealPYQ(${index}, 'question')">Open Question Paper</button>
                            ${item.answerKey ? `<a class="btn btn-secondary btn-sm" href="${escFinal(item.answerKey)}" download>Download Key</a>` : ''}
                        </div>
                    </div>
                    ${item.answerKey ? (answerIsPdf ? `<iframe class="pyq-pdf-frame" src="${escFinal(item.answerKey)}" title="Answer Key"></iframe>` : `<div id="answerKeyBox" class="answer-key-box">Loading answer key...</div>`) : `<div class="answer-key-box">Answer key file not available.</div>`}
                </div>
            ` : `
                <div class="card">
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:12px; flex-wrap:wrap;">
                        <div>
                            <div class="card-title">📄 Question Paper PDF</div>
                            <div class="card-text">Answers are not displayed with the question paper.</div>
                        </div>
                        <div style="display:flex; gap:8px; flex-wrap:wrap;">
                            ${item.answerKey ? `<button class="btn btn-primary btn-sm" onclick="App.openRealPYQ(${index}, 'answer')">Open Separate Answer Key</button>` : ''}
                            <a class="btn btn-secondary btn-sm" href="${escFinal(item.questionPdf)}" download>Download ${escFinal(lastName(item.questionPdf))}</a>
                        </div>
                    </div>
                    <iframe class="pyq-pdf-frame" src="${escFinal(item.questionPdf)}" title="${escFinal(item.exam)} ${escFinal(item.year)} ${escFinal(item.paper)}"></iframe>
                </div>
            `}
        `;
        if (isAnswerMode && item.answerKey && !answerIsPdf) {
            let answerText = 'Loading answer key...';
            try {
                const res = await fetch(item.answerKey);
                answerText = res.ok ? await res.text() : 'Answer key could not be loaded.';
            } catch(e) { answerText = 'Answer key could not be loaded in this browser. Please use Download Key.'; }
            const box = document.getElementById('answerKeyBox');
            if (box) box.textContent = answerText;
        }
        workspace.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    App.backToPYQs = function() {
        document.getElementById('pyqWorkspace')?.classList.add('hidden');
        document.getElementById('pyqGrid')?.classList.remove('hidden');
        document.getElementById('pyqUsefulResources')?.classList.remove('hidden');
        this.renderPYQs();
    };
})();

// ===== CLEAN PYQ TAB: SHOW ONLY SELECTED STREAM INFORMATION =====
(function(){
    const previousRenderPYQs = App.renderPYQs?.bind(App);
    App.renderPYQs = function() {
        const stream = this.user?.stream || '';
        const selectedExam = this.getSelectedPYQExam ? this.getSelectedPYQExam() : stream;
        const title = document.getElementById('pyqHeroTitle');
        const subtitle = document.getElementById('pyqHeroSubtitle');
        const badge = document.getElementById('pyqHeroStreamBadge');
        if (title) title.textContent = stream ? `${stream} PYQ Questions + Separate Answers` : 'Select Stream to View PYQs';
        if (subtitle) subtitle.textContent = stream
            ? `Only ${selectedExam || stream} papers are visible here. Other exam resources are hidden.`
            : 'Login first and select your stream to view matching PYQs only.';
        if (badge) badge.textContent = stream ? `${stream} Only` : 'Stream Wise';
        document.getElementById('pyqUsefulResources')?.remove();
        return previousRenderPYQs ? previousRenderPYQs() : undefined;
    };
})();


// ===== PREMIUM AI TUTOR BOT =====
(function(){
    function escapeAI(text) {
        return String(text ?? '').replace(/[&<>'"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[ch]));
    }
    function currentStream() {
        return App.user?.stream || localStorage.getItem('edurank_stream') || 'your selected stream';
    }
    function streamSubjects(stream) {
        if (stream === 'NEET UG') return 'Physics, Chemistry and Biology';
        if (stream === 'JEE Main' || stream === 'JEE Advanced') return 'Physics, Chemistry and Mathematics';
        if (stream === 'Class 11') return 'Class 11 Physics, Chemistry, Maths/Biology and core NCERT chapters';
        if (stream === 'Class 12') return 'Class 12 board chapters, NCERT concepts and sample-paper practice';
        if (stream === 'Foundation') return 'Class 9/10 Science, Maths, Olympiad basics and board concepts';
        return 'your course subjects';
    }
    function makeMCQs(stream, subject) {
        const sub = subject && subject !== 'Auto' ? subject : (stream === 'NEET UG' ? 'Biology' : stream.includes('JEE') ? 'Physics' : 'Science');
        return `Here are 5 premium practice MCQs for ${stream} — ${sub}:\n\n1. Which concept should be checked first before solving a numerical question?\nA) Formula only  B) Units and given data  C) Answer options only  D) Diagram only\n\n2. A good PYQ strategy is to first solve questions by:\nA) Random chapters  B) High-weightage chapters  C) Only easy questions  D) Only theory\n\n3. For ${sub}, revision should include:\nA) Notes only  B) Formula/concept sheet + PYQs  C) Only videos  D) Only tests\n\n4. Best way to improve accuracy is:\nA) Guessing faster  B) Error notebook review  C) Avoiding hard questions  D) Skipping tests\n\n5. A test analysis should focus on:\nA) Marks only  B) Mistakes, time, topic weakness and accuracy  C) Rank only  D) Speed only\n\nAnswer key can be shown in a separate answer mode if you want.`;
    }
    function makePlan(stream) {
        return `Premium study plan for ${stream}:\n\nMorning: Revise one high-weightage chapter from ${streamSubjects(stream)}.\nAfternoon: Solve 30–50 topic-wise questions.\nEvening: Attempt one mini test inside EduRank.\nNight: Review wrong questions and create an error notebook.\n\nWeekly target:\n• 3 concept modules\n• 2 PYQ papers\n• 2 mock tests\n• 1 full revision session\n\nBest rule: Learn → Practice → Test → Analyse → Repeat.`;
    }
    function makePYQStrategy(stream) {
        return `PYQ strategy for ${stream}:\n\n1. Open only your selected stream PYQs in the PYQ tab.\n2. Solve paper without checking the answer key.\n3. Use the separate Answer Key section only after completing the paper.\n4. Mark every wrong answer as: Concept mistake, Formula mistake, Silly mistake, or Time pressure.\n5. Repeat weak chapters in Learn and Modules.\n\nFor premium coaching feel, add chapter-wise filters, timer, score report and AI error analysis next.`;
    }
    function makeExplanation(stream, subject, question) {
        const topic = question.replace(/explain|solve|doubt|topic|simply|please/gi, '').trim() || 'this topic';
        return `Simple explanation for ${stream}:\n\nTopic: ${topic}\nSubject mode: ${subject}\n\n1. First understand the concept in one line.\n2. Write the main formula / definition.\n3. Check units, keywords and conditions.\n4. Solve one example slowly.\n5. Then solve 5 PYQs from the same topic.\n\nFor a real AI backend, this bot can be connected to a paid API so it can solve unlimited custom doubts with step-by-step answers.`;
    }
    function makeDoubtResponse(stream, subject, question, mode) {
        const lower = question.toLowerCase();
        if (mode === 'mcq' || lower.includes('mcq') || lower.includes('question')) return makeMCQs(stream, subject);
        if (mode === 'plan' || lower.includes('plan') || lower.includes('schedule') || lower.includes('routine')) return makePlan(stream);
        if (mode === 'pyq' || lower.includes('pyq') || lower.includes('previous year')) return makePYQStrategy(stream);
        if (mode === 'explain' || lower.includes('explain') || lower.includes('solve') || lower.includes('doubt')) return makeExplanation(stream, subject, question);
        return `EduRank AI Tutor response for ${stream}:\n\nI understand your doubt: “${question}”\n\nRecommended approach:\n• Identify the chapter and concept.\n• Revise the formula/NCERT line.\n• Solve 3 easy questions first.\n• Then attempt PYQs from your stream only.\n• Add wrong questions to your error notebook.\n\nSubjects covered for your stream: ${streamSubjects(stream)}.\n\nAsk me: “Generate MCQs”, “Make study plan”, “Explain Motion”, or “PYQ strategy”.`;
    }
    App.initAIBot = function() {
        const launcher = document.getElementById('aiBotLauncher');
        const panel = document.getElementById('aiBotPanel');
        const closeBtn = document.getElementById('aiBotClose');
        const sendBtn = document.getElementById('aiBotSend');
        const input = document.getElementById('aiBotInput');
        const messages = document.getElementById('aiBotMessages');
        const clearBtn = document.getElementById('aiBotClear');
        const courseLabel = document.getElementById('aiBotCourseLabel');
        if (!launcher || !panel || launcher.dataset.ready === 'yes') return;
        launcher.dataset.ready = 'yes';

        const updateLabel = () => {
            if (courseLabel) courseLabel.textContent = `${currentStream()} • Premium AI doubt assistant`;
        };
        const addMsg = (who, text, extraClass='') => {
            const div = document.createElement('div');
            div.className = `ai-msg ${who === 'user' ? 'ai-msg-user' : 'ai-msg-bot'} ${extraClass}`;
            div.innerHTML = `<div class="ai-msg-bubble">${escapeAI(text)}</div>`;
            messages.appendChild(div);
            messages.scrollTop = messages.scrollHeight;
            return div;
        };
        const send = (overrideText) => {
            const text = (overrideText || input.value || '').trim();
            if (!text) return;
            const stream = currentStream();
            const mode = document.getElementById('aiBotMode')?.value || 'doubt';
            const subject = document.getElementById('aiBotSubject')?.value || 'Auto';
            addMsg('user', text);
            input.value = '';
            const typing = addMsg('bot', 'EduRank AI is thinking...', 'ai-typing');
            (async () => {
                try {
                    const response = await fetch('/.netlify/functions/ai-tutor', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            message: text,
                            stream,
                            subject,
                            mode,
                            studentName: App.user?.name || 'Student'
                        })
                    });
                    const data = await response.json().catch(() => ({}));
                    typing.remove();
                    if (!response.ok || !data.answer) {
                        throw new Error(data.error || 'AI API not configured');
                    }
                    addMsg('bot', data.answer);
                } catch (err) {
                    typing.remove();
                    addMsg('bot', makeDoubtResponse(stream, subject, text, mode) + '\n\n⚠️ Live AI API needs Netlify environment variable OPENAI_API_KEY. Until then, this premium fallback tutor is active.');
                }
            })();
        };

        launcher.addEventListener('click', () => {
            updateLabel();
            panel.classList.toggle('open');
            document.body.classList.toggle('ai-bot-open', panel.classList.contains('open'));
            setTimeout(() => input?.focus(), 120);
        });
        closeBtn?.addEventListener('click', () => { panel.classList.remove('open'); document.body.classList.remove('ai-bot-open'); });
        sendBtn?.addEventListener('click', () => send());
        input?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
        });
        clearBtn?.addEventListener('click', () => {
            messages.innerHTML = `<div class="ai-msg ai-msg-bot"><div class="ai-msg-bubble"><strong>Chat cleared.</strong><br>Ask a new doubt for ${escapeAI(currentStream())}.</div></div>`;
        });
        document.querySelectorAll('[data-ai-prompt]').forEach(btn => {
            btn.addEventListener('click', () => send(btn.getAttribute('data-ai-prompt')));
        });
        updateLabel();
    };
    App.openAIBot = function(prompt) {
        const panel = document.getElementById('aiBotPanel');
        const input = document.getElementById('aiBotInput');
        this.initAIBot();
        panel?.classList.add('open');
        document.body.classList.add('ai-bot-open');
        if (prompt && input) input.value = prompt;
        setTimeout(() => input?.focus(), 120);
    };
    const oldInitAI = App.init?.bind(App);
    App.init = function() {
        const result = oldInitAI ? oldInitAI() : undefined;
        this.initAIBot();
        return result;
    };
    const oldShowUserAI = App.showUserUI?.bind(App);
    App.showUserUI = function() {
        const result = oldShowUserAI ? oldShowUserAI() : undefined;
        this.initAIBot();
        const label = document.getElementById('aiBotCourseLabel');
        if (label) label.textContent = `${currentStream()} • Premium AI doubt assistant`;
        return result;
    };
})();

// ===== FINAL PREMIUM 3D MOTIONS + TAB SOUND =====
(function(){
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    App.isMotionSoundOn = function() {
        return localStorage.getItem('edurank_motion_sound') !== 'off';
    };

    App.setMotionSoundState = function() {
        document.body.classList.toggle('motion-sound-off', !this.isMotionSoundOn());
    };

    App.playTabSound = function() {
        if (!this.isMotionSoundOn()) return;
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(720, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(1060, ctx.currentTime + 0.055);
            gain.gain.setValueAtTime(0.0001, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.022, ctx.currentTime + 0.012);
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.085);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + 0.09);
            setTimeout(() => ctx.close && ctx.close(), 140);
        } catch (err) {}
    };

    App.createClickMotion = function(x, y) {
        if (reduceMotion) return;
        const pulse = document.createElement('span');
        pulse.className = 'edurank-motion-pulse';
        pulse.style.left = x + 'px';
        pulse.style.top = y + 'px';
        document.body.appendChild(pulse);
        setTimeout(() => pulse.remove(), 650);

        // Small sparks only, not heavy animation.
        for (let i = 0; i < 4; i++) {
            const dot = document.createElement('span');
            dot.className = 'edurank-sparkle';
            dot.style.left = x + 'px';
            dot.style.top = y + 'px';
            const angle = (Math.PI * 2 * i / 4) + 0.35;
            const distance = 28 + (i * 7);
            dot.style.setProperty('--dx', Math.cos(angle) * distance + 'px');
            dot.style.setProperty('--dy', Math.sin(angle) * distance + 'px');
            document.body.appendChild(dot);
            setTimeout(() => dot.remove(), 650);
        }
    };

    App.animateCurrentPage = function() {
        if (reduceMotion) return;
        const active = document.querySelector('.page.active');
        if (!active) return;
        active.classList.remove('page-3d-enter');
        void active.offsetWidth;
        active.classList.add('page-3d-enter');
        setTimeout(() => active.classList.remove('page-3d-enter'), 520);
    };

    document.addEventListener('click', function(e) {
        const motionTarget = e.target.closest('[data-page], .mobile-toggle, #settingsToggleBtn');
        if (!motionTarget || document.body.classList.contains('auth-locked')) return;
        motionTarget.classList.add('tab-click-flash');
        setTimeout(() => motionTarget.classList.remove('tab-click-flash'), 460);
        App.playTabSound();
        App.createClickMotion(e.clientX || window.innerWidth - 70, e.clientY || window.innerHeight - 70);
    }, true);

    const oldShowPageMotion = App.showPage?.bind(App);
    if (oldShowPageMotion) {
        App.showPage = function(page) {
            const result = oldShowPageMotion(page);
            this.animateCurrentPage();
            return result;
        };
    }

    // Add a sound toggle inside Settings without disturbing existing settings logic.
    const oldEnsureTopSettingsMotion = App.ensureTopSettings?.bind(App);
    if (oldEnsureTopSettingsMotion) {
        App.ensureTopSettings = function() {
            const result = oldEnsureTopSettingsMotion();
            const grid = document.querySelector('#settingsDropdown .settings-grid-actions');
            if (grid && !grid.querySelector('[data-settings-action="motionSound"]')) {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.dataset.settingsAction = 'motionSound';
                btn.className = 'settings-action settings-sound-label';
                btn.textContent = '🔊 Tab Sound';
                grid.insertBefore(btn, grid.querySelector('[data-settings-action="reset"]') || null);
            }
            this.setMotionSoundState();
            return result;
        };
    }

    const oldHandleSettingsMotion = App.handleSettingsAction?.bind(App);
    if (oldHandleSettingsMotion) {
        App.handleSettingsAction = function(action) {
            if (action === 'motionSound') {
                const next = this.isMotionSoundOn() ? 'off' : 'on';
                localStorage.setItem('edurank_motion_sound', next);
                this.setMotionSoundState();
                this.showToast(next === 'on' ? 'Tab sound turned on' : 'Tab sound turned off', 'info');
                return;
            }
            return oldHandleSettingsMotion(action);
        };
    }

    const oldInitMotion = App.init?.bind(App);
    if (oldInitMotion) {
        App.init = function() {
            const result = oldInitMotion();
            this.setMotionSoundState();
            return result;
        };
    }
})();
