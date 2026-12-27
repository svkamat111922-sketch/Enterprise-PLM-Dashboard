/**
 * NEXUSPLM ENTERPRISE COMMAND CENTER - CHART MANAGER
 * Renders crisp vector SVG Pie and Donut visualizations for live project status & Support TMS metrics.
 */

const ChartManager = {
    /**
     * Renders a crisp vector SVG Pie or Donut chart directly into the container.
     */
    renderSVGChart(containerEl, config, onClickCallback) {
        if (!containerEl) return;

        const labels = (config && config.data && config.data.labels) ? config.data.labels : [];
        const values = (config && config.data && config.data.data) ? config.data.data : [];
        const colors = (config && config.data && config.data.colors) ? config.data.colors : ['#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];
        const isDonut = config.type === 'doughnut';
        const centerValue = config.centerValue || '100%';
        const centerLabel = config.centerLabel || 'Status';

        const total = values.reduce((a, b) => a + Number(b), 0) || 100;

        let startAngle = -Math.PI / 2;
        const cx = 80;
        const cy = 80;
        const R = 72;
        const r = isDonut ? 46 : 0;

        const slicesHtml = values.map((val, idx) => {
            const sliceVal = Number(val) || 0;
            const sliceAngle = (sliceVal / total) * 2 * Math.PI;
            const endAngle = startAngle + sliceAngle;

            const x1 = cx + R * Math.cos(startAngle);
            const y1 = cy + R * Math.sin(startAngle);
            const x2 = cx + R * Math.cos(endAngle);
            const y2 = cy + R * Math.sin(endAngle);

            const x3 = cx + r * Math.cos(endAngle);
            const y3 = cy + r * Math.sin(endAngle);
            const x4 = cx + r * Math.cos(startAngle);
            const y4 = cy + r * Math.sin(startAngle);

            const largeArc = sliceAngle > Math.PI ? 1 : 0;
            const col = colors[idx % colors.length];
            const lbl = labels[idx] || `Item ${idx + 1}`;
            const pct = Math.round((sliceVal / total) * 100);

            let d = '';
            if (isDonut) {
                d = `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${R} ${R} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} L ${x3.toFixed(2)} ${y3.toFixed(2)} A ${r} ${r} 0 ${largeArc} 0 ${x4.toFixed(2)} ${y4.toFixed(2)} Z`;
            } else {
                d = `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${R} ${R} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
            }

            startAngle = endAngle;

            return `
                <path d="${d}" fill="${col}" stroke="#070a12" stroke-width="2" class="svg-pie-slice" data-label="${lbl}" data-val="${sliceVal}" data-pct="${pct}">
                    <title>${lbl}: ${sliceVal}%</title>
                </path>
            `;
        }).join('');

        const legendHtml = labels.map((lbl, idx) => {
            const val = values[idx] || 0;
            const col = colors[idx % colors.length];
            return `
                <div style="display: flex; align-items: center; justify-content: space-between; font-size: 0.74rem; padding: 0.2rem 0.4rem; background: rgba(255,255,255,0.03); border-radius: 4px; border: 1px solid rgba(255,255,255,0.06);">
                    <span style="display: flex; align-items: center; gap: 0.35rem; color: var(--text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 140px;" title="${lbl}">
                        <span style="width: 8px; height: 8px; border-radius: 50%; background: ${col}; flex-shrink: 0; display: inline-block;"></span>
                        ${lbl}
                    </span>
                    <span style="font-weight: 700; color: var(--primary-cyan); font-family: 'JetBrains Mono', monospace; font-size: 0.72rem; margin-left: 0.4rem;">${val}%</span>
                </div>
            `;
        }).join('');

        containerEl.innerHTML = `
            <div style="width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.6rem; padding: 0.25rem;">
                <div style="position: relative; width: 160px; height: 160px; flex-shrink: 0;">
                    <svg viewBox="0 0 160 160" width="160" height="160" style="overflow: visible; cursor: pointer;">
                        <g>
                            ${slicesHtml}
                        </g>
                    </svg>
                    ${isDonut ? `<div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); text-align: center; pointer-events: none;">
                        <span style="font-size: 0.95rem; font-weight: 900; color: var(--text-primary); font-family: 'JetBrains Mono', monospace; display: block;">${centerValue}</span>
                        <span style="font-size: 0.6rem; color: var(--text-muted); text-transform: uppercase; font-weight: 700;">${centerLabel}</span>
                    </div>` : ''}
                </div>
                <div style="width: 100%; display: grid; grid-template-columns: 1fr 1fr; gap: 0.3rem; max-height: 70px; overflow-y: auto;">
                    ${legendHtml}
                </div>
            </div>
        `;

        if (typeof onClickCallback === 'function') {
            containerEl.querySelectorAll('.svg-pie-slice').forEach(slice => {
                slice.addEventListener('click', () => onClickCallback());
            });
        }
    },

    renderProjectChart(canvasId, projectObj, onClickCallback) {
        const canvasEl = document.getElementById(canvasId);
        if (!canvasEl) return;
        const parent = canvasEl.parentElement;
        if (!parent) return;

        const data = projectObj.chartData || {
            labels: ['Requirements', 'Config', 'Testing', 'Rollout'],
            data: [100, 75, 50, 25],
            colors: ['#3b82f6', '#06b6d4', '#10b981', '#f59e0b']
        };

        const config = {
            type: 'doughnut',
            data: data,
            centerValue: `${projectObj.overallProgress || 0}%`,
            centerLabel: 'Complete'
        };

        this.renderSVGChart(parent, config, onClickCallback);
    },

    renderTMSCharts(tmsData) {
        const defaultCharts = {
            statusDistribution: {
                labels: ['In Progress', 'Pending User Action', 'Assigned L2', 'Escalated L3', 'Resolved Today'],
                data: [38, 20, 16, 6, 65],
                colors: ['#3b82f6', '#f59e0b', '#06b6d4', '#ef4444', '#10b981']
            },
            priorityBreakdown: {
                labels: ['P1 - Line Block', 'P2 - Major Impact', 'P3 - Standard Query', 'P4 - Minor Enhancement'],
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
        };

        const charts = (tmsData && tmsData.charts) ? tmsData.charts : defaultCharts;

        const chartsConfig = [
            { id: 'tmsStatusChart', data: charts.statusDistribution || defaultCharts.statusDistribution, type: 'pie' },
            { id: 'tmsPriorityChart', data: charts.priorityBreakdown || defaultCharts.priorityBreakdown, type: 'doughnut', centerValue: '100%', centerLabel: 'Severity' },
            { id: 'tmsModuleChart', data: charts.moduleVolume || defaultCharts.moduleVolume, type: 'pie' },
            { id: 'tmsSlaChart', data: charts.slaCompliance || defaultCharts.slaCompliance, type: 'doughnut', centerValue: '97.4%', centerLabel: 'SLA Met' }
        ];

        chartsConfig.forEach(config => {
            const canvasEl = document.getElementById(config.id);
            if (!canvasEl) return;
            const parent = canvasEl.parentElement;
            if (!parent) return;

            this.renderSVGChart(parent, config);
        });
    }
};
