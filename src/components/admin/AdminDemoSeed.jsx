import { useState } from 'react'
import { db, isFirebaseConfigured } from '../../firebase/config.js'
import { seedDemoDataIfEmpty } from '../../lib/seedDemoData.js'

export default function AdminDemoSeed() {
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null)

  async function handleClick() {
    if (!db) return
    setBusy(true)
    setMsg(null)
    try {
      const result = await seedDemoDataIfEmpty(db)
      setMsg({
        type: result.ok ? 'success' : result.skipped ? 'info' : 'error',
        text: result.message,
      })
    } catch (e) {
      setMsg({
        type: 'error',
        text: e instanceof Error ? e.message : 'Помилка запису в Firestore',
      })
    } finally {
      setBusy(false)
    }
  }

  if (!isFirebaseConfigured || !db) return null

  return (
    <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-4 sm:p-5">
      <h2 className="text-sm font-semibold text-amber-950">Початкове наповнення</h2>
      <p className="mt-1 text-sm text-amber-900/90">
        Якщо колекції <span className="font-mono">services</span> та{' '}
        <span className="font-mono">portfolio</span> порожні, можна одним кліком додати демо-дані
        (реалістичні послуги та роботи з фото).
      </p>
      <button
        type="button"
        disabled={busy}
        onClick={handleClick}
        className="mt-3 rounded-lg bg-amber-700 px-4 py-2 text-sm font-medium text-white hover:bg-amber-800 disabled:opacity-60"
      >
        {busy ? 'Завантаження…' : 'Завантажити демо-дані в Firestore'}
      </button>
      {msg ? (
        <p
          className={
            msg.type === 'error'
              ? 'mt-2 text-sm text-red-800'
              : msg.type === 'success'
                ? 'mt-2 text-sm text-green-800'
                : 'mt-2 text-sm text-stone-800'
          }
          role="status"
        >
          {msg.text}
        </p>
      ) : null}
    </div>
  )
}
