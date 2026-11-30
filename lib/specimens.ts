export type SpecimenFact = {
  term: string
  detail: string
}

export type Specimen = {
  name: string
  image: string
  alt: string
  description: string
  facts: SpecimenFact[]
  source: { label: string; href: string }
}

export const specimens: Specimen[] = [
  {
    name: 'Peonías',
    image: 'peonia-3d.webp',
    alt: 'Render 3D de una peonía rosa con tallo y hojas.',
    description:
      'Flores de gran volumen, con pétalos en capas y un tallo de porte recto.',
    facts: [
      {
        term: 'Apertura de corte',
        detail:
          'Para trayectos largos, suele elegirse un botón que ya muestra color y cede suavemente al tacto. Ajustar al cultivar.',
      },
      {
        term: 'Presentación',
        detail:
          'Acordar largo de tallo, calibre del botón y número de tallos por manojo.',
      },
      {
        term: 'Embalaje',
        detail:
          'Proteger los botones de roces y compresión. Acordar con el comprador el acondicionamiento y la cadena de frío.',
      },
    ],
    source: {
      label: 'Kansas State University',
      href: 'https://bookstore.ksre.ksu.edu/pubs/peonies_MF1083.pdf',
    },
  },
  {
    name: 'Proteas',
    image: 'protea-3d.webp',
    alt: 'Render 3D de una protea rosa con brácteas abiertas, tallo y hojas.',
    description:
      'Flores de porte escultórico, con brácteas firmes y un centro prominente.',
    facts: [
      {
        term: 'Apertura de corte',
        detail:
          'Acordar el grado de apertura según la especie y el cultivar. Buscar tallos rectos y brácteas sin manchas.',
      },
      {
        term: 'Revisión del lote',
        detail:
          'Inspeccionar flores y follaje. Vigilar el oscurecimiento de las hojas durante la poscosecha.',
      },
      {
        term: 'Embalaje',
        detail:
          'Dar espacio a cada cabezuela y evitar que se aprieten entre sí.',
      },
    ],
    source: {
      label: 'UC Davis',
      href: 'https://postharvest.ucdavis.edu/produce-facts-sheets/protea',
    },
  },
  {
    name: 'Girasoles',
    image: 'girasol-3d.webp',
    alt: 'Render 3D de un girasol dorado con hojas y tallo de corte.',
    description:
      'Flores de disco central oscuro, pétalos dorados y tallos robustos.',
    facts: [
      {
        term: 'Apertura de corte',
        detail:
          'Buscar flores con los pétalos externos empezando a desplegarse para despachos de mayor recorrido.',
      },
      {
        term: 'Clasificación',
        detail:
          'Agrupar por diámetro de la cabezuela y largo de tallo. Separar unidades con hojas amarillas o marchitas.',
      },
      {
        term: 'Transporte',
        detail:
          'Mantener la cadena de frío. Las cabezuelas pueden curvarse si los tallos viajan en horizontal a temperatura alta.',
      },
    ],
    source: {
      label: 'UC Davis',
      href: 'https://postharvest.ucdavis.edu/produce-facts-sheets/sunflower',
    },
  },
  {
    name: 'Ranúnculos',
    image: 'ranunculo-3d.webp',
    alt: 'Render 3D de un ranúnculo coral con tallo de corte y follaje.',
    description:
      'Flores de pétalos concéntricos y tallos relativamente delgados.',
    facts: [
      {
        term: 'Apertura de corte',
        detail:
          'Seleccionar botones que muestran color y están próximos a abrir. Acordar el punto de corte según el viaje.',
      },
      {
        term: 'Clasificación',
        detail:
          'Agrupar por largo, diámetro y apertura. Apartar tallos dañados o que se doblen con facilidad.',
      },
      {
        term: 'Embalaje',
        detail:
          'Sostener los manojos y dar espacio a los botones para limitar golpes o compresión.',
      },
    ],
    source: {
      label: 'Utah State University',
      href: 'https://digitalcommons.usu.edu/extension_curall/2333/',
    },
  },
  {
    name: 'Hortensias',
    image: 'hortensia-3d.webp',
    alt: 'Render 3D de una hortensia azul con tallo y hojas verdes.',
    description:
      'Tallos con ramilletes redondeados de flores pequeñas y follaje ancho.',
    facts: [
      {
        term: 'Estado de madurez',
        detail:
          'Distinguir el corte fresco del estado clásico o antique. La madurez cambia el comportamiento durante el viaje.',
      },
      {
        term: 'Hidratación',
        detail:
          'Acordar el acondicionamiento y el sistema de hidratación de los tallos. Revisar signos de marchitez antes de embalar.',
      },
      {
        term: 'Embalaje',
        detail:
          'Acordar diámetro y largo de tallo, con espacio suficiente para proteger los ramilletes.',
      },
    ],
    source: {
      label: 'Estudio chileno sobre almacenamiento de hortensias',
      href: 'https://revistaschilenas.uchile.cl/handle/2250/57583',
    },
  },
  {
    name: 'Leucadendros',
    image: 'leucadendro-3d.webp',
    alt: 'Render 3D de un leucadendro con brácteas burdeos y hojas alargadas.',
    description:
      'Ramas ornamentales de hojas alargadas y brácteas que pueden tomar tonos burdeos.',
    facts: [
      {
        term: 'Clasificación',
        detail:
          'Acordar cultivar, color, largo de rama y estado de las brácteas. Seleccionar tallos rectos con follaje uniforme.',
      },
      {
        term: 'Poscosecha',
        detail:
          'Confirmar el manejo de frío con el proveedor según el cultivar y si se comercializa como follaje.',
      },
      {
        term: 'Embalaje',
        detail:
          'Agrupar por tamaño y proteger las puntas y las brácteas de dobleces o presión.',
      },
    ],
    source: {
      label: 'International Protea Association',
      href: 'https://asocan.net/wp-content/uploads/2022/03/2022-IPA-Tenerife-Postharvest-practices-for-Protea-Perfection-lynn.pdf',
    },
  },
  {
    name: 'Ruscus',
    image: 'ruscus-3d.webp',
    alt: 'Render 3D de una rama de ruscus con follaje verde y frutos rojos.',
    description:
      'Follaje ornamental de ramas largas con láminas verdes, firmes y brillantes.',
    facts: [
      {
        term: 'Clasificación',
        detail:
          'Confirmar la especie comercial y acordar largo, densidad y número de ramas por manojo.',
      },
      {
        term: 'Poscosecha',
        detail:
          'Revisar la firmeza y el color. Acordar el tipo de envoltura según la duración del almacenamiento para controlar la pérdida de agua.',
      },
      {
        term: 'Embalaje',
        detail:
          'Sujetar los manojos sin aplastar el follaje. Confirmar con el comprador si la presentación incluye frutos.',
      },
    ],
    source: {
      label: 'Universidad de Milán',
      href: 'https://air.unimi.it/bitstream/2434/1033110/4/1-s2.0-S0925521424000346-main.pdf',
    },
  },
]
