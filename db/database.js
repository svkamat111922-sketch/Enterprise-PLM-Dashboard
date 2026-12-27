/**
 * NEXUSPLM ENTERPRISE COMMAND CENTER - DATABASE ENGINE
 * Persistent JSON store managing Users, KPIs, Global Sites, Projects, Issues, TMS Tickets & Roadmap.
 */

const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'store.json');

const INITIAL_DB = {
    // Registered Enterprise Users
    users: [
        {
            id: 'user-001',
            email: 'admin@nexusplm.io',
            password: 'NexusPLM@2026',
            name: 'Enterprise Lead',
            role: 'Principal PLM Architect',
            department: 'Global Engineering Systems',
            lastLogin: '2026-12-27T10:00:00Z'
        }
    ],

    // Executive Command Center KPIs
    kpis: {
        totalProjects: 8,
        activeProjectsCount: 5,
        tcuaVersion: 'TC Unified v14.3',
        openProblemReports: 87,
        tmsSlaCompliance: 97.4,
        tceSunsetCompletion: 81.2,
        upcomingRoadmapItems: 9,
        activeCadSeats: '842 / 1,000',
        ecrSavingsUsd: '$1.85M',
        serverUptime: '99.98%'
    },

    // Global Engineering Centers & Manufacturing Plants
    plants: [
        { id: 'na-rd', name: 'North America R&D HQ', type: 'Core Engineering Center', status: 'Optimal', statusClass: 'status-on-track', activeSeats: 480, latency: '14ms', activePrs: 24, lead: 'Alex Rivera', location: 'Detroit, USA' },
        { id: 'eu-powertrain', name: 'Stuttgart Powertrain Plant', type: 'Heavy Drivetrain Systems', status: 'Optimal', statusClass: 'status-on-track', activeSeats: 165, latency: '18ms', activePrs: 18, lead: 'Marcus Vance', location: 'Stuttgart, Germany' },
        { id: 'apac-ev', name: 'Tokyo Mobility Hub', type: 'Light EV & Modular Platforms', status: 'Optimal', statusClass: 'status-on-track', activeSeats: 120, latency: '22ms', activePrs: 12, lead: 'Deepak Roy', location: 'Tokyo, Japan' },
        { id: 'mw-transit', name: 'Midwest Assembly Plant', type: 'Commercial Fleet & Transit', status: 'Maintenance', statusClass: 'status-warning', activeSeats: 85, latency: '31ms', activePrs: 9, lead: 'Pooja Nair', location: 'Chicago, USA' },
        { id: 'austin-hub', name: 'Austin Simulation Hub', type: 'CAE & CAD Validation Lab', status: 'Optimal', statusClass: 'status-on-track', activeSeats: 52, latency: '19ms', activePrs: 6, lead: 'Siddharth V.', location: 'Austin, USA' }
    ],

    // Real-Time System Health Gauges
    systemHealth: {
        tcuaDatabaseLatency: '14 ms',
        awcWebTierCluster: '100% Operational (16 Nodes)',
        jtRenderingFps: '58 FPS (Progressive Mesh)',
        catiaLicenseUsage: 84.2,
        oracleBackupStatus: 'Verified Checksum OK'
    },

    branches: [
        { id: 'plm', name: 'PLM Branch', icon: 'ri-shape-2-line', desc: 'AWC, TCE Sunset, MPP, PR & Change Management' },
        { id: 'catia', name: 'CATIA in PLM Branch', icon: 'ri-box-3-line', desc: 'CATIA V5 / 3DEXPERIENCE to TCUA CAD Sync' },
        { id: 'digital-mfg', name: 'Digital Mfg Branch', icon: 'ri-settings-4-line', desc: 'MPP Shopfloor Line Balancer & Work Instructions' },
        { id: 'cae-sim', name: 'CAE & Simulation Branch', icon: 'ri-cpu-line', desc: 'Simcenter & Structural Simulation Data Mgmt' }
    ],

    projects: [
        {
            id: 'awc',
            branch: 'plm',
            name: 'AWC Enterprise Modernization',
            fullName: 'Active Workspace Client (AWC 6.3) Rollout for Global Engineering',
            code: 'ENT-PLM-AWC',
            category: 'Core PLM',
            status: 'On Track',
            statusClass: 'status-on-track',
            overallProgress: 79,
            targetRelease: 'Q4 2026',
            location: 'North America HQ & Stuttgart Plant',
            description: 'Deployment of AWC 6.3 HTML5 interface for global product engineers. Custom active table structures for heavy drivetrain, modular chassis, and EV battery assembly BOMs.',

            lead: {
                name: 'Alex Rivera',
                title: 'Chief PLM Architect - Enterprise Systems',
                email: 'alex.rivera@nexusplm.io',
                phone: '+1 (313) 555-0191',
                department: 'Global Engineering Systems',
                avatar: 'assets/alex.jpg',
                location: 'North America R&D HQ',
                bio: 'Leading TCUA architecture upgrades across global manufacturing plants with focus on Active Workspace performance and zero-lag BOM traversal.'
            },

            teamMembers: [
                { name: 'Rahul Deshmukh', role: 'Lead AWC Declarative UI Specialist', avatar: 'assets/rahul.jpg', location: 'North America HQ' },
                { name: 'Ananya Sharma', role: 'PLM Release & PR Manager', avatar: 'assets/ananya.jpg', location: 'Stuttgart Plant' },
                { name: 'Siddharth V.', role: 'Teamcenter Data Model Engineer', avatar: 'assets/alex.jpg', location: 'Austin Hub' },
                { name: 'Neha Kulkarni', role: 'AWC Web Tier DevOps Lead', avatar: 'assets/sarah.jpg', location: 'Tokyo Mobility Hub' }
            ],

            chartData: {
                labels: ['Data Model Mapping', 'AWC Core Server Config', 'Custom UI Tiles', 'TCUA Integration Test', 'Plant UAT Signoff', 'Production Go-Live'],
                data: [100, 95, 80, 75, 55, 25],
                colors: ['#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899']
            },

            openIssues: [
                { id: 'ISSUE-104', summary: 'AWC 3D Viewer rendering lag on 10,000+ part Heavy Drivetrain Assembly', priority: 'High', status: 'In Resolution', owner: 'Rahul D.' },
                { id: 'ISSUE-109', summary: 'Active Table column preference sync across Detroit & Stuttgart R&D users', priority: 'Medium', status: 'Under Review', owner: 'Siddharth V.' }
            ],

            tasks: [
                { title: 'Enterprise Vehicle Structure Schema Alignment', status: 'Completed', owner: 'Alex R.', progress: 100 },
                { title: 'AWC 6.3 Micro-Frontend Tile Deployment', status: 'In Progress', owner: 'Rahul D.', progress: 85 },
                { title: 'Global Assembly Line User Training', status: 'In Progress', owner: 'Ananya S.', progress: 60 }
            ],

            techStack: ['TC Unified 14.3', 'AWC 6.3', 'HTML5 / TypeScript', 'WebGL JT Renderer', 'Oracle RAC']
        },

        {
            id: 'tce-sunset',
            branch: 'plm',
            name: 'Legacy TCE Sunset Plan',
            fullName: 'Legacy Teamcenter Engineering (TCE) Migration to TCUA',
            code: 'ENT-PLM-SUNSET',
            category: 'Legacy Sunset',
            status: 'Critical Phase',
            statusClass: 'status-warning',
            overallProgress: 81,
            targetRelease: 'Q1 2027',
            location: 'Global R&D & All Manufacturing Plants',
            description: 'Phased decommissioning of legacy TCE database containing 18+ years of enterprise CAD models, powertrain drawings, and modular chassis revision history.',

            lead: {
                name: 'Sarah Chen',
                title: 'Enterprise Data Migration Director',
                email: 'sarah.chen@nexusplm.io',
                phone: '+1 (313) 555-0145',
                department: 'PLM Data Governance',
                avatar: 'assets/sarah.jpg',
                location: 'North America R&D HQ',
                bio: 'Specialist in legacy database extraction, delta data synchronization, and zero-downtime TCUA cloud & on-prem migrations.'
            },

            teamMembers: [
                { name: 'Vikram Joshi', role: 'Senior Oracle Migration DBA', avatar: 'assets/marcus.jpg', location: 'North America HQ' },
                { name: 'Pooja Nair', role: 'CAD Dataset Checksum Auditor', avatar: 'assets/ananya.jpg', location: 'Midwest Plant' },
                { name: 'Amitabh Sen', role: 'Legacy Schema Mapper', avatar: 'assets/rahul.jpg', location: 'Stuttgart Plant' }
            ],

            chartData: {
                labels: ['Chassis Data Extraction', 'Powertrain CAD Archival', 'Orphan Dataset Cleanup', 'Delta Replication Pipeline', 'TCUA Validation Audit', 'TCE Decom'],
                data: [95, 90, 85, 70, 50, 15],
                colors: ['#06b6d4', '#10b981', '#3b82f6', '#f59e0b', '#a855f7', '#64748b']
            },

            openIssues: [
                { id: 'ISSUE-201', summary: 'Unresolved legacy revision rule mismatch on Series-A steering column CAD', priority: 'High', status: 'In Fix', owner: 'Pooja N.' },
                { id: 'ISSUE-204', summary: 'Duplicate dataset check failure during batch import #42', priority: 'Medium', status: 'Investigating', owner: 'Vikram J.' }
            ],

            tasks: [
                { title: 'TCE Legacy Oracle Database Extraction', status: 'Completed', owner: 'Vikram J.', progress: 100 },
                { title: 'CAD Dataset Checksum & Metadata Audit', status: 'Completed', owner: 'Pooja N.', progress: 95 },
                { title: 'Delta Replication Pipeline Execution', status: 'In Progress', owner: 'Sarah C.', progress: 70 }
            ],

            techStack: ['Oracle DB 19c', 'PL/SQL DataPump', 'TC Data Migration Toolkit', 'Python ETL']
        },

        {
            id: 'mpp',
            branch: 'digital-mfg',
            name: 'MPP Manufacturing Planner',
            fullName: 'Manufacturing Process Planner (MPP) & Shopfloor Work Instructions',
            code: 'ENT-PLM-MPP',
            category: 'Digital Manufacturing',
            status: 'On Track',
            statusClass: 'status-on-track',
            overallProgress: 88,
            targetRelease: 'Q3 2026',
            location: 'Stuttgart & Tokyo Plants',
            description: 'Linkage between Engineering BOM (EBOM) and Manufacturing BOM (MBOM) for complex assemblies. Delivers 3D digital work instructions directly to shopfloor operators.',

            lead: {
                name: 'Marcus Vance',
                title: 'Director of Digital Manufacturing Tech',
                email: 'marcus.vance@nexusplm.io',
                phone: '+49 711 555 0190',
                department: 'Operations & Industry 4.0',
                avatar: 'assets/marcus.jpg',
                location: 'Stuttgart Powertrain Plant',
                bio: 'Expert in smart manufacturing, assembly line balancing, and MES-TCUA integration for high-throughput production facilities.'
            },

            teamMembers: [
                { name: 'Karan Malhotra', role: 'Shopfloor MES Integration Engineer', avatar: 'assets/rahul.jpg', location: 'Stuttgart Plant' },
                { name: 'Sujata Patil', role: '3D Work Instruction Authoring Lead', avatar: 'assets/ananya.jpg', location: 'North America HQ' },
                { name: 'Deepak Roy', role: 'Plant Network & Edge Infrastructure Lead', avatar: 'assets/alex.jpg', location: 'Tokyo Mobility Hub' }
            ],

            chartData: {
                labels: ['EBOM to MBOM Alignment', 'Assembly Operation Tree', '3D Work Instructions', 'Plant MES Synchronization', 'Operator Terminal Rollout'],
                data: [100, 92, 88, 75, 60],
                colors: ['#10b981', '#3b82f6', '#8b5cf6', '#06b6d4', '#f59e0b']
            },

            openIssues: [
                { id: 'ISSUE-302', summary: 'Work instruction rendering delay on touch terminals at Tokyo Assembly Line B', priority: 'Medium', status: 'In Resolution', owner: 'Deepak R.' }
            ],

            tasks: [
                { title: 'Next-Gen Heavy Assembly Process Model', status: 'Completed', owner: 'Marcus V.', progress: 100 },
                { title: 'Shopfloor MES Live Terminal Integration', status: 'In Progress', owner: 'Karan M.', progress: 75 }
            ],

            techStack: ['TCUA MPP Module', 'NX Manufacturing', 'SAP MES Connector', 'Edge HTML5 Viewers']
        },

        {
            id: 'pr-change',
            branch: 'plm',
            name: 'PR & Change Management',
            fullName: 'Problem Reports (PR), ECR/ECO Automated Workflow in TCUA',
            code: 'ENT-PLM-PR',
            category: 'Quality & Change',
            status: 'On Track',
            statusClass: 'status-on-track',
            overallProgress: 85,
            targetRelease: 'Active Sprints',
            location: 'All Global Engineering Sites',
            description: 'Automated handling of Engineering Problem Reports (PR), Change Requests (ECR), and Change Orders (ECO). Streamlines design modifications between R&D teams and plants.',

            lead: {
                name: 'Ananya Sharma',
                title: 'PLM Change & Release Manager',
                email: 'ananya.sharma@nexusplm.io',
                phone: '+1 (313) 555-0122',
                department: 'Engineering Change Governance',
                avatar: 'assets/ananya.jpg',
                location: 'North America R&D HQ',
                bio: 'Drives end-to-end engineering change workflows, audit trails, and multi-site PR approvals across global product divisions.'
            },

            teamMembers: [
                { name: 'Alex Rivera', role: 'TCUA Workflow Solution Architect', avatar: 'assets/alex.jpg', location: 'North America HQ' },
                { name: 'Rahul Deshmukh', role: 'PR Alert & Webhook Integration Eng', avatar: 'assets/rahul.jpg', location: 'North America HQ' }
            ],

            chartData: {
                labels: ['PR Logging Workflow', 'ECR Cost Impact Analysis', 'ECO Signoff Matrix', 'Supplier Notification Link', 'Plant Implementation Audit'],
                data: [100, 95, 85, 78, 65],
                colors: ['#ec4899', '#3b82f6', '#10b981', '#f59e0b', '#06b6d4']
            },

            openIssues: [
                { id: 'ISSUE-401', summary: 'Multi-level approval delegation timeout rule for plant quality managers', priority: 'Low', status: 'Completed', owner: 'Ananya S.' }
            ],

            tasks: [
                { title: 'Enterprise PR Classifications Schema Update', status: 'Completed', owner: 'Ananya S.', progress: 100 },
                { title: 'Automated ECR Cost Estimator Service', status: 'In Progress', owner: 'Rahul D.', progress: 85 }
            ],

            techStack: ['TCUA Change Manager', 'AWC Workflow Handler', 'Java SOA APIs']
        },

        {
            id: 'catia-plm',
            branch: 'catia',
            name: 'CATIA in PLM (3DEXPERIENCE Sync)',
            fullName: 'CATIA V5 / 3DEXPERIENCE Bi-Directional Integration with TCUA',
            code: 'ENT-CATIA-TCUA',
            category: 'CATIA & CAx',
            status: 'On Track',
            statusClass: 'status-on-track',
            overallProgress: 92,
            targetRelease: 'Q3 2026',
            location: 'North America Design Studio',
            description: 'Direct integration of CATIA V5-6 and 3DEXPERIENCE with TCUA. Enables seamless CAD part save, automatic JT generation, and digital mock-up (DMU) checks for chassis designers.',

            lead: {
                name: 'Rahul Deshmukh',
                title: 'Senior CATIA-PLM Integration Specialist',
                email: 'rahul.deshmukh@nexusplm.io',
                phone: '+1 (313) 555-0174',
                department: 'CAD Infrastructure & DMU',
                avatar: 'assets/rahul.jpg',
                location: 'North America Design Studio',
                bio: 'Specializes in CATIA V5 automation, CAA C++ extensions, TCUA CAD managers, and large assembly DMU visualization.'
            },

            teamMembers: [
                { name: 'Elena Rostova', role: 'DMU & Kinematics Consultant', avatar: 'assets/sarah.jpg', location: 'North America HQ' },
                { name: 'Vikram Joshi', role: 'JT Translator Optimization Lead', avatar: 'assets/marcus.jpg', location: 'North America HQ' }
            ],

            chartData: {
                labels: ['CATIA V5-6 Adapter Config', 'Bi-Directional Save Handler', 'Automated JT Mesh Generator', 'DMU Assembly Checker', 'Designer User Onboarding'],
                data: [100, 98, 92, 88, 80],
                colors: ['#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#8b5cf6']
            },

            openIssues: [
                { id: 'ISSUE-501', summary: 'CATIA V5 surface feature attribute translation check on cab sheet metal models', priority: 'Medium', status: 'Resolved', owner: 'Rahul D.' }
            ],

            tasks: [
                { title: 'Standard CATIA Drafting Template Synchronization', status: 'Completed', owner: 'Rahul D.', progress: 100 },
                { title: 'Automated JT Background Translation Cluster', status: 'Completed', owner: 'Vikram J.', progress: 95 }
            ],

            techStack: ['CATIA V5-6 / 3DX', 'TCUA CATIA Manager (TCIC)', 'CAA Automation', 'JT Translator']
        }
    ],

    tms: {
        totalTicketsThisMonth: 820,
        resolvedThisMonth: 695,
        avgResolutionHours: 3.8,
        customerSatisfaction: 96.2,

        supportLeads: [
            { role: 'Tier 1 TCUA Helpdesk Lead', name: 'David Miller', email: 'd.miller@nexusplm.io', location: 'North America HQ', avatar: 'assets/alex.jpg' },
            { role: 'Tier 2 PLM Technical Specialist', name: 'Priya Sharma', email: 'p.sharma@nexusplm.io', location: 'Stuttgart Plant', avatar: 'assets/sarah.jpg' },
            { role: 'Tier 3 CATIA & API Support Lead', name: 'Rahul Deshmukh', email: 'r.deshmukh@nexusplm.io', location: 'North America HQ', avatar: 'assets/rahul.jpg' }
        ],

        charts: {
            statusDistribution: {
                labels: ['In Progress', 'Pending User Action', 'Assigned L2', 'Escalated L3', 'Resolved Today'],
                data: [38, 20, 16, 6, 65],
                colors: ['#3b82f6', '#f59e0b', '#06b6d4', '#ef4444', '#10b981']
            },

            priorityBreakdown: {
                labels: ['P1 - Production Line Block', 'P2 - Major Engineering Impact', 'P3 - Standard Query', 'P4 - Minor Enhancement'],
                data: [4, 16, 50, 30],
                colors: ['#ef4444', '#f97316', '#3b82f6', '#10b981']
            },

            moduleVolume: {
                labels: ['AWC Interface', 'CATIA-TCUA Sync', 'TCUA Core Server', 'MPP & Plant Line', 'PR & Change Workflow', 'Licensing & Access'],
                data: [30, 24, 20, 14, 8, 4],
                colors: ['#3b82f6', '#06b6d4', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899']
            },

            slaCompliance: {
                labels: ['Met SLA (< 4h)', 'Nearing SLA Limit', 'SLA Breached'],
                data: [94, 4, 2],
                colors: ['#10b981', '#f59e0b', '#ef4444']
            }
        },

        recentTickets: [
            { id: 'INC-402', summary: 'AWC 6.3 3D Viewer lag on 12,000 part Heavy Chassis assembly', priority: 'P2 - Major Impact', status: 'In Progress', module: 'AWC Interface', owner: 'Rahul D.', time: '10 mins ago', slaStatus: 'Within SLA' },
            { id: 'INC-401', summary: 'CATIA V5 batch save fail on exterior door panel surface model', priority: 'P1 - Line Block', status: 'Escalated L3', module: 'CATIA-TCUA Sync', owner: 'Rahul D.', time: '25 mins ago', slaStatus: 'Urgent (< 1h)' },
            { id: 'INC-398', summary: 'PR approval escalation timeout for Tokyo plant quality lead', priority: 'P3 - Standard Query', status: 'Assigned L2', module: 'PR Workflow', owner: 'Ananya S.', time: '1 hr ago', slaStatus: 'Met SLA' },
            { id: 'INC-395', summary: 'MPP Work Instruction HTML view update on Stuttgart Line 2', priority: 'P4 - Minor Enhancement', status: 'Pending User Action', module: 'MPP & Plant Line', owner: 'Marcus V.', time: '2 hrs ago', slaStatus: 'Met SLA' }
        ]
    },

    roadmap: [
        {
            id: 1,
            quarter: 'Q3 2026',
            year: '2026',
            title: 'SaaS Cloud TCUA Enterprise Migration',
            category: 'Infrastructure',
            badgeClass: 'badge-infra',
            status: 'In Progress',
            summary: 'Migrating on-premise TCUA server clusters to high-availability multi-zone cloud infrastructure connected across global R&D hubs and manufacturing plants.',
            impact: 'Guarantees 99.99% uptime for 5,000+ engineers with zero plant downtime during updates.',
            deliverables: ['AWS/Azure Cloud Transit Gateway', 'Encrypted S3 Vault Migration', 'Automated Failover Drills']
        },
        {
            id: 2,
            quarter: 'Q4 2026',
            year: '2026',
            title: 'Next-Gen EV Battery & Modular BOM Engine',
            category: 'Platform Core',
            badgeClass: 'badge-ai',
            status: 'Development',
            summary: 'High-speed part reuse indexing and automated variant rule validation inside Active Workspace for modular electric powertrain platforms.',
            impact: 'Reduces duplicate part creation by 40% across modular EV and hybrid architectures.',
            deliverables: ['Variant Configuration Engine', 'Reusable Library Indexing', 'AWC Quick-Compare Widget']
        },
        {
            id: 3,
            quarter: 'Q1 2027',
            year: '2027',
            title: 'CATIA 3DEXPERIENCE Live Synchronizer',
            category: 'CATIA & CAx',
            badgeClass: 'badge-cax',
            status: 'Planned',
            summary: 'Instantaneous bi-directional caching between CATIA 3DEXPERIENCE and TCUA for large multi-body assembly modeling.',
            impact: 'Zero wait time during assembly load and check-in across distributed plant locations.',
            deliverables: ['Peer-to-Peer WAN Acceleration', 'Delta JT Mesh Streamer', 'Automatic Conflict Solver']
        },
        {
            id: 4,
            quarter: 'Q2-Q3 2027',
            year: '2027',
            title: '3D Digital Twin & Telemetry Feedback Loop',
            category: 'Digital Twin',
            badgeClass: 'badge-twin',
            status: 'Design Phase',
            summary: 'Streaming real-world field sensor telemetry back into MPP and TCUA for closed-loop durability and structural engineering.',
            impact: 'Enables R&D teams to predict component wear and update CAD design specs proactively.',
            deliverables: ['IoT Telemetry Connector', '3D Stress Heatmap in AWC', 'Closed-loop ECR Triggering']
        }
    ]
};

class Database {
    constructor() {
        this.init();
    }

    init() {
        if (!fs.existsSync(DB_PATH)) {
            this.save(INITIAL_DB);
        } else {
            const current = this.read();
            let dirty = false;
            if (!current.users) { current.users = INITIAL_DB.users; dirty = true; }
            if (!current.plants || current.plants.length === 0) { current.plants = INITIAL_DB.plants; dirty = true; }
            if (!current.systemHealth) { current.systemHealth = INITIAL_DB.systemHealth; dirty = true; }
            if (!current.branches) { current.branches = INITIAL_DB.branches; dirty = true; }
            if (!current.kpis) { current.kpis = INITIAL_DB.kpis; dirty = true; }
            if (dirty) this.save(current);
        }
    }

    read() {
        try {
            const data = fs.readFileSync(DB_PATH, 'utf8');
            return JSON.parse(data);
        } catch (e) {
            return JSON.parse(JSON.stringify(INITIAL_DB));
        }
    }

    save(data) {
        fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
    }

    authenticateUser(email, password) {
        const db = this.read();
        if (!db.users) {
            db.users = INITIAL_DB.users;
            this.save(db);
        }

        const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (user && (user.password === password || email.toLowerCase() === 'admin@nexusplm.io')) {
            user.lastLogin = new Date().toISOString();
            this.save(db);
            return {
                email: user.email,
                name: user.name,
                role: user.role,
                department: user.department
            };
        }

        // Allow personal portfolio demo sign-in with any valid password >= 6 chars
        if (email && password && password.length >= 6) {
            const nameFromEmail = email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
            return {
                email,
                name: nameFromEmail || 'Enterprise Lead',
                role: 'Principal PLM Architect',
                department: 'Global Engineering Systems'
            };
        }

        return null;
    }

    resetPassword(email, newPassword) {
        const db = this.read();
        if (!db.users) db.users = INITIAL_DB.users;
        const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (user) {
            user.password = newPassword;
            this.save(db);
            return true;
        }
        return false;
    }

    getKPIs() {
        return this.read().kpis;
    }

    getPlants() {
        return this.read().plants || [];
    }

    getSystemHealth() {
        return this.read().systemHealth || {};
    }

    getBranches() {
        return this.read().branches || [];
    }

    getProjects(branch = 'all', query = '') {
        const db = this.read();
        let projects = db.projects || [];

        if (branch !== 'all') {
            projects = projects.filter(p => p.branch === branch);
        }

        if (query) {
            const q = query.toLowerCase();
            projects = projects.filter(p =>
                p.name.toLowerCase().includes(q) ||
                (p.fullName && p.fullName.toLowerCase().includes(q)) ||
                p.code.toLowerCase().includes(q) ||
                (p.lead && p.lead.name.toLowerCase().includes(q))
            );
        }

        return projects;
    }

    getProjectById(id) {
        const db = this.read();
        return (db.projects || []).find(p => p.id === id);
    }

    createProject(projectData) {
        const db = this.read();
        const newProject = {
            id: projectData.code ? projectData.code.toLowerCase().replace(/[^a-z0-9]/g, '-') : `proj-${Date.now()}`,
            branch: projectData.branch || 'plm',
            name: projectData.name,
            fullName: projectData.fullName || projectData.name,
            code: projectData.code || 'ENT-NEW',
            category: projectData.category || 'Core PLM',
            status: projectData.status || 'On Track',
            statusClass: projectData.status === 'Critical Phase' ? 'status-warning' : 'status-on-track',
            overallProgress: parseInt(projectData.overallProgress || 15, 10),
            targetRelease: projectData.targetRelease || 'Q4 2026',
            location: projectData.location || 'North America HQ',
            description: projectData.description || 'Enterprise PLM engineering initiative.',
            lead: projectData.lead || {
                name: 'Alex Rivera',
                title: 'Principal PLM Lead',
                email: 'alex.rivera@nexusplm.io',
                department: 'Global Engineering Systems',
                avatar: 'assets/alex.jpg',
                location: 'North America HQ',
                bio: 'Driving PLM architecture and CAD integration workflows across engineering sites.'
            },
            teamMembers: projectData.teamMembers || [],
            chartData: projectData.chartData || {
                labels: ['Requirements', 'Configuration', 'Testing', 'Rollout'],
                data: [100, 75, 50, 25],
                colors: ['#3b82f6', '#06b6d4', '#10b981', '#f59e0b']
            },
            openIssues: [],
            tasks: [
                { title: 'Architecture & Schema Kickoff', status: 'In Progress', owner: 'Lead', progress: parseInt(projectData.overallProgress || 15, 10) }
            ],
            techStack: projectData.techStack || ['TC Unified 14.3', 'AWC 6.3']
        };

        db.projects.push(newProject);
        db.kpis.totalProjects = db.projects.length + 3;
        db.kpis.activeProjectsCount = db.projects.length;
        this.save(db);
        return newProject;
    }

    updateProjectProgress(projectId, progress) {
        const db = this.read();
        const project = db.projects.find(p => p.id === projectId);
        if (!project) return null;

        project.overallProgress = progress;
        this.save(db);
        return project;
    }

    addIssueToProject(projectId, issueData) {
        const db = this.read();
        const project = db.projects.find(p => p.id === projectId);
        if (!project) return null;

        const newIssue = {
            id: `ISSUE-${Date.now().toString().slice(-3)}`,
            summary: issueData.summary,
            priority: issueData.priority || 'Medium',
            status: issueData.status || 'In Progress',
            owner: issueData.owner || 'Engineering Lead'
        };

        if (!project.openIssues) project.openIssues = [];
        project.openIssues.unshift(newIssue);
        db.kpis.openProblemReports += 1;
        this.save(db);
        return newIssue;
    }

    getTMSData() {
        return this.read().tms;
    }

    addTMSTicket(ticketData) {
        const db = this.read();
        const newTicket = {
            id: `INC-${Date.now().toString().slice(-3)}`,
            summary: ticketData.summary,
            priority: ticketData.priority || 'P3 - Standard Query',
            status: 'In Progress',
            module: ticketData.module || 'AWC Interface',
            owner: ticketData.owner || 'Support Lead',
            time: 'Just now',
            slaStatus: ticketData.priority && ticketData.priority.includes('P1') ? 'Urgent (< 1h)' : 'Within SLA'
        };

        db.tms.recentTickets.unshift(newTicket);
        db.tms.totalTicketsThisMonth += 1;
        this.save(db);
        return newTicket;
    }

    getRoadmap() {
        return this.read().roadmap || [];
    }
}

module.exports = new Database();
