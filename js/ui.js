// open a modal
export function openModal(modal) {
    modal.classList.remove('hidden')
    modal.classList.add('flex')
}

// close a modal
export function closeModal(modal) {
    modal.classList.add('hidden')
    modal.classList.remove('flex')
}

// clear the old errors and show the new ones
export function showErrors(errors) {
    document.querySelectorAll('.form-error').forEach(function (element) {
        element.textContent = ''
    })

    Object.keys(errors).forEach(function (id) {
        const element = document.getElementById(id + '-error')

        if (element) element.textContent = errors[id]
    })
}

// 2026-11-10 -> mardi 10 novembre 2026
export function formatDate(value) {
    const date = new Date(value + 'T00:00:00')

    return date.toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    })
}
