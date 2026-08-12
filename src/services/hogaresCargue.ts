import type { FirmanteBlock, HogaresFormData, PhotoEvidence } from '../types/hogares';

function photoMeta(photo: PhotoEvidence) {
  return {
    latitud: photo.latitud || '',
    longitud: photo.longitud || '',
    capturedAt: photo.capturedAt || '',
    tieneFoto: Boolean(photo.uri),
  };
}

function firmanteMeta(f: FirmanteBlock) {
  return {
    nombre: f.nombre || '',
    cedula: f.cedula || '',
    tieneFirma: Boolean(f.firmaUri),
    tieneFotoCedula: Boolean(f.fotoConCedulaUri),
  };
}

/**
 * JSON de cargue: solo respuestas del formulario (sin binarios ni URIs de imágenes).
 * Listo para mapear a columnas SQL Server al sincronizar.
 */
export function buildHogaresCarguePayload(form: HogaresFormData) {
  return {
    tipo: 'hogares' as const,
    version: 1,
    generadoEn: new Date().toISOString(),

    // Ficha técnica
    contratista: form.contratista,
    profesionalEncargado: form.profesionalEncargado,
    fecha: form.fecha,
    actaNumero: form.actaNumero,
    profesionalInterventoria: form.profesionalInterventoria,
    interventoria: form.interventoria,
    veredaComunidad: form.veredaComunidad,
    departamento: form.departamento,
    municipio: form.municipio,
    viviendaNumero: form.viviendaNumero,
    latitud: form.latitud,
    longitud: form.longitud,

    // Predio / servicios
    beneficiarioNombre: form.beneficiarioNombre,
    beneficiarioDocumento: form.beneficiarioDocumento,
    predioDireccion: form.predioDireccion,
    telefono: form.telefono,
    correoElectronico: form.correoElectronico,
    telefono2: form.telefono2,

    // Socioeconómica (solo BD)
    viviendaPropia: form.viviendaPropia,
    viveCon: [...form.viveCon],
    viveConOtro: form.viveConOtro,
    estadoCivil: form.estadoCivil,
    conformacionGrupoFamiliar: form.conformacionGrupoFamiliar,
    hayNinos: form.hayNinos,
    gradoEscolaridad: form.gradoEscolaridad,
    actividadComercial: form.actividadComercial,
    referenciaPersonalNombre: form.referenciaPersonalNombre,
    referenciaPersonalTelefono: form.referenciaPersonalTelefono,
    trabaja: form.trabaja,
    tieneReciboPublico: Boolean(form.reciboPublicoUri),

    aguaAlcantarillado: form.aguaAlcantarillado,
    energia: form.energia,
    gas: form.gas,
    telefoniaTvInternet: form.telefoniaTvInternet,
    aceptaSolucion: form.aceptaSolucion,
    observacionesServicios: form.observacionesServicios,

    // Ubicación (sin foto de ruta)
    rutaDescripcion: form.rutaDescripcion,
    tieneRutaFoto: Boolean(form.rutaFotoUri),
    referentesGeograficos: { ...form.referentesGeograficos },
    referentesEdificaciones: { ...form.referentesEdificaciones },
    tiempoTraslado: form.tiempoTraslado,
    transporteUtilizado: form.transporteUtilizado,

    // Vivienda
    tipoVivienda: [...form.tipoVivienda],
    tipoViviendaOtro: form.tipoViviendaOtro,
    materialTecho: [...form.materialTecho],
    materialTechoOtro: form.materialTechoOtro,
    materialCerramiento: [...form.materialCerramiento],
    materialCerramientoOtro: form.materialCerramientoOtro,
    observacionesParticulares: form.observacionesParticulares,
    observacionesGenerales: form.observacionesGenerales,

    // Levantamiento / riesgos
    fluidoElectrico: form.fluidoElectrico,
    tipoAlimentacion: form.tipoAlimentacion,
    tipoAlimentacionCual: form.tipoAlimentacionCual,
    espacioMastil: [...form.espacioMastil],
    espacioMastilObservacion: form.espacioMastilObservacion,
    presenciaArboles: form.presenciaArboles,
    arbolesTamano: form.arbolesTamano,
    arbolesSePuedePodar: form.arbolesSePuedePodar,
    distanciaCasas: form.distanciaCasas,
    tenderFibra: form.tenderFibra,
    accesoVehiculo: form.accesoVehiculo,
    formaAcceder: form.formaAcceder,
    riesgoInundacion: form.riesgoInundacion,
    cotaInundacion: form.cotaInundacion,
    planAguasLluvia: form.planAguasLluvia,
    riesgoDeslizamientos: form.riesgoDeslizamientos,
    riesgosPublicos: form.riesgosPublicos,
    riesgosElectricos: form.riesgosElectricos,

    // Fotos: solo metadatos / flags (el PDF ya incluye las imágenes)
    fotos: {
      fachadaCerca: photoMeta(form.fotoFachadaCerca),
      fachadaPanoramica: photoMeta(form.fotoFachadaPanoramica),
      accesoVivienda: photoMeta(form.fotoAccesoVivienda),
      obstaculo: photoMeta(form.fotoObstaculo),
      croquisCableado: photoMeta(form.fotoCroquisCableado),
      ubicacionMastil: photoMeta(form.fotoUbicacionMastil),
      tomasCercanasMastil: photoMeta(form.fotoTomasCercanasMastil),
      lineaVistaPac: photoMeta(form.fotoLineaVistaPac),
      torresLineaVista: photoMeta(form.fotoTorresLineaVista),
      routerWifi: photoMeta(form.fotoRouterWifi),
      panoramicaViviendas: photoMeta(form.fotoPanoramicaViviendas),
    },

    // Documento ID
    docIdentidadFrontalObs: form.docIdentidadFrontalObs,
    docIdentidadPosteriorObs: form.docIdentidadPosteriorObs,
    tieneDocFrontal: Boolean(form.docIdentidadFrontal.uri),
    tieneDocPosterior: Boolean(form.docIdentidadPosterior.uri),

    // Info importante / observaciones
    limitacionesTecnicas: form.limitacionesTecnicas,
    limitacionesTecnicasDesc: form.limitacionesTecnicasDesc,
    aspectosSeguridad: form.aspectosSeguridad,
    aspectosSeguridadDesc: form.aspectosSeguridadDesc,
    observacionesEnSitio: form.observacionesEnSitio,

    // Firmas (nombres/cédulas; sin archivos de imagen)
    tecnico: firmanteMeta(form.tecnico),
    propietario: firmanteMeta(form.propietario),
    testigo1: firmanteMeta(form.testigo1),
    testigo2: firmanteMeta(form.testigo2),
  };
}

export type HogaresCarguePayload = ReturnType<typeof buildHogaresCarguePayload>;

export function buildActaDisplayTitle(actaNumero: string, viviendaNumero: string) {
  const acta = (actaNumero || 'S-N').trim();
  const viv = (viviendaNumero || 'S-N').trim();
  return `${acta} - VIV${viv}`;
}
