import { players, POSITIONS, savePlayers } from './data.js'

const availablePlayers = document.querySelector('#available-players')
const squadCount = document.querySelector('#squad-count')
const pitchHint = document.querySelector('#pitch-hint')
const slots = document.querySelectorAll('[data-slot]')
const squadTemplate = document.querySelector('#squad-template')

let selectedId = null

function drawSquad() {
    availablePlayers.innerHTML = ''
    squadCount.textContent = players.length + ' joueur(s)'

    players.forEach(function (player) {
        const button = squadTemplate.content.firstElementChild.cloneNode(true)
        const position = POSITIONS[player.position]

        const number = button.querySelector('.squad-number')
        number.textContent = player.number
        number.classList.add(position.text)

        button.querySelector('.squad-name').textContent = player.name
        button.querySelector('.squad-meta').textContent = position.label

        if (player.status === 'injured') {
            const status = button.querySelector('.squad-status')
            status.textContent = 'Blessé'
            status.classList.add('text-red-400')
        }

        if (player.id === selectedId) {
            button.classList.replace('border-slate-700', 'border-green-500')
            button.classList.replace('bg-slate-900', 'bg-slate-700')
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
        const selected = players.find(function (player) {
            return player.id === selectedId
        })
        const occupant = players.find(function (player) {
            return player.slot === slotName
        })

        if (selected) {
            if (selected.slot === slotName) {
                selected.slot = ''
            } else {
                if (occupant) occupant.slot = ''
                selected.slot = slotName
            }

            selectedId = null
        } else if (occupant) {
            occupant.slot = ''
        } else {
            return
        }

        savePlayers()
        drawSquad()
        drawField()
    })
})

drawSquad()
drawField()
