import { useEffect, useMemo, useState } from 'react'
import { collection, getDocs, limit, query } from 'firebase/firestore'
import { defaultServices } from '../data/defaultCatalog.js'
import { db, isFirebaseConfigured } from '../firebase/config.js'
import { COLLECTIONS } from '../firebase/schema.js'

/**
 * Завантажує послуги з Firestore; якщо база порожня або недоступна — показує {@link defaultServices}.
 * @returns {{ services: Array, loading: false, error: string | null, fromRemote: boolean }}
 */
export function useServices(maxCount = null) {
  /** null = ще не отримали відповідь; [] = отримали, записів немає */
  const [remote, setRemote] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return

    let cancelled = false

    async function load() {
      setError(null)
      try {
        const col = collection(db, COLLECTIONS.services)
        const snap =
          typeof maxCount === 'number' && maxCount > 0
            ? await getDocs(query(col, limit(maxCount)))
            : await getDocs(col)
        const list = snap.docs.map((d) => ({
          ...d.data(),
          _docId: d.id,
        }))
        if (!cancelled) {
          setRemote(list)
        }
      } catch (e) {
        if (!cancelled) {
          setRemote([])
          setError(e instanceof Error ? e.message : 'Помилка завантаження')
        }
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [maxCount])

  const { services, fromRemote } = useMemo(() => {
    const hasRemote = remote !== null && remote.length > 0
    const base = hasRemote ? remote : defaultServices
    const sliced =
      typeof maxCount === 'number' && maxCount > 0
        ? base.slice(0, maxCount)
        : base
    return {
      services: sliced,
      fromRemote: hasRemote,
    }
  }, [remote, maxCount])

  return { services, loading: false, error, fromRemote }
}
