export const PLAYERS_KEY = 'tachkila-players'
export const MATCHES_KEY = 'tachkila-matches'

export const POSITIONS = {
  gardien: {
    label: 'Gardien',
    short: 'GB',
    border: 'border-l-amber-500',
    badge: 'bg-amber-500/15 text-amber-300'
  },
  defenseur: {
    label: 'Défenseur',
    short: 'DEF',
    border: 'border-l-blue-500',
    badge: 'bg-blue-500/15 text-blue-300'
  },
  milieu: {
    label: 'Milieu',
    short: 'MIL',
    border: 'border-l-green-500',
    badge: 'bg-green-500/15 text-green-300'
  },
  attaquant: {
    label: 'Attaquant',
    short: 'ATT',
    border: 'border-l-red-500',
    badge: 'bg-red-500/15 text-red-300'
  }
}

export const STATUSES = {
  fit: {
    label: 'En forme',
    badge: 'bg-green-500/15 text-green-300'
  },
  injured: {
    label: 'Blessé',
    badge: 'bg-red-500/15 text-red-300'
  }
}

const seedPlayers = () => [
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

const dateFromToday = (days) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const seedMatches = () => [
  {
    id: 'm1',
    opponent: 'Raja Casablanca',
    date: dateFromToday(-12),
    time: '18:00',
    venue: 'Complexe Mohammed V',
    location: 'away',
    teamScore: 2,
    opponentScore: 1
  },
  {
    id: 'm2',
    opponent: 'FAR Rabat',
    date: dateFromToday(-5),
    time: '16:30',
    venue: 'Stade Atlas',
    location: 'home',
    teamScore: 1,
    opponentScore: 1
  },
  {
    id: 'm3',
    opponent: 'Wydad AC',
    date: dateFromToday(-2),
    time: '20:00',
    venue: 'Stade Adrar',
    location: 'away',
    teamScore: 0,
    opponentScore: 2
  },
  {
    id: 'm4',
    opponent: 'Chabab Mohammedia',
    date: dateFromToday(-1),
    time: '19:00',
    venue: 'Stade Atlas',
    location: 'home',
    teamScore: null,
    opponentScore: null
  },
  {
    id: 'm5',
    opponent: 'MC Oujda',
    date: dateFromToday(3),
    time: '18:30',
    venue: 'Stade Atlas',
    location: 'home',
    teamScore: null,
    opponentScore: null
  },
  {
    id: 'm6',
    opponent: 'Hassania Agadir',
    date: dateFromToday(10),
    time: '15:00',
    venue: 'Stade Adrar',
    location: 'away',
    teamScore: null,
    opponentScore: null
  }
]

const readList = (key, createSeed) => {
  const saveSeed = () => {
    const seed = createSeed()
    localStorage.setItem(key, JSON.stringify(seed))
    return seed
  }

  const saved = localStorage.getItem(key)
  if (saved === null) return saveSeed()

  try {
    const parsed = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed : saveSeed()
  } catch {
    return saveSeed()
  }
}

export const getPlayers = () => readList(PLAYERS_KEY, seedPlayers)

export const savePlayers = (players) => localStorage.setItem(PLAYERS_KEY, JSON.stringify(players))

export const getMatches = () => readList(MATCHES_KEY, seedMatches)

export const saveMatches = (matches) => localStorage.setItem(MATCHES_KEY, JSON.stringify(matches))
