import { useOrderRequest } from '../../hooks/useOrderRequest.js'

export default function ServiceCard({ service, showOrderButton = false }) {
  const { openModal } = useOrderRequest()
  const title = service.title?.trim() || 'Без назви'
  const description = service.description?.trim() || ''
  const price = service.price?.trim() || '—'
  const imageUrl = service.imageUrl?.trim()

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-xl hover:border-amber-200/60">
      <div className="aspect-[4/3] bg-stone-100">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt=""
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-stone-400">
            Фото не вказано
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h2 className="text-lg font-semibold text-stone-900">{title}</h2>
        {description ? (
          <p className="mt-2 line-clamp-3 text-sm text-stone-600">{description}</p>
        ) : null}
        <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-3">
          <p className="min-w-0 text-sm font-medium text-amber-800">{price}</p>
          {showOrderButton ? (
            <button
              type="button"
              onClick={() => openModal({ initialServiceDocId: service._docId })}
              className="shrink-0 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-amber-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
            >
              Замовити
            </button>
          ) : null}
        </div>
      </div>
    </article>
  )
}
