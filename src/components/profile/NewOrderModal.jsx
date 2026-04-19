import { useEffect, useId, useState } from 'react'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../../firebase/config.js'
import { COLLECTIONS, ORDER_STATUS } from '../../firebase/schema.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useServices } from '../../hooks/useServices.js'

function defaultNameFromUser(user, profile) {
  return (
    (profile?.displayName || user?.displayName || '').trim() ||
    (user?.email ? user.email.split('@')[0] : '')
  )
}

export default function NewOrderModal({ open, onClose, onSubmitted, initialServiceDocId = null }) {
  useEffect(() => {
    if (!open) return
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  if (!isFirebaseConfigured) return null

  return (
    <NewOrderModalContent
      key={initialServiceDocId ?? 'none'}
      onClose={onClose}
      onSubmitted={onSubmitted}
      initialPresetId={initialServiceDocId}
    />
  )
}

function NewOrderModalContent({ onClose, onSubmitted, initialPresetId }) {
  const { user, profile } = useAuth()
  const { services } = useServices(null)
  const titleId = useId()
  const [serviceDocId, setServiceDocId] = useState(() => initialPresetId || '')
  const [name, setName] = useState(() => defaultNameFromUser(user, profile))
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!db) {
      setError('Наразі неможливо надіслати заявку онлайн. Скористайтеся розділом «Контакти».')
      return
    }
    if (!serviceDocId) {
      setError('Оберіть послугу зі списку.')
      return
    }
    const n = name.trim()
    const p = phone.trim()
    const m = message.trim()
    if (n.length < 2) {
      setError('Вкажіть ім’я.')
      return
    }
    if (p.length < 5) {
      setError('Вкажіть коректний телефон.')
      return
    }
    if (m.length < 5) {
      setError('Додайте деталі заявки (щонайменше 5 символів).')
      return
    }

    const selected = services.find((s) => s._docId === serviceDocId)
    const serviceTitle = selected?.title?.trim() || 'Послуга'

    setSubmitting(true)
    try {
      const payload = {
        name: n,
        phone: p,
        message: m,
        status: ORDER_STATUS.new,
        serviceId: serviceDocId,
        serviceTitle,
        createdAt: serverTimestamp(),
      }
      if (user?.uid) {
        payload.userId = user.uid
      }
      await addDoc(collection(db, COLLECTIONS.orders), payload)
      setSuccess(true)
      onSubmitted?.()
      setTimeout(() => {
        onClose()
      }, 1600)
    } catch (err) {
      const code = err?.code || ''
      if (code === 'permission-denied') {
        setError('Не вдалося надіслати заявку. Спробуйте пізніше.')
      } else {
        setError('Не вдалося надіслати заявку.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 sm:items-center"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[min(90vh,720px)] w-full max-w-lg overflow-y-auto rounded-2xl border border-stone-200 bg-white shadow-xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="border-b border-stone-100 px-5 py-4 sm:px-6">
          <h2 id={titleId} className="text-lg font-semibold text-stone-900">
            Нова заявка
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            {user
              ? 'Оберіть послугу та залиште контакти — заявку буде видно в розділі «Мої заявки».'
              : 'Залиште контакти — ми передзвонимо для уточнення деталей та кошторису.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-5 py-4 sm:px-6">
          {success ? (
            <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800" role="status">
              Заявку надіслано!
            </p>
          ) : null}
          {error ? (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
              {error}
            </p>
          ) : null}

          <div>
            <label htmlFor="order-service" className="block text-sm font-medium text-stone-700">
              Послуга *
            </label>
            <select
              id="order-service"
              required
              value={serviceDocId}
              onChange={(e) => setServiceDocId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900 shadow-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            >
              <option value="">— Оберіть послугу —</option>
              {services.map((s) => (
                <option key={s._docId} value={s._docId}>
                  {s.title || 'Без назви'}
                </option>
              ))}
            </select>
            {services.length === 0 ? (
              <p className="mt-1 text-xs text-amber-900/90">
                Список послуг оновлюється. За консультацією зверніться через розділ «Контакти» або
                зателефонуйте.
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="order-name" className="block text-sm font-medium text-stone-700">
              Ім’я
            </label>
            <input
              id="order-name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 shadow-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
          <div>
            <label htmlFor="order-phone" className="block text-sm font-medium text-stone-700">
              Телефон
            </label>
            <input
              id="order-phone"
              type="tel"
              autoComplete="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+380…"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 shadow-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
          <div>
            <label htmlFor="order-msg" className="block text-sm font-medium text-stone-700">
              Деталі замовлення
            </label>
            <textarea
              id="order-msg"
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Об’єм робіт, бажані терміни…"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 shadow-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
            >
              Скасувати
            </button>
            <button
              type="submit"
              disabled={submitting || success}
              className="rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-60"
            >
              {submitting ? 'Надсилання…' : 'Надіслати заявку'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
