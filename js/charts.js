// charts.js — grafovi crtani ručno u SVG-u (bez vanjske biblioteke).
// Svaki graf je obična funkcija koja iz podataka vrati SVG string.

import { formatMoney } from './format.js';

// Jednostavni stupčasti graf.
// data: [{ label, value, color }]
export function barChart(data, { height = 200 } = {}) {
    if (!data.length || data.every(d => d.value === 0)) {
        return `<p class="chart-empty">Nema podataka za prikaz.</p>`;
    }

    const max = Math.max(...data.map(d => d.value), 1);
    const barW = 100 / data.length; // postotak širine po stupcu

    const bars = data.map((d, i) => {
        const h = (d.value / max) * 100;     // visina u % crtaćeg područja
        const x = i * barW + barW * 0.15;    // mali razmak lijevo
        const w = barW * 0.7;
        const y = 100 - h;
        return `
            <g>
                <rect x="${x}%" y="${y}%" width="${w}%" height="${h}%"
                      rx="3" fill="${d.color}">
                    <title>${d.label}: ${formatMoney(d.value)}</title>
                </rect>
            </g>`;
    }).join('');

    const labels = data.map((d, i) => {
        const x = i * barW + barW / 2;
        return `<span class="chart-label" style="left:${x}%">${d.label}</span>`;
    }).join('');

    const values = data.map((d, i) => {
        const x = i * barW + barW / 2;
        const h = (d.value / max) * 100;
        return `<span class="chart-value" style="left:${x}%; bottom:calc(${h}% + 4px)">${Math.round(d.value)}</span>`;
    }).join('');

    return `
        <div class="chart" style="height:${height}px">
            <svg class="chart-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
                ${bars}
            </svg>
            <div class="chart-values">${values}</div>
            <div class="chart-labels">${labels}</div>
        </div>`;
}

// Grupirani graf: dvije serije (npr. prihodi vs rashodi) po istim oznakama.
// labels: ['Sij','Velj',...]; seriesA/B: { name, color, values:[...] }
export function groupedBarChart(labels, seriesA, seriesB, { height = 220 } = {}) {
    const all = [...seriesA.values, ...seriesB.values];
    if (!all.length || all.every(v => v === 0)) {
        return `<p class="chart-empty">Nema podataka za prikaz.</p>`;
    }

    const max = Math.max(...all, 1);
    const groupW = 100 / labels.length;

    const bars = labels.map((_, i) => {
        const ha = (seriesA.values[i] / max) * 100;
        const hb = (seriesB.values[i] / max) * 100;
        const gx = i * groupW;
        return `
            <rect x="${gx + groupW * 0.18}%" y="${100 - ha}%" width="${groupW * 0.28}%" height="${ha}%" rx="2" fill="${seriesA.color}"><title>${seriesA.name}: ${formatMoney(seriesA.values[i])}</title></rect>
            <rect x="${gx + groupW * 0.54}%" y="${100 - hb}%" width="${groupW * 0.28}%" height="${hb}%" rx="2" fill="${seriesB.color}"><title>${seriesB.name}: ${formatMoney(seriesB.values[i])}</title></rect>`;
    }).join('');

    const xlabels = labels.map((l, i) => {
        const x = i * groupW + groupW / 2;
        return `<span class="chart-label" style="left:${x}%">${l}</span>`;
    }).join('');

    return `
        <div class="chart-legend">
            <span><i style="background:${seriesA.color}"></i>${seriesA.name}</span>
            <span><i style="background:${seriesB.color}"></i>${seriesB.name}</span>
        </div>
        <div class="chart" style="height:${height}px">
            <svg class="chart-svg" viewBox="0 0 100 100" preserveAspectRatio="none">${bars}</svg>
            <div class="chart-labels">${xlabels}</div>
        </div>`;
}
