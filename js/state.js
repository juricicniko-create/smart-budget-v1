// state.js — JEDAN izvor istine (single source of truth).
// Sve promjene podataka idu kroz funkcije ovdje, a UI se osvježava preko listenera.

import { monthKey } from './format.js';

export const state = {
    transactions: [],     // sve transakcije
    categories: { income: [], expense: [] }, // učitano fetchom iz data/categories.json
    filter: 'all',        // 'all' | 'income' | 'expense'  (filter liste transakcija)
    search: '',           // tekst pretrage
    view: 'dashboard',    // koji je pogled aktivan (routing-like UI)
    calendarRef: monthKey(new Date().toISOString()), // 'YYYY-MM' koji mjesec kalendar prikazuje
    selectedDay: null,    // 'YYYY-MM-DD' odabranog dana u kalendaru (detalj)
    settings: { name: 'Korisnik' },
    rates: null,          // tečajevi (async)
    ratesStatus: 'loading' // 'loading' | 'error' | 'ready'
};

// --- Listener pattern: UI se pretplati, mi ga obavijestimo na svaku promjenu ---
const listeners = [];

export function subscribe(listener) {
    listeners.push(listener);
}

function notify() {
    listeners.forEach(listener => listener(state));
}

// --- Mutacije stanja (sve promjene transakcija prolaze ovuda) ---
export function addTransaction(transaction) {
    state.transactions.unshift(transaction);
    notify();
}

export function removeTransaction(id) {
    state.transactions = state.transactions.filter(t => t.id !== id);
    notify();
}

// Učitavanje spremljenih transakcija (bez okidanja N puta)
export function setTransactions(list) {
    state.transactions = list;
    notify();
}

export function setFilter(filter) {
    state.filter = filter;
    notify();
}

export function setSearch(query) {
    state.search = query;
    notify();
}

export function setView(view) {
    state.view = view;
    state.selectedDay = null; // reset detalja kod promjene pogleda
    notify();
}

export function setCategories(categories) {
    state.categories = categories;
    notify();
}

export function setRates(rates, status) {
    state.rates = rates;
    state.ratesStatus = status;
    notify();
}

export function setCalendarRef(ref) {
    state.calendarRef = ref;
    state.selectedDay = null;
    notify();
}

export function selectDay(day) {
    // klik na isti dan ga odznači (toggle)
    state.selectedDay = state.selectedDay === day ? null : day;
    notify();
}

export function setSettings(patch) {
    state.settings = { ...state.settings, ...patch };
    notify();
}

// --- Derivirani podaci (izračun iz stanja, ne spremamo duplo) ---

// Transakcije nakon filtera + pretrage
export function getVisibleTransactions() {
    return state.transactions
        .filter(t => {
            if (state.filter === 'income') return t.amount > 0;
            if (state.filter === 'expense') return t.amount < 0;
            return true;
        })
        .filter(t => {
            if (!state.search) return true;
            return t.description.toLowerCase().includes(state.search.toLowerCase());
        });
}

// Zbroj prihoda, rashoda i stanja
export function getTotals() {
    const income = state.transactions
        .filter(t => t.amount > 0)
        .reduce((sum, t) => sum + t.amount, 0);
    const expense = state.transactions
        .filter(t => t.amount < 0)
        .reduce((sum, t) => sum + t.amount, 0);
    return { income, expense: Math.abs(expense), balance: income + expense };
}
