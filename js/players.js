import { POSITIONS, STATUSES, getPlayers, savePlayers } from './data.js'
import { validatePlayer } from './validation.js'
import { openModal, closeModal, setupModal, showFieldErrors } from './ui.js'

const PAGE_SIZE = 8

const grid = document.querySelector('#players-grid')
const pagination = document.querySelector('#pagination')
const summary = document.querySelector('#players-summary')
const searchInput = document.querySelector('#player-search')
const filters = document.querySelector('#position-filters')
const modal = document.querySelector('#player-modal')
const form = document.querySelector('#player-form')
const modalTitle = document.querySelector('#player-modal-title')
const openButton = document.querySelector('#open-player-modal')
const closeButtons = document.querySelectorAll('[data-close-player]')
const nameInput = document.querySelector('#player-name')
const numberInput = document.querySelector('#player-number')
const ageInput = document.querySelector('#player-age')
const positionInput = document.querySelector('#player-position')
const statusInput = document.querySelector('#player-status')

const fields = {
  name: { input: nameInput, error: document.querySelector('#player-name-error') },
  number: { input: numberInput, error: document.querySelector('#player-number-error') },
  age: { input: ageInput, error: document.querySelector('#player-age-error') },
  position: { input: positionInput, error: document.querySelector('#player-position-error') },
  status: { input: statusInput, error: document.querySelector('#player-status-error') }
}

let players = getPlayers()
let searchTerm = ''
let positionFilter = 'all'
let currentPage = 1
let editingId = null

const getFilteredPlayers = () => {
  const term = searchTerm.trim().toLowerCase()

  return players.filter((player) => {
    const matchesName = player.name.toLowerCase().includes(term)
    const matchesPosition = positionFilter === 'all' || player.position === positionFilter
    return matchesName && matchesPosition
  })
}

const getPlayerValues = () => ({
  name: nameInput.value,
  number: numberInput.value,
  age: ageInput.value,
  position: positionInput.value,
  status: statusInput.value
})

const updatePlayerErrors = () => {
  const errors = validatePlayer(getPlayerValues(), players, editingId)
  showFieldErrors(errors, fields)
  return errors
}

const createActionButton = (label, action, player, className) => {
  const button = document.createElement('button')
  button.type = 'button'
  button.dataset.action = action
  button.dataset.id = player.id
  button.className = className
  button.textContent = label
  return button
}

const createPlayerCard = (player) => {
  const card = document.createElement('article')
  card.className = 'relative flex flex-col gap-4 rounded-xl border border-l-4 bg-slate-800 p-5'
  card.classList.add(player.captain ? 'border-purple-500' : 'border-slate-700')
  card.classList.add(player.captain ? 'border-l-purple-500' : POSITIONS[player.position].border)

  if (player.captain) {
    const badge = document.createElement('span')
    badge.className = 'absolute -right-2 -top-2 flex size-7 items-center justify-center rounded-full bg-purple-500 text-sm font-bold text-white'
    badge.textContent = 'C'
    badge.title = 'Capitaine'
    card.appendChild(badge)
  }

  const header = document.createElement('div')
  header.className = 'flex items-center gap-4'

  const number = document.createElement('span')
  number.className = `flex size-12 shrink-0 items-center justify-center rounded-full text-xl font-bold ${POSITIONS[player.position].badge}`
  number.textContent = player.number

  const identity = document.createElement('div')
  identity.className = 'min-w-0'

  const name = document.createElement('h2')
  name.className = 'truncate text-lg font-bold'
  name.textContent = player.name

  const position = document.createElement('span')
  position.className = `mt-1 inline-block rounded px-2 py-0.5 text-xs font-bold ${POSITIONS[player.position].badge}`
  position.textContent = POSITIONS[player.position].label

  identity.append(name, position)
  header.append(number, identity)

  const age = document.createElement('p')
  age.className = 'text-sm text-slate-400'
  age.textContent = `${player.age} ans`

  const footer = document.createElement('div')
  footer.className = 'mt-auto flex flex-wrap items-center justify-between gap-3'

  const status = document.createElement('span')
  status.className = `rounded-full px-2 py-1 text-xs font-bold ${STATUSES[player.status].badge}`
  status.textContent = STATUSES[player.status].label

  const actions = document.createElement('div')
  actions.className = 'flex flex-wrap items-center gap-2'

  const captainButton = createActionButton('Capitaine', 'captain', player, `rounded-lg border px-3 py-1 text-sm font-bold ${player.captain ? 'border-purple-500 bg-purple-500 text-white' : 'border-slate-600 text-slate-300 hover:bg-slate-700'}`)
  captainButton.setAttribute('aria-pressed', String(player.captain))
  captainButton.setAttribute('aria-label', `Désigner ${player.name} comme capitaine`)

  const editButton = createActionButton('Modifier', 'edit', player, 'rounded-lg bg-blue-500 px-3 py-1 text-sm font-bold text-white hover:bg-blue-600')
  editButton.setAttribute('aria-label', `Modifier ${player.name}`)

  const deleteButton = createActionButton('Supprimer', 'delete', player, 'rounded-lg bg-red-500 px-3 py-1 text-sm font-bold text-white hover:bg-red-600')
  deleteButton.setAttribute('aria-label', `Supprimer ${player.name}`)

  actions.append(captainButton, editButton, deleteButton)
  footer.append(status, actions)
  card.append(header, age, footer)

  return card
}

const renderPagination = (totalPages) => {
  pagination.textContent = ''
  if (totalPages <= 1) return

  const createPageButton = (label, page, disabled = false) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.dataset.page = page
    button.textContent = label
    button.className = 'rounded-lg border px-3 py-2 text-sm font-bold transition'
    button.disabled = disabled
    button.setAttribute('aria-label', label === 'Précédent' ? 'Page précédente' : label === 'Suivant' ? 'Page suivante' : `Page ${page}`)

    if (disabled) {
      button.classList.add('cursor-not-allowed', 'border-slate-800', 'text-slate-600')
    } else if (page === currentPage) {
      button.classList.add('border-green-500', 'bg-green-500', 'text-white')
      button.setAttribute('aria-current', 'page')
    } else {
      button.classList.add('border-slate-700', 'text-slate-300', 'hover:bg-slate-700')
    }

    return button
  }

  pagination.appendChild(createPageButton('Précédent', currentPage - 1, currentPage === 1))

  for (let page = 1; page <= totalPages; page += 1) {
    pagination.appendChild(createPageButton(String(page), page))
  }

  pagination.appendChild(createPageButton('Suivant', currentPage + 1, currentPage === totalPages))
}

const renderPlayers = () => {
  const filtered = getFilteredPlayers()
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  if (currentPage > totalPages) currentPage = totalPages

  const start = (currentPage - 1) * PAGE_SIZE
  const visiblePlayers = filtered.slice(start, start + PAGE_SIZE)

  grid.textContent = ''

  if (visiblePlayers.length === 0) {
    const empty = document.createElement('p')
    empty.className = 'col-span-full rounded-xl border border-slate-700 bg-slate-800 p-8 text-center text-slate-400'
    empty.textContent = 'Aucun joueur ne correspond à votre recherche.'
    grid.appendChild(empty)
  } else {
    visiblePlayers.forEach((player) => grid.appendChild(createPlayerCard(player)))
  }

  summary.textContent = `${filtered.length} ${filtered.length === 1 ? 'joueur' : 'joueurs'} · page ${currentPage} sur ${totalPages}`
  renderPagination(totalPages)
}

const updateFilters = () => {
  filters.querySelectorAll('button[data-position]').forEach((button) => {
    const isActive = button.dataset.position === positionFilter
    button.classList.toggle('bg-green-500', isActive)
    button.classList.toggle('text-white', isActive)
    button.classList.toggle('bg-slate-900', !isActive)
    button.classList.toggle('text-slate-300', !isActive)
    button.classList.toggle('hover:bg-slate-700', !isActive)
    button.setAttribute('aria-pressed', String(isActive))
  })
}

const resetPlayerForm = () => {
  editingId = null
  form.reset()
  modalTitle.textContent = 'Ajouter un joueur'
  showFieldErrors({}, fields)
}

const openPlayerModal = (player = null) => {
  form.reset()
  showFieldErrors({}, fields)
  editingId = player ? player.id : null

  if (player) {
    modalTitle.textContent = 'Modifier le joueur'
    nameInput.value = player.name
    numberInput.value = player.number
    ageInput.value = player.age
    positionInput.value = player.position
    statusInput.value = player.status
  } else {
    modalTitle.textContent = 'Ajouter un joueur'
    statusInput.value = 'fit'
  }

  openModal(modal)
  nameInput.focus()
}

const deletePlayer = (player) => {
  if (!window.confirm(`Supprimer ${player.name} de l'effectif ?`)) return

  players = players.filter((item) => item.id !== player.id)
  savePlayers(players)
  renderPlayers()
}

const setCaptain = (playerId) => {
  players = players.map((player) => ({ ...player, captain: player.id === playerId }))
  savePlayers(players)
  renderPlayers()
}

filters.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-position]')
  if (!button) return

  positionFilter = button.dataset.position
  currentPage = 1
  updateFilters()
  renderPlayers()
})

searchInput.addEventListener('input', () => {
  searchTerm = searchInput.value
  currentPage = 1
  renderPlayers()
})

searchInput.form.addEventListener('submit', (event) => event.preventDefault())

pagination.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-page]')
  if (!button || button.disabled) return

  currentPage = Number(button.dataset.page)
  renderPlayers()
  window.scrollTo({ top: 0, behavior: 'smooth' })
})

grid.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]')
  if (!button) return

  const player = players.find((item) => item.id === button.dataset.id)
  if (!player) return

  if (button.dataset.action === 'edit') openPlayerModal(player)
  if (button.dataset.action === 'delete') deletePlayer(player)
  if (button.dataset.action === 'captain') setCaptain(player.id)
})

form.addEventListener('input', updatePlayerErrors)
form.addEventListener('change', updatePlayerErrors)

form.addEventListener('submit', (event) => {
  event.preventDefault()

  const values = getPlayerValues()
  const errors = validatePlayer(values, players, editingId)
  showFieldErrors(errors, fields)

  if (Object.keys(errors).length > 0) {
    fields[Object.keys(errors)[0]].input.focus()
    return
  }

  const playerData = {
    name: values.name.trim(),
    number: Number(values.number),
    age: Number(values.age),
    position: values.position,
    status: values.status
  }

  if (editingId) {
    players = players.map((player) => (player.id === editingId ? { ...player, ...playerData } : player))
  } else {
    players = [{ id: String(Date.now()), ...playerData, captain: false, slot: '' }, ...players]
    currentPage = 1
  }

  savePlayers(players)
  closeModal(modal)
  resetPlayerForm()
  renderPlayers()
})

openButton.addEventListener('click', () => openPlayerModal())
setupModal(modal, closeButtons, resetPlayerForm)

updateFilters()
renderPlayers()
