/**
 * Дані каталогу за замовчуванням (показуються, якщо Firestore порожній або недоступний).
 * Джерело контенту збігається з demoSeed — одна правда для демо та публічного сайту.
 */
import { DEMO_PORTFOLIO, DEMO_SERVICES } from './demoSeed.js'

export const defaultServices = DEMO_SERVICES.map((item, i) => ({
  ...item,
  _docId: `default-service-${i}`,
}))

export const defaultPortfolio = DEMO_PORTFOLIO.map((item, i) => ({
  ...item,
  _docId: `default-portfolio-${i}`,
}))
