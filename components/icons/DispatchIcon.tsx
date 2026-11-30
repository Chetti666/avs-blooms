import type { DispatchKey } from '@/lib/route'

type DispatchIconProps = {
  kind: DispatchKey['id']
}

export function DispatchIcon({ kind }: DispatchIconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      className="dispatch-icon"
      data-kind={kind}
    >
      {kind === 'desplazamiento' && (
        <>
          <path d="M8 27 39 10 29 39l-6-12-15 0Z" />
          <path d="m23 27 16-17M9 36l6-3M15 42l6-4" />
          <circle cx="37" cy="8" r="2" className="icon-glint" />
        </>
      )}
      {kind === 'refrigeracion' && (
        <>
          <path d="M19 27V11a5 5 0 1 1 10 0v16a9 9 0 1 1-10 0Z" />
          <path d="M24 16v17m-10-7h-4m3-6h-3m24-8h5m-2-3v6" />
          <circle cx="24" cy="34" r="3" className="icon-glint" />
        </>
      )}
      {kind === 'tiempo' && (
        <>
          <circle cx="24" cy="25" r="15" />
          <path d="M24 16v9l6 4M20 5h8m-4 0v5m10 3 4-4" />
          <circle cx="24" cy="25" r="1.7" className="icon-glint" />
        </>
      )}
      {kind === 'temporada' && (
        <>
          <rect x="7" y="11" width="34" height="29" rx="4" />
          <path d="M7 19h34M15 7v8m18-8v8m-18 12h3m5 0h3m5 0h3m-19 6h3m5 0h3" />
          <circle cx="33" cy="33" r="2" className="icon-glint" />
        </>
      )}
    </svg>
  )
}
