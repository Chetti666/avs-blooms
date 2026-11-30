import type { ReactNode } from 'react'

export type RouteStep = {
  id: string
  title: string
  text: string
  icon: string
  parallax: number
}

export const routeSteps: RouteStep[] = [
  {
    id: 'seleccion',
    title: 'Selección',
    text: 'Flores y follajes del campo.',
    icon: '#caja-seleccion',
    parallax: 52,
  },
  {
    id: 'embalaje',
    title: 'Embalaje',
    text: 'Preparación para el traslado.',
    icon: '#caja-embalaje',
    parallax: 78,
  },
  {
    id: 'destino',
    title: 'Destino',
    text: 'De Chile al mercado internacional.',
    icon: '#caja-destino',
    parallax: 108,
  },
]

export type DispatchKey = {
  id: 'desplazamiento' | 'refrigeracion' | 'tiempo' | 'temporada'
  title: string
  detail: ReactNode
}

export const dispatchKeys: DispatchKey[] = [
  {
    id: 'desplazamiento',
    title: 'Desplazamiento',
    detail:
      'El aéreo reduce el tránsito. El marítimo refrigerado se evalúa por especie, madurez y duración de la ruta.',
  },
  {
    id: 'refrigeracion',
    title: 'Refrigeración',
    detail: (
      <>
        Preenfriar cuando corresponda y registrar la temperatura. Como
        referencia, el girasol admite almacenamiento a{' '}
        <strong>0–1 °C</strong>. Validar el rango para cada especie.
      </>
    ),
  },
  {
    id: 'tiempo',
    title: 'Tiempo puerta a puerta',
    detail:
      'Contar desde el corte hasta la recepción. Incluir embalaje, inspección, conexiones y entrega, además del vuelo o la navegación.',
  },
  {
    id: 'temporada',
    title: 'Temporada austral',
    detail: (
      <>
        Primavera y comienzos del verano. En Chile, la cosecha de peonías puede
        abarcar <strong>octubre–enero</strong>, según la zona y el cultivar.
      </>
    ),
  },
]

export type DispatchSource = { label: string; href: string }

export const dispatchSources: DispatchSource[] = [
  { label: 'IATA', href: 'https://www.iata.org/en/programs/cargo/perishables' },
  {
    label: 'UC Davis',
    href: 'https://postharvest.ucdavis.edu/produce-facts-sheets/sunflower',
  },
  {
    label: 'Estudio chileno de hortensias',
    href: 'https://revistaschilenas.uchile.cl/handle/2250/57583',
  },
  {
    label: 'FIA',
    href: 'https://bibliotecadigital.ciren.cl/items/d84f4f47-a10b-4123-b269-c9040f4299ea',
  },
  {
    label: 'SAG',
    href: 'https://www.sag.gob.cl/ambitos-de-accion/aspectos-basicos-para-exportar-productos-agricolas',
  },
]
