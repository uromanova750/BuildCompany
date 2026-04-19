import { useContext } from 'react'
import { OrderRequestContext } from '../context/orderRequestContext.js'

export function useOrderRequest() {
  const ctx = useContext(OrderRequestContext)
  if (!ctx) {
    throw new Error('useOrderRequest має використовуватися всередині OrderRequestProvider')
  }
  return ctx
}
