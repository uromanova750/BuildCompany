import { useEffect, useState } from 'react'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../firebase/config.js'
import { COLLECTIONS } from '../firebase/schema.js'

function sortByCreatedDesc(list) {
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

/**
 * Заявки поточного користувача (поле userId у документі orders).
 * @param {string | undefined} uid
 * @param {number} [refreshKey] — збільште після нової заявки, щоб перезавантажити список
 */
export function useMyOrders(uid, refreshKey = 0) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(() =>
    Boolean(isFirebaseConfigured && db && uid),
  )
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!isFirebaseConfigured || !db || !uid) {
      return
    }

    let cancelled = false

    async function load() {
      setLoading(true)
      try {
        const q = query(
          collection(db, COLLECTIONS.orders),
          where('userId', '==', uid),
        )
        const snap = await getDocs(q)
        const list = snap.docs.map((d) => ({
          ...d.data(),
          _docId: d.id,
        }))
        if (!cancelled) {
          setOrders(sortByCreatedDesc(list))
          setError(null)
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Помилка завантаження заявок')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [uid, refreshKey])

  return { orders, loading, error }
}
