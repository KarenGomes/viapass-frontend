/**
 * Espelho tipado dos design tokens.
 *
 * IMPORTANTE: este arquivo NÃO duplica valores. Ele expõe apenas as referências
 * `var(--vp-*)` para uso em estilos inline, em bibliotecas de gráfico/canvas e
 * em props de componente. A fonte de verdade dos VALORES é `tokens.css`.
 *
 * Motivo: valor duplicado em dois lugares é valor que diverge. O teste de
 * contrato (`tokens.contract.test.ts`) garante que toda chave aqui exista lá.
 */

export const color = {
  primary: 'var(--vp-color-primary)',
  primaryHover: 'var(--vp-color-primary-hover)',
  primaryActive: 'var(--vp-color-primary-active)',
  primarySoft: 'var(--vp-color-primary-soft)',
  primaryContrast: 'var(--vp-color-primary-contrast)',

  ink: 'var(--vp-color-ink)',
  inkMuted: 'var(--vp-color-ink-muted)',
  inkSubtle: 'var(--vp-color-ink-subtle)',
  inkOnDark: 'var(--vp-color-ink-on-dark)',
  inkInverse: 'var(--vp-color-ink-inverse)',

  surface: 'var(--vp-color-surface)',
  surfaceMuted: 'var(--vp-color-surface-muted)',
  surfaceSunken: 'var(--vp-color-surface-sunken)',
  border: 'var(--vp-color-border)',
  borderSubtle: 'var(--vp-color-border-subtle)',
  borderStrong: 'var(--vp-color-border-strong)',

  success: 'var(--vp-color-success)',
  successSoft: 'var(--vp-color-success-soft)',
  danger: 'var(--vp-color-danger)',
  dangerSoft: 'var(--vp-color-danger-soft)',
  warning: 'var(--vp-color-warning)',
  warningSoft: 'var(--vp-color-warning-soft)',
  info: 'var(--vp-color-info)',
  infoSoft: 'var(--vp-color-info-soft)',

  overlay: 'var(--vp-color-overlay)',
  overlayStrong: 'var(--vp-color-overlay-strong)',
  overlayGlass: 'var(--vp-color-overlay-glass)',
} as const

export const font = {
  display: 'var(--vp-font-display)',
  body: 'var(--vp-font-body)',
} as const

/**
 * Pares tamanho/entrelinha. Sempre aplicados juntos — usar um sem o outro
 * quebra o ritmo vertical definido no Figma.
 */
export const textStyle = {
  caption: { size: 'var(--vp-font-size-caption)', lineHeight: 'var(--vp-line-height-caption)' },
  bodySm: { size: 'var(--vp-font-size-body-sm)', lineHeight: 'var(--vp-line-height-body-sm)' },
  body: { size: 'var(--vp-font-size-body)', lineHeight: 'var(--vp-line-height-body)' },
  titleSm: { size: 'var(--vp-font-size-title-sm)', lineHeight: 'var(--vp-line-height-title-sm)' },
  title: { size: 'var(--vp-font-size-title)', lineHeight: 'var(--vp-line-height-title)' },
  displaySm: {
    size: 'var(--vp-font-size-display-sm)',
    lineHeight: 'var(--vp-line-height-display-sm)',
  },
  display: { size: 'var(--vp-font-size-display)', lineHeight: 'var(--vp-line-height-display)' },
} as const

export const fontWeight = {
  regular: 'var(--vp-font-weight-regular)',
  semibold: 'var(--vp-font-weight-semibold)',
  bold: 'var(--vp-font-weight-bold)',
} as const

export const tracking = {
  tight: 'var(--vp-tracking-tight)',
  normal: 'var(--vp-tracking-normal)',
  wide: 'var(--vp-tracking-wide)',
  caps: 'var(--vp-tracking-caps)',
} as const

export const space = {
  '2xs': 'var(--vp-space-2xs)',
  xs: 'var(--vp-space-xs)',
  sm: 'var(--vp-space-sm)',
  md: 'var(--vp-space-md)',
  lg: 'var(--vp-space-lg)',
  xl: 'var(--vp-space-xl)',
  '2xl': 'var(--vp-space-2xl)',
  '3xl': 'var(--vp-space-3xl)',
  '4xl': 'var(--vp-space-4xl)',
} as const

export const radius = {
  sm: 'var(--vp-radius-sm)',
  md: 'var(--vp-radius-md)',
  lg: 'var(--vp-radius-lg)',
  pill: 'var(--vp-radius-pill)',
} as const

export const shadow = {
  xs: 'var(--vp-shadow-xs)',
  sm: 'var(--vp-shadow-sm)',
  md: 'var(--vp-shadow-md)',
  lg: 'var(--vp-shadow-lg)',
  xl: 'var(--vp-shadow-xl)',
  primary: 'var(--vp-shadow-primary)',
} as const

export const layout = {
  maxWidth: 'var(--vp-layout-max-width)',
  gutter: 'var(--vp-layout-gutter)',
  gutterMobile: 'var(--vp-layout-gutter-mobile)',
  headerHeight: 'var(--vp-header-height)',
  controlHeightSm: 'var(--vp-control-height-sm)',
  controlHeightMd: 'var(--vp-control-height-md)',
  controlHeightLg: 'var(--vp-control-height-lg)',
} as const

export const motion = {
  durationFast: 'var(--vp-duration-fast)',
  durationNormal: 'var(--vp-duration-normal)',
  durationSlow: 'var(--vp-duration-slow)',
  durationSpin: 'var(--vp-duration-spin)',
  easeStandard: 'var(--vp-ease-standard)',
  easeEmphasized: 'var(--vp-ease-emphasized)',
} as const

export const focus = {
  ring: 'var(--vp-focus-ring)',
  ringColor: 'var(--vp-focus-ring-color)',
  ringWidth: 'var(--vp-focus-ring-width)',
} as const

export const zIndex = {
  base: 'var(--vp-z-base)',
  dropdown: 'var(--vp-z-dropdown)',
  sticky: 'var(--vp-z-sticky)',
  overlay: 'var(--vp-z-overlay)',
  modal: 'var(--vp-z-modal)',
  toast: 'var(--vp-z-toast)',
} as const

/**
 * Breakpoints não são CSS custom properties porque media queries não aceitam
 * `var()`. Ficam aqui e em `styles/breakpoints.css` como `@custom-media`
 * documentado — qualquer media query no projeto usa exatamente estes valores.
 */
export const breakpoint = {
  sm: 480,
  md: 768,
  lg: 1024,
  xl: 1280,
} as const

export const tokens = {
  color,
  font,
  textStyle,
  fontWeight,
  tracking,
  space,
  radius,
  shadow,
  layout,
  motion,
  focus,
  zIndex,
  breakpoint,
} as const

export type ColorToken = keyof typeof color
export type SpaceToken = keyof typeof space
export type RadiusToken = keyof typeof radius
export type ShadowToken = keyof typeof shadow
export type TextStyleToken = keyof typeof textStyle
export type FontWeightToken = keyof typeof fontWeight
export type TrackingToken = keyof typeof tracking
export type BreakpointToken = keyof typeof breakpoint
