/* Enrutado por hash (`#/hoy`, `#/habito/abc`): sin dependencias, funciona en
   GitHub Pages y en la PWA, y el botón "atrás" del teléfono navega. */

import { useEffect, useState } from 'react';

export type Route =
  | { readonly name: 'today' }
  | { readonly name: 'habit'; readonly id: string }
  | { readonly name: 'settings' };

export const parseRoute = (hash: string): Route => {
  const [, first = '', second = ''] = hash.replace(/^#/, '').split('/');
  if (first === 'habito' && second) return { name: 'habit', id: decodeURIComponent(second) };
  if (first === 'ajustes') return { name: 'settings' };
  return { name: 'today' };
};

export const formatRoute = (route: Route): string => {
  switch (route.name) {
    case 'today':
      return '#/hoy';
    case 'habit':
      return `#/habito/${encodeURIComponent(route.id)}`;
    case 'settings':
      return '#/ajustes';
  }
};

export const navigate = (route: Route): void => {
  window.location.hash = formatRoute(route);
};

export function useRoute(): Route {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return parseRoute(hash);
}
