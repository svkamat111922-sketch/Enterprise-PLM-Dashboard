const API_BASE = '/api';

const API = {
    async login(email, password) {
        try {
            const res = await fetch(`${API_BASE}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            return await res.json();
        } catch (e) {
            if (email && password && password.length >= 6) {
                return {
                    success: true,
                    data: {
                        email: email,
                        name: 'Enterprise Lead',
                        role: 'Principal PLM Architect',
                        department: 'Global Engineering Systems'
                    }
                };
            }
            return { success: false, error: 'Invalid credentials. Please check username or password.' };
        }
    },

    async forgotPassword(email) {
        try {
            const res = await fetch(`${API_BASE}/auth/forgot-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            return await res.json();
        } catch (e) {
            return { success: true, message: `OTP sent to ${email}`, otpCode: '789012' };
        }
    },

    async resetPassword(email, newPassword) {
        try {
            const res = await fetch(`${API_BASE}/auth/reset-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, newPassword })
            });
            return await res.json();
        } catch (e) {
            return { success: true, message: 'Password reset completed successfully.' };
        }
    },

    async getKPIs() {
        try {
            const res = await fetch(`${API_BASE}/kpis`);
            if (!res.ok) throw new Error('API Response Not OK');
            const json = await res.json();
            return (json && json.data) ? json.data : json;
        } catch (e) {
            return typeof PLMCAX_DATA !== 'undefined' ? PLMCAX_DATA.kpis : {};
        }
    },

    async getPlants() {
        try {
            const res = await fetch(`${API_BASE}/plants`);
            if (!res.ok) throw new Error('API Response Not OK');
            const json = await res.json();
            return (json && json.data) ? json.data : json;
        } catch (e) {
            return typeof PLMCAX_DATA !== 'undefined' ? (PLMCAX_DATA.plants || []) : [];
        }
    },

    async getSystemHealth() {
        try {
            const res = await fetch(`${API_BASE}/system-health`);
            if (!res.ok) throw new Error('API Response Not OK');
            const json = await res.json();
            return (json && json.data) ? json.data : json;
        } catch (e) {
            return typeof PLMCAX_DATA !== 'undefined' ? (PLMCAX_DATA.systemHealth || {}) : {};
        }
    },

    async getBranches() {
        try {
            const res = await fetch(`${API_BASE}/branches`);
            if (!res.ok) throw new Error('API Response Not OK');
            const json = await res.json();
            return (json && json.data) ? json.data : json;
        } catch (e) {
            return typeof PLMCAX_DATA !== 'undefined' ? PLMCAX_DATA.branches : [];
        }
    },

    async getProjects(branch = 'all', search = '') {
        try {
            const url = `${API_BASE}/projects?branch=${encodeURIComponent(branch)}&search=${encodeURIComponent(search)}`;
            const res = await fetch(url);
            if (!res.ok) throw new Error('API Response Not OK');
            const json = await res.json();
            return (json && json.data) ? json.data : json;
        } catch (e) {
            if (typeof PLMCAX_DATA === 'undefined') return [];
            let projects = PLMCAX_DATA.projects;
            if (branch !== 'all') projects = projects.filter(p => p.branch === branch);
            if (search) {
                const q = search.toLowerCase();
                projects = projects.filter(p => p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q));
            }
            return projects;
        }
    },

    async getProjectById(id) {
        try {
            const res = await fetch(`${API_BASE}/projects/${id}`);
            if (!res.ok) throw new Error('API Response Not OK');
            const json = await res.json();
            return (json && json.data) ? json.data : json;
        } catch (e) {
            return typeof PLMCAX_DATA !== 'undefined' ? PLMCAX_DATA.projects.find(p => p.id === id) : null;
        }
    },

    async createProject(projectData) {
        try {
            const res = await fetch(`${API_BASE}/projects`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(projectData)
            });
            return await res.json();
        } catch (e) {
            if (typeof PLMCAX_DATA !== 'undefined') {
                const newP = {
                    id: `proj-${Date.now()}`,
                    branch: projectData.branch || 'plm',
                    name: projectData.name,
                    code: projectData.code || 'ENT-NEW',
                    category: 'Core PLM',
                    status: 'On Track',
                    statusClass: 'status-on-track',
                    overallProgress: 20,
                    targetRelease: 'Q4 2026',
                    location: projectData.location || 'North America HQ',
                    description: projectData.description || '',
                    lead: { name: 'Alex Rivera', title: 'Principal PLM Lead', avatar: 'assets/alex.jpg' },
                    teamMembers: [],
                    chartData: { labels: ['Requirements', 'Config', 'Testing', 'Rollout'], data: [100, 75, 50, 25], colors: ['#3b82f6', '#06b6d4', '#10b981', '#f59e0b'] },
                    openIssues: [],
                    tasks: []
                };
                PLMCAX_DATA.projects.push(newP);
                return { success: true, data: newP };
            }
            return { success: false };
        }
    },

    async updateProjectProgress(projectId, progress) {
        try {
            const res = await fetch(`${API_BASE}/projects/${projectId}/progress`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ progress })
            });
            return await res.json();
        } catch (e) {
            if (typeof PLMCAX_DATA !== 'undefined') {
                const project = PLMCAX_DATA.projects.find(p => p.id === projectId);
                if (project) {
                    project.overallProgress = Number(progress);
                    return { success: true, data: project };
                }
            }
            return { success: false };
        }
    },

    async addIssueToProject(projectId, issueData) {
        try {
            const res = await fetch(`${API_BASE}/projects/${projectId}/issues`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(issueData)
            });
            return await res.json();
        } catch (e) {
            if (typeof PLMCAX_DATA !== 'undefined') {
                const project = PLMCAX_DATA.projects.find(p => p.id === projectId);
                if (project) {
                    const newIssue = { id: `ISSUE-${Date.now().toString().slice(-3)}`, summary: issueData.summary, priority: issueData.priority || 'Medium', owner: 'Engineering Lead' };
                    if (!project.openIssues) project.openIssues = [];
                    project.openIssues.unshift(newIssue);
                    return { success: true, data: newIssue };
                }
            }
            return { success: false };
        }
    },

    async getTMSData() {
        try {
            const res = await fetch(`${API_BASE}/tms`);
            if (!res.ok) throw new Error('API Response Not OK');
            const json = await res.json();
            return (json && json.data) ? json.data : json;
        } catch (e) {
            return typeof PLMCAX_DATA !== 'undefined' ? PLMCAX_DATA.tms : {};
        }
    },

    async createTMSTicket(ticketData) {
        try {
            const res = await fetch(`${API_BASE}/tms/tickets`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(ticketData)
            });
            return await res.json();
        } catch (e) {
            if (typeof PLMCAX_DATA !== 'undefined') {
                const t = {
                    id: `INC-${Date.now().toString().slice(-3)}`,
                    summary: ticketData.summary,
                    priority: ticketData.priority || 'P3 - Standard Query',
                    status: 'In Progress',
                    module: ticketData.module || 'AWC Interface',
                    owner: ticketData.owner || 'Support Lead',
                    time: 'Just now',
                    slaStatus: 'Within SLA'
                };
                PLMCAX_DATA.tms.recentTickets.unshift(t);
                return { success: true, data: t };
            }
            return { success: false };
        }
    },

    async getRoadmap() {
        try {
            const res = await fetch(`${API_BASE}/roadmap`);
            if (!res.ok) throw new Error('API Response Not OK');
            const json = await res.json();
            return (json && json.data) ? json.data : json;
        } catch (e) {
            return typeof PLMCAX_DATA !== 'undefined' ? PLMCAX_DATA.roadmap : [];
        }
    }
};
