import type { ReactNode } from 'react'
import { Badge, Button, Card, Divider, Heading, Input, Seat, Stack, StepMarker, Text } from '@ds'
import styles from './DesignSystemShowcase.module.css'

/**
 * Vitrine do design system.
 *
 * NÃO é uma tela do produto. Existe para (1) provar visualmente que os tokens
 * do Figma foram aplicados e (2) servir de referência a quem for construir as
 * telas depois. Deve ser removida — ou movida para o Storybook — quando a
 * navegação real entrar. Ver docs/NEXT-STEPS.md.
 */

const SWATCHES: Array<{ name: string; token: string; onDark?: boolean }> = [
  { name: 'primary', token: '--vp-color-primary', onDark: true },
  { name: 'primary-hover', token: '--vp-color-primary-hover', onDark: true },
  { name: 'primary-soft', token: '--vp-color-primary-soft' },
  { name: 'ink', token: '--vp-color-ink', onDark: true },
  { name: 'ink-muted', token: '--vp-color-ink-muted', onDark: true },
  { name: 'ink-subtle', token: '--vp-color-ink-subtle', onDark: true },
  { name: 'surface', token: '--vp-color-surface' },
  { name: 'surface-muted', token: '--vp-color-surface-muted' },
  { name: 'surface-sunken', token: '--vp-color-surface-sunken' },
  { name: 'border', token: '--vp-color-border' },
  { name: 'success', token: '--vp-color-success', onDark: true },
  { name: 'danger', token: '--vp-color-danger', onDark: true },
  { name: 'warning', token: '--vp-color-warning', onDark: true },
]

const SPACES = ['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'] as const

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.section}>
      <Heading level={2} size="titleSm">
        {title}
      </Heading>
      <Divider />
      {children}
    </section>
  )
}

export function DesignSystemShowcase() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Heading level={1} size="displaySm" tone="brand" className={styles.wordmark}>
          ViaPass
        </Heading>
        <Text variant="bodySm">Design System — extraído do Figma «visão do cliente»</Text>
      </header>

      <main className={styles.main}>
        <Section title="Cor">
          <div className={styles.swatchGrid}>
            {SWATCHES.map((swatch) => (
              <div key={swatch.token} className={styles.swatch}>
                <div
                  className={styles.swatchChip}
                  style={{ backgroundColor: `var(${swatch.token})` }}
                />
                <Text variant="caption" weight="semibold" tone="strong">
                  {swatch.name}
                </Text>
                <Text variant="caption" tone="subtle">
                  {swatch.token}
                </Text>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Tipografia">
          <Stack gap="sm">
            <Heading level={3} size="display">
              Display 48/56 — Inter
            </Heading>
            <Heading level={3} size="displaySm">
              Display sm 32/40 — Inter
            </Heading>
            <Heading level={3} size="title">
              Title 24/32 — Inter
            </Heading>
            <Text variant="body">Body 16/24 — Source Sans 3, o corpo de texto padrão.</Text>
            <Text variant="bodySm">Body sm 14/20 — labels, metadados, rodapé.</Text>
            <Text variant="caption" uppercase>
              Caption 12/16 em caixa alta
            </Text>
          </Stack>
        </Section>

        <Section title="Espaçamento">
          <Stack gap="xs">
            {SPACES.map((token) => (
              <Stack key={token} direction="row" gap="sm" align="center">
                <Text variant="caption" tone="subtle" className={styles.spaceLabel}>
                  {token}
                </Text>
                <div className={styles.spaceBar} style={{ width: `var(--vp-space-${token})` }} />
              </Stack>
            ))}
          </Stack>
        </Section>

        <Section title="Botões">
          <Stack gap="md">
            <Stack direction="row" gap="sm" align="center" wrap>
              <Button variant="primary">Comprar ingressos</Button>
              <Button variant="secondary">Ver detalhes</Button>
              <Button variant="ghost">Ver todas</Button>
              <Button variant="danger">Cancelar reserva</Button>
            </Stack>
            <Stack direction="row" gap="sm" align="center" wrap>
              <Button size="sm">Pequeno</Button>
              <Button size="md">Médio</Button>
              <Button size="lg">Grande</Button>
              <Button shape="pill">Filtros</Button>
              <Button loading>Processando</Button>
              <Button disabled>Indisponível</Button>
            </Stack>
          </Stack>
        </Section>

        <Section title="Formulário">
          <Stack gap="md" className={styles.formGrid}>
            <Input label="Nome completo" placeholder="Nome Sobrenome" required />
            <Input
              label="E-mail"
              type="email"
              placeholder="exemplo@email.com.br"
              hint="Os ingressos serão enviados para este endereço."
              required
            />
            <Input
              label="Número do cartão"
              placeholder="0000 0000 0000 0000"
              error="Número de cartão inválido."
            />
            <Input label="CVV" placeholder="123" disabled />
          </Stack>
        </Section>

        <Section title="Etiquetas e etapas">
          <Stack direction="row" gap="sm" align="center" wrap>
            <Badge tone="primary">Acesso VIP</Badge>
            <Badge tone="neutral">Novo</Badge>
            <Badge tone="success">Válido</Badge>
            <Badge tone="danger">Já utilizado</Badge>
            <Badge tone="warning">Evento errado</Badge>
            <Divider orientation="vertical" />
            <StepMarker step={1} state="complete" label="Recebimento do ingresso" />
            <StepMarker step={2} state="active" label="Proteção para imprevistos" />
            <StepMarker step={3} state="idle" label="Pagamento" />
          </Stack>
        </Section>

        <Section title="Cards">
          <Stack direction="row" gap="md" wrap>
            <Card variant="elevated" className={styles.demoCard}>
              <Stack gap="2xs">
                <Text variant="titleSm" weight="bold" tone="strong">
                  Elevated
                </Text>
                <Text variant="bodySm">Card de evento na home: borda + sombra suave.</Text>
              </Stack>
            </Card>
            <Card variant="outlined" className={styles.demoCard}>
              <Stack gap="2xs">
                <Text variant="titleSm" weight="bold" tone="strong">
                  Outlined
                </Text>
                <Text variant="bodySm">Painel do checkout: só contorno.</Text>
              </Stack>
            </Card>
            <Card variant="flat" className={styles.demoCard}>
              <Stack gap="2xs">
                <Text variant="titleSm" weight="bold" tone="strong">
                  Flat
                </Text>
                <Text variant="bodySm">Bloco de resumo, sem contorno.</Text>
              </Stack>
            </Card>
          </Stack>
        </Section>

        <Section title="Assentos">
          <Stack gap="sm">
            <Stack direction="row" gap="2xs" align="center">
              <Seat state="available" row="A" number={1} />
              <Seat state="available" row="A" number={2} />
              <Seat state="selected" row="A" number={3} />
              <Seat state="selected" row="A" number={4} />
              <Seat state="occupied" row="A" number={5} />
              <Seat state="vip" row="A" number={6} />
            </Stack>
            <Stack direction="row" gap="md" wrap>
              <Text variant="caption" uppercase tone="subtle">
                Disponível
              </Text>
              <Text variant="caption" uppercase tone="subtle">
                Selecionado
              </Text>
              <Text variant="caption" uppercase tone="subtle">
                Ocupado
              </Text>
              <Text variant="caption" uppercase tone="subtle">
                VIP
              </Text>
            </Stack>
          </Stack>
        </Section>
      </main>

      <footer className={styles.footer}>
        <Text variant="bodySm" tone="subtle">
          © 2026 ViaPass · vitrine temporária do design system
        </Text>
      </footer>
    </div>
  )
}
