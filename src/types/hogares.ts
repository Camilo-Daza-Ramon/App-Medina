export type SiNo = 'SI' | 'NO' | '';

export type PhotoEvidence = {
  uri: string;
  latitud: string;
  longitud: string;
  capturedAt: string;
};

export function emptyPhoto(): PhotoEvidence {
  return { uri: '', latitud: '', longitud: '', capturedAt: '' };
}

export type FirmanteBlock = {
  nombre: string;
  cedula: string;
  firmaUri: string;
  fotoConCedulaUri: string;
};

export function emptyFirmante(): FirmanteBlock {
  return {
    nombre: '',
    cedula: '',
    firmaUri: '',
    fotoConCedulaUri: '',
  };
}

export type HogaresFormData = {
  // Ficha técnica
  contratista: string;
  profesionalEncargado: string;
  fecha: string;
  actaNumero: string;
  profesionalInterventoria: string;
  interventoria: string;
  veredaComunidad: string;
  departamento: string;
  municipio: string;
  viviendaNumero: string;
  latitud: string;
  longitud: string;

  // Datos del predio
  beneficiarioNombre: string;
  beneficiarioDocumento: string;
  predioDireccion: string;
  telefono: string;
  /** Correo del beneficiario (solo BD/API, no va al PDF). */
  correoElectronico: string;
  /** Segundo teléfono opcional (solo BD/API, no va al PDF). */
  telefono2: string;

  /**
   * Información socioeconómica (solo BD/API, no va al acta PDF).
   */
  viviendaPropia: SiNo;
  /** Multi: HIJOS, CONYUGUE, PADRES, OTRO */
  viveCon: string[];
  viveConOtro: string;
  estadoCivil: string;
  conformacionGrupoFamiliar: string;
  hayNinos: SiNo;
  gradoEscolaridad: string;
  actividadComercial: string;
  referenciaPersonalNombre: string;
  referenciaPersonalTelefono: string;
  trabaja: SiNo;
  /** Foto del recibo público (solo API/BD, no va al PDF). */
  reciboPublicoUri: string;

  // Servicios públicos
  aguaAlcantarillado: SiNo;
  energia: SiNo;
  gas: SiNo;
  telefoniaTvInternet: SiNo;
  aceptaSolucion: SiNo;
  observacionesServicios: string;

  // Ubicación y traslado
  rutaDescripcion: string;
  rutaFotoUri: string;
  referentesGeograficos: {
    rios: SiNo;
    quebradas: SiNo;
    cerros: SiNo;
    otros: SiNo;
    cual: string;
  };
  referentesEdificaciones: {
    estacionesPolicia: SiNo;
    salonesComunales: SiNo;
    iglesias: SiNo;
    colegios: SiNo;
    cual: string;
  };
  tiempoTraslado: string;
  transporteUtilizado: string;

  // Vivienda
  tipoVivienda: string[];
  tipoViviendaOtro: string;
  materialTecho: string[];
  materialTechoOtro: string;
  materialCerramiento: string[];
  materialCerramientoOtro: string;
  observacionesParticulares: string;
  observacionesGenerales: string;

  // Levantamiento
  fluidoElectrico: SiNo;
  tipoAlimentacion: string;
  tipoAlimentacionCual: string;
  espacioMastil: string[];
  espacioMastilObservacion: string;
  presenciaArboles: SiNo;
  arbolesTamano: string;
  arbolesSePuedePodar: SiNo;
  distanciaCasas: string;
  tenderFibra: SiNo;
  accesoVehiculo: SiNo;
  formaAcceder: string;

  // Riesgos
  riesgoInundacion: SiNo;
  cotaInundacion: string;
  planAguasLluvia: SiNo;
  riesgoDeslizamientos: SiNo;
  riesgosPublicos: SiNo;
  riesgosElectricos: SiNo;

  // III. Registro fotográfico interior
  fotoFachadaCerca: PhotoEvidence;
  fotoFachadaPanoramica: PhotoEvidence;
  fotoAccesoVivienda: PhotoEvidence;
  fotoObstaculo: PhotoEvidence;
  fotoCroquisCableado: PhotoEvidence;
  fotoUbicacionMastil: PhotoEvidence;
  fotoTomasCercanasMastil: PhotoEvidence;
  fotoLineaVistaPac: PhotoEvidence;
  fotoTorresLineaVista: PhotoEvidence;
  fotoRouterWifi: PhotoEvidence;
  fotoPanoramicaViviendas: PhotoEvidence;

  // IV. Documento identificación
  docIdentidadFrontal: PhotoEvidence;
  docIdentidadFrontalObs: string;
  docIdentidadPosterior: PhotoEvidence;
  docIdentidadPosteriorObs: string;

  // V. Información importante
  limitacionesTecnicas: SiNo;
  limitacionesTecnicasDesc: string;
  aspectosSeguridad: SiNo;
  aspectosSeguridadDesc: string;

  // VI. Observaciones en sitio
  observacionesEnSitio: string;

  // Firmas y testigos
  tecnico: FirmanteBlock;
  propietario: FirmanteBlock;
  testigo1: FirmanteBlock;
  testigo2: FirmanteBlock;

  // Estado del acta
  actaGenerada: boolean;
  pdfUri: string;
};

export function createEmptyHogaresForm(): HogaresFormData {
  const today = new Date();
  const fecha = today.toISOString().slice(0, 10);

  return {
    contratista: 'Sisteco SAS',
    profesionalEncargado: '',
    fecha,
    actaNumero: '',
    profesionalInterventoria: '',
    interventoria: '',
    veredaComunidad: '',
    departamento: 'Cundinamarca',
    municipio: 'Medina',
    viviendaNumero: '',
    latitud: '',
    longitud: '',

    beneficiarioNombre: '',
    beneficiarioDocumento: '',
    predioDireccion: '',
    telefono: '',
    correoElectronico: '',
    telefono2: '',

    viviendaPropia: '',
    viveCon: [],
    viveConOtro: '',
    estadoCivil: '',
    conformacionGrupoFamiliar: '',
    hayNinos: '',
    gradoEscolaridad: '',
    actividadComercial: '',
    referenciaPersonalNombre: '',
    referenciaPersonalTelefono: '',
    trabaja: '',
    reciboPublicoUri: '',

    aguaAlcantarillado: '',
    energia: '',
    gas: '',
    telefoniaTvInternet: '',
    aceptaSolucion: '',
    observacionesServicios: '',

    rutaDescripcion: '',
    rutaFotoUri: '',
    referentesGeograficos: {
      rios: '',
      quebradas: '',
      cerros: '',
      otros: '',
      cual: '',
    },
    referentesEdificaciones: {
      estacionesPolicia: '',
      salonesComunales: '',
      iglesias: '',
      colegios: '',
      cual: '',
    },
    tiempoTraslado: '',
    transporteUtilizado: '',

    tipoVivienda: [],
    tipoViviendaOtro: '',
    materialTecho: [],
    materialTechoOtro: '',
    materialCerramiento: [],
    materialCerramientoOtro: '',
    observacionesParticulares: '',
    observacionesGenerales: '',

    fluidoElectrico: '',
    tipoAlimentacion: '',
    tipoAlimentacionCual: '',
    espacioMastil: [],
    espacioMastilObservacion: '',
    presenciaArboles: '',
    arbolesTamano: '',
    arbolesSePuedePodar: '',
    distanciaCasas: '',
    tenderFibra: '',
    accesoVehiculo: '',
    formaAcceder: '',

    riesgoInundacion: '',
    cotaInundacion: '',
    planAguasLluvia: '',
    riesgoDeslizamientos: '',
    riesgosPublicos: '',
    riesgosElectricos: '',

    fotoFachadaCerca: emptyPhoto(),
    fotoFachadaPanoramica: emptyPhoto(),
    fotoAccesoVivienda: emptyPhoto(),
    fotoObstaculo: emptyPhoto(),
    fotoCroquisCableado: emptyPhoto(),
    fotoUbicacionMastil: emptyPhoto(),
    fotoTomasCercanasMastil: emptyPhoto(),
    fotoLineaVistaPac: emptyPhoto(),
    fotoTorresLineaVista: emptyPhoto(),
    fotoRouterWifi: emptyPhoto(),
    fotoPanoramicaViviendas: emptyPhoto(),

    docIdentidadFrontal: emptyPhoto(),
    docIdentidadFrontalObs: '',
    docIdentidadPosterior: emptyPhoto(),
    docIdentidadPosteriorObs: '',

    limitacionesTecnicas: '',
    limitacionesTecnicasDesc: '',
    aspectosSeguridad: '',
    aspectosSeguridadDesc: '',

    observacionesEnSitio: '',

    tecnico: emptyFirmante(),
    propietario: emptyFirmante(),
    testigo1: emptyFirmante(),
    testigo2: emptyFirmante(),

    actaGenerada: false,
    pdfUri: '',
  };
}

export const HOGARES_STEPS_FULL = [
  { key: 'ficha', title: 'Ficha técnica' },
  { key: 'generalidades', title: 'Generalidades' },
  { key: 'socioeconomica', title: 'Info. socioeconómica' },
  { key: 'ubicacion', title: 'Ubicación' },
  { key: 'vivienda', title: 'Vivienda' },
  { key: 'levantamiento', title: 'Levantamiento' },
  { key: 'riesgos', title: 'Riesgos' },
  { key: 'socializacion', title: 'Socialización' },
  { key: 'fotos', title: 'Registro fotográfico' },
  { key: 'documento', title: 'Documento ID' },
  { key: 'infoImportante', title: 'Info. importante' },
  { key: 'observacionesSitio', title: 'Observaciones en sitio' },
  { key: 'firmas', title: 'Firmas y testigos' },
] as const;

/** Si Energía = NO, se salta hasta Observaciones en sitio (+ firmas). */
export const HOGARES_STEPS_SIN_ENERGIA = [
  { key: 'ficha', title: 'Ficha técnica' },
  { key: 'generalidades', title: 'Generalidades' },
  { key: 'socioeconomica', title: 'Info. socioeconómica' },
  { key: 'observacionesSitio', title: 'Observaciones en sitio' },
  { key: 'firmas', title: 'Firmas y testigos' },
] as const;

export type HogaresStepKey =
  | (typeof HOGARES_STEPS_FULL)[number]['key']
  | (typeof HOGARES_STEPS_SIN_ENERGIA)[number]['key'];

export const FOTO_INTERIOR_FIELDS: Array<{
  key: keyof Pick<
    HogaresFormData,
    | 'fotoFachadaCerca'
    | 'fotoFachadaPanoramica'
    | 'fotoAccesoVivienda'
    | 'fotoObstaculo'
    | 'fotoCroquisCableado'
    | 'fotoUbicacionMastil'
    | 'fotoTomasCercanasMastil'
    | 'fotoLineaVistaPac'
    | 'fotoTorresLineaVista'
    | 'fotoRouterWifi'
    | 'fotoPanoramicaViviendas'
  >;
  label: string;
  withCoords: boolean;
}> = [
  {
    key: 'fotoFachadaCerca',
    label: '1. Foto cerca de la fachada de la casa',
    withCoords: true,
  },
  {
    key: 'fotoFachadaPanoramica',
    label: '2. Foto panorámica de la fachada de la casa',
    withCoords: true,
  },
  {
    key: 'fotoAccesoVivienda',
    label: '3. Acceso a la vivienda y/o predio',
    withCoords: false,
  },
  {
    key: 'fotoObstaculo',
    label: '4. Obstáculo de la vivienda',
    withCoords: false,
  },
  {
    key: 'fotoCroquisCableado',
    label: '5. Croquis de la ruta del cableado y tomas internas',
    withCoords: false,
  },
  {
    key: 'fotoUbicacionMastil',
    label: '6. Posible ubicación del mástil',
    withCoords: false,
  },
  {
    key: 'fotoTomasCercanasMastil',
    label: '7. Ubicación de las tomas más cercanas al mástil',
    withCoords: false,
  },
  {
    key: 'fotoLineaVistaPac',
    label: '8. Línea de vista desde el hogar con cada PAC/CC',
    withCoords: true,
  },
  {
    key: 'fotoTorresLineaVista',
    label: '9. Foto hacia torres 37TGURE, 58TGURE y 98TGURE (azimut)',
    withCoords: true,
  },
  {
    key: 'fotoRouterWifi',
    label: '10. Ubicación del Router WiFi en la vivienda',
    withCoords: false,
  },
  {
    key: 'fotoPanoramicaViviendas',
    label: '11. Fotos panorámicas de la ubicación de las viviendas',
    withCoords: false,
  },
];
