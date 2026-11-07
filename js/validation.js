import { POSITIONS } from './data.js'

export const NAME_PATTERN = /^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ' -]{2,29}$/
export const NUMBER_PATTERN = /^(?:[1-9]|[1-9][0-9])$/
export const AGE_PATTERN = /^(?:1[89]|[2-3][0-9])$/
export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
export const TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/
export const VENUE_PATTERN = /^[A-Za-zÀ-ÿ0-9][A-Za-zÀ-ÿ0-9' .,-]{2,59}$/
export const SCORE_PATTERN = /^(?:[0-9]|[1-9][0-9])$/

const isValidDate = (value) => {
  if (!DATE_PATTERN.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

export const validatePlayer = (values, players, editingId = null) => {
  const errors = {}
  const name = values.name.trim()
  const number = values.number.trim()
  const age = values.age.trim()

  if (!NAME_PATTERN.test(name)) {
    errors.name = 'Le nom doit contenir entre 3 et 30 lettres.'
  }

  if (!NUMBER_PATTERN.test(number)) {
    errors.number = 'Le numéro doit être compris entre 1 et 99.'
  } else if (players.some((player) => player.id !== editingId && String(player.number) === number)) {
    errors.number = 'Ce numéro est déjà utilisé par un autre joueur.'
  }

  if (!AGE_PATTERN.test(age)) {
    errors.age = "L'âge doit être compris entre 18 et 39 ans."
  }

  if (!POSITIONS[values.position]) {
    errors.position = 'Choisissez un poste pour le joueur.'
  } else {
    const goalkeepers = players.filter((player) => player.position === 'gardien' && player.id !== editingId)
    if (values.position === 'gardien' && goalkeepers.length >= 2) {
      errors.position = "L'effectif compte déjà deux gardiens."
    }
  }

  if (values.status !== 'fit' && values.status !== 'injured') {
    errors.status = 'Choisissez un statut.'
  }

  return errors
}

export const validateMatch = (values) => {
  const errors = {}
  const opponent = values.opponent.trim()
  const venue = values.venue.trim()

  if (!NAME_PATTERN.test(opponent)) {
    errors.opponent = "Le nom de l'adversaire doit contenir entre 3 et 30 lettres."
  }

  if (!isValidDate(values.date)) {
    errors.date = 'Choisissez une date valide.'
  }

  if (!TIME_PATTERN.test(values.time)) {
    errors.time = 'Choisissez une heure valide.'
  }

  if (!VENUE_PATTERN.test(venue)) {
    errors.venue = 'Le lieu doit contenir entre 3 et 60 caractères.'
  }

  if (values.location !== 'home' && values.location !== 'away') {
    errors.location = 'Choisissez domicile ou extérieur.'
  }

  return errors
}

export const validateScore = (values) => {
  const errors = {}
  const teamScore = String(values.teamScore).trim()
  const opponentScore = String(values.opponentScore).trim()

  if (!SCORE_PATTERN.test(teamScore)) {
    errors.teamScore = 'Saisissez un score entre 0 et 99.'
  }

  if (!SCORE_PATTERN.test(opponentScore)) {
    errors.opponentScore = 'Saisissez un score entre 0 et 99.'
  }

  return errors
}
