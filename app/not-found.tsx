import Link from 'next/link'

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: '100svh',
        display: 'grid',
        placeItems: 'center',
        padding: '2rem',
        color: '#f8f3e7',
        background: '#0b2119',
        textAlign: 'center',
      }}
    >
      <div>
        <p
          style={{
            fontSize: '.68rem',
            fontWeight: 600,
            letterSpacing: '.18em',
            textTransform: 'uppercase',
            color: '#e5c589',
            margin: 0,
          }}
        >
          AVS Blooms
        </p>
        <h1
          style={{
            fontFamily:
              "'Baskerville', 'Baskerville Old Face', 'Palatino Linotype', Georgia, serif",
            fontWeight: 400,
            fontSize: 'clamp(2.6rem, 7vw, 5rem)',
            lineHeight: 1,
            margin: '.3em 0 .5em',
          }}
        >
          Página no encontrada
        </h1>
        <p style={{ color: '#e8decb', margin: '0 0 1.5rem' }}>
          La dirección que buscas no existe o cambió de lugar.
        </p>
        <Link
          href="/"
          style={{
            display: 'inline-block',
            border: '1px solid #e5c589',
            padding: '.7rem 1.15rem',
            color: '#e5c589',
            fontSize: '.68rem',
            fontWeight: 600,
            letterSpacing: '.18em',
            textTransform: 'uppercase',
          }}
        >
          Volver al inicio
        </Link>
      </div>
    </main>
  )
}
