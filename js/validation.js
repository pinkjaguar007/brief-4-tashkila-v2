// name: letters, spaces, apostrophes and dashes
const nameRegex = /^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ' -]{2,29}$/

// number: 1 to 99
const numberRegex = /^(?:[1-9]|[1-9][0-9])$/

// age: 18 to 39
const ageRegex = /^(?:1[89]|[2-3][0-9])$/

// date: 2026-11-10
const dateRegex = /^\d{4}-\d{2}-\d{2}$/

// time: 18:30
const timeRegex = /^(?:[01]\d|2[0-3]):[0-5]\d$/

// venue: letters, numbers, spaces and a few punctuation marks
const venueRegex = /^[A-Za-zÀ-ÿ0-9][A-Za-zÀ-ÿ0-9' .,-]{2,59}$/

// score: 0 to 99
const scoreRegex = /^(?:[0-9]|[1-9][0-9])$/

function validDate(value) {
    if (!dateRegex.test(value)) return false

    const parts = value.split('-')
    const year = Number(parts[0])
    const month = Number(parts[1])
    const day = Number(parts[2])
    const date = new Date(year, month - 1, day)

    return date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
}

export function checkPlayer(values, players, editingId) {
    const errors = {}

    if (!nameRegex.test(values.name.trim())) {
        errors['player-name'] = 'Le nom doit contenir entre 3 et 30 lettres.'
    }

    if (!numberRegex.test(values.number)) {
        errors['player-number'] = 'Le numéro doit être entre 1 et 99.'
    } else {
        const alreadyUsed = players.some(function (player) {
            return player.id !== editingId && String(player.number) === String(values.number)
        })

        if (alreadyUsed) {
            errors['player-number'] = 'Ce numéro est déjà utilisé.'
        }
    }

    if (!ageRegex.test(values.age)) {
        errors['player-age'] = "L'âge doit être entre 18 et 39 ans."
    }

    if (!values.position) {
        errors['player-position'] = 'Choisis un poste.'
    } else {
        const goalkeepers = players.filter(function (player) {
            return player.position === 'gardien' && player.id !== editingId
        })

        if (values.position === 'gardien' && goalkeepers.length >= 2) {
            errors['player-position'] = "L'effectif compte déjà deux gardiens."
        }
    }

    if (values.status !== 'fit' && values.status !== 'injured') {
        errors['player-status'] = 'Choisis un statut.'
    }

    return errors
}

export function checkMatch(values) {
    const errors = {}

    if (!nameRegex.test(values.opponent.trim())) {
        errors['match-opponent'] = "Le nom de l'adversaire doit contenir entre 3 et 30 lettres."
    }

    if (!validDate(values.date)) {
        errors['match-date'] = 'Choisis une date valide.'
    }

    if (!timeRegex.test(values.time)) {
        errors['match-time'] = 'Choisis une heure valide.'
    }

    if (!venueRegex.test(values.venue.trim())) {
        errors['match-venue'] = 'Le lieu doit contenir entre 3 et 60 caractères.'
    }

    if (values.location !== 'home' && values.location !== 'away') {
        errors['match-location'] = 'Choisis domicile ou extérieur.'
    }

    return errors
}

export function checkScore(values) {
    const errors = {}

    if (!scoreRegex.test(String(values.teamScore))) {
        errors['team-score'] = 'Saisis un score entre 0 et 99.'
    }

    if (!scoreRegex.test(String(values.opponentScore))) {
        errors['opponent-score'] = 'Saisis un score entre 0 et 99.'
    }

    return errors
}
