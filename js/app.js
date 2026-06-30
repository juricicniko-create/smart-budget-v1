// app.js — ulazna točka. Spaja state, storage, api, router i UI.
// Sve promjene podataka idu kroz state.js, a UI se osvježi preko subscribe().

import {
    state, subscribe,
    addTransaction, removeTransaction, setTransactions,
    setFilter, setSearch, setView, setCategories,
    setRates, setCalendarRef, selectDay, setSettings
} from './state.js';

import {
    loadTransactions, saveTransactions,
    loadSettings, saveSettings, clearAll
} from './storage.js';

import { fetchExchangeRates, fetchCategories } from './api.js';
import { renderView } from './router.js';
import { showNotification } from './ui.js';
import { shiftMonth } from './calendar.js';
import { today } from './format.js';

// Rezervne kategorije ako fetch lokalnog JSON-a ne uspije (npr. otvaranje preko file://)
const FALLBACK_CATEGORIES = {
    income: [{ id: 'placa', label: 'Plaća', color: '#34d399' }, { id: 'ostalo_in', label: 'Ostalo', color: '#94a3b8' }],
    expense: [{ id: 'hrana', label: 'Hrana', color: '#f87171' }, { id: 'ostalo_ex', label: 'Ostalo', color: '#94a3b8' }]
};

let searchTimer = null;     // za debounce pretrage
let refocusSearch = false;  // vrati fokus na pretragu nakon re-rendera

// ----------------- INICIJALIZACIJA -----------------
function init() {
    // 1) Učitaj spremljene podatke
    const savedTx = loadTransactions();
    const savedSettings = loadSettings();
    if (savedSettings) setSettings(savedSettings);

    // 2) Pretplate: prvo crtanje UI-a, zatim auto-spremanje, pa fokus pretrage
    subscribe(renderView);
    subscribe(s => saveTransactions(s.transactions));
    subscribe(afterRender);

    // 3) Postavi podatke (okida prvo crtanje)
    setTransactions(savedTx);

    // 4) Fiksni eventovi (sidebar, hamburger) — postavljamo jednom
    wireStaticEvents();

    // 5) Delegirani eventovi unutar #view-root (sadržaj se mijenja, listener ostaje)
    wireDelegatedEvents();

    // 6) Async dohvati
    loadCategories();
    loadRates();
}

// ----------------- ASINKRONO -----------------
async function loadCategories() {
    try {
        const cats = await fetchCategories();
        setCategories(cats);
    } catch (e) {
        console.error(e);
        setCategories(FALLBACK_CATEGORIES);
    }
}

async function loadRates() {
    setRates(null, 'loading');
    try {
        const rates = await fetchExchangeRates();
        setRates(rates, 'ready');
    } catch (e) {
        console.error('Tečajevi:', e);
        setRates(null, 'error');
    }
}

// ----------------- FIKSNI EVENTOVI -----------------
function wireStaticEvents() {
    // Navigacija (sidebar)
    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.addEventListener('click', () => {
            setView(btn.dataset.view);
            closeSidebar();
        });
    });

    // Hamburger
    const burger = document.getElementById('hamburger');
    const overlay = document.getElementById('sidebar-overlay');
    burger.addEventListener('click', toggleSidebar);
    overlay.addEventListener('click', closeSidebar);
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    const burger = document.getElementById('hamburger');
    const open = sidebar.classList.toggle('is-open');
    overlay.hidden = !open;
    burger.setAttribute('aria-expanded', String(open));
}

function closeSidebar() {
    document.getElementById('sidebar').classList.remove('is-open');
    document.getElementById('sidebar-overlay').hidden = true;
    document.getElementById('hamburger').setAttribute('aria-expanded', 'false');
}

// ----------------- DELEGIRANI EVENTOVI -----------------
function wireDelegatedEvents() {
    const root = document.getElementById('view-root');

    // Klikovi (filteri, brisanje, kalendar, postavke)
    root.addEventListener('click', e => {
        const filterBtn = e.target.closest('[data-filter]');
        if (filterBtn) { setFilter(filterBtn.dataset.filter); return; }

        const delBtn = e.target.closest('[data-delete]');
        if (delBtn) {
            removeTransaction(Number(delBtn.dataset.delete));
            showNotification('Transakcija obrisana.', 'info');
            return;
        }

        const calNav = e.target.closest('[data-cal]');
        if (calNav) {
            setCalendarRef(shiftMonth(state.calendarRef, calNav.dataset.cal === 'next' ? 1 : -1));
            return;
        }

        const dayBtn = e.target.closest('[data-day]');
        if (dayBtn) { selectDay(dayBtn.dataset.day); return; }

        const action = e.target.closest('[data-action]');
        if (action) handleAction(action.dataset.action);
    });

    // Submit forme za transakciju
    root.addEventListener('submit', e => {
        if (e.target.id === 'transaction-form') handleFormSubmit(e);
    });

    // Pretraga (debounce)
    root.addEventListener('input', e => {
        if (e.target.id === 'search') {
            refocusSearch = true;
            clearTimeout(searchTimer);
            const value = e.target.value;
            searchTimer = setTimeout(() => setSearch(value), 250);
        }
    });
}

function handleAction(action) {
    if (action === 'retry-rates') loadRates();
    if (action === 'clear-all') {
        if (confirm('Sigurno želiš obrisati sve transakcije i postavke?')) {
            clearAll();
            setTransactions([]);
            showNotification('Svi podaci su obrisani.', 'info');
        }
    }
}

// ----------------- FORMA -----------------
function handleFormSubmit(e) {
    e.preventDefault();
    const description = document.getElementById('description').value.trim();
    const amountRaw = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;
    const type = document.getElementById('type').value;

    // Validacija
    if (description.length < 3) {
        showNotification('Opis mora imati barem 3 znaka.', 'error');
        return;
    }
    if (isNaN(amountRaw) || amountRaw <= 0) {
        showNotification('Iznos mora biti veći od 0.', 'error');
        return;
    }
    if (!date) {
        showNotification('Odaberi datum.', 'error');
        return;
    }

    // Rashod sprema kao negativan iznos
    const amount = type === 'expense' ? -Math.abs(amountRaw) : Math.abs(amountRaw);

    addTransaction({ id: Date.now(), description, amount, category, date });
    showNotification(`Transakcija "${description}" dodana.`, 'success');
}

// ----------------- NAKON RENDERA -----------------
function afterRender(s) {
    // Postavi današnji datum u praznu formu
    const dateInput = document.getElementById('date');
    if (dateInput && !dateInput.value) dateInput.value = today();

    // Vrati fokus na pretragu nakon re-rendera (da se ne prekida tipkanje)
    if (refocusSearch && s.view === 'transactions') {
        const search = document.getElementById('search');
        if (search) {
            search.focus();
            const v = search.value;
            search.value = '';
            search.value = v; // pomakni kursor na kraj
        }
        refocusSearch = false;
    }
}

// Start
init();
