// calendar.js — mjesečni kalendar gdje je svaki dan obojan po neto iznosu.
// Zeleno = pozitivan dan, crveno = negativan dan, sivo = bez transakcija.

import { formatMoney } from './format.js';

const DAY_NAMES = ['Pon', 'Uto', 'Sri', 'Čet', 'Pet', 'Sub', 'Ned'];
const MONTH_NAMES = ['Siječanj', 'Veljača', 'Ožujak', 'Travanj', 'Svibanj', 'Lipanj',
    'Srpanj', 'Kolovoz', 'Rujan', 'Listopad', 'Studeni', 'Prosinac'];

// Vrati { 'YYYY-MM-DD': netoIznos } za zadani mjesec
function dailyNet(transactions, ref) {
    const map = {};
    transactions.forEach(t => {
        if (t.date.startsWith(ref)) {
            map[t.date] = (map[t.date] || 0) + t.amount;
        }
    });
    return map;
}

export function renderCalendar(transactions, ref, selectedDay) {
    const [year, month] = ref.split('-').map(Number);
    const net = dailyNet(transactions, ref);

    // Prvi dan u mjesecu — koliko praznih ćelija prije (ponedjeljak = 0)
    const first = new Date(year, month - 1, 1);
    let startOffset = first.getDay() - 1;        // JS: nedjelja=0
    if (startOffset < 0) startOffset = 6;         // pretvori nedjelju u kraj tjedna
    const daysInMonth = new Date(year, month, 0).getDate();

    const heads = DAY_NAMES.map(d => `<div class="cal-head">${d}</div>`).join('');

    let cells = '';
    for (let i = 0; i < startOffset; i++) {
        cells += `<div class="cal-cell is-empty"></div>`;
    }
    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${ref}-${String(day).padStart(2, '0')}`;
        const value = net[dateStr];
        let cls = 'cal-cell';
        let amountHtml = '';
        if (value !== undefined) {
            cls += value >= 0 ? ' is-pos' : ' is-neg';
            amountHtml = `<span class="cal-amount">${value >= 0 ? '+' : ''}${Math.round(value)} €</span>`;
        }
        if (dateStr === selectedDay) cls += ' is-selected';
        cells += `
            <button class="${cls}" data-day="${dateStr}">
                <span class="cal-num">${day}</span>
                ${amountHtml}
            </button>`;
    }

    return `
        <div class="cal-toolbar">
            <button class="cal-nav" data-cal="prev" aria-label="Prethodni mjesec">‹</button>
            <h3 class="cal-title">${MONTH_NAMES[month - 1]} ${year}</h3>
            <button class="cal-nav" data-cal="next" aria-label="Sljedeći mjesec">›</button>
        </div>
        <div class="cal-grid">
            ${heads}
            ${cells}
        </div>`;
}

// Pomakni 'YYYY-MM' za +/- 1 mjesec
export function shiftMonth(ref, delta) {
    const [year, month] = ref.split('-').map(Number);
    const d = new Date(year, month - 1 + delta, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
