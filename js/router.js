// router.js — "routing-like UI": prema state.view biramo koji pogled crtamo.
// Nema pravog routera; samo zamjena sadržaja u #view-root.

import { getVisibleTransactions, getTotals } from './state.js';
import {
    renderDashboard,
    renderTransactions,
    renderStats,
    renderCalendarView,
    renderSettings
} from './ui.js';

const TITLES = {
    dashboard: 'Nadzorna ploča',
    transactions: 'Transakcije',
    stats: 'Statistika',
    calendar: 'Kalendar',
    settings: 'Postavke'
};

export function renderView(state) {
    const root = document.getElementById('view-root');
    if (!root) return;

    let html = '';
    switch (state.view) {
        case 'transactions':
            html = renderTransactions(state, getVisibleTransactions());
            break;
        case 'stats':
            html = renderStats(state);
            break;
        case 'calendar':
            html = renderCalendarView(state);
            break;
        case 'settings':
            html = renderSettings(state);
            break;
        case 'dashboard':
        default:
            html = renderDashboard(state, getTotals());
    }
    root.innerHTML = html;

    // Naslov stranice
    const title = document.getElementById('page-title');
    if (title) title.textContent = TITLES[state.view] || 'Smart Budget';

    // Aktivna stavka u navigaciji
    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.classList.toggle('is-active', btn.dataset.view === state.view);
    });

    // Stanje u sidebaru uvijek osvježi
    const sb = document.getElementById('sidebar-balance');
    if (sb) {
        const { balance } = getTotals();
        sb.textContent = new Intl.NumberFormat('hr-HR',
            { style: 'currency', currency: 'EUR' }).format(balance);
        sb.classList.toggle('is-neg', balance < 0);
    }
}
