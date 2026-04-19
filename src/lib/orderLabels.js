/** Людсько читані підписи статусу заявки (значення в Firestore без змін) */
export function orderStatusLabel(status) {
  switch (status) {
    case 'new':
      return 'Нова'
    case 'in_progress':
      return 'В роботі'
    case 'completed':
      return 'Виконана'
    default:
      return status ? String(status) : '—'
  }
}

export function orderStatusBadgeClass(status) {
  switch (status) {
    case 'new':
      return 'bg-amber-100 text-amber-900 ring-amber-600/20'
    case 'in_progress':
      return 'bg-sky-100 text-sky-900 ring-sky-600/20'
    case 'completed':
      return 'bg-emerald-100 text-emerald-900 ring-emerald-800/20'
    default:
      return 'bg-stone-100 text-stone-800 ring-stone-500/20'
  }
}
