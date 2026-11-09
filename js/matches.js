import { getMatches, saveMatches } from './data.js'
import { validateMatch, validateScore } from './validation.js'
import { openModal, closeModal, setupModal, showFieldErrors, formatLongDate } from './ui.js'

const RESULTS = {
  win: { label: 'Victoire', text: 'text-green-400', badge: 'bg-green-500/15 text-green-300' },
  draw: { label: 'Nul', text: 'text-slate-300', badge: 'bg-slate-500/20 text-slate-300' },
  loss: { label: 'Défaite', text: 'text-red-400', badge: 'bg-red-500/15 text-red-300' }
}

const grid = document.querySelector('#matches-grid')
const tabs = document.querySelector('#match-tabs')
const searchInput = document.querySelector('#match-search')
const summary = document.querySelector('#matches-summary')
const openButton = document.querySelector('#open-match-modal')

const matchModal = document.querySelector('#match-modal')
const matchForm = document.querySelector('#match-form')
const matchModalTitle = document.querySelector('#match-modal-title')
const matchCloseButtons = document.querySelectorAll('[data-close-match]')
const opponentInput = document.querySelector('#match-opponent')
const dateInput = document.querySelector('#match-date')
const timeInput = document.querySelector('#match-time')
const venueInput = document.querySelector('#match-venue')
const locationFieldset = document.querySelector('#match-location-fieldset')

const matchFields = {
  opponent: { input: opponentInput, error: document.querySelector('#match-opponent-error') },
  date: { input: dateInput, error: document.querySelector('#match-date-error') },
  time: { input: timeInput, error: document.querySelector('#match-time-error') },
  venue: { input: venueInput, error: document.querySelector('#match-venue-error') },
  location: { input: locationFieldset, error: document.querySelector('#match-location-error') }
}

const scoreModal = document.querySelector('#score-modal')
const scoreForm = document.querySelector('#score-form')
const scoreModalTitle = document.querySelector('#score-modal-title')
const scoreMatchLabel = document.querySelector('#score-match-label')
const scoreCloseButtons = document.querySelectorAll('[data-close-score]')
const teamScoreInput = document.querySelector('#team-score')
const opponentScoreInput = document.querySelector('#opponent-score')

const scoreFields = {
  teamScore: { input: teamScoreInput, error: document.querySelector('#team-score-error') },
  opponentScore: { input: opponentScoreInput, error: document.querySelector('#opponent-score-error') }
}

let matches = getMatches()
let activeTab = 'all'
let searchTerm = ''
let editingId = null
let scoringId = null

const getMatchDateTime = (match) => new Date(`${match.date}T${match.time}`)

const isMatchPlayed = (match) => getMatchDateTime(match).getTime() <= Date.now()

const hasScore = (match) => Number.isInteger(match.teamScore) && Number.isInteger(match.opponentScore)

const getMatchResult = (match) => {
  if (match.teamScore > match.opponentScore) return 'win'
  if (match.teamScore < match.opponentScore) return 'loss'
  return 'draw'
}

const getMatchValues = () => {
  const location = matchForm.querySelector('input[name="location"]:checked')

  return {
    opponent: opponentInput.value,
    date: dateInput.value,
    time: timeInput.value,
    venue: venueInput.value,
    location: location ? location.value : ''
  }
}

const getScoreValues = () => ({
  teamScore: teamScoreInput.value,
  opponentScore: opponentScoreInput.value
})

const getFilteredMatches = () => {
  const term = searchTerm.trim().toLowerCase()

  return matches
    .filter((match) => {
      const played = isMatchPlayed(match)
      const matchesTab =
        activeTab === 'all' ||
        (activeTab === 'played' && played) ||
        (activeTab === 'upcoming' && !played)
      const matchesSearch = match.opponent.toLowerCase().includes(term)
      return matchesTab && matchesSearch
    })
    .sort((first, second) => getMatchDateTime(first) - getMatchDateTime(second))
}

const createMatchCard = (match) => {
  const played = isMatchPlayed(match)
  const scored = hasScore(match)

  const card = document.createElement('article')
  card.className = 'flex flex-col gap-4 rounded-2xl border border-slate-700 bg-slate-800 p-5'

  const header = document.createElement('div')
  header.className = 'flex items-start justify-between gap-3'

  const opponent = document.createElement('h2')
  opponent.className = 'text-xl font-bold'
  opponent.textContent = match.opponent

  const locationBadge = document.createElement('span')
  const isHome = match.location === 'home'
  locationBadge.className = `shrink-0 rounded-full px-2 py-1 text-xs font-bold ${isHome ? 'bg-green-500/15 text-green-300' : 'bg-blue-500/15 text-blue-300'}`
  locationBadge.textContent = isHome ? 'Domicile' : 'Extérieur'

  header.append(opponent, locationBadge)

  const meta = document.createElement('div')
  meta.className = 'space-y-1 text-sm text-slate-400'

  const dateLine = document.createElement('p')
  const date = document.createElement('time')
  date.dateTime = `${match.date}T${match.time}`
  date.textContent = `Le ${formatLongDate(match.date)} à ${match.time}`
  dateLine.appendChild(date)

  const venue = document.createElement('p')
  venue.textContent = match.venue

  meta.append(dateLine, venue)

  const status = document.createElement('span')
  status.className = `w-fit rounded-full px-2 py-1 text-xs font-bold ${played ? 'bg-slate-700 text-slate-200' : 'bg-blue-500/15 text-blue-300'}`
  status.textContent = played ? 'Joué' : 'À venir'

  const scoreArea = document.createElement('div')
  scoreArea.className = 'rounded-xl border border-slate-700 bg-slate-900 p-4'

  if (scored && played) {
    const result = RESULTS[getMatchResult(match)]

    const score = document.createElement('p')
    score.className = `text-3xl font-bold ${result.text}`
    score.textContent = `${match.teamScore} - ${match.opponentScore}`

    const resultLabel = document.createElement('span')
    resultLabel.className = `mt-2 inline-block rounded-full px-2 py-1 text-xs font-bold ${result.badge}`
    resultLabel.textContent = result.label

    scoreArea.append(score, resultLabel)
  } else {
    const pending = document.createElement('p')
    pending.className = 'text-sm text-slate-400'
    pending.textContent = played ? 'Score à saisir' : 'Score disponible après le match'
    scoreArea.appendChild(pending)
  }

  const actions = document.createElement('div')
  actions.className = 'mt-auto flex flex-wrap gap-2'

  if (played) {
    const scoreButton = document.createElement('button')
    scoreButton.type = 'button'
    scoreButton.dataset.action = 'score'
    scoreButton.dataset.id = match.id
    scoreButton.className = 'rounded-lg bg-green-700 px-3 py-1.5 text-sm font-bold text-white hover:bg-green-800'
    scoreButton.textContent = scored ? 'Modifier le score' : 'Saisir le score'
    scoreButton.setAttribute('aria-label', `${scoreButton.textContent} pour ${match.opponent}`)
    actions.appendChild(scoreButton)
  }

  const editButton = document.createElement('button')
  editButton.type = 'button'
  editButton.dataset.action = 'edit'
  editButton.dataset.id = match.id
  editButton.className = 'rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-bold text-white hover:bg-blue-700'
  editButton.textContent = 'Modifier'
  editButton.setAttribute('aria-label', `Modifier le match contre ${match.opponent}`)

  const deleteButton = document.createElement('button')
  deleteButton.type = 'button'
  deleteButton.dataset.action = 'delete'
  deleteButton.dataset.id = match.id
  deleteButton.className = 'rounded-lg bg-red-600 px-3 py-1.5 text-sm font-bold text-white hover:bg-red-700'
  deleteButton.textContent = 'Supprimer'
  deleteButton.setAttribute('aria-label', `Supprimer le match contre ${match.opponent}`)

  actions.append(editButton, deleteButton)
  card.append(header, meta, status, scoreArea, actions)

  return card
}

const updateTabs = () => {
  tabs.querySelectorAll('button[data-tab]').forEach((button) => {
    const isActive = button.dataset.tab === activeTab
    button.classList.toggle('bg-green-700', isActive)
    button.classList.toggle('text-white', isActive)
    button.classList.toggle('bg-slate-900', !isActive)
    button.classList.toggle('text-slate-300', !isActive)
    button.classList.toggle('hover:bg-slate-700', !isActive)
    button.setAttribute('aria-selected', String(isActive))
  })
}

const renderMatches = () => {
  const filtered = getFilteredMatches()

  grid.textContent = ''

  if (filtered.length === 0) {
    const empty = document.createElement('p')
    empty.className = 'col-span-full rounded-xl border border-slate-700 bg-slate-800 p-8 text-center text-slate-400'
    empty.textContent = 'Aucun match ne correspond à votre recherche.'
    grid.appendChild(empty)
  } else {
    filtered.forEach((match) => grid.appendChild(createMatchCard(match)))
  }

  summary.textContent = `${filtered.length} ${filtered.length === 1 ? 'match' : 'matchs'}`
}

const updateMatchErrors = () => {
  const errors = validateMatch(getMatchValues())
  showFieldErrors(errors, matchFields)
  return errors
}

const updateScoreErrors = () => {
  const errors = validateScore(getScoreValues())
  showFieldErrors(errors, scoreFields)
  return errors
}

const resetMatchForm = () => {
  editingId = null
  matchForm.reset()
  matchModalTitle.textContent = 'Ajouter un match'
  showFieldErrors({}, matchFields)
}

const openMatchModal = (match = null) => {
  matchForm.reset()
  showFieldErrors({}, matchFields)
  editingId = match ? match.id : null

  if (match) {
    matchModalTitle.textContent = 'Modifier le match'
    opponentInput.value = match.opponent
    dateInput.value = match.date
    timeInput.value = match.time
    venueInput.value = match.venue
    const location = matchForm.querySelector(`input[name="location"][value="${match.location}"]`)
    if (location) location.checked = true
  } else {
    matchModalTitle.textContent = 'Ajouter un match'
  }

  openModal(matchModal)
  opponentInput.focus()
}

const resetScoreForm = () => {
  scoringId = null
  scoreForm.reset()
  showFieldErrors({}, scoreFields)
}

const openScoreModal = (match) => {
  scoreForm.reset()
  showFieldErrors({}, scoreFields)
  scoringId = match.id
  scoreModalTitle.textContent = hasScore(match) ? 'Modifier le score' : 'Saisir le score'
  scoreMatchLabel.textContent = `Atlas FC - ${match.opponent}`

  if (hasScore(match)) {
    teamScoreInput.value = match.teamScore
    opponentScoreInput.value = match.opponentScore
  }

  openModal(scoreModal)
  teamScoreInput.focus()
}

const deleteMatch = (match) => {
  if (!window.confirm(`Supprimer le match contre ${match.opponent} ?`)) return

  matches = matches.filter((item) => item.id !== match.id)
  saveMatches(matches)
  renderMatches()
}

tabs.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-tab]')
  if (!button) return

  activeTab = button.dataset.tab
  updateTabs()
  renderMatches()
})

searchInput.addEventListener('input', () => {
  searchTerm = searchInput.value
  renderMatches()
})

searchInput.form.addEventListener('submit', (event) => event.preventDefault())

grid.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]')
  if (!button) return

  const match = matches.find((item) => item.id === button.dataset.id)
  if (!match) return

  if (button.dataset.action === 'score') openScoreModal(match)
  if (button.dataset.action === 'edit') openMatchModal(match)
  if (button.dataset.action === 'delete') deleteMatch(match)
})

matchForm.addEventListener('input', updateMatchErrors)
matchForm.addEventListener('change', updateMatchErrors)

matchForm.addEventListener('submit', (event) => {
  event.preventDefault()

  const values = getMatchValues()
  const errors = validateMatch(values)
  showFieldErrors(errors, matchFields)

  if (Object.keys(errors).length > 0) {
    matchFields[Object.keys(errors)[0]].input.focus()
    return
  }

  const matchData = {
    opponent: values.opponent.trim(),
    date: values.date,
    time: values.time,
    venue: values.venue.trim(),
    location: values.location
  }

  if (editingId) {
    const matchIsUpcoming = new Date(`${matchData.date}T${matchData.time}`).getTime() > Date.now()

    matches = matches.map((match) => {
      if (match.id !== editingId) return match
      if (matchIsUpcoming) return { ...match, ...matchData, teamScore: null, opponentScore: null }
      return { ...match, ...matchData }
    })
  } else {
    matches = [{ id: String(Date.now()), ...matchData, teamScore: null, opponentScore: null }, ...matches]
    activeTab = 'all'
    searchTerm = ''
    searchInput.value = ''
    updateTabs()
  }

  saveMatches(matches)
  closeModal(matchModal)
  resetMatchForm()
  renderMatches()
})

scoreForm.addEventListener('input', updateScoreErrors)
scoreForm.addEventListener('change', updateScoreErrors)

scoreForm.addEventListener('submit', (event) => {
  event.preventDefault()

  const values = getScoreValues()
  const errors = validateScore(values)
  showFieldErrors(errors, scoreFields)

  if (Object.keys(errors).length > 0) {
    scoreFields[Object.keys(errors)[0]].input.focus()
    return
  }

  matches = matches.map((match) =>
    match.id === scoringId
      ? { ...match, teamScore: Number(values.teamScore), opponentScore: Number(values.opponentScore) }
      : match
  )

  saveMatches(matches)
  closeModal(scoreModal)
  resetScoreForm()
  renderMatches()
})

openButton.addEventListener('click', () => openMatchModal())
setupModal(matchModal, matchCloseButtons, resetMatchForm)
setupModal(scoreModal, scoreCloseButtons, resetScoreForm)

updateTabs()
renderMatches()
