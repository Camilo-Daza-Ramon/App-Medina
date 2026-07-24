import type { FirmanteBlock, PhotoEvidence, SiNo } from './hogares';
import { emptyFirmante, emptyPhoto } from './hogares';

export type PacFormData = {
  // Ficha técnica PAC/CC
  contratista: string;
  profesionalEncargado: string;
  fecha: string;
  actaNumero: string;
  profesionalInterventoria: string;
  interventoria: string;
  veredaComunidad: string;
  departamento: string;
  municipio: string;
  /** Número del PAC/CC */
  pacNumero: string;
  latitud: string;
  longitud: string;

  // Generalidades (igual hogares)
  beneficiarioNombre: string;
  beneficiarioDocumento: string;
  predioDireccion: string;
  telefono: string;
  aguaAlcantarillado: SiNo;
  energia: SiNo;
  gas: SiNo;
  telefoniaTvInternet: SiNo;
  aceptaSolucion: SiNo;
  observacionesServicios: string;

  // Ubicación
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

  // Levantamiento PAC
  fluidoElectricoPac: SiNo;
  tipoAlimentacion: string;
  espacioPoste16mts: SiNo;
  espacioPosteObservacion: string;
  presenciaArboles: SiNo;
  arbolesTamano: string;
  arbolesSePuedeRetirar: SiNo;
  accesoVehiculo: SiNo;
  formaAcceder: string;

  // Fotos (4)
  fotoTorresLineaVista: PhotoEvidence;
  fotoGeoPacPoste: PhotoEvidence;
  fotoGeoComunidadPoste: PhotoEvidence;
  fotoDistanciaPacHogares: PhotoEvidence;
  distanciaPacHogares: string;

  // Info importante
  limitacionesTecnicas: SiNo;
  limitacionesTecnicasDesc: string;
  aspectosSeguridad: SiNo;
  aspectosSeguridadDesc: string;

  observacionesEnSitio: string;

  tecnico: FirmanteBlock;
  propietario: FirmanteBlock;
  testigo1: FirmanteBlock;
  testigo2: FirmanteBlock;

  actaGenerada: boolean;
  pdfUri: string;
};

export function createEmptyPacForm(): PacFormData {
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
    pacNumero: '',
    latitud: '',
    longitud: '',

    beneficiarioNombre: '',
    beneficiarioDocumento: '',
    predioDireccion: '',
    telefono: '',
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

    fluidoElectricoPac: '',
    tipoAlimentacion: '',
    espacioPoste16mts: '',
    espacioPosteObservacion: '',
    presenciaArboles: '',
    arbolesTamano: '',
    arbolesSePuedeRetirar: '',
    accesoVehiculo: '',
    formaAcceder: '',

    fotoTorresLineaVista: emptyPhoto(),
    fotoGeoPacPoste: emptyPhoto(),
    fotoGeoComunidadPoste: emptyPhoto(),
    fotoDistanciaPacHogares: emptyPhoto(),
    distanciaPacHogares: '',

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

export const PAC_STEPS_FULL = [
  { key: 'ficha', title: 'Ficha técnica' },
  { key: 'generalidades', title: 'Generalidades' },
  { key: 'ubicacion', title: 'Ubicación' },
  { key: 'levantamiento', title: 'Levantamiento' },
  { key: 'socializacion', title: 'Socialización' },
  { key: 'fotos', title: 'Registro fotográfico' },
  { key: 'infoImportante', title: 'Info. importante' },
  { key: 'observacionesSitio', title: 'Observaciones en sitio' },
  { key: 'firmas', title: 'Firmas y testigos' },
] as const;

export type PacStepKey = (typeof PAC_STEPS_FULL)[number]['key'];

export const PAC_FOTO_FIELDS: Array<{
  key: keyof Pick<
    PacFormData,
    | 'fotoTorresLineaVista'
    | 'fotoGeoPacPoste'
    | 'fotoGeoComunidadPoste'
    | 'fotoDistanciaPacHogares'
  >;
  label: string;
  withCoords: boolean;
}> = [
  {
    key: 'fotoTorresLineaVista',
    label:
      '1. Fotos cercana y panorámica hacia las torres T37GURE, T58GURE y T93GURE (línea de vista / azimut) desde el PAC/CC',
    withCoords: true,
  },
  {
    key: 'fotoGeoPacPoste',
    label:
      '2. Georreferenciación del punto de acceso comunitario Zona WiFi (poste 16 Mts)',
    withCoords: true,
  },
  {
    key: 'fotoGeoComunidadPoste',
    label:
      '3. Georreferenciación de la Comunidad de Conectividad Zona WiFi (poste 16 Mts)',
    withCoords: true,
  },
  {
    key: 'fotoDistanciaPacHogares',
    label:
      '4. Distancia entre el PAC/CC y cada uno de los hogares seleccionados (con coordenadas)',
    withCoords: true,
  },
];
