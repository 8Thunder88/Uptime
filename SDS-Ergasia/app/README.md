# Uptime · Mobile εφαρμογή υπηρεσιών συντήρησης βιομηχανικού εξοπλισμού

Εξαμηνιαία εργασία για το μάθημα **Σχεδίαση Διαδραστικών Συστημάτων** (2026–27).
Φοιτητής: **Αλέξανδρος Αβραμίδης**

> Το Uptime είναι φανταστική εταιρεία. Τα σημεία εξυπηρέτησης και τα στοιχεία επικοινωνίας είναι ενδεικτικά. Η υποβολή αιτήματος είναι προσομοίωση: δεν αποστέλλονται δεδομένα.

## Οθόνες

| Οθόνη | Διεύθυνση |
|---|---|
| Αρχική | `#/` |
| Υπηρεσίες συντήρησης | `#/services` |
| Αίτημα υποστήριξης (+ επιβεβαίωση) | `#/request` |
| Διαδραστικός χάρτης | `#/map` |

## Τεχνολογίες

- HTML5, CSS3, JavaScript (χωρίς framework, χωρίς build)
- [Leaflet](https://leafletjs.com) 1.9.4 και πλακίδια [OpenStreetMap](https://www.openstreetmap.org/copyright), χωρίς API key
- Mobile-first, responsive: κινητό, tablet (≥600px), υπολογιστής (≥1024px)

## Δομή

```
index.html        δομή των 4 οθονών και της επιβεβαίωσης
style.css         design system + responsive διάταξη
script.js         πλοήγηση, φόρμα με έλεγχο πεδίων, χάρτης
assets/fonts/     IBM Plex Sans / Mono
assets/leaflet/   Leaflet 1.9.4
assets/img/       εικονίδια εφαρμογής
```

## Εκτέλεση

Ανοίξτε το `index.html` σε browser. Για τον χάρτη χρειάζεται σύνδεση στο διαδίκτυο (πλακίδια OpenStreetMap).

## Άδειες τρίτων

- Leaflet: BSD 2-Clause (`assets/leaflet/LICENSE.txt`)
- Δεδομένα χάρτη: © OpenStreetMap contributors, ODbL
- IBM Plex Sans / Mono: SIL Open Font License 1.1 (`assets/fonts/OFL-IBM-Plex.txt`)
- Εικονίδια Lucide: ISC (`assets/LICENSE-lucide.txt`)
