import { useEffect, useState } from 'react'
import { Button, Divider, Icon, Input, Modal, Text } from '@ds'
import { resolveAssetUrl, type EventDetail } from '@/shared/api'
import type { EventFormPayload, SeatMapSectionInput } from '@/shared/api'
import styles from './EventFormModal.module.css'

interface EventFormModalProps {
  isOpen: boolean
  /** Preenchido = edição; ausente = criação. */
  event?: EventDetail | null
  isSubmitting: boolean
  error: string | null
  onClose: () => void
  onSubmit: (payload: EventFormPayload) => void
}

interface FormState {
  name: string
  description: string
  imageUrl: string
  eventDate: string
  eventTime: string
  venueName: string
  venueAddress: string
  venueCity: string
  venueState: string
  seatType: 'mapped' | 'general_admission'
  totalCapacity: string
  price: string
  sections: SeatMapSectionInput[]
}

const EMPTY_SECTION: SeatMapSectionInput = {
  name: '',
  price: 0,
  rows: [{ label: 'A', seats: 10 }],
}

function initialState(event?: EventDetail | null): FormState {
  return {
    name: event?.name ?? '',
    description: event?.description ?? '',
    imageUrl: event?.images?.[0]?.url ?? '',
    eventDate: event?.eventDate ?? '',
    eventTime: event?.eventTime?.slice(0, 5) ?? '',
    venueName: event?.venue?.name ?? '',
    venueAddress: event?.venue?.addressLine1 ?? '',
    venueCity: event?.venue?.city ?? '',
    venueState: event?.venue?.stateCode ?? '',
    seatType: event?.seatType ?? 'mapped',
    totalCapacity: event?.totalCapacity ? String(event.totalCapacity) : '',
    price: event?.priceRange?.min ? String(event.priceRange.min) : '',
    sections: [{ ...EMPTY_SECTION }],
  }
}

/**
 * Formulário de evento, em modal.
 *
 * Criação e edição compartilham o mesmo componente porque os campos são os
 * mesmos — o que muda é o que pode ser alterado. Depois de publicado,
 * capacidade, preço e mapa de assentos ficam travados: o pool de ingressos já
 * existe e pode ter vendas, então mexer no layout deixaria os ingressos
 * emitidos discordando do mapa. O back-end recusa; aqui a interface nem
 * oferece, para o erro não chegar como surpresa.
 */
export function EventFormModal({
  isOpen,
  event,
  isSubmitting,
  error,
  onClose,
  onSubmit,
}: EventFormModalProps) {
  const isEditing = Boolean(event)
  const isPublished = Boolean(event && event.status !== 'draft')

  const [form, setForm] = useState<FormState>(() => initialState(event))
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  // Reabrir o modal para outro evento precisa recarregar os campos; sem isto,
  // o estado do evento anterior ficaria na tela.
  useEffect(() => {
    if (isOpen) {
      setForm(initialState(event))
      setErrors({})
    }
  }, [isOpen, event])

  const update =
    (field: keyof FormState) =>
    (input: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      setForm((current) => ({ ...current, [field]: input.target.value }))
      setErrors((current) => ({ ...current, [field]: undefined }))
    }

  const updateSection = (index: number, patch: Partial<SeatMapSectionInput>) => {
    setForm((current) => ({
      ...current,
      sections: current.sections.map((section, position) =>
        position === index ? { ...section, ...patch } : section,
      ),
    }))
  }

  const handleSubmit = (submitEvent: React.FormEvent) => {
    submitEvent.preventDefault()

    const found = validate(form, { requireLayout: !isPublished })

    if (Object.keys(found).length > 0) {
      setErrors(found)
      return
    }

    onSubmit(toPayload(form, { includeLayout: !isPublished }))
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    setUploadError(null)

    try {
      const { uploadEventImage } = await import('@/shared/api')
      const { url } = await uploadEventImage(file)
      setForm((current) => ({ ...current, imageUrl: url }))
    } catch (err: any) {
      setUploadError(err?.msg || 'Falha ao realizar upload da imagem.')
    } finally {
      setIsUploading(false)
    }
  }

  const totalSeats = form.sections.reduce(
    (total, section) => total + section.rows.reduce((sum, row) => sum + Number(row.seats || 0), 0),
    0,
  )

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Editar evento' : 'Criar evento'}
      size="lg"
    >
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <Input
          label="Nome do evento"
          placeholder="Gala na Ópera"
          required
          value={form.name}
          onChange={update('name')}
          error={errors.name}
        />

        <div className={styles.field}>
          <label className={styles.label}>Capa do evento</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            disabled={isUploading}
            className={styles.fileInput}
          />
          {isUploading && (
            <Text variant="caption" tone="subtle">Fazendo upload...</Text>
          )}
          {uploadError && (
            <Text variant="caption" tone="danger">{uploadError}</Text>
          )}
          {form.imageUrl && (
            <div className={styles.imagePreview}>
              {/* Só a exibição resolve o host: o que vai no payload continua
                  sendo o caminho relativo que o back-end devolveu. */}
              <img src={resolveAssetUrl(form.imageUrl)} alt="Capa" />
              <button 
                type="button" 
                className={styles.removeImage}
                onClick={() => setForm((c) => ({ ...c, imageUrl: '' }))}
              >
                Remover
              </button>
            </div>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="event-description" className={styles.label}>
            Descrição
          </label>
          <textarea
            id="event-description"
            className={styles.textarea}
            rows={3}
            placeholder="O que o público vai encontrar neste evento"
            value={form.description}
            onChange={update('description')}
          />
        </div>

        <div className={styles.pair}>
          <Input
            label="Data"
            type="date"
            required
            value={form.eventDate}
            onChange={update('eventDate')}
            error={errors.eventDate}
          />
          <Input
            label="Horário"
            type="time"
            value={form.eventTime}
            onChange={update('eventTime')}
            hint="Em branco significa a definir"
          />
        </div>

        <Divider />
        <Text variant="bodySm" weight="bold" tone="strong">
          Local
        </Text>

        <Input
          label="Nome do local"
          placeholder="Teatro Municipal"
          required
          value={form.venueName}
          onChange={update('venueName')}
          error={errors.venueName}
        />

        <Input
          label="Endereço"
          placeholder="Praça Ramos de Azevedo, s/n"
          value={form.venueAddress}
          onChange={update('venueAddress')}
        />

        <div className={styles.pair}>
          <Input
            label="Cidade"
            placeholder="São Paulo"
            value={form.venueCity}
            onChange={update('venueCity')}
          />
          <Input
            label="UF"
            placeholder="SP"
            maxLength={2}
            value={form.venueState}
            onChange={update('venueState')}
          />
        </div>

        {isPublished ? (
          <Text variant="bodySm" tone="subtle" className={styles.locked}>
            <Icon name="alert" size="sm" /> Capacidade, preço e mapa de assentos não podem mudar
            depois da publicação — já existem ingressos emitidos.
          </Text>
        ) : (
          <>
            <Divider />
            <Text variant="bodySm" weight="bold" tone="strong">
              Ingressos
            </Text>

            <div className={styles.field}>
              <label htmlFor="seat-type" className={styles.label}>
                Tipo de lugar
              </label>
              <select
                id="seat-type"
                className={styles.select}
                value={form.seatType}
                onChange={update('seatType')}
                disabled={isEditing}
              >
                <option value="mapped">Mapa de assentos</option>
                <option value="general_admission">Pista (por quantidade)</option>
              </select>
              {isEditing && (
                <Text variant="caption" tone="subtle">
                  O tipo de lugar é definido na criação.
                </Text>
              )}
            </div>

            {form.seatType === 'general_admission' ? (
              <div className={styles.pair}>
                <Input
                  label="Capacidade total"
                  type="number"
                  min={1}
                  required
                  value={form.totalCapacity}
                  onChange={update('totalCapacity')}
                  error={errors.totalCapacity}
                />
                <Input
                  label="Preço do ingresso"
                  type="number"
                  min={0}
                  step="0.01"
                  required
                  value={form.price}
                  onChange={update('price')}
                  error={errors.price}
                />
              </div>
            ) : (
              <div className={styles.sections}>
                {form.sections.map((section, index) => (
                  <fieldset key={index} className={styles.section}>
                    <legend className={styles.legend}>Setor {index + 1}</legend>

                    <div className={styles.pair}>
                      <Input
                        label="Nome do setor"
                        placeholder="Plateia A"
                        required
                        value={section.name}
                        onChange={(input) => updateSection(index, { name: input.target.value })}
                      />
                      <Input
                        label="Preço"
                        type="number"
                        min={0}
                        step="0.01"
                        required
                        value={section.price || ''}
                        onChange={(input) =>
                          updateSection(index, { price: Number(input.target.value) })
                        }
                      />
                    </div>

                    <div className={styles.pair}>
                      <Input
                        label="Fileiras"
                        type="number"
                        min={1}
                        value={String(section.rows.length)}
                        onChange={(input) =>
                          updateSection(index, {
                            rows: buildRows(
                              Number(input.target.value),
                              section.rows[0]?.seats ?? 10,
                            ),
                          })
                        }
                      />
                      <Input
                        label="Assentos por fileira"
                        type="number"
                        min={1}
                        value={String(section.rows[0]?.seats ?? 10)}
                        onChange={(input) =>
                          updateSection(index, {
                            rows: buildRows(section.rows.length, Number(input.target.value)),
                          })
                        }
                      />
                    </div>

                    {form.sections.length > 1 && (
                      <button
                        type="button"
                        className={styles.removeSection}
                        onClick={() =>
                          setForm((current) => ({
                            ...current,
                            sections: current.sections.filter((_, position) => position !== index),
                          }))
                        }
                      >
                        Remover setor
                      </button>
                    )}
                  </fieldset>
                ))}

                <button
                  type="button"
                  className={styles.addSection}
                  onClick={() =>
                    setForm((current) => ({
                      ...current,
                      sections: [...current.sections, { ...EMPTY_SECTION, rows: [{ label: 'A', seats: 10 }] }],
                    }))
                  }
                >
                  <Icon name="plus" size="sm" /> Adicionar setor
                </button>

                <Text variant="bodySm" tone="default">
                  Capacidade total: <strong>{totalSeats}</strong> lugares
                </Text>
              </div>
            )}

            {errors.sections && (
              <Text variant="bodySm" tone="danger" weight="semibold">
                {errors.sections}
              </Text>
            )}
          </>
        )}

        {error && (
          <Text variant="bodySm" tone="danger" weight="semibold" role="alert">
            {error}
          </Text>
        )}

        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" loading={isSubmitting}>
            {isEditing ? 'Salvar alterações' : 'Criar evento'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

/** Gera fileiras A, B, C… com a mesma quantidade de assentos. */
function buildRows(count: number, seats: number): Array<{ label: string; seats: number }> {
  const total = Math.max(1, Math.min(count || 1, 26))

  return Array.from({ length: total }, (_, index) => ({
    label: String.fromCharCode(65 + index),
    seats: Math.max(1, seats || 1),
  }))
}

function validate(
  form: FormState,
  options: { requireLayout: boolean },
): Partial<Record<keyof FormState, string>> {
  const errors: Partial<Record<keyof FormState, string>> = {}

  if (form.name.trim().length < 2) errors.name = 'Informe o nome do evento'
  if (!form.eventDate) errors.eventDate = 'Informe a data'
  if (form.venueName.trim().length < 2) errors.venueName = 'Informe o local'

  if (options.requireLayout) {
    if (form.seatType === 'general_admission') {
      if (!Number(form.totalCapacity)) errors.totalCapacity = 'Informe a capacidade'
      if (form.price === '' || Number(form.price) < 0) errors.price = 'Informe o preço'
    } else {
      const invalid = form.sections.some(
        (section) => section.name.trim() === '' || section.price <= 0,
      )

      if (invalid) errors.sections = 'Cada setor precisa de nome e preço'
    }
  }

  return errors
}

function toPayload(form: FormState, options: { includeLayout: boolean }): EventFormPayload {
  const payload: EventFormPayload = {
    name: form.name.trim(),
    description: form.description.trim() || undefined,
    imageUrl: form.imageUrl || undefined,
    eventDate: form.eventDate,
    eventTime: form.eventTime || undefined,
    venue: {
      name: form.venueName.trim(),
      addressLine1: form.venueAddress.trim() || undefined,
      city: form.venueCity.trim() || undefined,
      stateCode: form.venueState.trim().toUpperCase() || undefined,
      countryCode: 'BR',
    },
    seatType: form.seatType,
  }

  if (!options.includeLayout) return payload

  if (form.seatType === 'general_admission') {
    payload.totalCapacity = Number(form.totalCapacity)
    payload.price = Number(form.price)
  } else {
    payload.seatMapConfig = { sections: form.sections }
  }

  return payload
}
