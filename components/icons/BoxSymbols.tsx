export function BoxSymbols() {
  return (
    <svg
      className="visual-defs"
      aria-hidden="true"
      width="0"
      height="0"
      focusable="false"
    >
      <defs>
        <symbol id="caja-seleccion" viewBox="0 0 160 108">
          <path d="M23 65 56 50l80 12-31 18-82-15v17l82 16 31-19V62M105 80v18m-65-22 14 3" />
          <path d="M70 64c-2-18 1-31 9-44m-8 39C61 58 53 51 53 44c9 0 15 6 18 15m2-9c9-6 18-7 24-3-5 9-15 10-24 3m2-24q-15-8-6-16 6-5 11 2 9-7 14 1 5 10-15 17" />
        </symbol>
        <symbol id="caja-embalaje" viewBox="0 0 160 108">
          <path d="M19 48l42-26 80 13-38 27-84-14v28l84 17 38-28V35m-38 27v31M39 61l18 4m57-2 12-9" />
          <path d="m48 30 84 14m-14 10-82-14m82 14v28" className="box-accent" />
          <path d="M64 69c-2-9 8-11 12-4 4-6 14-1 11 5-2 5-11 9-11 9s-10-6-12-10Z" />
        </symbol>
        <symbol id="caja-destino" viewBox="0 0 160 108">
          <path d="M13 65l28-17 56 9-26 19-58-11v18l58 11 26-19V57M71 76v18M24 74l12 2" />
          <path d="M98 76c20-2 40-10 39-27m-2-19c-2-3-7-10-7-15a9 9 0 0 1 18 0c0 5-6 13-9 17Z" className="box-accent" />
          <circle cx="137" cy="15" r="2" />
          <path d="M49 39c4-10 13-18 30-20 11-1 20 1 27 5" strokeDasharray="3 6" />
        </symbol>
      </defs>
    </svg>
  )
}
