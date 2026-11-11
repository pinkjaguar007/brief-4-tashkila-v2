import { POSITIONS, STATUSES, getPlayers, savePlayers } from './data.js'
import { checkPlayer } from './validation.js'
import { openModal, closeModal, showErrors } from './ui.js'

const PAGE_SIZE = 8

const grid = document.querySelector('#players-grid')
const summary = document.querySelector('#players-summary')
const searchInput = document.querySelector('#player-search')
const filters = document.querySelector('#position-filters')
const prevButton = document.querySelector('#prev-page')
const nextButton = document.querySelector('#next-page')
const pageLabel = document.querySelector('#page-label')

const modal = document.querySelector('#player-modal')
const form = document.querySelector('#player-form')
const modalTitle = document.querySelector('#player-modal-title')
const openButton = document.querySelector('#open-player-modal')
const closeButton = document.querySelector('#close-player-modal')
const cancelButton = document.querySelector('#cancel-player')
const nameInput = document.querySelector('#player-name')
const numberInput = document.querySelector('#player-number')
const ageInput = document.querySelector('#player-age')
const statusInput = document.querySelector('#player-status')
const positionButtons = document.querySelectorAll('.position-button')
const template = document.querySelector('#player-template')

let players = getPlayers()
let search = ''
let positionFilter = 'all'
let page = 1
let editingId = null
let selectedPosition = ''

function getFilteredPlayers() {
    const term = search.trim().toLowerCase()

    return players.filter(function (player) {
        const sameName = player.name.toLowerCase().includes(term)
        const samePosition = positionFilter === 'all' || player.position === positionFilter
        return sameName && samePosition
    })
}

function getPlayerValues() {
    return {
        name: nameInput.value,
        number: numberInput.value,
        age: ageInput.value,
        position: selectedPosition,
        status: statusInput.value
    }
}

function drawPlayers() {
    const filtered = getFilteredPlayers()
    const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))

    if (page > pages) page = pages

    const start = (page - 1) * PAGE_SIZE
    const visible = filtered.slice(start, start + PAGE_SIZE)

    grid.innerHTML = ''

    if (visible.length === 0) {
        grid.innerHTML = '<p class="col-span-full rounded-xl border border-slate-700 bg-slate-800 p-6 text-center text-slate-400">Aucun joueur trouvé.</p>'
    } else {
        visible.forEach(function (player) {
            const card = template.content.firstElementChild.cloneNode(true)
            const position = POSITIONS[player.position]
            const status = STATUSES[player.status]

            const number = card.querySelector('.player-number')
            number.textContent = player.number
            number.classList.add(position.text)

            card.querySelector('.player-name').textContent = player.name
            card.querySelector('.player-meta').textContent = position.label + ' · ' + player.age + ' ans'
            card.classList.add(position.border)

            const statusElement = card.querySelector('.player-status')
            statusElement.textContent = status.label
            statusElement.classList.add(status.color)

            if (player.captain) {
                card.querySelector('.captain-badge').classList.remove('hidden')
            }

            // click on the card buttons
            card.querySelector('.player-captain').addEventListener('click', function () {
                setCaptain(player.id)
            })

            card.querySelector('.player-edit').addEventListener('click', function () {
                openPlayerModal(player)
            })

            card.querySelector('.player-delete').addEventListener('click', function () {
                deletePlayer(player)
            })

            grid.appendChild(card)
        })
    }

    summary.textContent = filtered.length + ' joueur(s)'
    pageLabel.textContent = 'Page ' + page + ' / ' + pages
    prevButton.disabled = page === 1
    nextButton.disabled = page === pages
}

function updateFilters() {
    filters.querySelectorAll('button').forEach(function (button) {
        if (button.dataset.position === positionFilter) {
            button.classList.add('bg-green-700', 'text-white')
            button.classList.remove('bg-slate-800', 'text-slate-300', 'hover:bg-slate-700')
        } else {
            button.classList.remove('bg-green-700', 'text-white')
            button.classList.add('bg-slate-800', 'text-slate-300', 'hover:bg-slate-700')
        }
    })
}

function updatePositionButtons() {
    positionButtons.forEach(function (button) {
        if (button.dataset.position === selectedPosition) {
            button.classList.add('ring-2', 'ring-green-500')
        } else {
            button.classList.remove('ring-2', 'ring-green-500')
        }
    })
}

function openPlayerModal(player) {
    form.reset()
    showErrors({})
    editingId = null
    selectedPosition = ''
    modalTitle.textContent = 'Ajouter un joueur'

    if (player) {
        editingId = player.id
        selectedPosition = player.position
        modalTitle.textContent = 'Modifier le joueur'
        nameInput.value = player.name
        numberInput.value = player.number
        ageInput.value = player.age
        statusInput.value = player.status
    }

    updatePositionButtons()
    openModal(modal)
    nameInput.focus()
}

function closePlayerModal() {
    closeModal(modal)
    form.reset()
    showErrors({})
    editingId = null
    selectedPosition = ''
    updatePositionButtons()
}

function setCaptain(id) {
    players = players.map(function (player) {
        return { ...player, captain: player.id === id }
    })

    savePlayers(players)
    drawPlayers()
}

function deletePlayer(player) {
    if (!confirm('Supprimer ' + player.name + ' ?')) return

    players = players.filter(function (item) {
        return item.id !== player.id
    })

    savePlayers(players)
    drawPlayers()
}

// search and filters
searchInput.addEventListener('input', function () {
    search = searchInput.value
    page = 1
    drawPlayers()
})

filters.querySelectorAll('button').forEach(function (button) {
    button.addEventListener('click', function () {
        positionFilter = button.dataset.position
        page = 1
        updateFilters()
        drawPlayers()
    })
})

prevButton.addEventListener('click', function () {
    page = page - 1
    drawPlayers()
})

nextButton.addEventListener('click', function () {
    page = page + 1
    drawPlayers()
})

// choose the position in the modal
positionButtons.forEach(function (button) {
    button.addEventListener('click', function () {
        selectedPosition = button.dataset.position
        updatePositionButtons()
        showErrors(checkPlayer(getPlayerValues(), players, editingId))
    })
})

form.addEventListener('input', function () {
    showErrors(checkPlayer(getPlayerValues(), players, editingId))
})

form.addEventListener('change', function () {
    showErrors(checkPlayer(getPlayerValues(), players, editingId))
})

form.addEventListener('submit', function (event) {
    event.preventDefault()

    const values = getPlayerValues()
    const errors = checkPlayer(values, players, editingId)
    showErrors(errors)

    if (Object.keys(errors).length > 0) return

    const player = {
        name: values.name.trim(),
        number: Number(values.number),
        age: Number(values.age),
        position: values.position,
        status: values.status
    }

    if (editingId) {
        players = players.map(function (item) {
            if (item.id === editingId) return { ...item, ...player }
            return item
        })
    } else {
        players = [{ id: String(Date.now()), ...player, captain: false, slot: '' }, ...players]
        page = 1
    }

    savePlayers(players)
    closePlayerModal()
    drawPlayers()
})

openButton.addEventListener('click', function () {
    openPlayerModal()
})

closeButton.addEventListener('click', closePlayerModal)
cancelButton.addEventListener('click', closePlayerModal)

updateFilters()
drawPlayers()
