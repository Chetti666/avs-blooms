import { asset } from '@/lib/asset'

export function SiteFooter() {
  return (
    <footer className="site-footer" data-theme="dark">
      <div className="shell footer-inner">
        <a
          href="#inicio"
          className="brand"
          data-parallax="13"
          aria-label="AVS Blooms, volver al inicio"
        >
          <img src={asset('assets/logo-marfil.png')} alt="" />
        </a>
        <p data-parallax="21">Flores de exportación · Chile</p>
        <a href="#inicio" className="back-top" data-parallax="28">
          Volver arriba <span aria-hidden="true">↑</span>
        </a>
      </div>
    </footer>
  )
}
