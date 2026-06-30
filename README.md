# Smart Budget

Interaktivna web aplikacija za praćenje osobnih financija. Korisnik dodaje prihode i rashode, prati stanje, pregledava statistiku kroz grafove i vidi kalendar u kojem je svaki dan obojan ovisno o tome je li bio pozitivan ili negativan. Izrađeno u čistom JavaScriptu (bez frameworka).

## Funkcionalnosti

- **Nadzorna ploča** — ukupno stanje, prihodi, rashodi i zadnje transakcije
- **Transakcije** — dodavanje preko forme, filtriranje (svi / prihodi / rashodi), pretraga po opisu, brisanje
- **Statistika** — grafovi: prihodi vs rashodi po mjesecima, prihodi po kategorijama, rashodi po kategorijama (crtani u SVG-u, bez biblioteke)
- **Kalendar** — mjesečni pregled gdje je svaki dan zelen (neto plus) ili crven (neto minus); klik na dan prikazuje transakcije tog dana
- **Postavke** — tečajna lista (uživo s API-ja), brisanje svih podataka
- **Hamburger izbornik** za navigaciju na mobitelu
- Podaci se pamte u **localStorage** (ostaju nakon zatvaranja preglednika)

## Tehnologije

- HTML5 (semantički elementi)
- CSS3 (Flexbox, Grid, CSS varijable, responsive, dark tema)
- JavaScript (ES moduli, `fetch` / `async/await`, localStorage)
- Bez frameworka i bez build alata

## Struktura projekta

```
smart-budget/
├─ index.html
├─ css/
│  └─ styles.css
├─ data/
│  └─ categories.json        # kategorije (učitane fetchom)
├─ js/
│  ├─ app.js                 # ulazna točka: init + eventovi
│  ├─ state.js               # stanje (single source of truth) + mutacije
│  ├─ storage.js             # localStorage
│  ├─ api.js                 # fetch (tečajevi + kategorije)
│  ├─ router.js              # prebacivanje pogleda (routing-like UI)
│  ├─ ui.js                  # render funkcije po pogledu
│  ├─ charts.js              # SVG grafovi
│  ├─ calendar.js            # mreža kalendara
│  └─ format.js              # pomoćne funkcije (novac, datum)
└─ README.md
```

Kod je podijeljen po odgovornosti: **podaci** (api/storage), **stanje** (state), **prikaz** (ui/charts/calendar/router) i **događaji** (app).

## Pokretanje

Aplikacija koristi ES module i `fetch`, pa je treba poslužiti preko servera (ne otvarati `index.html` dvoklikom).

- VS Code + ekstenzija **Live Server** → desni klik na `index.html` → *Open with Live Server*

## Vanjski API

Tečajevi se dohvaćaju s [exchangerate-api.com](https://www.exchangerate-api.com/). Ako API nije dostupan, aplikacija prikazuje error stanje s gumbom za ponovni pokušaj.

## Deploy

Objavljeno na GitHub Pages.
