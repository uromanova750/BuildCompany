import ServiceCard from '../components/services/ServiceCard.jsx'
import { useServices } from '../hooks/useServices.js'

export default function ServicesPage() {
  const { services, error } = useServices(null)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-stone-900">Послуги</h1>
        <p className="mt-1 max-w-2xl text-lg text-stone-600">
          Повний спектр ремонтно-будівельних робіт — прозорі кошториси та зрозумілі терміни. Оберіть
          напрям або залиште заявку для індивідуального розрахунку.
        </p>
      </div>

      {error ? (
        <p
          className="rounded-xl border border-amber-200/80 bg-amber-50/90 px-4 py-3 text-sm text-amber-950"
          role="alert"
        >
          Не вдалося синхронізувати каталог із сервером. Нижче показано типові послуги та орієнтовні
          ціни — уточніть деталі за телефоном або через форму «Контакти».
        </p>
      ) : null}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <ServiceCard key={s._docId} service={s} showOrderButton />
        ))}
      </div>
    </div>
  )
}
