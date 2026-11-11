import { POSITIONS, STATUSES, getPlayers, savePlayers } from './data.js'

const availablePlayers = document.querySelector('#available-players')
const squadCount = document.querySelector('#squad-count')
const pitchHint = document.querySelector('#pitch-hint')
const slots = document.querySelectorAll('[data-slot]')
const template = document.querySelector('#squad-template')

let players = getPlayers()
let selectedId = null

function getSelectedPlayer() {
    return players.find(function (player) {
        return player.id === selectedId
    })
}

function drawSquad() {
    availablePlayers.innerHTML = ''
    squadCount.textContent = players.length + ' joueur(s)'

    players.forEach(function (player) {
        const button = template.content.firstElementChild.cloneNode(true)
        const position = POSITIONS[player.position]

        const number = button.querySelector('.squad-number')
        number.textContent = player.number
        number.classList.add(position.text)

        button.querySelector('.squad-name').textContent = player.name
        button.querySelector('.squad-meta').textContent = position.label

        if (player.status === 'injured') {
            const status = button.querySelector('.squad-status')
            status.textContent = STATUSES[player.status].label
            status.classList.add('text-red-400')
        }

        if (player.id === selectedId) {
            button.classList.remove('border-slate-700', 'bg-slate-900')
            button.classList.add('border-green-500', 'bg-slate-700')
        }

        button.addEventListener('click', function () {
            if (selectedId === player.id) {
                selectedId = null
            } else {
                selectedId = player.id
            }

            drawSquad()
        })

        availablePlayers.appendChild(button)
    })
}

function drawField() {
    slots.forEach(function (slot) {
        const player = players.find(function (item) {
            return item.slot === slot.dataset.slot
        })

        slot.querySelector('.slot-player').textContent = player ? player.name : 'Libre'
        slot.classList.toggle('has-player', Boolean(player))
    })

    const placed = players.filter(function (player) {
        return player.slot
    }).length

    pitchHint.textContent = 'Gardien à gauche → attaque à droite. Joueurs placés : ' + placed + ' / 11'
}

slots.forEach(function (slot) {
    slot.addEventListener('click', function () {
        const slotName = slot.dataset.slot
        const player = getSelectedPlayer()
        const occupant = players.find(function (item) {
            return item.slot === slotName
        })

        if (player) {
            if (player.slot === slotName) {
                players = players.map(function (item) {
                    if (item.id === player.id) return { ...item, slot: '' }
                    return item
                })
            } else {
                players = players.map(function (item) {
                    if (item.id === player.id) return { ...item, slot: slotName }
                    if (item.slot === slotName) return { ...item, slot: '' }
                    return item
                })
            }

            selectedId = null
        } else if (occupant) {
            players = players.map(function (item) {
                if (item.id === occupant.id) return { ...item, slot: '' }
                return item
            })
        } else {
            return
        }

        savePlayers(players)
        drawSquad()
        drawField()
    })
})

drawSquad()
drawField()
