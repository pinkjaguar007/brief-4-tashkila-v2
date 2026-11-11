export const POSITIONS = {
    gardien: { label: 'Gardien', text: 'text-amber-400', border: 'border-l-amber-400' },
    defenseur: { label: 'Défenseur', text: 'text-blue-400', border: 'border-l-blue-500' },
    milieu: { label: 'Milieu', text: 'text-green-400', border: 'border-l-green-500' },
    attaquant: { label: 'Attaquant', text: 'text-red-400', border: 'border-l-red-500' }
}

export const STATUSES = {
    fit: { label: 'En forme', color: 'text-green-400' },
    injured: { label: 'Blessé', color: 'text-red-400' }
}

const startPlayers = [
    { id: 'p1', name: 'Yassine El Amrani', number: 1, position: 'gardien', age: 29, status: 'fit', captain: true, slot: '' },
    { id: 'p2', name: 'Mehdi Bouzidi', number: 12, position: 'gardien', age: 24, status: 'fit', captain: false, slot: '' },
    { id: 'p3', name: 'Anas Berrada', number: 2, position: 'defenseur', age: 26, status: 'fit', captain: false, slot: '' },
    { id: 'p4', name: 'Hamza Tazi', number: 4, position: 'defenseur', age: 31, status: 'injured', captain: false, slot: '' },
    { id: 'p5', name: 'Othmane Idrissi', number: 5, position: 'defenseur', age: 28, status: 'fit', captain: false, slot: '' },
    { id: 'p6', name: 'Reda El Fassi', number: 3, position: 'defenseur', age: 22, status: 'fit', captain: false, slot: '' },
    { id: 'p7', name: 'Amine Chraibi', number: 6, position: 'milieu', age: 27, status: 'fit', captain: false, slot: '' },
    { id: 'p8', name: 'Ilyas Naciri', number: 8, position: 'milieu', age: 23, status: 'fit', captain: false, slot: '' },
    { id: 'p9', name: 'Soufiane Alaoui', number: 10, position: 'milieu', age: 30, status: 'injured', captain: false, slot: '' },
    { id: 'p10', name: 'Bilal Mansouri', number: 7, position: 'milieu', age: 25, status: 'fit', captain: false, slot: '' },
    { id: 'p11', name: 'Youssef Rahmani', number: 9, position: 'attaquant', age: 24, status: 'fit', captain: false, slot: '' },
    { id: 'p12', name: 'Karim Benjelloun', number: 11, position: 'attaquant', age: 21, status: 'fit', captain: false, slot: '' },
    { id: 'p13', name: 'Adam El Khattabi', number: 17, position: 'attaquant', age: 19, status: 'fit', captain: false, slot: '' },
    { id: 'p14', name: 'Nabil Sefrioui', number: 14, position: 'milieu', age: 33, status: 'fit', captain: false, slot: '' }
]

// make a date like 2026-11-10, some days from today
function dateFromToday(days) {
    const date = new Date()
    date.setDate(date.getDate() + days)

    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return year + '-' + month + '-' + day
}

const startMatches = [
    { id: 'm1', opponent: 'Raja Casablanca', date: dateFromToday(-12), time: '18:00', venue: 'Complexe Mohammed V', location: 'away', teamScore: 2, opponentScore: 1 },
    { id: 'm2', opponent: 'FAR Rabat', date: dateFromToday(-5), time: '16:30', venue: 'Stade Atlas', location: 'home', teamScore: 1, opponentScore: 1 },
    { id: 'm3', opponent: 'Wydad AC', date: dateFromToday(-2), time: '20:00', venue: 'Stade Adrar', location: 'away', teamScore: 0, opponentScore: 2 },
    { id: 'm4', opponent: 'Chabab Mohammedia', date: dateFromToday(-1), time: '19:00', venue: 'Stade Atlas', location: 'home', teamScore: null, opponentScore: null },
    { id: 'm5', opponent: 'MC Oujda', date: dateFromToday(3), time: '18:30', venue: 'Stade Atlas', location: 'home', teamScore: null, opponentScore: null },
    { id: 'm6', opponent: 'Hassania Agadir', date: dateFromToday(10), time: '15:00', venue: 'Stade Adrar', location: 'away', teamScore: null, opponentScore: null }
]

// read the data from localStorage, or start with the examples
export const players = JSON.parse(localStorage.getItem("playersdata")) || startPlayers
export const matches = JSON.parse(localStorage.getItem("matchesdata")) || startMatches

export function savePlayers() {
    localStorage.setItem("playersdata", JSON.stringify(players))
}

export function saveMatches() {
    localStorage.setItem("matchesdata", JSON.stringify(matches))
}

// save the examples the first time
if (!localStorage.getItem("playersdata")) {
    savePlayers()
}

if (!localStorage.getItem("matchesdata")) {
    saveMatches()
}
