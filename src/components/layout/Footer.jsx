import { Link } from 'react-router-dom'
import { CONTACT_ADDRESS, CONTACT_PHONE_DISPLAY, CONTACT_PHONE_HREF } from '../../constants/contacts.js'

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-stone-200 bg-stone-100">
      <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-stone-600 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Link
              to="/"
              className="font-semibold text-stone-900 transition hover:text-amber-900"
            >
              БудРемонт
            </Link>
            <p className="mt-1 text-stone-600">Ремонтно-будівельні роботи під ключ</p>
          </div>
          <div className="text-center sm:text-right">
            <p className="font-medium text-stone-800">Контакти</p>
            <p className="mt-1">
              Тел.:{' '}
              <a
                href={CONTACT_PHONE_HREF}
                className="text-amber-800 underline underline-offset-2 hover:text-amber-900"
              >
                {CONTACT_PHONE_DISPLAY}
              </a>
            </p>
            <p className="mt-1 text-stone-600">{CONTACT_ADDRESS}</p>
          </div>
        </div>
        <p className="mt-6 border-t border-stone-200/80 pt-4 text-center text-xs text-stone-500 sm:text-left">
          © 2026 БудРемонт. Всі права захищені.
        </p>
      </div>
    </footer>
  )
}
