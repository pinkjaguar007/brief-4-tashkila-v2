# TACHKILA – Atlas FC

A small web app to manage the fictional football club **Atlas FC**: the squad, the 4-4-2 lineup and the matches of the season, in three pages that share the same data.

Individual project for the web development training at **YouCode Safi**.

**Live demo:** https://pinkjaguar007.github.io/brief-4-tashkila-v2/

![Tachkila composition page with a full 4-4-2 lineup](screenshot.png)

## Pages

### Effectif (`index.html`)
- Add, edit and delete a player.
- Each player has a name, a number, a position, an age and a status (fit or injured).
- Validation with regular expressions: name (3 to 30 letters), number (1 to 99, unique), age (18 to 39), two goalkeepers maximum.
- Choose a captain (only one at a time).
- Search by name, filter by position and pagination (8 cards per page).
- Statistics: total squad, fit players, injured players and average age.

### Composition (`composition.html`)
- 4-4-2 pitch made with a native CSS Grid (12 columns × 9 rows).
- Click a player in the sidebar, then click a slot on the pitch to place him.
- Click the same slot again (or click an occupied slot) to remove the player.
- A player can only be placed on a slot that matches his position (a goalkeeper cannot play as a striker).
- Injured players cannot be placed.
- When a player changes position, becomes injured or is deleted, he leaves the pitch automatically.
- The lineup is saved in `localStorage`.

### Matchs (`matchs.html`)
- Add, edit and delete a match (opponent, date, time, venue, home/away).
- Tabs for all matches, upcoming matches or played matches, plus search by opponent.
- Enter or edit the score of a played match. The result is shown in green (win), grey (draw) or red (loss).
- Season statistics: wins, draws, losses, goals scored and goals conceded.

## Tech stack

| Technology | Usage |
|---|---|
| HTML5 | Page structure, modals and `<template>` elements |
| Tailwind CSS v4 (CDN) | Layout and styling |
| CSS Grid (native, `style.css`) | The pitch and its 11 slots |
| Vanilla JavaScript (ES modules) | DOM manipulation, events, validation and state |
| localStorage | Saving the squad and the matches |
| GitHub Pages | Hosting |

## Project structure

```
brief-4-tashkila-v2/
├── index.html          # Effectif page
├── composition.html    # Pitch page
├── matchs.html         # Matches page
├── style.css           # Pitch grid and slot styles
├── js/
│   ├── data.js         # Positions, statuses, seed data and localStorage
│   ├── validation.js   # Form validation
│   ├── ui.js           # Modal and error helpers
│   ├── players.js      # Effectif page
│   ├── composition.js  # Composition page
│   └── matches.js      # Matchs page
├── img/
│   └── logo.png
└── README.md
```

## Data model

The squad is saved in `localStorage` with the key `playersdata`.
The matches are saved with the key `matchesdata`.

```json
{
  "id": 1761570000000,
  "name": "Ayoub Mansouri",
  "number": 7,
  "position": "milieu",
  "age": 24,
  "status": "fit",
  "captain": false,
  "slot": "mc-1"
}
```

| Field | Description |
|---|---|
| `id` | Unique identifier generated with `Date.now()` |
| `name` | Full name |
| `number` | Shirt number (1 to 99, unique) |
| `position` | `gardien`, `defenseur`, `milieu` or `attaquant` |
| `age` | Age between 18 and 39 |
| `status` | `fit` or `injured` |
| `captain` | `true` for the captain |
| `slot` | Pitch slot (`gb`, `dc-1`, `mc-2`…) or an empty string |

The app starts with 14 sample players and 6 sample matches the first time it runs; after that everything is read from `localStorage`.

## How to use

1. Open `index.html` (Effectif) and add players with **+ Ajoute un joueur**.
2. Go to **Composition**, click a player in the sidebar, then click a slot on the pitch.
3. Go to **Matchs** to manage the calendar and enter the scores.

## Run locally

The project uses ES modules, so it has to be served over HTTP (opening the HTML file directly will not work). No build step is needed, and Tailwind CSS is loaded from a CDN, so an internet connection is required.

```bash
git clone https://github.com/pinkjaguar007/brief-4-tashkila-v2.git
cd brief-4-tashkila-v2
npx serve .
# or open the folder in VS Code and use the Live Server extension
```

## Author

Younes Wardi – YouCode Safi
GitHub: [@pinkjaguar007](https://github.com/pinkjaguar007)
