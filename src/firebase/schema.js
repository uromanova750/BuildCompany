/**
 * Структура даних Firestore (згідно з ТЗ).
 *
 * users/{uid}
 *   uid, email, displayName, role ("client" | "admin")
 *
 * services/{id}
 *   id, title, description, price, imageUrl
 *
 * portfolio/{id}
 *   id, title, category, imageUrl
 *
 * orders/{id}
 *   id, userId (nullable), name, phone, message, status ("new"|"in_progress"|"completed")
 *   serviceId, serviceTitle (опційно — заявки з профілю з вибором послуги)
 */

export const COLLECTIONS = {
  users: 'users',
  services: 'services',
  portfolio: 'portfolio',
  orders: 'orders',
}

export const USER_ROLES = {
  client: 'client',
  admin: 'admin',
}

export const ORDER_STATUS = {
  new: 'new',
  inProgress: 'in_progress',
  completed: 'completed',
}
