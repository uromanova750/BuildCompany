import { Link } from 'react-router-dom'
import PortfolioCard from '../components/portfolio/PortfolioCard.jsx'
import ServiceCard from '../components/services/ServiceCard.jsx'
import { usePortfolio } from '../hooks/usePortfolio.js'
import { useServices } from '../hooks/useServices.js'

const benefits = [
  {
    title: 'Досвід і гарантія',
    text: 'Фіксуємо терміни та обсяг робіт у договорі, надаємо гарантію на виконані роботи.',
  },
  {
    title: 'Прозорі ціни',
    text: 'Детальний кошторис без прихованих доплат — ви знаєте, за що платите.',
  },
  {
    title: 'Команда майстрів',
    text: 'Підбір фахівців під ваш об’єкт: від чорнових робіт до фінішного оздоблення.',
  },
]

export default function HomePage() {
  const { services, error: errS } = useServices(3)
  const { items: portfolio, error: errP } = usePortfolio(4)

  return (
    <div className="space-y-16">
      <section className="relative overflow-hidden rounded-2xl border border-stone-200 bg-gradient-to-br from-amber-600 via-amber-700 to-stone-900 px-6 py-14 text-white shadow-lg sm:px-10">
        <div className="relative z-10 max-w-2xl">
          <p className="text-sm font-medium uppercase tracking-wide text-amber-100">
            Ремонтно-будівельна компанія
          </p>
          <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl md:text-5xl">
            Ремонт і будівництво під ключ
          </h1>
          <p className="mt-4 max-w-xl text-lg text-amber-50/95">
            Оздоблення, інженерні мережі та реконструкція — від ідеї до здачі об’єкта.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/contact"
              className="inline-flex items-center justify-center rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-amber-900 shadow hover:bg-amber-50"
            >
              Залишити заявку
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center justify-center rounded-lg border border-white/40 bg-white/10 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/20"
            >
              Наші послуги
            </Link>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-stone-900">Чому обирають нас</h2>
        <ul className="mt-6 grid gap-6 sm:grid-cols-3">
          {benefits.map((b) => (
            <li
              key={b.title}
              className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-amber-200/70 hover:shadow-xl"
            >
              <h3 className="font-semibold text-stone-900">{b.title}</h3>
              <p className="mt-2 text-sm text-stone-600">{b.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-stone-900">Послуги</h2>
            <p className="mt-1 text-stone-600">Короткий огляд — повний перелік у розділі «Послуги».</p>
          </div>
          <Link
            to="/services"
            className="text-sm font-medium text-amber-800 underline underline-offset-2"
          >
            Усі послуги
          </Link>
        </div>
        {errS ? (
          <p className="mt-6 text-sm text-amber-900/90" role="alert">
            Каталог тимчасово не синхронізовано — показано приклади послуг.
          </p>
        ) : null}
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <ServiceCard key={s._docId} service={s} showOrderButton />
          ))}
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-stone-900">Портфоліо</h2>
            <p className="mt-1 text-stone-600">Приклади виконаних робіт.</p>
          </div>
          <Link
            to="/portfolio"
            className="text-sm font-medium text-amber-800 underline underline-offset-2"
          >
            Уся галерея
          </Link>
        </div>
        {errP ? (
          <p className="mt-6 text-sm text-amber-900/90" role="alert">
            Галерея тимчасово не синхронізована — показано приклади робіт.
          </p>
        ) : null}
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {portfolio.map((p) => (
            <PortfolioCard key={p._docId} item={p} />
          ))}
        </div>
      </section>
    </div>
  )
}
