import { matches, saveMatches } from './data.js'
import { checkMatch, checkScore } from './validation.js'
import { openModal, closeModal, showErrors, formatDate } from './ui.js'

const matchesGrid = document.querySelector('#matches-grid')
const matchTemplate = document.querySelector('#match-template')
const searchInput = document.querySelector('#match-search')

let activeTab = 'all'

function isPlayed(match) {
    return new Date(match.date + 'T' + match.time).getTime() <= Date.now()
}

function hasScore(match) {
    return typeof match.teamScore === 'number' && typeof match.opponentScore === 'number'
}

function drawStats() {
    let wins = 0
    let draws = 0
    let losses = 0
    let scored = 0
    let conceded = 0
    let played = 0

    matches.forEach(function (match) {
        if (!isPlayed(match)) return

        played = played + 1

        if (!hasScore(match)) return

        scored = scored + match.teamScore
        conceded = conceded + match.opponentScore

        if (match.teamScore > match.opponentScore) wins = wins + 1
        if (match.teamScore === match.opponentScore) draws = draws + 1
        if (match.teamScore < match.opponentScore) losses = losses + 1
    })

    document.querySelector('#stat-wins').textContent = wins
    document.querySelector('#stat-draws').textContent = draws
    document.querySelector('#stat-losses').textContent = losses
    document.querySelector('#stat-scored').textContent = scored
    document.querySelector('#stat-conceded').textContent = conceded

    document.querySelector('#tab-count-all').textContent = matches.length
    document.querySelector('#tab-count-upcoming').textContent = matches.length - played
    document.querySelector('#tab-count-played').textContent = played
}

function drawMatches() {
    drawStats()

    const term = searchInput.value.toLowerCase()

    const filtered = matches.filter(function (match) {
        const played = isPlayed(match)

        const sameTab = activeTab === 'all' ||
            (activeTab === 'played' && played) ||
            (activeTab === 'upcoming' && !played)

        const sameOpponent = match.opponent.toLowerCase().includes(term)

        return sameTab && sameOpponent
    })

    filtered.sort(function (first, second) {
        return new Date(first.date + 'T' + first.time) - new Date(second.date + 'T' + second.time)
    })

    matchesGrid.innerHTML = ''

    if (filtered.length === 0) {
        matchesGrid.innerHTML = '<p class="col-span-full rounded-xl border border-slate-700 bg-slate-800 p-6 text-center text-slate-400">Aucun match trouvé.</p>'
        document.querySelector('#matches-summary').textContent = '0 match'
        return
    }

    filtered.forEach(function (match) {
        const card = matchTemplate.content.firstElementChild.cloneNode(true)
        const played = isPlayed(match)
        const scored = hasScore(match)

        card.querySelector('.match-opponent').textContent = match.opponent

        const location = card.querySelector('.match-location')

        if (match.location === 'home') {
            location.textContent = 'Domicile'
            location.classList.add('bg-green-500/20', 'text-green-300')
        } else {
            location.textContent = 'Extérieur'
            location.classList.add('bg-blue-500/20', 'text-blue-300')
        }

        card.querySelector('.match-date').textContent = formatDate(match.date) + ' à ' + match.time
        card.querySelector('.match-venue').textContent = match.venue

        const status = card.querySelector('.match-status')
        status.textContent = played ? 'Joué' : 'À venir'

        if (!played) status.classList.add('text-blue-300')

        const score = card.querySelector('.match-score')

        // show the score and the result colour
        if (played && scored) {
            let color = 'text-slate-300'
            let result = 'Nul'

            if (match.teamScore > match.opponentScore) {
                color = 'text-green-400'
                result = 'Victoire'
            }

            if (match.teamScore < match.opponentScore) {
                color = 'text-red-400'
                result = 'Défaite'
            }

            score.innerHTML = '<p class="text-3xl font-bold ' + color + '">' +
                match.teamScore + ' - ' + match.opponentScore + '</p>' +
                '<p class="mt-1 text-sm font-bold ' + color + '">' + result + '</p>'
        } else {
            const message = played ? 'Score à saisir' : 'Score disponible après le match'
            score.innerHTML = '<p class="text-sm text-slate-400">' + message + '</p>'
        }

        const scoreButton = card.querySelector('.match-score-btn')

        if (played) {
            scoreButton.classList.remove('hidden')
            scoreButton.textContent = scored ? 'Modifier le score' : 'Saisir le score'
            scoreButton.addEventListener('click', function () {
                openScoreModal(match)
            })
        }

        card.querySelector('.match-edit').addEventListener('click', function () {
            openMatchModal(match)
        })

        card.querySelector('.match-delete').addEventListener('click', function () {
            if (!confirm('Supprimer le match contre ' + match.opponent + ' ?')) return

            const index = matches.findIndex(function (item) {
                return item.id === match.id
            })

            matches.splice(index, 1)
            saveMatches()
            drawMatches()
        })

        matchesGrid.appendChild(card)
    })

    document.querySelector('#matches-summary').textContent = filtered.length + ' match(s)'
}

// tabs
const tabs = document.querySelector('#match-tabs')

function paintTabs() {
    tabs.querySelectorAll('button').forEach(function (button) {
        if (button.dataset.tab === activeTab) {
            button.classList.add('bg-green-700', 'text-white')
            button.classList.remove('bg-slate-800', 'text-slate-300', 'hover:bg-slate-700')
        } else {
            button.classList.remove('bg-green-700', 'text-white')
            button.classList.add('bg-slate-800', 'text-slate-300', 'hover:bg-slate-700')
        }
    })
}

tabs.querySelectorAll('button').forEach(function (button) {
    button.addEventListener('click', function () {
        activeTab = button.dataset.tab
        paintTabs()
        drawMatches()
    })
})

// search
searchInput.addEventListener('input', function () {
    drawMatches()
})

// add / edit match
const matchModal = document.querySelector('#match-modal')
const matchForm = document.querySelector('#match-form')
const matchModalTitle = document.querySelector('#match-modal-title')
const opponentInput = document.querySelector('#match-opponent')
const dateInput = document.querySelector('#match-date')
const timeInput = document.querySelector('#match-time')
const venueInput = document.querySelector('#match-venue')

let editingId = null

function getMatchValues() {
    const location = document.querySelector('input[name="location"]:checked')

    return {
        opponent: opponentInput.value,
        date: dateInput.value,
        time: timeInput.value,
        venue: venueInput.value,
        location: location ? location.value : ''
    }
}

function openMatchModal(match) {
    matchForm.reset()
    showErrors({})
    editingId = null
    matchModalTitle.textContent = 'Ajouter un match'

    if (match) {
        editingId = match.id
        matchModalTitle.textContent = 'Modifier le match'
        opponentInput.value = match.opponent
        dateInput.value = match.date
        timeInput.value = match.time
        venueInput.value = match.venue

        const location = matchForm.querySelector('input[name="location"][value="' + match.location + '"]')
        if (location) location.checked = true
    }

    openModal(matchModal)
}

function closeMatchModal() {
    closeModal(matchModal)
    matchForm.reset()
    showErrors({})
    editingId = null
}

matchForm.addEventListener('input', function () {
    showErrors(checkMatch(getMatchValues()))
})

matchForm.addEventListener('submit', function (event) {
    event.preventDefault()

    const values = getMatchValues()
    const errors = checkMatch(values)
    showErrors(errors)

    if (Object.keys(errors).length > 0) return

    if (editingId) {
        const index = matches.findIndex(function (match) {
            return match.id === editingId
        })

        matches[index].opponent = values.opponent.trim()
        matches[index].date = values.date
        matches[index].time = values.time
        matches[index].venue = values.venue.trim()
        matches[index].location = values.location

        // a future match cannot keep an old score
        if (new Date(values.date + 'T' + values.time).getTime() > Date.now()) {
            matches[index].teamScore = null
            matches[index].opponentScore = null
        }
    } else {
        matches.unshift({
            id: Date.now(),
            opponent: values.opponent.trim(),
            date: values.date,
            time: values.time,
            venue: values.venue.trim(),
            location: values.location,
            teamScore: null,
            opponentScore: null
        })

        activeTab = 'all'
        searchInput.value = ''
        paintTabs()
    }

    saveMatches()
    closeMatchModal()
    drawMatches()
})

document.querySelector('#open-match-modal').addEventListener('click', function () {
    openMatchModal()
})

document.querySelector('#close-match-modal').addEventListener('click', closeMatchModal)
document.querySelector('#cancel-match').addEventListener('click', closeMatchModal)

// score
const scoreModal = document.querySelector('#score-modal')
const scoreForm = document.querySelector('#score-form')
const scoreModalTitle = document.querySelector('#score-modal-title')
const scoreMatchLabel = document.querySelector('#score-match-label')
const teamScoreInput = document.querySelector('#team-score')
const opponentScoreInput = document.querySelector('#opponent-score')

let scoringId = null

function getScoreValues() {
    return {
        teamScore: teamScoreInput.value,
        opponentScore: opponentScoreInput.value
    }
}

function openScoreModal(match) {
    scoreForm.reset()
    showErrors({})
    scoringId = match.id
    scoreModalTitle.textContent = hasScore(match) ? 'Modifier le score' : 'Saisir le score'
    scoreMatchLabel.textContent = 'Atlas FC - ' + match.opponent

    if (hasScore(match)) {
        teamScoreInput.value = match.teamScore
        opponentScoreInput.value = match.opponentScore
    }

    openModal(scoreModal)
}

function closeScoreModal() {
    closeModal(scoreModal)
    scoreForm.reset()
    showErrors({})
    scoringId = null
}

scoreForm.addEventListener('input', function () {
    showErrors(checkScore(getScoreValues()))
})

scoreForm.addEventListener('submit', function (event) {
    event.preventDefault()

    const values = getScoreValues()
    const errors = checkScore(values)
    showErrors(errors)

    if (Object.keys(errors).length > 0) return

    const index = matches.findIndex(function (match) {
        return match.id === scoringId
    })

    matches[index].teamScore = Number(values.teamScore)
    matches[index].opponentScore = Number(values.opponentScore)

    saveMatches()
    closeScoreModal()
    drawMatches()
})

document.querySelector('#close-score-modal').addEventListener('click', closeScoreModal)
document.querySelector('#cancel-score').addEventListener('click', closeScoreModal)

paintTabs()
drawMatches()
