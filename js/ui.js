export const openModal = (modal) => {
  modal.classList.remove('hidden')
  modal.classList.add('flex')
  document.body.classList.add('overflow-hidden')
}

export const closeModal = (modal) => {
  modal.classList.add('hidden')
  modal.classList.remove('flex')
  document.body.classList.remove('overflow-hidden')
}

export const setupModal = (modal, closeElements, onClose = () => {}) => {
  const close = () => {
    closeModal(modal)
    onClose()
  }

  closeElements.forEach((element) => {
    element.addEventListener('click', close)
  })

  modal.addEventListener('click', (event) => {
    if (event.target === modal) close()
  })

  const panel = modal.querySelector('[data-modal-panel]')
  if (panel) {
    panel.addEventListener('click', (event) => event.stopPropagation())
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.classList.contains('hidden')) {
      close()
    }
  })
}

export const showFieldErrors = (errors, fields) => {
  Object.entries(fields).forEach(([field, config]) => {
    const message = errors[field] || ''
    config.error.textContent = message
    config.input.setAttribute('aria-invalid', String(Boolean(message)))
    config.input.classList.toggle('border-red-500', Boolean(message))
    config.input.classList.toggle('border-slate-700', !message)
  })
}

export const formatLongDate = (value) => {
  const date = new Date(`${value}T00:00:00`)
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(date)
}
