/** Translates Firebase Auth error codes into messages a person can act on. */
const MESSAGES: Record<string, string> = {
  'auth/invalid-email': 'El email no tiene un formato válido.',
  'auth/missing-password': 'Ingresá tu contraseña.',
  'auth/weak-password': 'La contraseña tiene que tener al menos 6 caracteres.',
  'auth/email-already-in-use': 'Ya existe una cuenta con ese email. Probá iniciar sesión.',
  'auth/invalid-credential': 'Email o contraseña incorrectos.',
  'auth/wrong-password': 'Email o contraseña incorrectos.',
  'auth/user-not-found': 'Email o contraseña incorrectos.',
  'auth/user-disabled': 'Esta cuenta está deshabilitada.',
  'auth/too-many-requests': 'Demasiados intentos. Esperá unos minutos y volvé a probar.',
  'auth/network-request-failed': 'Sin conexión. Revisá tu internet e intentá de nuevo.',
  'auth/popup-closed-by-user': 'Cerraste la ventana de Google antes de terminar.',
  'auth/popup-blocked': 'El navegador bloqueó la ventana de Google. Habilitá los pop-ups.',
  'auth/cancelled-popup-request': 'Se canceló el inicio de sesión con Google.',
  'auth/operation-not-allowed': 'Este método de inicio de sesión no está habilitado.',
}

export const DEFAULT_AUTH_ERROR = 'Algo salió mal. Intentá de nuevo en un momento.'

export function getAuthErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error ? String((error as { code: unknown }).code) : ''
  return MESSAGES[code] ?? DEFAULT_AUTH_ERROR
}
