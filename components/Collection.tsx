import { SpecimenCarousel } from './SpecimenCarousel'

export function Collection() {
  return (
    <section
      className="collection section-pad"
      id="coleccion"
      data-theme="light"
      aria-labelledby="collection-title"
    >
      <div className="shell">
        <div className="section-intro">
          <p className="eyebrow">
            <i /> Colección de exportación
          </p>
          <h2 id="collection-title">
            Flores <em>y follajes</em>
          </h2>
        </div>
        <SpecimenCarousel />
      </div>
    </section>
  )
}
