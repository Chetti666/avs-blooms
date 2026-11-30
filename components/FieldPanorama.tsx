import { asset } from '@/lib/asset'

export function FieldPanorama() {
  return (
    <div
      className="field-panorama"
      data-theme="dark"
      aria-hidden="true"
      data-panorama
    >
      <div className="field-panorama-inner" data-parallax="-90">
        <img
          src={asset('assets/campo.webp')}
          alt=""
          loading="lazy"
          width={1600}
          height={1200}
          data-photo
        />
      </div>
      <div className="panorama-veil" />
      <div className="panorama-frame" data-parallax="95" />
    </div>
  )
}
