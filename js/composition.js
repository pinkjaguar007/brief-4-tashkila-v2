import { players, POSITIONS, savePlayers } from './data.js'

const availablePlayers = document.querySelector('#available-players')
const squadCount = document.querySelector('#squad-count')
const pitchHint = document.querySelector('#pitch-hint')
const slots = document.querySelectorAll('[data-slot]')
const squadTemplate = document.querySelector('#squad-template')

const slotPositions = {
    gb: 'gardien',
    'dc-1': 'defenseur',
    'dc-2': 'defenseur',
    dg: 'defenseur',
    dd: 'defenseur',
    'mc-1': 'milieu',
    'mc-2': 'milieu',
    mg: 'milieu',
    md: 'milieu',
    'bu-1': 'attaquant',
    'bu-2': 'attaquant'
}

let selectedId = null

// remove the players who are injured or no longer fit their slot
players.forEach(function (player) {
    if (player.status === 'injured') {
        player.slot = ''
    } else if (player.slot && slotPositions[player.slot] !== player.position) {
        player.slot = ''
    }
})

savePlayers()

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

            button.disabled = true
            button.classList.remove('hover:bg-slate-700')
            button.classList.add('opacity-50', 'cursor-not-allowed')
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
            drawField()
        })

        availablePlayers.appendChild(button)
    })
}

function drawField() {
    const selected = players.find(function (player) {
        return player.id === selectedId
    })

    slots.forEach(function (slot) {
        const player = players.find(function (item) {
            return item.slot === slot.dataset.slot
        })

        slot.querySelector('.slot-player').textContent = player ? player.name : 'Libre'
        slot.classList.toggle('has-player', Boolean(player))
        slot.classList.toggle('can-place', Boolean(selected) && slotPositions[slot.dataset.slot] === selected.position)
    })

    const placed = players.filter(function (player) {
        return player.slot
    }).length

    if (selected) {
        pitchHint.textContent = selected.name + ' : choisis un poste de ' + POSITIONS[selected.position].label.toLowerCase() + '.'
    } else {
        pitchHint.textContent = 'Gardien à gauche → attaque à droite. Joueurs placés : ' + placed + ' / 11'
    }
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
            if (selected.status === 'injured') {
                pitchHint.textContent = 'Ce joueur est blessé, il ne peut pas jouer.'
                return
            }

            if (slotPositions[slotName] !== selected.position) {
                pitchHint.textContent = 'Ce joueur ne peut pas jouer à ce poste.'
                return
            }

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
