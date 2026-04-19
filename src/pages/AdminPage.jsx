import { useState } from 'react'
import { Link } from 'react-router-dom'
import AdminDemoSeed from '../components/admin/AdminDemoSeed.jsx'
import AdminOrdersPanel from '../components/admin/AdminOrdersPanel.jsx'
import AdminPortfolioPanel from '../components/admin/AdminPortfolioPanel.jsx'
import AdminServicesPanel from '../components/admin/AdminServicesPanel.jsx'

const tabs = [
  { id: 'services', label: 'Послуги' },
  { id: 'portfolio', label: 'Портфоліо' },
  { id: 'orders', label: 'Заявки' },
]

export default function AdminPage() {
  const [tab, setTab] = useState('services')

  return (
    <div className="space-y-8">
      <AdminDemoSeed />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-stone-900">Панель адміністратора</h1>
          <p className="mt-1 text-stone-600">
            Послуги, портфоліо (фото — URL) та заявки клієнтів зі зміною статусу.
          </p>
        </div>
        <Link
          to="/"
          className="text-sm font-medium text-amber-800 underline underline-offset-2"
        >
          На головний сайт
        </Link>
      </div>

      <div className="border-b border-stone-200">
        <nav className="flex flex-wrap gap-1" aria-label="Розділи адмін-панелі">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={[
                '-mb-px border-b-2 px-4 py-2 text-sm font-medium transition-colors',
                tab === t.id
                  ? 'border-amber-600 text-amber-900'
                  : 'border-transparent text-stone-600 hover:text-stone-900',
              ].join(' ')}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </div>

      {tab === 'services' ? (
        <AdminServicesPanel />
      ) : tab === 'portfolio' ? (
        <AdminPortfolioPanel />
      ) : (
        <AdminOrdersPanel />
      )}
    </div>
  )
}
