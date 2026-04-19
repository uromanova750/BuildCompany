/** Повідомлення українською для коду помилки Firebase Auth */
export function mapAuthError(code) {
  const messages = {
    'auth/email-already-in-use': 'Ця електронна адреса вже зареєстрована.',
    'auth/invalid-email': 'Некоректна електронна адреса.',
    'auth/invalid-credential': 'Невірний email або пароль.',
    'auth/wrong-password': 'Невірний пароль.',
    'auth/user-not-found': 'Користувача з таким email не знайдено.',
    'auth/weak-password': 'Пароль занадто слабкий (мінімум 6 символів).',
    'auth/too-many-requests': 'Забагато спроб. Спробуйте пізніше.',
    'auth/network-request-failed': 'Помилка мережі. Перевірте з’єднання.',
    'auth/popup-closed-by-user': 'Вікно входу закрито. Спробуйте ще раз.',
    'auth/cancelled-popup-request': 'Вхід скасовано.',
    'auth/account-exists-with-different-credential':
      'Цей email уже зареєстрований іншим способом входу. Увійдіть через email/пароль.',
  }
  return messages[code] ?? 'Сталася помилка. Спробуйте ще раз.'
}
