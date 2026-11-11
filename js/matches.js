import { getMatches, saveMatches } from './data.js'
import { checkMatch, checkScore } from './validation.js'
import { openModal, closeModal, showErrors, formatDate } from './ui.js'

const grid = document.querySelector('#matches-grid')
const summary = document.querySelector('#matches-summary')
const tabs = document.querySelector('#match-tabs')
const searchInput = document.querySelector('#match-search')
const openButton = document.querySelector('#open-match-modal')
const template = document.querySelector('#match-template')

const matchModal = document.querySelector('#match-modal')
const matchForm = document.querySelector('#match-form')
const matchModalTitle = document.querySelector('#match-modal-title')
const closeMatchButton = document.querySelector('#close-match-modal')
const cancelMatchButton = document.querySelector('#cancel-match')
const opponentInput = document.querySelector('#match-opponent')
const dateInput = document.querySelector('#match-date')
const timeInput = document.querySelector('#match-time')
const venueInput = document.querySelector('#match-venue')

const scoreModal = document.querySelector('#score-modal')
const scoreForm = document.querySelector('#score-form')
const scoreModalTitle = document.querySelector('#score-modal-title')
const scoreMatchLabel = document.querySelector('#score-match-label')
const closeScoreButton = document.querySelector('#close-score-modal')
const cancelScoreButton = document.querySelector('#cancel-score')
const teamScoreInput = document.querySelector('#team-score')
const opponentScoreInput = document.querySelector('#opponent-score')

let matches = getMatches()
let activeTab = 'all'
let search = ''
let editingId = null
let scoringId = null

function getMatchDate(match) {
    return new Date(match.date + 'T' + match.time)
}

function isPlayed(match) {
    return getMatchDate(match).getTime() <= Date.now()
}

function hasScore(match) {
    return typeof match.teamScore === 'number' && typeof match.opponentScore === 'number'
}

function getResult(match) {
    if (match.teamScore > match.opponentScore) {
        return { label: 'Victoire', color: 'text-green-400' }
    }

    if (match.teamScore < match.opponentScore) {
        return { label: 'Défaite', color: 'text-red-400' }
    }

    return { label: 'Nul', color: 'text-slate-300' }
}

function getLocationValue() {
    const checked = document.querySelector('input[name="location"]:checked')
    return checked ? checked.value : ''
}

function getMatchValues() {
    return {
        opponent: opponentInput.value,
        date: dateInput.value,
        time: timeInput.value,
        venue: venueInput.value,
        location: getLocationValue()
    }
}

function getScoreValues() {
    return {
        teamScore: teamScoreInput.value,
        opponentScore: opponentScoreInput.value
    }
}

function getFilteredMatches() {
    const term = search.trim().toLowerCase()

    return matches.filter(function (match) {
        const played = isPlayed(match)

        const sameTab = activeTab === 'all' ||
            (activeTab === 'played' && played) ||
            (activeTab === 'upcoming' && !played)

        const sameOpponent = match.opponent.toLowerCase().includes(term)

        return sameTab && sameOpponent
    }).sort(function (first, second) {
        return getMatchDate(first) - getMatchDate(second)
    })
}

function drawMatches() {
    const filtered = getFilteredMatches()

    grid.innerHTML = ''

    if (filtered.length === 0) {
        grid.innerHTML = '<p class="col-span-full rounded-xl border border-slate-700 bg-slate-800 p-6 text-center text-slate-400">Aucun match trouvé.</p>'
        summary.textContent = '0 match'
        return
    }

    filtered.forEach(function (match) {
        const card = template.content.firstElementChild.cloneNode(true)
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
            const result = getResult(match)

            score.innerHTML = '<p class="text-3xl font-bold ' + result.color + '">' +
                match.teamScore + ' - ' + match.opponentScore + '</p>' +
                '<p class="mt-1 text-sm font-bold ' + result.color + '">' + result.label + '</p>'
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
            deleteMatch(match)
        })

        grid.appendChild(card)
    })

    summary.textContent = filtered.length + ' match(s)'
}

function updateTabs() {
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
    opponentInput.focus()
}

function closeMatchModal() {
    closeModal(matchModal)
    matchForm.reset()
    showErrors({})
    editingId = null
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
    teamScoreInput.focus()
}

function closeScoreModal() {
    closeModal(scoreModal)
    scoreForm.reset()
    showErrors({})
    scoringId = null
}

function deleteMatch(match) {
    if (!confirm('Supprimer le match contre ' + match.opponent + ' ?')) return

    matches = matches.filter(function (item) {
        return item.id !== match.id
    })

    saveMatches(matches)
    drawMatches()
}

// tabs and search
tabs.querySelectorAll('button').forEach(function (button) {
    button.addEventListener('click', function () {
        activeTab = button.dataset.tab
        updateTabs()
        drawMatches()
    })
})

searchInput.addEventListener('input', function () {
    search = searchInput.value
    drawMatches()
})

// match form
matchForm.addEventListener('input', function () {
    showErrors(checkMatch(getMatchValues()))
})

matchForm.addEventListener('change', function () {
    showErrors(checkMatch(getMatchValues()))
})

matchForm.addEventListener('submit', function (event) {
    event.preventDefault()

    const values = getMatchValues()
    const errors = checkMatch(values)
    showErrors(errors)

    if (Object.keys(errors).length > 0) return

    const match = {
        opponent: values.opponent.trim(),
        date: values.date,
        time: values.time,
        venue: values.venue.trim(),
        location: values.location
    }

    if (editingId) {
        const isUpcoming = new Date(match.date + 'T' + match.time).getTime() > Date.now()

        matches = matches.map(function (item) {
            if (item.id !== editingId) return item

            const updated = { ...item, ...match }

            // an upcoming match cannot keep an old score
            if (isUpcoming) {
                updated.teamScore = null
                updated.opponentScore = null
            }

            return updated
        })
    } else {
        matches = [{ id: String(Date.now()), ...match, teamScore: null, opponentScore: null }, ...matches]
        activeTab = 'all'
        search = ''
        searchInput.value = ''
        updateTabs()
    }

    saveMatches(matches)
    closeMatchModal()
    drawMatches()
})

// score form
scoreForm.addEventListener('input', function () {
    showErrors(checkScore(getScoreValues()))
})

scoreForm.addEventListener('change', function () {
    showErrors(checkScore(getScoreValues()))
})

scoreForm.addEventListener('submit', function (event) {
    event.preventDefault()

    const values = getScoreValues()
    const errors = checkScore(values)
    showErrors(errors)

    if (Object.keys(errors).length > 0) return

    matches = matches.map(function (match) {
        if (match.id !== scoringId) return match

        return {
            ...match,
            teamScore: Number(values.teamScore),
            opponentScore: Number(values.opponentScore)
        }
    })

    saveMatches(matches)
    closeScoreModal()
    drawMatches()
})

openButton.addEventListener('click', function () {
    openMatchModal()
})

closeMatchButton.addEventListener('click', closeMatchModal)
cancelMatchButton.addEventListener('click', closeMatchModal)
closeScoreButton.addEventListener('click', closeScoreModal)
cancelScoreButton.addEventListener('click', closeScoreModal)

updateTabs()
drawMatches()
