import { addDoc, collection, getDocs, updateDoc } from 'firebase/firestore'
import { DEMO_PORTFOLIO, DEMO_SERVICES } from '../data/demoSeed.js'
import { COLLECTIONS } from '../firebase/schema.js'

/**
 * Додає демо-послуги та портфоліо, якщо обидві колекції порожні.
 * @returns {{ ok: boolean, skipped?: boolean, message: string }}
 */
export async function seedDemoDataIfEmpty(db) {
  const sSnap = await getDocs(collection(db, COLLECTIONS.services))
  const pSnap = await getDocs(collection(db, COLLECTIONS.portfolio))
  if (sSnap.size > 0 || pSnap.size > 0) {
    return {
      ok: false,
      skipped: true,
      message:
        'Демо не додано: у колекціях уже є дані. Видаліть документи вручну в консолі Firebase, якщо потрібно почати з нуля.',
    }
  }

  for (const item of DEMO_SERVICES) {
    const ref = await addDoc(collection(db, COLLECTIONS.services), item)
    await updateDoc(ref, { id: ref.id })
  }
  for (const item of DEMO_PORTFOLIO) {
    const ref = await addDoc(collection(db, COLLECTIONS.portfolio), item)
    await updateDoc(ref, { id: ref.id })
  }

  return {
    ok: true,
    message: `Додано ${DEMO_SERVICES.length} послуг та ${DEMO_PORTFOLIO.length} робіт у портфоліо.`,
  }
}
