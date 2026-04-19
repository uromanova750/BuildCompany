import { useState } from 'react'
import { useOrderRequest } from '../hooks/useOrderRequest.js'
import { USER_ROLES } from '../firebase/schema.js'
import { useAuth } from '../hooks/useAuth.js'
import { useMyOrders } from '../hooks/useMyOrders.js'
import {
  orderStatusBadgeClass,
  orderStatusLabel,
} from '../lib/orderLabels.js'

function formatDate(value) {
  if (!value) return '—'
  try {
    const d = value.toDate ? value.toDate() : new Date(value)
    if (Number.isNaN(d.getTime())) return '—'
    return d.toLocaleString('uk-UA', {
      dateStyle: 'short',
      timeStyle: 'short',
    })
  } catch {
    return '—'
  }
}

export default function ProfilePage() {
  const { openModal } = useOrderRequest()
  const { user, profile, loading: authLoading } = useAuth()
  const [orderRefresh, setOrderRefresh] = useState(0)
  const { orders, loading: ordersLoading, error: ordersError } = useMyOrders(
    user?.uid,
    orderRefresh,
  )

  const email = profile?.email ?? user?.email ?? '—'
  const name =
    profile?.displayName?.trim() ||
    user?.displayName?.trim() ||
    '—'
  const roleLabel = authLoading
    ? '…'
    : profile?.role === USER_ROLES.admin
      ? 'Адміністратор'
      : profile?.role === USER_ROLES.client
        ? 'Клієнт'
        : profile
          ? '—'
          : 'Клієнт'

  return (
    <div className="space-y-10">
      <h1 className="text-3xl font-bold text-stone-900">Особистий кабінет</h1>

      <section>
        <h2 className="text-lg font-semibold text-stone-900">Ваші дані</h2>
        <dl className="mt-4 max-w-md space-y-3 rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
          <div>
            <dt className="text-sm font-medium text-stone-500">Ім’я</dt>
            <dd className="text-stone-900">{name}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-stone-500">Email</dt>
            <dd className="text-stone-900">{email}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-stone-500">Роль</dt>
            <dd className="text-stone-900">{roleLabel}</dd>
          </div>
        </dl>
      </section>

      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-stone-900">Мої заявки</h2>
          <button
            type="button"
            onClick={() =>
              openModal({ onSubmitted: () => setOrderRefresh((k) => k + 1) })
            }
            className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-amber-700"
          >
            Нова заявка
          </button>
        </div>
        <p className="mt-1 text-sm text-stone-600">
          Заявки з полем <span className="font-mono text-xs">userId</span> відображаються тут
          після відправки з цього кабінету або зі сторінки «Контакти» під час входу.
        </p>

        {ordersLoading ? (
          <p className="mt-4 text-stone-500">Завантаження списку…</p>
        ) : ordersError ? (
          <p className="mt-4 text-red-700" role="alert">
            {ordersError}
          </p>
        ) : orders.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-stone-300 bg-white/80 px-4 py-10 text-center text-stone-600">
            Поки що немає заявок. Натисніть «Нова заявка» або залиште звернення в розділі
            «Контакти».
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-stone-600">
                  <th className="px-4 py-3 font-medium">Дата</th>
                  <th className="px-4 py-3 font-medium">Послуга</th>
                  <th className="px-4 py-3 font-medium">Повідомлення</th>
                  <th className="px-4 py-3 font-medium">Телефон</th>
                  <th className="px-4 py-3 font-medium">Статус</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((row) => {
                  const msg = (row.message || '').trim()
                  const short =
                    msg.length > 80 ? `${msg.slice(0, 80)}…` : msg || '—'
                  const st = row.status
                  const svc = (row.serviceTitle || '').trim()
                  return (
                    <tr key={row._docId} className="border-b border-stone-100 last:border-0">
                      <td className="whitespace-nowrap px-4 py-3 text-stone-700">
                        {formatDate(row.createdAt)}
                      </td>
                      <td className="max-w-[140px] px-4 py-3 text-stone-800">
                        {svc || '—'}
                      </td>
                      <td className="max-w-xs px-4 py-3 text-stone-800" title={msg}>
                        {short}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-stone-700">
                        {row.phone || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${orderStatusBadgeClass(st)}`}
                        >
                          {orderStatusLabel(st)}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

    </div>
  )
}
