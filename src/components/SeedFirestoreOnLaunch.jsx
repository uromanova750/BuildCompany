import { useEffect, useRef } from 'react'
import { db, isFirebaseConfigured } from '../firebase/config.js'
import { seedDemoDataIfEmpty } from '../lib/seedDemoData.js'

/**
 * Один раз при старті додати демо в Firestore, якщо колекції порожні (не блокує UI).
 */
export default function SeedFirestoreOnLaunch() {
  const ran = useRef(false)

  useEffect(() => {
    if (!isFirebaseConfigured || !db || ran.current) return
    ran.current = true
    void seedDemoDataIfEmpty(db).catch(() => {
      // тихо: мережа/правила — каталог усе одно показується з defaultCatalog
    })
  }, [])

  return null
}
