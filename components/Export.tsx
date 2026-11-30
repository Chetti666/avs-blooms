import { asset } from '@/lib/asset'
import { dispatchKeys, dispatchSources, routeSteps } from '@/lib/route'
import { DispatchIcon } from './icons/DispatchIcon'

export function Export() {
  return (
    <section
      className="export section-pad"
      id="exportacion"
      data-theme="dark"
      aria-labelledby="export-title"
    >
      <div className="shell export-grid">
        <div className="export-heading" data-parallax="84">
          <p className="eyebrow">
            <i /> Exportación
          </p>
          <h2 id="export-title">
            Del campo
            <br />
            <em>a su destino.</em>
          </h2>
          <p className="export-description">
            Flores y follajes chilenos para el mercado internacional.
          </p>
        </div>
        <figure className="export-figure" data-parallax="-77">
          <div className="photo export-photo">
            <img
              src={asset('assets/embalaje.webp')}
              alt="Concepto de embalaje AVS Blooms con cajas kraft y detalles en verde bosque"
              loading="lazy"
              width={1500}
              height={633}
              data-photo
            />
          </div>
          <figcaption>Propuesta de embalaje para exportación</figcaption>
        </figure>
      </div>
      <div className="shell export-route" data-route>
        <h3 data-parallax="45">El viaje de la flor</h3>
        <ol className="route-steps">
          {routeSteps.map((step) => (
            <li key={step.id} data-parallax={step.parallax}>
              <svg className="box-icon" aria-hidden="true" viewBox="0 0 160 108">
                <use href={step.icon} />
              </svg>
              <h4>{step.title}</h4>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <section className="dispatch" aria-labelledby="dispatch-title">
          <h4 id="dispatch-title">Claves del despacho</h4>
          <dl className="dispatch-grid">
            {dispatchKeys.map((key) => (
              <div key={key.id}>
                <DispatchIcon kind={key.id} />
                <dt>{key.title}</dt>
                <dd>{key.detail}</dd>
              </div>
            ))}
          </dl>
          <p className="dispatch-sources">
            Referencias técnicas{' '}
            {dispatchSources.map((source, number) => (
              <span key={source.href}>
                {number > 0 && ' · '}
                <a href={source.href}>{source.label}</a>
              </span>
            ))}
          </p>
        </section>
      </div>
    </section>
  )
}
