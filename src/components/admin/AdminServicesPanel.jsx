import { useCallback, useEffect, useState } from 'react'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
} from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../../firebase/config.js'
import { COLLECTIONS } from '../../firebase/schema.js'

const empty = { title: '', description: '', price: '', imageUrl: '' }

export default function AdminServicesPanel() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(() =>
    Boolean(isFirebaseConfigured && db),
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState(null)

  const load = useCallback(async () => {
    if (!db) return
    try {
      const snap = await getDocs(collection(db, COLLECTIONS.services))
      const list = snap.docs
        .map((d) => ({ ...d.data(), _docId: d.id }))
        .sort((a, b) => (a.title || '').localeCompare(b.title || '', 'uk'))
      setItems(list)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Помилка завантаження')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- завантаження списку з Firestore при монтуванні
    void load()
  }, [load])

  function startEdit(row) {
    setEditingId(row._docId)
    setForm({
      title: row.title ?? '',
      description: row.description ?? '',
      price: row.price ?? '',
      imageUrl: row.imageUrl ?? '',
    })
  }

  function resetForm() {
    setEditingId(null)
    setForm(empty)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!db) return
    const title = form.title.trim()
    if (!title) {
      setError('Вкажіть назву послуги.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      const payload = {
        title,
        description: form.description.trim(),
        price: form.price.trim(),
        imageUrl: form.imageUrl.trim(),
      }
      if (editingId) {
        await updateDoc(doc(db, COLLECTIONS.services, editingId), {
          ...payload,
          id: editingId,
        })
      } else {
        const ref = await addDoc(collection(db, COLLECTIONS.services), payload)
        await updateDoc(ref, { id: ref.id })
      }
      resetForm()
      await load()
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Не вдалося зберегти. Перевірте права адміністратора.',
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(docId) {
    if (!db || !window.confirm('Видалити цю послугу? Дію не можна скасувати.')) {
      return
    }
    setError(null)
    try {
      await deleteDoc(doc(db, COLLECTIONS.services, docId))
      if (editingId === docId) resetForm()
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не вдалося видалити.')
    }
  }

  if (!isFirebaseConfigured || !db) {
    return (
      <p className="text-amber-800">Перевірте підключення Firebase (.env).</p>
    )
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-stone-200 bg-stone-50/80 p-6 shadow-sm"
      >
        <h3 className="text-lg font-semibold text-stone-900">
          {editingId ? 'Редагування послуги' : 'Нова послуга'}
        </h3>
        {error ? (
          <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
            {error}
          </p>
        ) : null}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-stone-700">Назва *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 shadow-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-stone-700">Опис</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 shadow-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Ціна</label>
            <input
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              placeholder="напр. від 500 ₴/м²"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 shadow-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">URL зображення</label>
            <input
              value={form.imageUrl}
              onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
              placeholder="https://…"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 shadow-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-60"
          >
            {saving ? 'Збереження…' : editingId ? 'Зберегти зміни' : 'Додати послугу'}
          </button>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
            >
              Скасувати редагування
            </button>
          ) : null}
        </div>
      </form>

      <div>
        <h3 className="text-lg font-semibold text-stone-900">Список послуг</h3>
        {loading ? (
          <p className="mt-4 text-stone-500">Завантаження…</p>
        ) : items.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-stone-300 bg-white px-4 py-8 text-center text-stone-500">
            Поки що немає послуг. Додайте першу через форму вище.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-stone-600">
                  <th className="px-4 py-3 font-medium">Назва</th>
                  <th className="px-4 py-3 font-medium">Ціна</th>
                  <th className="px-4 py-3 font-medium text-right">Дії</th>
                </tr>
              </thead>
              <tbody>
                {items.map((row) => (
                  <tr key={row._docId} className="border-b border-stone-100 last:border-0">
                    <td className="px-4 py-3 font-medium text-stone-900">{row.title || '—'}</td>
                    <td className="max-w-[200px] truncate px-4 py-3 text-stone-600">
                      {row.price || '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => startEdit(row)}
                        className="text-sm font-medium text-amber-800 hover:underline"
                      >
                        Редагувати
                      </button>
                      <span className="text-stone-300"> · </span>
                      <button
                        type="button"
                        onClick={() => handleDelete(row._docId)}
                        className="text-sm font-medium text-red-700 hover:underline"
                      >
                        Видалити
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
