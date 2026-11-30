import { asset } from '@/lib/asset'

export function SiteHeader() {
  return (
    <header className="site-header">
      <a className="brand" href="#inicio" aria-label="AVS Blooms, inicio">
        <img className="logo-light" src={asset('assets/logo-marfil.png')} alt="" />
        <img className="logo-dark" src={asset('assets/logo-bosque.png')} alt="" />
      </a>
      <nav aria-label="Principal">
        <a href="#recorrido">El campo</a>
        <a href="#coleccion">Colección</a>
        <a href="#exportacion">Exportación</a>
      </nav>
    </header>
  )
}
