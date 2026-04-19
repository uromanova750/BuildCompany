/** Відображення в інтерфейсі */
export const CONTACT_PHONE_DISPLAY = '+38 (099) 123-45-67'
/** Для посилання tel: без пробілів і дужок */
export const CONTACT_PHONE_HREF = 'tel:+380991234567'
export const CONTACT_ADDRESS = 'м. Івано-Франківськ, вул. Галицька, 11'

/** Вбудована карта Google Maps (пошук за адресою, без окремого API-ключа) */
export const CONTACT_MAP_EMBED_SRC = `https://www.google.com/maps?q=${encodeURIComponent(
  CONTACT_ADDRESS,
)}&output=embed&hl=uk&z=16`
