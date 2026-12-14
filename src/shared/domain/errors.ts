/* Los casos de uso son funciones `async` que lanzan. Los slices de zustand los
   atrapan con `try/catch` y muestran `messageFor(error)` en un toast. */

/** Error cuyo mensaje se le puede enseñar al usuario tal cual. */
export const validationError = (message: string): Error =>
  Object.assign(new Error(message), { name: 'ValidationError' });

export const messageFor = (error: unknown): string =>
  error instanceof Error && error.name === 'ValidationError'
    ? error.message
    : 'No se pudo guardar el cambio. Se reintentará al recuperar conexión.';
