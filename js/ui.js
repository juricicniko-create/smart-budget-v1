// ui.js — funkcije koje crtaju UI iz stanja (jedan render po pogledu).
// Ništa ovdje ne mijenja stanje; samo vraća/upisuje HTML.

import { formatMoney, formatDate, escapeHtml, monthKey } from './format.js';
import { barChart, groupedBarChart } from './charts.js';
import { renderCalendar } from './calendar.js';

const MONTH_SHORT = ['Sij', 'Velj', 'Ožu', 'Tra', 'Svi', 'Lip', 'Srp', 'Kol', 'Ruj', 'Lis', 'Stu', 'Pro'];

// Nađi kategoriju (label + boja) po id-u, kroz obje grupe
function findCategory(state, id) {
    const all = [...state.categories.income, ...state.categories.expense];
    return all.find(c => c.id === id) || { label: id, color: '#94a3b8' };
}

// ---------- ZAJEDNIČKE KOMPONENTE ----------

export function showNotification(message, type = 'success') {
    const container = document.getElementById('notification-container');
    if (!container) return;
    const note = document.createElement('div');
    note.className = `notification notification-${type}`;
    note.textContent = message;
    container.appendChild(note);
    requestAnimationFrame(() => note.classList.add('show'));
    setTimeout(() => {
        note.classList.remove('show');
        setTimeout(() => note.remove(), 300);
    }, 3000);
}

function statCard(label, value, cls = '') {
    return `
        <article class="stat-card ${cls}">
            <p class="stat-label">${label}</p>
            <p class="stat-value">${value}</p>
        </article>`;
}

function transactionRow(state, t) {
    const isIncome = t.amount > 0;
    const cat = findCategory(state, t.category);
    return `
        <article class="tx-item ${isIncome ? 'is-income' : 'is-expense'}" data-id="${t.id}">
            <span class="tx-dot" style="background:${cat.color}"></span>
            <div class="tx-info">
                <span class="tx-desc">${escapeHtml(t.description)}</span>
                <span class="tx-meta">
                    <span class="tx-badge" style="background:${cat.color}22;color:${cat.color}">${escapeHtml(cat.label)}</span>
                    ${formatDate(t.date)}
                </span>
            </div>
            <span class="tx-amount">${isIncome ? '+' : '−'}${formatMoney(Math.abs(t.amount))}</span>
            <button class="btn-delete" data-delete="${t.id}" aria-label="Obriši transakciju">✕</button>
        </article>`;
}

// ---------- POGLED: NADZORNA PLOČA ----------

export function renderDashboard(state, totals) {
    const recent = state.transactions.slice(0, 5);

    // Mini graf: rashodi po kategorijama
    const expenseByCat = expenseByCategory(state);

    return `
        <section class="cards-grid">
            ${statCard('Ukupno stanje', formatMoney(totals.balance), totals.balance >= 0 ? 'accent' : 'danger')}
            ${statCard('Prihodi', formatMoney(totals.income), 'income')}
            ${statCard('Rashodi', formatMoney(totals.expense), 'expense')}
        </section>

        <div class="panel-grid">
            <section class="panel">
                <h2 class="panel-title">Zadnje transakcije</h2>
                ${recent.length
                    ? `<div class="tx-list">${recent.map(t => transactionRow(state, t)).join('')}</div>`
                    : `<p class="empty-state">Još nema transakcija. Dodaj prvu u kartici Transakcije.</p>`}
            </section>

            <section class="panel">
                <h2 class="panel-title">Rashodi po kategorijama</h2>
                ${barChart(expenseByCat)}
            </section>
        </div>`;
}

// ---------- POGLED: TRANSAKCIJE ----------

export function renderTransactions(state, visible) {
    const incomeCats = state.categories.income
        .map(c => `<option value="${c.id}">${c.label}</option>`).join('');
    const expenseCats = state.categories.expense
        .map(c => `<option value="${c.id}">${c.label}</option>`).join('');

    return `
        <section class="panel">
            <h2 class="panel-title">Dodaj transakciju</h2>
            <form id="transaction-form" novalidate>
                <div class="form-row">
                    <div class="form-group">
                        <label for="type">Tip</label>
                        <select id="type" name="type" required>
                            <option value="income">Prihod</option>
                            <option value="expense">Rashod</option>
                        </select>
                    </div>
                    <div class="form-group form-group--wide">
                        <label for="description">Opis</label>
                        <input type="text" id="description" name="description"
                               placeholder="npr. Plaća, Stanarina…" required minlength="3">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="amount">Iznos (€)</label>
                        <input type="number" id="amount" name="amount"
                               placeholder="0,00" step="0.01" min="0.01" required>
                    </div>
                    <div class="form-group">
                        <label for="category">Kategorija</label>
                        <select id="category" name="category" required>
                            <optgroup label="Prihodi">${incomeCats}</optgroup>
                            <optgroup label="Rashodi">${expenseCats}</optgroup>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="date">Datum</label>
                        <input type="date" id="date" name="date" required>
                    </div>
                </div>
                <button type="submit" class="btn-primary">Dodaj transakciju</button>
            </form>
        </section>

        <section class="panel">
            <div class="panel-head">
                <h2 class="panel-title">Povijest transakcija</h2>
                <input type="search" id="search" class="search-input"
                       placeholder="Pretraži po opisu…" value="${escapeHtml(state.search)}">
            </div>

            <div class="filter-buttons" role="group" aria-label="Filter transakcija">
                <button class="filter-btn ${state.filter === 'all' ? 'is-active' : ''}" data-filter="all">Sve</button>
                <button class="filter-btn ${state.filter === 'income' ? 'is-active' : ''}" data-filter="income">Prihodi</button>
                <button class="filter-btn ${state.filter === 'expense' ? 'is-active' : ''}" data-filter="expense">Rashodi</button>
            </div>

            ${visible.length
                ? `<div class="tx-list">${visible.map(t => transactionRow(state, t)).join('')}</div>`
                : `<p class="empty-state">${state.search || state.filter !== 'all'
                        ? 'Nema transakcija koje odgovaraju filteru.'
                        : 'Nema transakcija. Dodaj prvu gore.'}</p>`}
        </section>`;
}

// ---------- POGLED: STATISTIKA ----------

function expenseByCategory(state) {
    return state.categories.expense.map(c => ({
        label: c.label,
        color: c.color,
        value: Math.abs(state.transactions
            .filter(t => t.category === c.id && t.amount < 0)
            .reduce((s, t) => s + t.amount, 0))
    })).filter(d => d.value > 0);
}

function incomeByCategory(state) {
    return state.categories.income.map(c => ({
        label: c.label,
        color: c.color,
        value: state.transactions
            .filter(t => t.category === c.id && t.amount > 0)
            .reduce((s, t) => s + t.amount, 0)
    })).filter(d => d.value > 0);
}

// Zadnjih 6 mjeseci: prihodi i rashodi
function monthlySeries(state) {
    const labels = [];
    const incomeVals = [];
    const expenseVals = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = monthKey(d.toISOString());
        labels.push(MONTH_SHORT[d.getMonth()]);
        const inMonth = state.transactions.filter(t => t.date.startsWith(key));
        incomeVals.push(inMonth.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0));
        expenseVals.push(Math.abs(inMonth.filter(t => t.amount < 0).reduce((s, t) => s + t.amount, 0)));
    }
    return { labels, incomeVals, expenseVals };
}

export function renderStats(state) {
    const { labels, incomeVals, expenseVals } = monthlySeries(state);

    return `
        <section class="panel">
            <h2 class="panel-title">Prihodi vs Rashodi (zadnjih 6 mjeseci)</h2>
            ${groupedBarChart(labels,
                { name: 'Prihodi', color: '#34d399', values: incomeVals },
                { name: 'Rashodi', color: '#f87171', values: expenseVals })}
        </section>

        <div class="panel-grid">
            <section class="panel">
                <h2 class="panel-title">Prihodi po kategorijama</h2>
                ${barChart(incomeByCategory(state))}
            </section>
            <section class="panel">
                <h2 class="panel-title">Rashodi po kategorijama</h2>
                ${barChart(expenseByCategory(state))}
            </section>
        </div>`;
}

// ---------- POGLED: KALENDAR ----------

export function renderCalendarView(state) {
    let detail = '';
    if (state.selectedDay) {
        const dayTx = state.transactions.filter(t => t.date === state.selectedDay);
        detail = `
            <section class="panel">
                <h2 class="panel-title">Transakcije — ${formatDate(state.selectedDay)}</h2>
                ${dayTx.length
                    ? `<div class="tx-list">${dayTx.map(t => transactionRow(state, t)).join('')}</div>`
                    : `<p class="empty-state">Tog dana nema transakcija.</p>`}
            </section>`;
    }

    return `
        <section class="panel">
            ${renderCalendar(state.transactions, state.calendarRef, state.selectedDay)}
            <div class="cal-key">
                <span><i class="dot-pos"></i> Pozitivan dan</span>
                <span><i class="dot-neg"></i> Negativan dan</span>
                <span class="cal-hint">Klikni na dan za prikaz transakcija</span>
            </div>
        </section>
        ${detail}`;
}

// ---------- POGLED: POSTAVKE ----------

export function renderSettings(state) {
    let ratesHtml;
    if (state.ratesStatus === 'loading') {
        ratesHtml = `<div class="loading">Učitavanje tečajeva…</div>`;
    } else if (state.ratesStatus === 'error') {
        ratesHtml = `
            <div class="error-state">
                <p>Tečajevi trenutno nisu dostupni.</p>
                <button class="btn-secondary" data-action="retry-rates">Pokušaj ponovno</button>
            </div>`;
    } else if (state.rates) {
        const cards = Object.entries(state.rates).map(([cur, rate]) => `
            <div class="rate-card">
                <span class="rate-cur">${cur}</span>
                <span class="rate-val">${Number(rate).toFixed(4)}</span>
                <span class="rate-note">za 1 €</span>
            </div>`).join('');
        ratesHtml = `<div class="rates-grid">${cards}</div>`;
    }

    return `
        <section class="panel">
            <h2 class="panel-title">Tečajna lista (EUR)</h2>
            <div id="rates">${ratesHtml}</div>
        </section>

        <section class="panel">
            <h2 class="panel-title">Podaci</h2>
            <p class="settings-text">Ukupno transakcija: <strong>${state.transactions.length}</strong></p>
            <button class="btn-danger" data-action="clear-all">Obriši sve podatke</button>
        </section>`;
}
