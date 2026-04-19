import { useEffect, useMemo, useState } from 'react'
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth'
import { doc, onSnapshot } from 'firebase/firestore'
import { auth, db, isFirebaseConfigured } from '../firebase/config.js'
import { COLLECTIONS } from '../firebase/schema.js'
import { AuthContext } from './authContext.js'

/** @typedef {{ uid: string, email: string, displayName: string, role: string }} UserProfile */

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  /** @type {[UserProfile | null, function]} */
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(
    () => Boolean(isFirebaseConfigured && auth && db),
  )

  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) {
      return
    }

    let profileUnsub = null

    const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
      if (profileUnsub) {
        profileUnsub()
        profileUnsub = null
      }

      setUser(fbUser)

      if (!fbUser) {
        setProfile(null)
        setLoading(false)
        return
      }

      setLoading(true)
      profileUnsub = onSnapshot(
        doc(db, COLLECTIONS.users, fbUser.uid),
        (snap) => {
          setProfile(snap.exists() ? /** @type {UserProfile} */ (snap.data()) : null)
          setLoading(false)
        },
        () => {
          setProfile(null)
          setLoading(false)
        },
      )
    })

    return () => {
      if (profileUnsub) profileUnsub()
      unsubAuth()
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      profile,
      loading,
      isFirebaseConfigured,
      async signOutUser() {
        if (auth) await firebaseSignOut(auth)
      },
    }),
    [user, profile, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
