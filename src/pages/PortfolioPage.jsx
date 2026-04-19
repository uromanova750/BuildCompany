import PortfolioCard from '../components/portfolio/PortfolioCard.jsx'
import { usePortfolio } from '../hooks/usePortfolio.js'

export default function PortfolioPage() {
  const { items, error } = usePortfolio(null)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-stone-900">Портфоліо</h1>
        <p className="mt-1 max-w-2xl text-lg text-stone-600">
          Ознайомтеся з нашими найкращими реалізованими проектами. Ми пишаємося кожною виконаною
          роботою.
        </p>
      </div>

      {error ? (
        <p
          className="rounded-xl border border-amber-200/80 bg-amber-50/90 px-4 py-3 text-sm text-amber-950"
          role="alert"
        >
          Не вдалося завантажити галерею з сервера. Нижче — приклади наших робіт; актуальні об’єкти
          можна обговорити під час консультації.
        </p>
      ) : null}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => (
          <PortfolioCard key={p._docId} item={p} />
        ))}
      </div>
    </div>
  )
}
