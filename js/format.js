// format.js — male pomoćne funkcije za formatiranje i sigurnost

// Formatiranje novca u hrvatskom formatu (1.234,56 €)
export function formatMoney(value) {
    return new Intl.NumberFormat('hr-HR', {
        style: 'currency',
        currency: 'EUR'
    }).format(value);
}

// Datum (npr. 16.06.2026.)
export function formatDate(isoDate) {
    return new Date(isoDate).toLocaleDateString('hr-HR');
}

// Ključ mjeseca iz datuma: '2026-06'
export function monthKey(isoDate) {
    return isoDate.slice(0, 7);
}

// Današnji datum kao 'YYYY-MM-DD'
export function today() {
    return new Date().toISOString().split('T')[0];
}

// Zaštita od HTML injectiona kad ubacujemo korisnički tekst
export function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, m => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
}
