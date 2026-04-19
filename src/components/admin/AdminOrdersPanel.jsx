import { useCallback, useEffect, useMemo, useState } from 'react'
import { collection, doc, getDocs, updateDoc } from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../../firebase/config.js'
import { COLLECTIONS, ORDER_STATUS } from '../../firebase/schema.js'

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

function sortOrdersDesc(list) {
  return [...list].sort((a, b) => {
    const ta =
      a.createdAt?.toMillis?.() ??
      (a.createdAt?.seconds != null ? a.createdAt.seconds * 1000 : 0)
    const tb =
      b.createdAt?.toMillis?.() ??
      (b.createdAt?.seconds != null ? b.createdAt.seconds * 1000 : 0)
    return tb - ta
  })
}

const STATUS_OPTIONS = [
  { value: ORDER_STATUS.new, label: 'Нова' },
  { value: ORDER_STATUS.inProgress, label: 'В роботі' },
  { value: ORDER_STATUS.completed, label: 'Виконана' },
]

const FILTER_OPTIONS = [
  { value: 'all', label: 'Усі заявки' },
  ...STATUS_OPTIONS,
]

export default function AdminOrdersPanel() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(() =>
    Boolean(isFirebaseConfigured && db),
  )
  const [error, setError] = useState(null)
  const [savingId, setSavingId] = useState(null)
  const [filter, setFilter] = useState('all')

  const load = useCallback(async () => {
    if (!db) return
    try {
      const snap = await getDocs(collection(db, COLLECTIONS.orders))
      const list = snap.docs.map((d) => ({ ...d.data(), _docId: d.id }))
      setItems(sortOrdersDesc(list))
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Помилка завантаження')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- завантаження з Firestore при монтуванні
    void load()
  }, [load])

  async function handleStatusChange(docId, nextStatus) {
    if (!db) return
    setSavingId(docId)
    setError(null)
    try {
      await updateDoc(doc(db, COLLECTIONS.orders, docId), { status: nextStatus })
      await load()
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Не вдалося оновити статус. Перевірте правила Firestore.',
      )
    } finally {
      setSavingId(null)
    }
  }

  const filtered = useMemo(() => {
    if (filter === 'all') return items
    return items.filter((o) => o.status === filter)
  }, [items, filter])

  if (!isFirebaseConfigured || !db) {
    return (
      <p className="text-amber-800">Перевірте підключення Firebase (.env).</p>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-stone-600">
          Змінюйте статус заявки: Нова → В роботі → Виконана. Клієнт бачить оновлення у своєму
          профілі.
        </p>
        <label className="flex items-center gap-2 text-sm text-stone-700">
          <span className="whitespace-nowrap">Фільтр:</span>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-stone-900 shadow-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          >
            {FILTER_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}

      {loading ? (
        <p className="text-stone-500">Завантаження…</p>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 bg-white px-4 py-12 text-center text-stone-500">
          {items.length === 0
            ? 'Заявок ще немає. Вони з’являться після відправки форми на сторінці «Контакти».'
            : 'Немає заявок з обраним статусом.'}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-stone-600">
                <th className="px-3 py-3 font-medium">Дата</th>
                <th className="px-3 py-3 font-medium">Послуга</th>
                <th className="px-3 py-3 font-medium">Ім’я</th>
                <th className="px-3 py-3 font-medium">Телефон</th>
                <th className="px-3 py-3 font-medium">Повідомлення</th>
                <th className="px-3 py-3 font-medium">Клієнт</th>
                <th className="px-3 py-3 font-medium">Статус</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => {
                const msg = (row.message || '').trim()
                const short = msg.length > 100 ? `${msg.slice(0, 100)}…` : msg || '—'
                const uid = row.userId
                const busy = savingId === row._docId
                const currentStatus = STATUS_OPTIONS.some((o) => o.value === row.status)
                  ? row.status
                  : ORDER_STATUS.new
                const svc = (row.serviceTitle || '').trim()
                return (
                  <tr key={row._docId} className="border-b border-stone-100 align-top last:border-0">
                    <td className="whitespace-nowrap px-3 py-3 text-stone-700">
                      {formatDate(row.createdAt)}
                    </td>
                    <td className="max-w-[140px] px-3 py-3 text-stone-800">
                      {svc || '—'}
                    </td>
                    <td className="max-w-[120px] px-3 py-3 font-medium text-stone-900">
                      {row.name || '—'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-stone-700">
                      {row.phone || '—'}
                    </td>
                    <td className="max-w-xs px-3 py-3 text-stone-700" title={msg}>
                      {short}
                    </td>
                    <td className="px-3 py-3 text-xs text-stone-500">
                      {uid ? (
                        <span className="font-mono break-all" title={uid}>
                          {uid.slice(0, 8)}…
                        </span>
                      ) : (
                        'Гість'
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <select
                        value={currentStatus}
                        disabled={busy}
                        onChange={(e) =>
                          handleStatusChange(row._docId, e.target.value)
                        }
                        className="max-w-[11rem] rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-stone-900 shadow-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 disabled:opacity-50"
                        aria-label={`Статус заявки ${row.name || row._docId}`}
                      >
                        {STATUS_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                      {busy ? (
                        <span className="ml-2 text-xs text-stone-400">…</span>
                      ) : null}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {!loading && items.length > 0 ? (
        <p className="text-xs text-stone-500">
          Усього заявок: {items.length}. За фільтром: {filtered.length}.
        </p>
      ) : null}
    </div>
  )
}
