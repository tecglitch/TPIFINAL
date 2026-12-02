import { getLocalDateTime } from '../data/events'

const changeRequestFields = [
  ['title', 'Título'],
  ['category', 'Categoría'],
  ['description', 'Descripción'],
  ['image', 'Imagen'],
  ['start_at', 'Inicio'],
  ['end_at', 'Fin'],
  ['location', 'Lugar'],
  ['city', 'Ciudad'],
  ['organization', 'Organización proponente'],
  ['ticket_type', 'Tipo de entrada'],
  ['price', 'Precio'],
  ['ticket_url', 'Enlace de entradas'],
]

export function DashboardDetails({ item, fields, children, highlightedFields = [] }) {
  return (
    <div className="grid gap-4">
      {highlightedFields.includes('image') && <p className="rounded-box bg-warning/15 p-3 text-sm font-semibold text-warning-content">Imagen modificada por el organizador.</p>}
      {item.image && <img src={item.image} alt={`Imagen de ${item.title}`} loading="lazy" className={`max-h-72 w-full rounded-box bg-base-200 object-contain ${highlightedFields.includes('image') ? 'ring-2 ring-warning' : ''}`} />}
      <p className={`whitespace-pre-wrap break-words rounded-box p-3 text-base leading-relaxed ${highlightedFields.includes('description') ? 'border border-warning/60 bg-warning/15' : ''}`}>{item.description}</p>
      <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
        {fields.filter(([field, value]) => value || highlightedFields.includes(field)).map(([label, value, field]) => (
          <div key={label} className={`min-w-0 rounded-box p-3 ${highlightedFields.includes(field) ? 'border border-warning/60 bg-warning/15' : 'bg-base-200/70'}`}>
            <dt className="font-semibold text-base-content/70">{label}</dt>
            <dd className="mt-1 [overflow-wrap:anywhere]">{value || (highlightedFields.includes(field) ? 'Sin completar' : '')}</dd>
          </div>
        ))}
      </dl>
      {item.reviewNote && <p className="rounded-box bg-warning/15 p-3 text-sm"><strong>Motivo anterior</strong> · {item.reviewNote}</p>}
      {children}
    </div>
  )
}

export function DashboardEventDetails({ event, children, showChangeRequest = false }) {
  const paid = event.ticketType === 'paid'
  const changeRequest = showChangeRequest ? event.changeRequest : null
  const previous = changeRequest?.before
  const current = {
    title: event.title,
    category: event.category,
    description: event.description,
    image: event.image,
    start_at: event.startAt,
    end_at: event.endAt,
    location: event.location,
    city: event.city,
    organization: event.organization,
    ticket_type: event.ticketType,
    price: event.price,
    ticket_url: event.ticketUrl,
  }
  const highlightedFields = previous
    ? changeRequestFields
      .filter(([field]) => {
        if (field === 'start_at' || field === 'end_at') {
          return new Date(previous[field]).getTime() !== new Date(current[field]).getTime()
        }
        return (previous[field] ?? null) !== (current[field] ?? null)
      })
      .map(([field]) => field)
    : []
  const fields = [
    ['Título', event.title, 'title'],
    ['Categoría', event.category, 'category'],
    ['Inicio', event.startAt && getLocalDateTime(event.startAt), 'start_at'],
    ['Fin', event.endAt && getLocalDateTime(event.endAt), 'end_at'],
    ['Inicio anterior', event.previousStartAt && getLocalDateTime(event.previousStartAt)],
    ['Fin anterior', event.previousEndAt && getLocalDateTime(event.previousEndAt)],
    ['Lugar', event.location, 'location'],
    ['Ciudad', event.city, 'city'],
    ['Organización proponente', event.organization, 'organization'],
    ['Correo', event.organizer?.email],
    ['Teléfono', event.organizer?.phone],
    ['Entrada', paid ? 'Paga' : 'Gratuita', 'ticket_type'],
    ['Precio', paid && event.price, 'price'],
    ['Enlace de entradas', event.ticketUrl && <a className="link link-primary" href={event.ticketUrl} target="_blank" rel="noreferrer">Ver enlace de entradas</a>, 'ticket_url'],
  ]

  return (
    <>
      {changeRequest && (
        <section className="mb-4 rounded-box border border-warning/50 bg-warning/10 p-4" aria-label="Ticket de cambios solicitado">
          <h3 className="font-bold">Motivo del pedido de cambios</h3>
          <p className="mt-1 whitespace-pre-wrap break-words text-sm">{changeRequest.note}</p>
        </section>
      )}
      <DashboardDetails item={event} fields={fields} highlightedFields={highlightedFields}>
        {children}
      </DashboardDetails>
    </>
  )
}
