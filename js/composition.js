import { POSITIONS, STATUSES, getPlayers, savePlayers } from './data.js'

const availablePlayers = document.querySelector('#available-players')
const squadCount = document.querySelector('#squad-count')
const hint = document.querySelector('#composition-hint')
const slots = document.querySelectorAll('[data-slot]')

let players = getPlayers()
let selectedId = null

const getSelectedPlayer = () => players.find((player) => player.id === selectedId)

const updateHint = () => {
  const player = getSelectedPlayer()
  hint.textContent = player
    ? `${player.name} sélectionné. Choisissez un poste sur le terrain.`
    : 'Sélectionnez un joueur puis un poste sur le terrain.'
}

const renderSquad = () => {
  availablePlayers.textContent = ''
  squadCount.textContent = `${players.length} joueur${players.length > 1 ? 's' : ''}`

  players.forEach((player) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.dataset.playerId = player.id
    button.className = 'flex w-full items-center gap-3 rounded-xl border p-3 text-left transition hover:border-slate-500'

    const isSelected = player.id === selectedId
    button.classList.add(isSelected ? 'border-green-500' : 'border-slate-700')
    button.classList.add(isSelected ? 'bg-slate-700' : 'bg-slate-900')

    const number = document.createElement('span')
    number.className = `flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${POSITIONS[player.position].badge}`
    number.textContent = player.number

    const info = document.createElement('span')
    info.className = 'min-w-0 flex-1'

    const name = document.createElement('span')
    name.className = 'block truncate font-bold'
    name.textContent = player.name

    const meta = document.createElement('span')
    meta.className = 'block text-xs text-slate-400'
    meta.textContent = `${POSITIONS[player.position].label} · ${STATUSES[player.status].label}`

    info.append(name, meta)
    button.append(number, info)

    if (player.status === 'injured') {
      const injured = document.createElement('span')
      injured.className = 'rounded-full bg-red-500/15 px-2 py-1 text-xs font-bold text-red-300'
      injured.textContent = 'Blessé'
      button.appendChild(injured)
    }

    availablePlayers.appendChild(button)
  })

  updateHint()
}

const renderField = () => {
  slots.forEach((slot) => {
    const player = players.find((item) => item.slot === slot.dataset.slot)

    slot.textContent = ''
    slot.classList.toggle('has-player', Boolean(player))

    const label = document.createElement('span')
    label.className = 'text-xs tracking-widest text-slate-400'
    label.textContent = slot.dataset.label
    slot.appendChild(label)

    if (player) {
      const name = document.createElement('span')
      name.className = 'w-full max-w-full truncate px-1 text-center text-sm font-bold tracking-normal text-white'
      name.textContent = player.name
      slot.appendChild(name)
      slot.setAttribute('aria-label', `Poste ${slot.dataset.label}, ${player.name}`)
    } else {
      slot.setAttribute('aria-label', `Poste ${slot.dataset.label}, vide`)
    }
  })
}

availablePlayers.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-player-id]')
  if (!button) return

  selectedId = selectedId === button.dataset.playerId ? null : button.dataset.playerId
  renderSquad()
})

slots.forEach((slot) => {
  slot.addEventListener('click', () => {
    const slotName = slot.dataset.slot
    const player = getSelectedPlayer()
    const occupant = players.find((item) => item.slot === slotName)

    if (player) {
      if (player.slot === slotName) {
        players = players.map((item) => (item.id === player.id ? { ...item, slot: '' } : item))
      } else {
        players = players.map((item) => {
          if (item.id === player.id) return { ...item, slot: slotName }
          if (item.slot === slotName) return { ...item, slot: '' }
          return item
        })
      }
      selectedId = null
    } else if (occupant) {
      players = players.map((item) => (item.id === occupant.id ? { ...item, slot: '' } : item))
    } else {
      return
    }

    savePlayers(players)
    renderSquad()
    renderField()
  })
})

renderSquad()
renderField()
