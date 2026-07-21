import DOMPurify from 'isomorphic-dompurify';

/**
 * Sanitiza una cadena de texto (HTML) para prevenir ataques XSS.
 * Permite etiquetas básicas de texto enriquecido (negritas, listas, enlaces)
 * pero bloquea scripts, iframes, objetos, etc.
 * 
 * @param html El HTML o texto sucio.
 * @returns El HTML limpio y seguro.
 */
export function sanitizeHtml(html: string): string {
  if (!html) return '';
  
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      'b', 'i', 'em', 'strong', 'a', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'ul', 'ol', 'li', 'br', 'hr', 'span', 'div', 'blockquote', 'code', 'pre', 's', 'u'
    ],
    ALLOWED_ATTR: ['href', 'title', 'target', 'class', 'style', 'rel'],
  });
}

/**
 * Escapa el texto plano eliminando todo el HTML para prevenir inyecciones.
 * Útil para nombres, títulos, etc.
 */
export function escapeText(text: string): string {
  if (!text) return '';
  return DOMPurify.sanitize(text, {
    ALLOWED_TAGS: [], // No permite ninguna etiqueta
    ALLOWED_ATTR: [],
  });
}
