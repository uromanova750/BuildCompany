import { useState } from 'react'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import {
  CONTACT_ADDRESS,
  CONTACT_MAP_EMBED_SRC,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_HREF,
} from '../constants/contacts.js'
import { MSG_SITE_SECTION_UNAVAILABLE } from '../constants/clientCopy.js'
import { db, isFirebaseConfigured } from '../firebase/config.js'
import { COLLECTIONS, ORDER_STATUS } from '../firebase/schema.js'
import { useAuth } from '../hooks/useAuth.js'

function IconPhone({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function IconMapPin({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}

function IconClock({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
      <path d="M12 6v6l4 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export default function ContactPage() {
  const { user } = useAuth()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess(false)

    const n = name.trim()
    const p = phone.trim()
    const m = message.trim()
    if (n.length < 2) {
      setError('Вкажіть ім’я (щонайменше 2 символи).')
      return
    }
    if (p.length < 5) {
      setError('Вкажіть коректний номер телефону.')
      return
    }
    if (m.length < 5) {
      setError('Опишіть коротко запит (щонайменше 5 символів).')
      return
    }
    if (!db) {
      setError('Наразі неможливо надіслати заявку онлайн. Зателефонуйте нам або спробуйте пізніше.')
      return
    }

    setSubmitting(true)
    try {
      const payload = {
        name: n,
        phone: p,
        message: m,
        status: ORDER_STATUS.new,
        createdAt: serverTimestamp(),
      }
      if (user?.uid) {
        payload.userId = user.uid
      }
      await addDoc(collection(db, COLLECTIONS.orders), payload)
      setSuccess(true)
      setName('')
      setPhone('')
      setMessage('')
    } catch (err) {
      const code = err?.code || ''
      if (code === 'permission-denied') {
        setError('Не вдалося надіслати заявку. Спробуйте пізніше або зателефонуйте нам.')
      } else {
        setError('Не вдалося надіслати заявку. Спробуйте пізніше.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (!isFirebaseConfigured) {
    return (
      <div className="rounded-2xl border border-amber-200/80 bg-amber-50/90 p-8 text-center text-stone-800 shadow-sm">
        <p className="text-base">{MSG_SITE_SECTION_UNAVAILABLE}</p>
      </div>
    )
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
          Контакти та заявка
        </h1>
        <p className="mt-3 max-w-2xl text-lg text-stone-600">
          Заповніть форму — ми отримаємо ваш запит і зв’яжемося з вами найближчим часом. Якщо ви вже
          увійшли в акаунт, ми швидше зорієнтуємося у вашій історії звернень.
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
        <div className="flex flex-col gap-8">
          <div className="overflow-hidden rounded-2xl border border-stone-200/90 bg-gradient-to-br from-white via-stone-50/80 to-amber-50/30 p-6 shadow-md sm:p-8">
            <h2 className="text-lg font-semibold text-stone-900">Як з нами зв’язатися</h2>
            <p className="mt-1 text-sm text-stone-600">
              Ми на зв’язку в робочі дні — оберіть зручний спосіб.
            </p>
            <ul className="mt-6 space-y-5">
              <li className="flex gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800 shadow-sm">
                  <IconPhone className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
                    Телефон
                  </p>
                  <a
                    href={CONTACT_PHONE_HREF}
                    className="mt-0.5 text-lg font-semibold text-stone-900 underline decoration-amber-600/40 underline-offset-2 transition hover:text-amber-900"
                  >
                    {CONTACT_PHONE_DISPLAY}
                  </a>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-stone-700 shadow-sm">
                  <IconMapPin className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
                    Адреса офісу
                  </p>
                  <p className="mt-0.5 text-base font-medium leading-snug text-stone-900">
                    {CONTACT_ADDRESS}
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-stone-700 shadow-sm">
                  <IconClock className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
                    Графік
                  </p>
                  <p className="mt-0.5 text-base font-medium text-stone-900">Пн–Пт: 9:00 – 18:00</p>
                  <p className="text-sm text-stone-600">Сб–Нд: вихідні</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 shadow-md">
            <div className="border-b border-stone-200 bg-white/90 px-4 py-3">
              <p className="text-sm font-medium text-stone-800">Як нас знайти</p>
              <p className="text-xs text-stone-500">Карта Google Maps</p>
            </div>
            <div className="relative aspect-[16/10] min-h-[220px] w-full bg-stone-200">
              <iframe
                title="Карта: офіс БудРемонт, Івано-Франківськ"
                src={CONTACT_MAP_EMBED_SRC}
                className="absolute inset-0 h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-stone-200 bg-white p-6 shadow-lg sm:p-8"
        >
          <h2 className="text-lg font-semibold text-stone-900">Надіслати заявку</h2>
          <p className="mt-1 text-sm text-stone-600">
            Опишіть задачу — передзвонимо для уточнень і кошторису.
          </p>

          {success ? (
            <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900" role="status">
              Дякуємо! Заявку отримано — ми зв’яжемося з вами найближчим часом.
            </p>
          ) : null}
          {error ? (
            <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
              {error}
            </p>
          ) : null}

          <div className="mt-6 space-y-4">
            <div>
              <label htmlFor="contact-name" className="block text-sm font-medium text-stone-700">
                Ім’я
              </label>
              <input
                id="contact-name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-stone-50/50 px-4 py-2.5 text-stone-900 shadow-sm transition focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              />
            </div>
            <div>
              <label htmlFor="contact-phone" className="block text-sm font-medium text-stone-700">
                Телефон
              </label>
              <input
                id="contact-phone"
                type="tel"
                autoComplete="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+380…"
                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-stone-50/50 px-4 py-2.5 text-stone-900 shadow-sm transition focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              />
            </div>
            <div>
              <label htmlFor="contact-msg" className="block text-sm font-medium text-stone-700">
                Повідомлення
              </label>
              <textarea
                id="contact-msg"
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Тип робіт, площа, бажані терміни…"
                className="mt-1.5 w-full resize-y rounded-xl border border-stone-300 bg-stone-50/50 px-4 py-2.5 text-stone-900 shadow-sm transition focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="mt-6 w-full rounded-xl bg-amber-600 px-4 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-amber-700 disabled:opacity-60"
          >
            {submitting ? 'Надсилання…' : 'Надіслати заявку'}
          </button>
        </form>
      </div>
    </div>
  )
}
