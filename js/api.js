// api.js — asinkroni dohvat podataka (fetch + async/await)

// 1) Tečajna lista s javnog API-ja.
//    Bacamo grešku ako odgovor nije OK da UI može prikazati ERROR stanje.
export async function fetchExchangeRates() {
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/EUR');

    if (!response.ok) {
        throw new Error(`HTTP greška ${response.status}`);
    }

    const data = await response.json();
    return {
        USD: data.rates.USD,
        GBP: data.rates.GBP,
        CHF: data.rates.CHF,
        BAM: data.rates.BAM
    };
}

// 2) Lokalni JSON s kategorijama (drugi async izvor, lokalna datoteka).
export async function fetchCategories() {
    const response = await fetch('./data/categories.json');
    if (!response.ok) {
        throw new Error(`Ne mogu učitati kategorije (${response.status})`);
    }
    return response.json();
}
