import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

/**
 * Raiz do projeto. Usamos `process.cwd()` — e não `import.meta.url` — porque o
 * Vitest sempre executa a partir do diretório do `vite.config.ts`, enquanto
 * `import.meta.url` deixa de ser uma URL `file://` dependendo do ambiente.
 */
export const PROJECT_ROOT = process.cwd()
export const SRC_ROOT = join(PROJECT_ROOT, 'src')
export const DESIGN_SYSTEM_ROOT = join(SRC_ROOT, 'design-system')
export const TOKENS_CSS_PATH = join(DESIGN_SYSTEM_ROOT, 'tokens', 'tokens.css')

const IGNORED_DIRECTORIES = new Set(['node_modules', 'dist', 'coverage', '.git'])

export interface SourceFile {
  /** Caminho relativo à raiz do projeto, sempre com `/`. */
  path: string
  absolutePath: string
  content: string
}

function walk(directory: string, extensions: string[], acc: string[]): string[] {
  for (const entry of readdirSync(directory)) {
    const absolute = join(directory, entry)

    if (statSync(absolute).isDirectory()) {
      if (!IGNORED_DIRECTORIES.has(entry)) {
        walk(absolute, extensions, acc)
      }
      continue
    }

    if (extensions.some((extension) => entry.endsWith(extension))) {
      acc.push(absolute)
    }
  }

  return acc
}

export function collect(root: string, extensions: string[]): SourceFile[] {
  return walk(root, extensions, []).map((absolutePath) => ({
    absolutePath,
    path: relative(PROJECT_ROOT, absolutePath).split(sep).join('/'),
    content: readFileSync(absolutePath, 'utf8'),
  }))
}

export const cssFiles = (): SourceFile[] => collect(SRC_ROOT, ['.css'])

export const componentCssFiles = (): SourceFile[] =>
  cssFiles().filter((file) => !file.path.endsWith('tokens/tokens.css'))

export const tsxFiles = (): SourceFile[] =>
  collect(SRC_ROOT, ['.tsx', '.ts']).filter((file) => !/\.test\.tsx?$/.test(file.path))

export const readTokensCss = (): string => readFileSync(TOKENS_CSS_PATH, 'utf8')

/** Nomes de todas as custom properties `--vp-*` declaradas em tokens.css. */
export function declaredTokenNames(): Set<string> {
  const declarations = readTokensCss().matchAll(/^\s*(--vp-[a-z0-9-]+)\s*:/gm)
  return new Set(Array.from(declarations, (match) => match[1] as string))
}

/** Valor bruto de uma custom property declarada em tokens.css. */
export function tokenValue(name: string): string | undefined {
  const match = readTokensCss().match(new RegExp(`^\\s*${name}\\s*:\\s*([^;]+);`, 'm'))
  return match?.[1]?.trim()
}

/** Remove comentários CSS para que exemplos em comentário não gerem falso positivo. */
export function stripCssComments(content: string): string {
  return content.replace(/\/\*[\s\S]*?\*\//g, '')
}
