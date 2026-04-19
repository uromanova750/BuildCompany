import { useEffect, useMemo, useState } from 'react'
import { collection, getDocs, limit, query } from 'firebase/firestore'
import { defaultPortfolio } from '../data/defaultCatalog.js'
import { db, isFirebaseConfigured } from '../firebase/config.js'
import { COLLECTIONS } from '../firebase/schema.js'

/**
 * Завантажує портфоліо з Firestore; якщо база порожня або недоступна — показує {@link defaultPortfolio}.
 * @returns {{ items: Array, loading: false, error: string | null, fromRemote: boolean }}
 */
export function usePortfolio(maxCount = null) {
  const [remote, setRemote] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return

    let cancelled = false

    async function load() {
      setError(null)
      try {
        const col = collection(db, COLLECTIONS.portfolio)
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

  const { items, fromRemote } = useMemo(() => {
    const hasRemote = remote !== null && remote.length > 0
    const base = hasRemote ? remote : defaultPortfolio
    const sliced =
      typeof maxCount === 'number' && maxCount > 0
        ? base.slice(0, maxCount)
        : base
    return {
      items: sliced,
      fromRemote: hasRemote,
    }
  }, [remote, maxCount])

  return { items, loading: false, error, fromRemote }
}
