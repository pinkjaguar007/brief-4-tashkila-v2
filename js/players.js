import { players, POSITIONS, STATUSES, savePlayers } from './data.js'
import { checkPlayer } from './validation.js'
import { openModal, closeModal, showErrors } from './ui.js'

const playersGrid = document.querySelector('#players-grid')
const playerTemplate = document.querySelector('#player-template')
const searchInput = document.querySelector('#player-search')
const filterButtons = document.querySelectorAll('#position-filters button')

const pageSize = 8
let page = 1
let positionFilter = 'all'

function drawStats() {
    const fitPlayers = players.filter(function (player) {
        return player.status === 'fit'
    })

    let totalAge = 0

    players.forEach(function (player) {
        totalAge = totalAge + player.age
    })

    let average = '0'

    if (players.length > 0) {
        average = (totalAge / players.length).toFixed(1).replace('.', ',')
    }

    document.querySelector('#stat-total').textContent = players.length
    document.querySelector('#stat-fit').textContent = fitPlayers.length
    document.querySelector('#stat-injured').textContent = players.length - fitPlayers.length
    document.querySelector('#stat-age').textContent = average + ' ans'
}

function drawPlayers() {
    const term = searchInput.value.toLowerCase()

    const filtered = players.filter(function (player) {
        const sameName = player.name.toLowerCase().includes(term)
        const samePosition = positionFilter === 'all' || player.position === positionFilter
        return sameName && samePosition
    })

    const pages = Math.max(1, Math.ceil(filtered.length / pageSize))

    if (page > pages) page = pages

    const start = (page - 1) * pageSize
    const visible = filtered.slice(start, start + pageSize)

    playersGrid.innerHTML = ''

    if (visible.length === 0) {
        playersGrid.innerHTML = '<p class="col-span-full rounded-xl border border-slate-700 bg-slate-800 p-6 text-center text-slate-400">Aucun joueur trouvé.</p>'
    }

    visible.forEach(function (player) {
        const card = playerTemplate.content.firstElementChild.cloneNode(true)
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

        card.querySelector('.player-captain').addEventListener('click', function () {
            players.forEach(function (item) {
                item.captain = item.id === player.id
            })

            savePlayers()
            drawPlayers()
        })

        card.querySelector('.player-edit').addEventListener('click', function () {
            openPlayerModal(player)
        })

        card.querySelector('.player-delete').addEventListener('click', function () {
            if (!confirm('Supprimer ' + player.name + ' ?')) return

            const index = players.findIndex(function (item) {
                return item.id === player.id
            })

            players.splice(index, 1)
            savePlayers()
            drawPlayers()
        })

        playersGrid.appendChild(card)
    })

    document.querySelector('#players-summary').textContent = filtered.length + ' joueur(s)'
    document.querySelector('#page-label').textContent = 'Page ' + page + ' / ' + pages
    document.querySelector('#prev-page').disabled = page === 1
    document.querySelector('#next-page').disabled = page === pages

    drawStats()
}

// search
searchInput.addEventListener('input', function () {
    page = 1
    drawPlayers()
})

// position filters
filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
        positionFilter = button.dataset.position
        page = 1

        filterButtons.forEach(function (item) {
            item.classList.remove('bg-green-700', 'text-white')
            item.classList.add('bg-slate-800', 'text-slate-300', 'hover:bg-slate-700')
        })

        button.classList.remove('bg-slate-800', 'text-slate-300', 'hover:bg-slate-700')
        button.classList.add('bg-green-700', 'text-white')

        drawPlayers()
    })
})

// pagination
const prevButton = document.querySelector('#prev-page')
const nextButton = document.querySelector('#next-page')

prevButton.addEventListener('click', function () {
    page = page - 1
    drawPlayers()
})

nextButton.addEventListener('click', function () {
    page = page + 1
    drawPlayers()
})

// add / edit player
const playerModal = document.querySelector('#player-modal')
const playerForm = document.querySelector('#player-form')
const modalTitle = document.querySelector('#player-modal-title')
const nameInput = document.querySelector('#player-name')
const numberInput = document.querySelector('#player-number')
const ageInput = document.querySelector('#player-age')
const statusInput = document.querySelector('#player-status')
const positionButtons = document.querySelectorAll('.position-button')

let editingId = null
let selectedPosition = ''

function getPlayerValues() {
    return {
        name: nameInput.value,
        number: numberInput.value,
        age: ageInput.value,
        position: selectedPosition,
        status: statusInput.value
    }
}

function paintPositions() {
    positionButtons.forEach(function (button) {
        if (button.dataset.position === selectedPosition) {
            button.classList.add('ring-2', 'ring-green-500')
        } else {
            button.classList.remove('ring-2', 'ring-green-500')
        }
    })
}

function openPlayerModal(player) {
    playerForm.reset()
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

    paintPositions()
    openModal(playerModal)
}

function closePlayerModal() {
    closeModal(playerModal)
    playerForm.reset()
    showErrors({})
    editingId = null
    selectedPosition = ''
    paintPositions()
}

// choose the position
positionButtons.forEach(function (button) {
    button.addEventListener('click', function () {
        selectedPosition = button.dataset.position
        paintPositions()
        showErrors(checkPlayer(getPlayerValues(), players, editingId))
    })
})

playerForm.addEventListener('input', function () {
    showErrors(checkPlayer(getPlayerValues(), players, editingId))
})

playerForm.addEventListener('submit', function (event) {
    event.preventDefault()

    const values = getPlayerValues()
    const errors = checkPlayer(values, players, editingId)
    showErrors(errors)

    if (Object.keys(errors).length > 0) return

    if (editingId) {
        const index = players.findIndex(function (player) {
            return player.id === editingId
        })

        const player = players[index]
        const positionChanged = player.position !== values.position

        player.name = values.name.trim()
        player.number = Number(values.number)
        player.age = Number(values.age)
        player.position = values.position
        player.status = values.status

        // a player who changes position or gets injured leaves the pitch
        if (positionChanged || values.status === 'injured') {
            player.slot = ''
        }
    } else {
        players.unshift({
            id: Date.now(),
            name: values.name.trim(),
            number: Number(values.number),
            age: Number(values.age),
            position: values.position,
            status: values.status,
            captain: false,
            slot: ''
        })

        page = 1
    }

    savePlayers()
    closePlayerModal()
    drawPlayers()
})

document.querySelector('#open-player-modal').addEventListener('click', function () {
    openPlayerModal()
})

document.querySelector('#close-player-modal').addEventListener('click', closePlayerModal)
document.querySelector('#cancel-player').addEventListener('click', closePlayerModal)

drawPlayers()
