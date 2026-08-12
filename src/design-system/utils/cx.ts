/**
 * Concatena class names ignorando valores falsy.
 *
 * Por que não `clsx`/`classnames`: são 15 linhas de código para uma dependência
 * a mais na árvore. O custo de manter isto é menor que o de auditá-la.
 */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}
