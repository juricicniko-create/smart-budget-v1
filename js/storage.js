// storage.js — perzistencija u localStorage (transakcije + postavke)

const TX_KEY = 'smart-budget-transactions';
const SETTINGS_KEY = 'smart-budget-settings';

export function saveTransactions(list) {
    try {
        localStorage.setItem(TX_KEY, JSON.stringify(list));
    } catch (e) {
        console.error('Spremanje transakcija nije uspjelo:', e);
    }
}

export function loadTransactions() {
    try {
        const data = localStorage.getItem(TX_KEY);
        return data ? JSON.parse(data) : [];
    } catch (e) {
        console.error('Čitanje transakcija nije uspjelo:', e);
        return [];
    }
}

export function saveSettings(settings) {
    try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
        console.error('Spremanje postavki nije uspjelo:', e);
    }
}

export function loadSettings() {
    try {
        const data = localStorage.getItem(SETTINGS_KEY);
        return data ? JSON.parse(data) : null;
    } catch (e) {
        return null;
    }
}

export function clearAll() {
    localStorage.removeItem(TX_KEY);
    localStorage.removeItem(SETTINGS_KEY);
}
