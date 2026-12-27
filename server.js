/**
 * NEXUSPLM ENTERPRISE COMMAND CENTER - BACKEND REST API SERVER
 * Full-Stack PLM & CAx Operations Intelligence Platform
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db/database');

const app = express();
const PORT = process.env.PORT || 8088;

app.use(cors());
app.use(express.json());

// Serve Static Frontend Files
app.use(express.static(path.join(__dirname, 'public')));

// =======================================================
// REST API ENDPOINTS
// =======================================================

// 1. Health Check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ONLINE',
        system: 'NexusPLM Enterprise Intelligence Control Tower API',
        version: '2.0.0',
        timestamp: new Date().toISOString(),
        database: 'Connected'
    });
});

// 2. User Authentication Login
app.post('/api/auth/login', (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success: false, error: 'Email and Password are required' });
        }
        const user = db.authenticateUser(email, password);
        if (!user) {
            return res.status(401).json({ success: false, error: 'Invalid credentials. Please check username or password.' });
        }
        res.json({ success: true, message: 'Authentication successful', data: user });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 3. Password Recovery / Reset
app.post('/api/auth/forgot-password', (req, res) => {
    try {
        const { email } = req.body;
        if (email) {
            return res.json({ success: true, message: `Reset OTP sent to ${email}`, otpCode: '789012' });
        }
        res.status(400).json({ success: false, error: 'Email address is required' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.post('/api/auth/reset-password', (req, res) => {
    try {
        const { email, newPassword } = req.body;
        if (email && newPassword) {
            db.resetPassword(email, newPassword);
        }
        res.json({ success: true, message: 'Password updated successfully.' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 4. Get Executive Dashboard KPIs
app.get('/api/kpis', (req, res) => {
    try {
        const kpis = db.getKPIs();
        res.json({ success: true, data: kpis });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 5. Get System Health & Gauges
app.get('/api/system-health', (req, res) => {
    try {
        const health = db.getSystemHealth();
        res.json({ success: true, data: health });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 6. Get TCUA Branches
app.get('/api/branches', (req, res) => {
    try {
        const branches = db.getBranches();
        res.json({ success: true, count: branches.length, data: branches });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 7. Get All Enterprise Projects (Supports branch and search filtering)
app.get('/api/projects', (req, res) => {
    try {
        const branch = req.query.branch || 'all';
        const search = req.query.search || req.query.query || '';
        const projects = db.getProjects(branch, search);
        res.json({ success: true, count: projects.length, data: projects });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 8. Get Specific Project Details by ID
app.get('/api/projects/:id', (req, res) => {
    try {
        const project = db.getProjectById(req.params.id);
        if (!project) {
            return res.status(404).json({ success: false, error: 'Project not found' });
        }
        res.json({ success: true, data: project });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 9. Create New Project
app.post('/api/projects', (req, res) => {
    try {
        const newProj = db.createProject(req.body);
        res.json({ success: true, message: 'Project created successfully', data: newProj });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 10. Update Project Progress
app.patch('/api/projects/:id/progress', (req, res) => {
    try {
        const { progress } = req.body;
        if (progress === undefined || progress < 0 || progress > 100) {
            return res.status(400).json({ success: false, error: 'Valid progress (0-100) is required' });
        }
        const updatedProject = db.updateProjectProgress(req.params.id, Number(progress));
        if (!updatedProject) {
            return res.status(404).json({ success: false, error: 'Project not found' });
        }
        res.json({ success: true, message: 'Progress updated', data: updatedProject });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 11. Add New Issue Ticket to Project
app.post('/api/projects/:id/issues', (req, res) => {
    try {
        const { summary, priority = 'Medium', owner = 'Engineering Lead' } = req.body;
        if (!summary) {
            return res.status(400).json({ success: false, error: 'Summary is required' });
        }
        const newIssue = db.addIssueToProject(req.params.id, { summary, priority, owner });
        if (!newIssue) {
            return res.status(404).json({ success: false, error: 'Project not found' });
        }
        res.json({ success: true, message: 'Issue created successfully', data: newIssue });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 12. Get Global Plant Telemetry
app.get('/api/plants', (req, res) => {
    try {
        const plants = db.getPlants();
        res.json({ success: true, count: plants.length, data: plants });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 13. Get Support TMS Helpdesk Status & Leads
app.get('/api/tms', (req, res) => {
    try {
        const tms = db.getTMSData();
        res.json({ success: true, data: tms });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 14. Create New Support TMS Ticket
app.post('/api/tms/tickets', (req, res) => {
    try {
        const { summary, priority, module, owner } = req.body;
        if (!summary) {
            return res.status(400).json({ success: false, error: 'Ticket summary is required' });
        }
        const newTicket = db.addTMSTicket({ summary, priority, module, owner });
        res.json({ success: true, message: 'Support ticket logged successfully', data: newTicket });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 15. Get Strategic Roadmap (2026 - 2027)
app.get('/api/roadmap', (req, res) => {
    try {
        const roadmap = db.getRoadmap();
        res.json({ success: true, count: roadmap.length, data: roadmap });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 16. Get Open Issue Tickets Across All Projects
app.get('/api/issues', (req, res) => {
    try {
        const projects = db.getProjects();
        const allIssues = projects.flatMap(p => (p.openIssues || []).map(i => ({
            ...i,
            projectId: p.id,
            projectName: p.name
        })));
        res.json({ success: true, count: allIssues.length, data: allIssues });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 17. Get Active CAD Seats Breakdown
app.get('/api/cad-seats', (req, res) => {
    try {
        const projects = db.getProjects();
        const cadSeats = projects.map(p => ({
            projectId: p.id,
            projectName: p.name,
            code: p.code,
            location: p.location,
            techStack: p.techStack,
            lead: p.lead ? p.lead.name : 'Unassigned'
        }));
        res.json({ success: true, totalActiveSeats: 842, data: cadSeats });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 18. System Activities Stream
app.get('/api/activities', (req, res) => {
    try {
        const activities = [
            { id: 1, time: '10 mins ago', user: 'Rahul Deshmukh', action: 'Uploaded CATIA V5 surface sync package for Modular Chassis', type: 'CATIA' },
            { id: 2, time: '25 mins ago', user: 'Alex Rivera', action: 'Released AWC Modernization v14.3.2 patch to North America HQ', type: 'AWC' },
            { id: 3, time: '1 hour ago', user: 'Pooja N.', action: 'Resolved legacy revision mismatch on Series-A steering column', type: 'TCE' },
            { id: 4, time: '2 hours ago', user: 'Deepak R.', action: 'Deployed touch terminal MPP work instruction fix at Tokyo Hub', type: 'MPP' },
            { id: 5, time: '3 hours ago', user: 'Ananya Sharma', action: 'Approved multi-level delegation timeout for quality managers', type: 'PR' }
        ];
        res.json({ success: true, count: activities.length, data: activities });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Fallback to index.html for SPA routing
app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`=======================================================`);
    console.log(`NEXUSPLM ENTERPRISE COMMAND CENTER SERVER ACTIVE`);
    console.log(`Local Access: http://localhost:${PORT}`);
    console.log(`=======================================================`);
});
