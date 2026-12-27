/**
 * NEXUSPLM ENTERPRISE COMMAND CENTER - FULLSTACK CONTROLLER
 * Single-Page Application (SPA) Controller
 */

document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

const App = {
    currentTab: 'overview',
    currentBranch: 'all',
    currentViewMode: 'grid',
    searchQuery: '',
    currentProjects: [],
    currentTheme: 'dark',
    currentUser: null,

    async init() {
        this.initTheme();
        this.checkAuth();
        this.bindEvents();
    },

    checkAuth() {
        const savedUser = localStorage.getItem('nexusplm_user');
        const loginPage = document.getElementById('loginViewPage');
        const dashboardPage = document.getElementById('dashboardViewPage');

        if (savedUser) {
            try {
                this.currentUser = JSON.parse(savedUser);
            } catch (e) {
                this.currentUser = null;
            }
        }

        if (!this.currentUser) {
            this.currentUser = {
                email: 'admin@nexusplm.io',
                name: 'Enterprise Lead',
                role: 'Principal PLM Architect',
                department: 'Global Engineering Systems'
            };
            localStorage.setItem('nexusplm_user', JSON.stringify(this.currentUser));
        }

        if (loginPage) loginPage.style.display = 'none';
        if (dashboardPage) dashboardPage.style.display = 'block';
        this.updateUserProfileSidebar();
        this.loadDashboardData();
    },

    showLoginView() {
        const loginPage = document.getElementById('loginViewPage');
        const dashboardPage = document.getElementById('dashboardViewPage');
        if (loginPage) loginPage.style.display = 'flex';
        if (dashboardPage) dashboardPage.style.display = 'none';
    },

    showDashboardView() {
        const loginPage = document.getElementById('loginViewPage');
        const dashboardPage = document.getElementById('dashboardViewPage');
        if (loginPage) loginPage.style.display = 'none';
        if (dashboardPage) dashboardPage.style.display = 'block';
        this.updateUserProfileSidebar();
        this.loadDashboardData();
    },

    updateUserProfileSidebar() {
        const userBtn = document.getElementById('userProfileSidebarBtn');
        if (userBtn && this.currentUser) {
            userBtn.innerHTML = `
                <div style="display: flex; align-items: center; justify-content: space-between; width: 100%; padding: 0.75rem; background: rgba(255,255,255,0.04); border-radius: var(--radius-sm); border: 1px solid var(--border-color); margin-top: 1rem;">
                    <div style="display: flex; align-items: center; gap: 0.65rem;">
                        <div class="user-avatar-badge">${this.currentUser.name.charAt(0)}</div>
                        <div class="user-header-info">
                            <span class="user-header-name">${this.currentUser.name}</span>
                            <span class="user-header-email">${this.currentUser.email}</span>
                        </div>
                    </div>
                    <button class="btn-logout" onclick="App.logout()" title="Sign Out">
                        <i class="ri-logout-box-r-line"></i> Sign Out
                    </button>
                </div>
            `;
        }
    },

    async handleLogin(e) {
        if (e) e.preventDefault();

        const emailInput = document.getElementById('loginEmail');
        const passInput = document.getElementById('loginPassword');
        const errBox = document.getElementById('loginErrorMessage');
        const email = emailInput && emailInput.value ? emailInput.value.trim() : 'admin@nexusplm.io';
        const password = passInput && passInput.value ? passInput.value : '';

        const res = await API.login(email, password);
        if (!res.success) {
            if (errBox) {
                errBox.textContent = res.error || 'Authentication failed';
                errBox.style.display = 'block';
            }
            return;
        }

        if (errBox) errBox.style.display = 'none';
        this.currentUser = res.data;
        localStorage.setItem('nexusplm_user', JSON.stringify(this.currentUser));
        this.showDashboardView();
        this.showToast(`Signed in as ${this.currentUser.name}`);
    },

    logout() {
        localStorage.removeItem('nexusplm_user');
        this.currentUser = null;
        this.closeSidebar();
        this.showLoginView();
    },

    showForgotPasswordCard() {
        const loginCard = document.getElementById('loginFormContainer');
        const forgotCard = document.getElementById('forgotPasswordContainer');
        if (loginCard) loginCard.style.display = 'none';
        if (forgotCard) forgotCard.style.display = 'block';
    },

    showLoginFormCard() {
        const loginCard = document.getElementById('loginFormContainer');
        const forgotCard = document.getElementById('forgotPasswordContainer');
        const resetCard = document.getElementById('resetPasswordContainer');
        if (loginCard) loginCard.style.display = 'block';
        if (forgotCard) forgotCard.style.display = 'none';
        if (resetCard) resetCard.style.display = 'none';
    },

    async handleForgotPassword(e) {
        if (e) e.preventDefault();
        const email = document.getElementById('forgotEmail').value.trim();
        await API.forgotPassword(email);
        const forgotCard = document.getElementById('forgotPasswordContainer');
        const resetCard = document.getElementById('resetPasswordContainer');
        if (forgotCard) forgotCard.style.display = 'none';
        if (resetCard) resetCard.style.display = 'block';
        document.getElementById('resetEmail').value = email;
    },

    async handleResetPassword(e) {
        if (e) e.preventDefault();
        const email = document.getElementById('resetEmail').value.trim() || 'admin@nexusplm.io';
        const newPass = document.getElementById('newPassword').value;
        await API.resetPassword(email, newPass);
        const userObj = {
            email: email,
            name: 'Enterprise Lead',
            role: 'Principal PLM Architect',
            department: 'Global Engineering Systems'
        };
        this.currentUser = userObj;
        localStorage.setItem('nexusplm_user', JSON.stringify(userObj));
        this.showDashboardView();
        this.showToast('Password updated and signed in!');
    },

    async loadDashboardData() {
        await Promise.all([
            this.loadKPIs(),
            this.loadControlTower(),
            this.loadPlants(),
            this.loadProjects(),
            this.loadTMS(),
            this.loadRoadmap()
        ]);
    },

    toggleSidebar() {
        const sidebar = document.querySelector('.sidebar');
        const overlay = document.querySelector('.sidebar-overlay');
        if (sidebar) sidebar.classList.toggle('open');
        if (overlay) overlay.classList.toggle('active');
    },

    closeSidebar() {
        const sidebar = document.querySelector('.sidebar');
        const overlay = document.querySelector('.sidebar-overlay');
        if (sidebar) sidebar.classList.remove('open');
        if (overlay) overlay.classList.remove('active');
    },

    initTheme() {
        const savedTheme = localStorage.getItem('nexusplm_theme') || 'dark';
        this.setTheme(savedTheme);
    },

    toggleTheme() {
        const newTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        this.setTheme(newTheme);
        this.showToast(`Switched to ${newTheme.toUpperCase()} theme mode`);
    },

    setTheme(theme) {
        this.currentTheme = theme;
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('nexusplm_theme', theme);

        const btn = document.getElementById('themeToggleBtn');
        if (btn) {
            if (theme === 'dark') {
                btn.innerHTML = `<i class="ri-sun-line" style="color: var(--accent-orange);"></i> <span>Light Mode</span>`;
            } else {
                btn.innerHTML = `<i class="ri-moon-line" style="color: var(--primary-cyan);"></i> <span>Dark Mode</span>`;
            }
        }
    },

    switchTab(tabId) {
        this.currentTab = tabId;
        this.closeSidebar();

        document.querySelectorAll('.nav-item').forEach(item => {
            if (item.getAttribute('data-tab-nav') === tabId) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        const sections = document.querySelectorAll('.tab-content-section');
        if (tabId === 'overview') {
            sections.forEach(sec => {
                sec.style.display = 'block';
                sec.style.animation = 'fadeIn 0.35s ease forwards';
            });
            setTimeout(() => this.loadDashboardData(), 50);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        sections.forEach(sec => { sec.style.display = 'none'; });

        const activeSec = document.getElementById(`sec-${tabId}`);
        if (activeSec) {
            activeSec.style.display = 'block';
            activeSec.style.animation = 'fadeIn 0.35s ease forwards';
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        if (tabId === 'tms') {
            setTimeout(() => this.loadTMS(), 50);
        } else if (tabId === 'projects') {
            setTimeout(() => this.loadProjects(), 50);
        } else if (tabId === 'roadmap') {
            setTimeout(() => this.loadRoadmap(), 50);
        } else if (tabId === 'plants') {
            setTimeout(() => this.loadPlants(), 50);
        }
    },

    async filterBranch(branchId, branchName = 'All Branches') {
        this.currentBranch = branchId;
        this.closeSidebar();

        if (this.currentTab !== 'projects' && this.currentTab !== 'overview') {
            this.switchTab('projects');
        }

        const titleEl = document.getElementById('currentBranchTitle');
        if (titleEl) {
            titleEl.textContent = branchId === 'all' ? 'Live PLM CAx Enterprise Projects' : branchName;
        }

        document.querySelectorAll('.branch-nav-item').forEach(item => {
            if (item.getAttribute('data-branch-nav') === branchId) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        await this.loadProjects();
        this.showToast(`Filtered by ${branchName}`);
    },

    setViewMode(mode) {
        this.currentViewMode = mode;
        const gridBtn = document.getElementById('viewModeGridBtn');
        const listBtn = document.getElementById('viewModeListBtn');

        if (gridBtn && listBtn) {
            if (mode === 'grid') {
                gridBtn.classList.add('active');
                listBtn.classList.remove('active');
            } else {
                listBtn.classList.add('active');
                gridBtn.classList.remove('active');
            }
        }
        this.loadProjects();
    },

    async loadKPIs() {
        try {
            const rawKPIs = await API.getKPIs();
            const kpis = (rawKPIs && typeof rawKPIs === 'object') ? rawKPIs : {};
            const container = document.getElementById('kpiCardsContainer');
            if (!container) return;

            const activeProjects = kpis.activeProjectsCount || 5;
            const totalProjects = kpis.totalProjects || 8;

            container.innerHTML = `
                <div class="kpi-card blue">
                    <div class="kpi-header">
                        <span class="kpi-title">Active PLM Projects</span>
                        <div class="kpi-icon"><i class="ri-folder-3-line"></i></div>
                    </div>
                    <div class="kpi-value">${activeProjects} / ${totalProjects}</div>
                    <div class="kpi-footer"><i class="ri-arrow-up-line"></i> 100% Sprints Active</div>
                </div>

                <div class="kpi-card cyan">
                    <div class="kpi-header">
                        <span class="kpi-title">Active CAD Seats</span>
                        <div class="kpi-icon"><i class="ri-computer-line"></i></div>
                    </div>
                    <div class="kpi-value">${kpis.activeCadSeats || '842 / 1,000'}</div>
                    <div class="kpi-footer"><i class="ri-checkbox-circle-line"></i> 84% License Usage</div>
                </div>

                <div class="kpi-card purple">
                    <div class="kpi-header">
                        <span class="kpi-title">ECR Savings (YTD)</span>
                        <div class="kpi-icon"><i class="ri-money-dollar-circle-line"></i></div>
                    </div>
                    <div class="kpi-value">${kpis.ecrSavingsUsd || '$1.85M'}</div>
                    <div class="kpi-footer"><i class="ri-shield-flash-line"></i> Part Reuse &amp; Standardization</div>
                </div>

                <div class="kpi-card green">
                    <div class="kpi-header">
                        <span class="kpi-title">System Uptime</span>
                        <div class="kpi-icon"><i class="ri-pulse-line"></i></div>
                    </div>
                    <div class="kpi-value">${kpis.serverUptime || '99.98%'}</div>
                    <div class="kpi-footer"><i class="ri-checkbox-circle-line"></i> ${kpis.openProblemReports || 87} Open PRs Tracked</div>
                </div>
            `;
        } catch (e) {
            console.error('Failed loading KPIs:', e);
        }
    },

    async loadControlTower() {
        try {
            const rawHealth = await API.getSystemHealth();
            const health = (rawHealth && typeof rawHealth === 'object') ? rawHealth : {};

            const healthContainer = document.getElementById('controlTowerHealthContainer');
            if (healthContainer) {
                healthContainer.innerHTML = `
                    <div class="control-gauge-card">
                        <div class="gauge-title">TCUA Core Cluster Latency</div>
                        <div class="gauge-value" style="color: var(--accent-green);">${health.tcuaDatabaseLatency || '14 ms'}</div>
                        <div class="gauge-sub">Optimal • Oracle RAC</div>
                    </div>
                    <div class="control-gauge-card">
                        <div class="gauge-title">AWC Micro-Frontend Status</div>
                        <div class="gauge-value" style="color: var(--primary-cyan);">${health.awcWebTierCluster || '100% Online'}</div>
                        <div class="gauge-sub">16 Load Balanced Nodes</div>
                    </div>
                    <div class="control-gauge-card">
                        <div class="gauge-title">3D JT Render Speed</div>
                        <div class="gauge-value" style="color: var(--primary-blue);">${health.jtRenderingFps || '58 FPS'}</div>
                        <div class="gauge-sub">Progressive Mesh WebGL</div>
                    </div>
                    <div class="control-gauge-card">
                        <div class="gauge-title">Active Enterprise Sync</div>
                        <div class="gauge-value" style="color: var(--accent-purple);">100% Sync</div>
                        <div class="gauge-sub">High-Speed Fiber Network</div>
                    </div>
                `;
            }
        } catch (e) {
            console.error('Failed loading control tower:', e);
        }
    },

    async loadPlants() {
        try {
            const rawPlants = await API.getPlants();
            const plants = Array.isArray(rawPlants) ? rawPlants : [];
            const container = document.getElementById('plantsGridContainer');
            if (!container) return;

            container.innerHTML = plants.map(p => `
                <div class="plant-card">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
                        <div>
                            <span style="font-size: 0.72rem; color: var(--primary-cyan); font-weight: 700; text-transform: uppercase;">${p.type}</span>
                            <h4 style="font-size: 1.05rem; font-weight: 700; color: var(--text-primary); margin-top: 0.1rem;">${p.name}</h4>
                        </div>
                        <span class="status-badge ${p.statusClass}">${p.status}</span>
                    </div>

                    <div style="font-size: 0.8rem; color: var(--text-secondary); display: flex; flex-direction: column; gap: 0.25rem; margin-bottom: 0.75rem;">
                        <div><i class="ri-map-pin-line" style="color: var(--primary-blue);"></i> ${p.location}</div>
                        <div><i class="ri-computer-line" style="color: var(--accent-green);"></i> Active Seats: <strong>${p.activeSeats} CAD Users</strong></div>
                        <div><i class="ri-pulse-line" style="color: var(--primary-cyan);"></i> Sync Latency: <strong>${p.latency}</strong></div>
                    </div>

                    <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 0.5rem; border-top: 1px solid var(--border-color); font-size: 0.78rem;">
                        <span style="color: var(--text-muted);">Site Lead: <strong>${p.lead}</strong></span>
                        <span style="color: var(--accent-orange); font-weight: 700;">${p.activePrs} Open PRs</span>
                    </div>
                </div>
            `).join('');
        } catch (e) {
            console.error('Failed loading plants:', e);
        }
    },

    async loadProjects() {
        try {
            const grid = document.getElementById('projectsGrid');
            if (!grid) return;

            const rawProjects = await API.getProjects(this.currentBranch, this.searchQuery);
            const projects = Array.isArray(rawProjects) ? rawProjects : [];
            this.currentProjects = projects;

            if (projects.length === 0) {
                grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-muted);">
                    <i class="ri-search-eye-line" style="font-size: 2.5rem; display: block; margin-bottom: 0.5rem;"></i>
                    No live project matches found in database for "${this.searchQuery || this.currentBranch}"
                </div>`;
                return;
            }

            if (this.currentViewMode === 'grid') {
                grid.className = 'projects-grid';
                grid.innerHTML = projects.map(p => `
                    <div class="project-card" onclick="App.openProjectModal('${p.id}')">
                        <div class="project-card-header">
                            <div>
                                <span class="project-code">${p.code}</span>
                                <h3 class="project-title">${p.name}</h3>
                                <div style="font-size: 0.75rem; color: var(--text-muted);"><i class="ri-map-pin-line"></i> ${p.location}</div>
                            </div>

                            <div style="display: flex; align-items: center; gap: 0.5rem;">
                                <span class="status-badge ${p.statusClass}">${p.status}</span>

                                <div class="project-menu-dropdown-wrapper" onclick="event.stopPropagation();">
                                    <button class="btn-three-dots" onclick="App.toggleProjectContextMenu(event, '${p.id}')" title="Project Actions Menu">
                                        <i class="ri-more-2-fill"></i>
                                    </button>

                                    <div id="project-context-menu-${p.id}" class="project-context-menu">
                                        <div class="context-menu-header">Project Actions</div>
                                        <button onclick="App.handleContextMenuAction('${p.id}', 'lead')" class="context-menu-item">
                                            <i class="ri-user-star-line" style="color: var(--primary-cyan);"></i> Team Lead Info
                                        </button>
                                        <button onclick="App.handleContextMenuAction('${p.id}', 'members')" class="context-menu-item">
                                            <i class="ri-team-line" style="color: var(--accent-purple);"></i> Assigned Members
                                        </button>
                                        <button onclick="App.handleContextMenuAction('${p.id}', 'tms')" class="context-menu-item">
                                            <i class="ri-pie-chart-2-line" style="color: var(--brand-blue);"></i> Support TMS Breakdown
                                        </button>
                                        <button onclick="App.handleContextMenuAction('${p.id}', 'tasks')" class="context-menu-item">
                                            <i class="ri-task-line" style="color: var(--accent-green);"></i> Milestones &amp; Progress
                                        </button>
                                        ${p.id === 'tce-sunset' ? `
                                        <button onclick="App.handleContextMenuAction('${p.id}', 'sunset-audit')" class="context-menu-item highlight-sunset">
                                            <i class="ri-time-line" style="color: var(--accent-orange);"></i> TCE Sunset Migration Audit
                                        </button>` : ''}
                                        ${p.id === 'catia-plm' || p.id === 'awc' ? `
                                        <button onclick="App.handleContextMenuAction('${p.id}', 'catia-matrix')" class="context-menu-item highlight-catia">
                                            <i class="ri-box-3-line" style="color: var(--accent-purple);"></i> AWC CATIA Adapter Matrix
                                        </button>` : ''}
                                        <button onclick="App.handleContextMenuAction('${p.id}', 'add-issue')" class="context-menu-item">
                                            <i class="ri-add-box-line" style="color: var(--accent-red);"></i> Log Problem Report
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <p style="font-size: 0.83rem; color: var(--text-secondary); line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
                            ${p.description}
                        </p>

                        <div class="pie-chart-wrapper">
                            <canvas id="chart-${p.id}"></canvas>
                        </div>

                        <div class="lead-mini-banner">
                            <img src="${(p.lead && p.lead.avatar) ? p.lead.avatar : 'assets/alex.jpg'}" alt="${(p.lead && p.lead.name) ? p.lead.name : 'Team Lead'}" class="lead-avatar-img" />
                            <div class="lead-info-text">
                                <span class="lead-name">${(p.lead && p.lead.name) ? p.lead.name : 'Team Lead'}</span>
                                <span class="lead-role">${(p.lead && (p.lead.role || p.lead.title)) ? (p.lead.role || p.lead.title) : 'PLM Lead'}</span>
                            </div>
                        </div>

                        <div class="card-click-prompt">
                            <span>Click card or 3-dot menu for Lead Info &amp; Details</span>
                            <i class="ri-arrow-right-line"></i>
                        </div>
                    </div>
                `).join('');

                setTimeout(() => {
                    projects.forEach(p => {
                        try {
                            if (typeof ChartManager !== 'undefined') {
                                ChartManager.renderProjectChart(`chart-${p.id}`, p, () => {
                                    App.openProjectModal(p.id);
                                });
                            }
                        } catch (chartErr) {
                            console.warn('Chart render error:', chartErr);
                        }
                    });
                }, 50);
            } else {
                grid.className = 'projects-list-table-wrapper';
                grid.innerHTML = `
                    <div class="ticket-table-container">
                        <table class="ticket-table" style="width:100%;">
                            <thead>
                                <tr>
                                    <th>Project Code</th>
                                    <th>Project Name</th>
                                    <th>Category / Branch</th>
                                    <th>Overall Progress</th>
                                    <th>Team Lead</th>
                                    <th>Target Release</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${projects.map(p => `
                                    <tr onclick="App.openProjectModal('${p.id}')" style="cursor: pointer;">
                                        <td style="font-family: 'JetBrains Mono', monospace; font-weight: 700; color: var(--primary-cyan);">${p.code}</td>
                                        <td>
                                            <div style="font-weight: 700; color: var(--text-primary);">${p.name}</div>
                                            <div style="font-size: 0.75rem; color: var(--text-muted);">${p.location}</div>
                                        </td>
                                        <td><span style="font-size: 0.78rem; background: rgba(255,255,255,0.06); padding: 0.2rem 0.5rem; border-radius: 4px; color: var(--text-secondary);">${p.category}</span></td>
                                        <td style="width: 160px;">
                                            <div style="display: flex; justify-content: space-between; font-size: 0.75rem; margin-bottom: 0.2rem;">
                                                <span style="font-weight: 700; color: var(--primary-cyan);">${p.overallProgress}%</span>
                                            </div>
                                            <div class="progress-bar-bg">
                                                <div class="progress-bar-fill" style="width: ${p.overallProgress}%;"></div>
                                            </div>
                                        </td>
                                        <td>
                                            <div style="display: flex; align-items: center; gap: 0.5rem;">
                                                <img src="${(p.lead && p.lead.avatar) ? p.lead.avatar : 'assets/alex.jpg'}" style="width: 28px; height: 28px; border-radius: 50%; object-fit: cover;" />
                                                <span style="font-size: 0.85rem; font-weight: 600;">${p.lead ? p.lead.name : 'Team Lead'}</span>
                                            </div>
                                        </td>
                                        <td style="font-size: 0.8rem; font-weight: 600; color: var(--text-secondary);">${p.targetRelease}</td>
                                        <td><span class="status-badge ${p.statusClass}">${p.status}</span></td>
                                        <td>
                                            <div style="display: flex; align-items: center; gap: 0.5rem;" onclick="event.stopPropagation();">
                                                <button class="btn-action" onclick="App.openProjectModal('${p.id}')" style="padding: 0.25rem 0.6rem; font-size: 0.75rem;"><i class="ri-eye-line"></i> Inspect</button>
                                            </div>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                `;
            }
        } catch (e) {
            console.error('Failed loading projects:', e);
        }
    },

    toggleProjectContextMenu(e, menuKey) {
        if (e) e.stopPropagation();

        document.querySelectorAll('.project-context-menu.active').forEach(el => {
            if (el.id !== `project-context-menu-${menuKey}`) {
                el.classList.remove('active');
            }
        });

        const targetMenu = document.getElementById(`project-context-menu-${menuKey}`);
        if (targetMenu) {
            targetMenu.classList.toggle('active');
        }
    },

    closeAllContextMenus() {
        document.querySelectorAll('.project-context-menu.active').forEach(el => {
            el.classList.remove('active');
        });
    },

    handleContextMenuAction(projectId, action) {
        this.closeAllContextMenus();

        if (action === 'tms') {
            this.switchTab('tms');
            this.showToast(`Switched to Support TMS Analytics`);
            return;
        }

        this.openProjectModal(projectId, action);
    },

    async loadTMS() {
        try {
            const rawTMS = await API.getTMSData();
            const tms = (rawTMS && typeof rawTMS === 'object') ? rawTMS : {};

            const leadsContainer = document.getElementById('tmsSupportLeads');
            if (leadsContainer) {
                leadsContainer.innerHTML = (tms.supportLeads || []).map(l => `
                    <div class="support-lead-card">
                        <img src="${l.avatar || 'assets/alex.jpg'}" alt="${l.name}" class="lead-avatar-img" />
                        <div>
                            <div style="font-size: 0.75rem; color: var(--primary-cyan); font-weight: 700;">${l.role}</div>
                            <div style="font-weight: 700; color: var(--text-primary); font-size: 0.95rem;">${l.name}</div>
                            <div style="font-size: 0.78rem; color: var(--text-muted);">${l.location} • <a href="mailto:${l.email}" style="color: var(--primary-blue); text-decoration: none;">${l.email}</a></div>
                        </div>
                    </div>
                `).join('');
            }

            const ticketsTable = document.getElementById('tmsTicketTableBody');
            if (ticketsTable) {
                ticketsTable.innerHTML = (tms.recentTickets || []).map(t => {
                    let priorityClass = 'priority-p3';
                    if (t.priority.includes('P1')) priorityClass = 'priority-p1';
                    if (t.priority.includes('P2')) priorityClass = 'priority-p2';
                    if (t.priority.includes('P4')) priorityClass = 'priority-p4';

                    const slaClass = t.slaStatus && t.slaStatus.includes('Urgent') ? 'status-warning' : 'status-on-track';

                    return `
                        <tr>
                            <td style="font-family: 'JetBrains Mono', monospace; font-weight: 600; color: var(--primary-cyan);">${t.id}</td>
                            <td style="font-weight: 500;">${t.summary}</td>
                            <td><span class="badge-priority ${priorityClass}">${t.priority}</span></td>
                            <td><span style="font-size: 0.8rem; font-weight: 600; color: var(--text-primary);">${t.status}</span></td>
                            <td style="color: var(--text-secondary);">${t.module}</td>
                            <td style="color: var(--text-muted); font-size: 0.8rem;">${t.owner || 'Lead'} (${t.time || '10m ago'})</td>
                            <td><span class="status-badge ${slaClass}" style="font-size: 0.7rem; padding: 0.2rem 0.55rem;">${t.slaStatus || 'Within SLA'}</span></td>
                        </tr>
                    `;
                }).join('');
            }

            setTimeout(() => {
                if (typeof ChartManager !== 'undefined') {
                    ChartManager.renderTMSCharts(tms);
                }
            }, 50);
        } catch (e) {
            console.error('Failed loading TMS:', e);
        }
    },

    async loadRoadmap() {
        try {
            const rawItems = await API.getRoadmap();
            const items = Array.isArray(rawItems) ? rawItems : [];
            const container = document.getElementById('roadmapTimelineContainer');
            if (!container) return;

            container.innerHTML = items.map(item => `
                <div class="roadmap-item">
                    <div class="roadmap-dot"></div>
                    <div class="roadmap-card">
                        <div class="roadmap-header">
                            <span class="roadmap-quarter">${item.quarter}</span>
                            <span class="badge-tag ${item.badgeClass}">${item.category}</span>
                        </div>
                        <h3 style="font-size: 1.2rem; font-weight: 700; margin-bottom: 0.5rem; color: var(--text-primary);">${item.title}</h3>
                        <p style="font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 1rem; line-height: 1.5;">${item.summary}</p>

                        <div style="background: rgba(255, 255, 255, 0.03); padding: 0.85rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color); margin-bottom: 1rem;">
                            <span style="font-size: 0.78rem; font-weight: 700; color: var(--accent-green); text-transform: uppercase; display: block; margin-bottom: 0.2rem;">Enterprise Impact</span>
                            <span style="font-size: 0.85rem; color: var(--text-primary);">${item.impact}</span>
                        </div>

                        <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                            ${(item.deliverables || []).map(d => `<span style="font-size: 0.75rem; background: rgba(255,255,255,0.06); padding: 0.2rem 0.6rem; border-radius: 4px; color: var(--text-secondary);"><i class="ri-checkbox-circle-line" style="color: var(--primary-cyan);"></i> ${d}</span>`).join('')}
                        </div>
                    </div>
                </div>
            `).join('');
        } catch (e) {
            console.error('Failed loading roadmap:', e);
        }
    },

    async openProjectModal(projectId, defaultTab = 'lead') {
        try {
            const project = await API.getProjectById(projectId);
            if (!project) return;

            const modal = document.getElementById('projectModalOverlay');
            const modalBody = document.getElementById('modalContentBody');
            const modalTitle = document.getElementById('modalProjectTitle');

            modalTitle.textContent = `${project.name} (${project.code})`;
            const activeTab = defaultTab;

            modalBody.innerHTML = `
                <div class="modal-nav-tabs">
                    <button class="modal-tab-btn ${activeTab === 'lead' ? 'active' : ''}" onclick="App.renderModalTab('${project.id}', 'lead')">
                        <i class="ri-user-star-line"></i> Team Lead Profile
                    </button>
                    <button class="modal-tab-btn ${activeTab === 'members' ? 'active' : ''}" onclick="App.renderModalTab('${project.id}', 'members')">
                        <i class="ri-group-line"></i> Assigned Members (${project.teamMembers ? project.teamMembers.length : 0})
                    </button>
                    <button class="modal-tab-btn ${activeTab === 'issues' || activeTab === 'add-issue' ? 'active' : ''}" onclick="App.renderModalTab('${project.id}', 'issues')">
                        <i class="ri-error-warning-line"></i> Open PRs &amp; Issues
                    </button>
                    <button class="modal-tab-btn ${activeTab === 'tasks' || activeTab === 'status' ? 'active' : ''}" onclick="App.renderModalTab('${project.id}', 'tasks')">
                        <i class="ri-checkbox-multiple-line"></i> Milestones &amp; Progress
                    </button>
                    ${project.id === 'tce-sunset' ? `
                    <button class="modal-tab-btn ${activeTab === 'sunset-audit' ? 'active' : ''}" onclick="App.renderModalTab('${project.id}', 'sunset-audit')" style="color: var(--accent-orange);">
                        <i class="ri-time-line"></i> Sunset Migration Audit
                    </button>` : ''}
                    ${project.id === 'catia-plm' || project.id === 'awc' ? `
                    <button class="modal-tab-btn ${activeTab === 'catia-matrix' ? 'active' : ''}" onclick="App.renderModalTab('${project.id}', 'catia-matrix')" style="color: var(--accent-purple);">
                        <i class="ri-box-3-line"></i> AWC CATIA Matrix
                    </button>` : ''}
                </div>

                <div id="modalTabContainer"></div>
            `;

            this.renderModalTab(project.id, activeTab);
            modal.classList.add('active');
        } catch (e) {
            console.error('Failed opening project modal:', e);
        }
    },

    async renderModalTab(projectId, tabName) {
        const project = await API.getProjectById(projectId);
        if (!project) return;

        const container = document.getElementById('modalTabContainer');
        if (!container) return;

        document.querySelectorAll('.modal-tab-btn').forEach(btn => btn.classList.remove('active'));
        const activeBtn = Array.from(document.querySelectorAll('.modal-tab-btn')).find(b => b.getAttribute('onclick')?.includes(`'${tabName}'`));
        if (activeBtn) activeBtn.classList.add('active');

        if (tabName === 'lead') {
            container.innerHTML = `
                <div class="modal-lead-card">
                    <img src="${(project.lead && project.lead.avatar) ? project.lead.avatar : 'assets/alex.jpg'}" alt="${project.lead ? project.lead.name : 'Lead'}" class="modal-lead-img" />
                    <div>
                        <h3 style="font-size: 1.2rem; font-weight: 800; color: var(--text-primary);">${project.lead ? project.lead.name : 'Team Lead'}</h3>
                        <p style="font-size: 0.85rem; color: var(--primary-blue); font-weight: 600; margin-bottom: 0.4rem;">${project.lead ? (project.lead.role || project.lead.title) : 'PLM Lead'}</p>
                        <p style="font-size: 0.82rem; color: var(--text-secondary); margin-bottom: 0.75rem; line-height: 1.5;">${project.lead ? project.lead.bio : ''}</p>
                        <div style="font-size: 0.78rem; color: var(--text-muted); display: flex; gap: 1.2rem; flex-wrap: wrap;">
                            <span><i class="ri-building-line" style="color: var(--primary-cyan);"></i> ${project.lead ? project.lead.department : 'Global Engineering'}</span>
                            <span><i class="ri-map-pin-line" style="color: var(--accent-orange);"></i> ${project.lead ? project.lead.location : 'HQ'}</span>
                            <span><i class="ri-mail-line" style="color: var(--accent-green);"></i> <a href="mailto:${project.lead ? project.lead.email : 'lead@nexusplm.io'}" style="color: inherit; text-decoration: none;">${project.lead ? project.lead.email : 'lead@nexusplm.io'}</a></span>
                        </div>
                    </div>
                </div>
            `;
        } else if (tabName === 'members') {
            container.innerHTML = `
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.85rem;">
                    ${(project.teamMembers || []).map(m => `
                        <div style="display: flex; align-items: center; gap: 0.75rem; background: rgba(255,255,255,0.03); padding: 0.75rem 0.9rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
                            <img src="${m.avatar || 'assets/alex.jpg'}" alt="${m.name}" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 1px solid var(--primary-cyan);" />
                            <div>
                                <div style="font-size: 0.88rem; font-weight: 700; color: var(--text-primary);">${m.name}</div>
                                <div style="font-size: 0.75rem; color: var(--primary-cyan); font-weight: 600;">${m.role}</div>
                                <div style="font-size: 0.7rem; color: var(--text-muted);">${m.location}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        } else if (tabName === 'issues' || tabName === 'add-issue') {
            container.innerHTML = `
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.75rem;">
                    <h4 style="font-size: 0.85rem; text-transform: uppercase; color: var(--accent-orange); font-weight: 700;">
                        <i class="ri-error-warning-line"></i> Open Problem Reports &amp; Escalated Incidents
                    </h4>
                    <button class="btn-action btn-primary" style="padding: 0.35rem 0.75rem; font-size: 0.75rem;" onclick="App.showAddIssueForm('${project.id}')">
                        <i class="ri-add-line"></i> Log Problem Report
                    </button>
                </div>

                <div id="addIssueFormContainer" style="display: ${tabName === 'add-issue' ? 'block' : 'none'}; background: rgba(255,255,255,0.04); padding: 1rem; border-radius: var(--radius-sm); margin-bottom: 1rem; border: 1px solid var(--border-accent);">
                    <h5 style="color: var(--text-primary); font-size: 0.85rem; margin-bottom: 0.5rem;">Log Problem Report / Issue to Database</h5>
                    <input type="text" id="newIssueSummary" placeholder="Issue summary description..." style="width: 100%; padding: 0.5rem; background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-primary); border-radius: 4px; margin-bottom: 0.5rem;" />
                    <div style="display: flex; gap: 0.5rem;">
                        <select id="newIssuePriority" style="padding: 0.5rem; background: var(--bg-card); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 4px;">
                            <option value="High">Priority: High (P1/P2)</option>
                            <option value="Medium" selected>Priority: Medium (P3)</option>
                            <option value="Low">Priority: Low (P4)</option>
                        </select>
                        <button class="btn-action btn-primary" onclick="App.submitNewIssue('${project.id}')">Save to DB</button>
                    </div>
                </div>

                <div style="display: flex; flex-direction: column; gap: 0.6rem;">
                    ${(project.openIssues || []).map(iss => `
                        <div style="display: flex; align-items: center; justify-content: space-between; background: rgba(245, 158, 11, 0.06); border: 1px solid rgba(245, 158, 11, 0.2); padding: 0.75rem 1rem; border-radius: var(--radius-sm);">
                            <div>
                                <span style="font-family: 'JetBrains Mono', monospace; font-size: 0.75rem; color: var(--accent-orange); font-weight: 700; margin-right: 0.5rem;">${iss.id}</span>
                                <span style="font-size: 0.85rem; font-weight: 600; color: var(--text-primary);">${iss.summary}</span>
                            </div>
                            <div style="text-align: right;">
                                <span class="badge-priority priority-${iss.priority === 'High' ? 'p1' : 'p3'}">${iss.priority}</span>
                                <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 0.2rem;">Owner: ${iss.owner}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        } else if (tabName === 'tasks' || tabName === 'status') {
            container.innerHTML = `
                <div style="background: rgba(59, 130, 246, 0.06); border: 1px solid var(--border-accent); padding: 1rem; border-radius: var(--radius-sm); margin-bottom: 1rem;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                        <span style="font-size: 0.82rem; font-weight: 700; color: var(--text-primary);">Overall Completion Progress</span>
                        <span id="modalProgressLabel" style="font-family: 'JetBrains Mono', monospace; font-weight: 800; color: var(--primary-cyan);">${project.overallProgress || 0}%</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: 0.85rem;">
                        <input type="range" id="modalProgressSlider" min="0" max="100" value="${project.overallProgress || 0}" style="flex: 1; accent-color: var(--primary-cyan);" oninput="document.getElementById('modalProgressLabel').textContent = this.value + '%'" />
                        <button class="btn-action btn-primary" style="padding: 0.35rem 0.85rem; font-size: 0.78rem;" onclick="App.saveProjectProgress('${project.id}')">Update DB</button>
                    </div>
                </div>
                <div style="display: flex; flex-direction: column; gap: 0.75rem;">
                    ${(project.tasks || []).map(t => `
                        <div style="background: rgba(255,255,255,0.03); padding: 0.85rem 1rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
                            <div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 0.35rem;">
                                <span style="font-weight: 600; color: var(--text-primary);">${t.title}</span>
                                <span style="font-size: 0.78rem; color: var(--primary-cyan); font-weight: 700;">${t.progress}% (${t.status})</span>
                            </div>
                            <div class="progress-bar-bg">
                                <div class="progress-bar-fill" style="width: ${t.progress}%;"></div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        } else if (tabName === 'sunset-audit') {
            container.innerHTML = `
                <div style="background: rgba(245, 158, 11, 0.05); border: 1px solid rgba(245, 158, 11, 0.3); border-radius: var(--radius-md); padding: 1.25rem;">
                    <h4 style="color: var(--accent-orange); font-size: 1rem; font-weight: 800; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.4rem;">
                        <i class="ri-time-line"></i> Legacy TCE Oracle Decommissioning &amp; Cutover Matrix
                    </h4>
                    <p style="font-size: 0.83rem; color: var(--text-secondary); margin-bottom: 1rem;">
                        Audit telemetry for 18+ years of legacy enterprise CAD drawings, chassis assemblies, and powertrain specs being migrated into TCUA 14.3.
                    </p>
                    <table class="ticket-table" style="width: 100%; font-size: 0.8rem;">
                        <thead>
                            <tr>
                                <th>Dataset Category</th>
                                <th>Legacy Records</th>
                                <th>Extracted to Delta Pipeline</th>
                                <th>TCUA Checksum Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Heavy Chassis Assembly CAD</td>
                                <td>420,000 Datasets</td>
                                <td><span style="color: var(--accent-green); font-weight: 700;">100% Extracted</span></td>
                                <td><span class="status-badge status-on-track">Pass (0 Errors)</span></td>
                            </tr>
                            <tr>
                                <td>Modular Cabin Sheet Metal</td>
                                <td>280,000 Datasets</td>
                                <td><span style="color: var(--accent-green); font-weight: 700;">98% Extracted</span></td>
                                <td><span class="status-badge status-on-track">Pass (0 Errors)</span></td>
                            </tr>
                            <tr>
                                <td>Powertrain &amp; EV Drivetrain Revisions</td>
                                <td>150,000 Datasets</td>
                                <td><span style="color: var(--accent-orange); font-weight: 700;">85% Extracted</span></td>
                                <td><span class="status-badge status-warning">In Verification</span></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            `;
        } else if (tabName === 'catia-matrix') {
            container.innerHTML = `
                <div style="background: rgba(139, 92, 246, 0.05); border: 1px solid rgba(139, 92, 246, 0.3); border-radius: var(--radius-md); padding: 1.25rem;">
                    <h4 style="color: var(--accent-purple); font-size: 1rem; font-weight: 800; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.4rem;">
                        <i class="ri-box-3-line"></i> CATIA V5 / 3DEXPERIENCE &amp; TCUA Integration Matrix
                    </h4>
                    <p style="font-size: 0.83rem; color: var(--text-secondary); margin-bottom: 1rem;">
                        Bi-directional integration status across CAD design workstations in global R&amp;D studios and plant design cells.
                    </p>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                        <div style="background: rgba(0,0,0,0.3); padding: 0.85rem; border-radius: 8px; border: 1px solid var(--border-color);">
                            <div style="font-weight: 700; color: var(--primary-cyan); font-size: 0.85rem;">CATIA V5-6 Adapter (TCIC)</div>
                            <div style="font-size: 0.78rem; color: var(--text-secondary); margin-top: 0.2rem;">Version: v14.3.0.4 • Save Handler: Operational</div>
                        </div>
                        <div style="background: rgba(0,0,0,0.3); padding: 0.85rem; border-radius: 8px; border: 1px solid var(--border-color);">
                            <div style="font-weight: 700; color: var(--accent-purple); font-size: 0.85rem;">Automated JT Mesh Generator</div>
                            <div style="font-size: 0.78rem; color: var(--text-secondary); margin-top: 0.2rem;">Tessellation Engine: Active (Avg 1.2 sec/part)</div>
                        </div>
                    </div>
                </div>
            `;
        }
    },

    async saveProjectProgress(projectId) {
        const slider = document.getElementById('modalProgressSlider');
        if (!slider) return;
        const progress = Number(slider.value);
        const res = await API.updateProjectProgress(projectId, progress);
        if (res.success) {
            this.showToast(`Updated project progress to ${progress}% in database`);
            await this.loadProjects();
        }
    },

    showAddIssueForm() {
        const form = document.getElementById('addIssueFormContainer');
        if (form) form.style.display = form.style.display === 'none' ? 'block' : 'none';
    },

    async submitNewIssue(projectId) {
        const summaryInput = document.getElementById('newIssueSummary');
        const prioritySelect = document.getElementById('newIssuePriority');

        if (!summaryInput || !summaryInput.value) {
            this.showToast('Please enter an issue summary');
            return;
        }

        const res = await API.addIssueToProject(projectId, {
            summary: summaryInput.value,
            priority: prioritySelect.value,
            owner: 'Engineering Lead'
        });

        if (res.success) {
            this.showToast('Issue logged in database successfully!');
            await this.loadKPIs();
            await this.openProjectModal(projectId, 'issues');
        }
    },

    closeModal() {
        const modal = document.getElementById('projectModalOverlay');
        if (modal) modal.classList.remove('active');
    },

    openAddProjectModal() {
        const modal = document.getElementById('projectModalOverlay');
        const modalBody = document.getElementById('modalContentBody');
        const modalTitle = document.getElementById('modalProjectTitle');

        modalTitle.textContent = 'Create New PLM / CAx Project';

        modalBody.innerHTML = `
            <form id="newProjectForm" style="display: flex; flex-direction: column; gap: 1rem;" onsubmit="App.handleCreateProject(event)">
                <div>
                    <label style="font-size: 0.8rem; color: var(--text-secondary); display: block; margin-bottom: 0.3rem;">Project Name *</label>
                    <input type="text" id="pName" required placeholder="e.g. Powertrain Calibration PLM Sync" style="width:100%; padding: 0.65rem; background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-primary); border-radius: 6px;" />
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                    <div>
                        <label style="font-size: 0.8rem; color: var(--text-secondary); display: block; margin-bottom: 0.3rem;">Project Code *</label>
                        <input type="text" id="pCode" required placeholder="e.g. ENT-ENG-01" style="width:100%; padding: 0.65rem; background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-primary); border-radius: 6px;" />
                    </div>
                    <div>
                        <label style="font-size: 0.8rem; color: var(--text-secondary); display: block; margin-bottom: 0.3rem;">TCUA Branch</label>
                        <select id="pBranch" style="width:100%; padding: 0.65rem; background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-primary); border-radius: 6px;">
                            <option value="plm">PLM Branch</option>
                            <option value="catia">CATIA in PLM Branch</option>
                            <option value="digital-mfg">Digital Mfg Branch</option>
                            <option value="cae-sim">CAE &amp; Simulation Branch</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label style="font-size: 0.8rem; color: var(--text-secondary); display: block; margin-bottom: 0.3rem;">Location</label>
                    <input type="text" id="pLocation" placeholder="North America R&D HQ / Stuttgart Plant" style="width:100%; padding: 0.65rem; background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-primary); border-radius: 6px;" />
                </div>

                <div>
                    <label style="font-size: 0.8rem; color: var(--text-secondary); display: block; margin-bottom: 0.3rem;">Description</label>
                    <textarea id="pDesc" rows="3" placeholder="Brief description of the initiative..." style="width:100%; padding: 0.65rem; background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-primary); border-radius: 6px;"></textarea>
                </div>

                <div style="display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 0.5rem;">
                    <button type="button" class="btn-action" onclick="App.closeModal()">Cancel</button>
                    <button type="submit" class="btn-action btn-primary"><i class="ri-add-circle-line"></i> Save to Database</button>
                </div>
            </form>
        `;

        modal.classList.add('active');
    },

    async handleCreateProject(e) {
        e.preventDefault();
        const name = document.getElementById('pName').value;
        const code = document.getElementById('pCode').value;
        const branch = document.getElementById('pBranch').value;
        const location = document.getElementById('pLocation').value;
        const description = document.getElementById('pDesc').value;

        const res = await API.createProject({
            name, code, branch, location, description,
            status: 'On Track',
            overallProgress: 15
        });

        if (res.success) {
            this.showToast('New project created and saved to database!');
            this.closeModal();
            await this.loadKPIs();
            await this.loadProjects();
        }
    },

    openAddTicketModal() {
        const modal = document.getElementById('projectModalOverlay');
        const modalBody = document.getElementById('modalContentBody');
        const modalTitle = document.getElementById('modalProjectTitle');

        modalTitle.textContent = 'Log New Support TMS Incident';

        modalBody.innerHTML = `
            <form id="newTicketForm" style="display: flex; flex-direction: column; gap: 1rem;" onsubmit="App.handleCreateTicket(event)">
                <div>
                    <label style="font-size: 0.8rem; color: var(--text-secondary); display: block; margin-bottom: 0.3rem;">Incident Summary *</label>
                    <input type="text" id="tSummary" required placeholder="e.g. AWC BOM expansion timeout on heavy assembly" style="width:100%; padding: 0.65rem; background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-primary); border-radius: 6px;" />
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                    <div>
                        <label style="font-size: 0.8rem; color: var(--text-secondary); display: block; margin-bottom: 0.3rem;">Priority</label>
                        <select id="tPriority" style="width:100%; padding: 0.65rem; background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-primary); border-radius: 6px;">
                            <option value="P1 - Line Block">P1 - Line Block</option>
                            <option value="P2 - Major Impact">P2 - Major Impact</option>
                            <option value="P3 - Standard Query" selected>P3 - Standard Query</option>
                            <option value="P4 - Minor Enhancement">P4 - Minor Enhancement</option>
                        </select>
                    </div>
                    <div>
                        <label style="font-size: 0.8rem; color: var(--text-secondary); display: block; margin-bottom: 0.3rem;">Module</label>
                        <select id="tModule" style="width:100%; padding: 0.65rem; background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-primary); border-radius: 6px;">
                            <option value="AWC Interface">AWC Interface</option>
                            <option value="CATIA-TCUA Sync">CATIA-TCUA Sync</option>
                            <option value="TCUA Core Server">TCUA Core Server</option>
                            <option value="MPP & Plant Line">MPP &amp; Plant Line</option>
                            <option value="PR Workflow">PR Workflow</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label style="font-size: 0.8rem; color: var(--text-secondary); display: block; margin-bottom: 0.3rem;">Assigned Owner</label>
                    <input type="text" id="tOwner" value="David Miller" style="width:100%; padding: 0.65rem; background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-primary); border-radius: 6px;" />
                </div>

                <div style="display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 0.5rem;">
                    <button type="button" class="btn-action" onclick="App.closeModal()">Cancel</button>
                    <button type="submit" class="btn-action btn-primary"><i class="ri-ticket-2-line"></i> Submit Ticket</button>
                </div>
            </form>
        `;

        modal.classList.add('active');
    },

    async handleCreateTicket(e) {
        e.preventDefault();
        const summary = document.getElementById('tSummary').value;
        const priority = document.getElementById('tPriority').value;
        const module = document.getElementById('tModule').value;
        const owner = document.getElementById('tOwner').value;

        const res = await API.createTMSTicket({ summary, priority, module, owner });
        if (res.success) {
            this.showToast('Support ticket logged to database!');
            this.closeModal();
            await this.loadTMS();
        }
    },

    bindEvents() {
        document.querySelectorAll('.nav-item[data-tab-nav]').forEach(item => {
            item.addEventListener('click', (e) => {
                const targetTab = e.currentTarget.getAttribute('data-tab-nav');
                this.switchTab(targetTab);
            });
        });

        document.querySelectorAll('.branch-nav-item[data-branch-nav]').forEach(item => {
            item.addEventListener('click', (e) => {
                const branchId = e.currentTarget.getAttribute('data-branch-nav');
                const branchName = e.currentTarget.innerText.trim();
                this.filterBranch(branchId, branchName);
            });
        });

        const searchInput = document.getElementById('globalSearchInput');
        if (searchInput) {
            searchInput.addEventListener('input', async (e) => {
                this.searchQuery = e.target.value.toLowerCase();
                await this.loadProjects();
            });
        }

        const modalOverlay = document.getElementById('projectModalOverlay');
        if (modalOverlay) {
            modalOverlay.addEventListener('click', (e) => {
                if (e.target === modalOverlay) this.closeModal();
            });
        }

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.project-menu-dropdown-wrapper')) {
                this.closeAllContextMenus();
            }
        });
    },

    showToast(message) {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<i class="ri-checkbox-circle-fill" style="color: var(--primary-cyan); font-size: 1.1rem;"></i> <span>${message}</span>`;
        container.appendChild(toast);

        setTimeout(() => toast.remove(), 3500);
    }
};
