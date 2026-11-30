import { Collection } from '@/components/Collection'
import { Export } from '@/components/Export'
import { FieldPanorama } from '@/components/FieldPanorama'
import { Journey } from '@/components/Journey'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { BoxSymbols } from '@/components/icons/BoxSymbols'

export default function Page() {
  return (
    <>
      <BoxSymbols />
      <a className="skip" href="#coleccion">
        Saltar a la colección
      </a>
      <SiteHeader />
      <main>
        <Journey />
        <Collection />
        <FieldPanorama />
        <Export />
      </main>
      <SiteFooter />
    </>
  )
}
