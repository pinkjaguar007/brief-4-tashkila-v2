# TACHKILA – Atlas FC

A small web app to manage the football club **Atlas FC**: the squad, the 4-4-2 lineup and the matches of the season.

Built as an individual project for the web development training at **YouCode Safi**.

## Pages

### Effectif
- Add, edit and delete a player.
- Each player has a name, a number, a position, an age and a status (fit or injured).
- Validation with regular expressions: name, number (1 to 99), age (18 to 39), unique number and two goalkeepers maximum.
- Choose a captain.
- Search, filter by position and pagination.
- Statistics: total squad, fit players, injured players and average age.

### Composition
- 4-4-2 pitch made with a native CSS Grid (12 columns × 9 rows).
- Click a player in the sidebar, then click a slot on the pitch to place him.
- Click the same slot again to remove the player.
- A player can only be placed on a slot that matches his position (a goalkeeper cannot play as a striker).
- Injured players cannot be placed.
- When a player changes position, becomes injured or is deleted, he leaves the pitch.
- The lineup is saved in `localStorage`.

### Matchs
- Add, edit and delete a match.
- A match has an opponent, a date, a time, a venue and a home/away location.
- Tabs to show all matches, upcoming matches or played matches.
- Search by opponent.
- Enter or edit the score of a played match. The result is shown in green, grey or red.
- Season statistics: wins, draws, losses, goals scored and goals conceded.

## Tech stack

| Technology | Usage |
|---|---|
| HTML5 | Page structure, modals and `<template>` elements |
| Tailwind CSS v4 (CDN) | Layout and styling |
| CSS Grid (native, `style.css`) | The pitch and its 11 slots |
| Vanilla JavaScript (ES modules) | DOM manipulation, events, validation and state |
| localStorage | Saving the squad and the matches |
| Git / GitHub | Version control |
| Vercel | Hosting |

## Project structure

```
brief-4/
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
│   └── logo.png.png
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

## How to use

1. Open `index.html`.
2. Add players from the **+ Ajoute un joueur** button.
3. Go to **Composition**, click a player and then a slot on the pitch.
4. Go to **Matchs** to add the calendar and enter the scores.

## Getting started

No build step is needed. Tailwind CSS is loaded from a CDN, so an internet connection is required.

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/<your-repo>.git

# 2. Go into the project folder
cd <your-repo>

# 3. Open index.html in your browser
#    or use the "Live Server" extension in VS Code
```

## Deployment

The project is a static site hosted on **Vercel**:

1. Push the project to GitHub.
2. On [vercel.com](https://vercel.com), click **Add New → Project** and import the repository.
3. Keep the default settings (no framework, no build command) and click **Deploy**.

Every `git push` to the main branch redeploys the site automatically.

## Author

**[younes wardi]** – YouCode Safi
GitHub: [@pinkjaguar007](https://github.com/pinkjaguar007)
