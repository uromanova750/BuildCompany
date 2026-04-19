import { useCallback, useMemo, useRef, useState } from 'react'
import NewOrderModal from '../components/profile/NewOrderModal.jsx'
import { OrderRequestContext } from './orderRequestContext.js'

export function OrderRequestProvider({ children }) {
  const [open, setOpen] = useState(false)
  const [initialServiceDocId, setInitialServiceDocId] = useState(null)
  const onSubmittedRef = useRef(null)

  const openModal = useCallback((options) => {
    if (options == null) {
      setInitialServiceDocId(null)
      onSubmittedRef.current = null
    } else if (typeof options === 'string') {
      setInitialServiceDocId(options)
      onSubmittedRef.current = null
    } else {
      setInitialServiceDocId(options.initialServiceDocId ?? null)
      onSubmittedRef.current = options.onSubmitted ?? null
    }
    setOpen(true)
  }, [])

  const closeModal = useCallback(() => {
    setOpen(false)
    setInitialServiceDocId(null)
    onSubmittedRef.current = null
  }, [])

  const handleSubmitted = useCallback(() => {
    onSubmittedRef.current?.()
  }, [])

  const value = useMemo(
    () => ({
      openModal,
      closeModal,
    }),
    [openModal, closeModal],
  )

  return (
    <OrderRequestContext.Provider value={value}>
      {children}
      <NewOrderModal
        open={open}
        onClose={closeModal}
        onSubmitted={handleSubmitted}
        initialServiceDocId={initialServiceDocId}
      />
    </OrderRequestContext.Provider>
  )
}
