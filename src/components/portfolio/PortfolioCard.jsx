export default function PortfolioCard({ item }) {
  const title = item.title?.trim() || 'Об’єкт'
  const category = item.category?.trim() || ''
  const imageUrl = item.imageUrl?.trim()

  return (
    <figure className="group overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-xl hover:border-amber-200/60">
      <div className="aspect-[4/3] bg-stone-100">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt=""
            className="h-full w-full object-cover transition group-hover:scale-[1.02]"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-stone-400">
            Фото не вказано
          </div>
        )}
      </div>
      <figcaption className="p-3">
        <p className="font-medium text-stone-900">{title}</p>
        {category ? (
          <p className="mt-1 text-sm text-stone-500">{category}</p>
        ) : null}
      </figcaption>
    </figure>
  )
}
