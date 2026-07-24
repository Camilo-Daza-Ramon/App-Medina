import type { HogaresFormData, PhotoEvidence } from '../types/hogares';
import { dataUriToFile } from './pdfImages';

function leanPhoto(photo: PhotoEvidence): PhotoEvidence {
  const uri =
    !photo.uri || photo.uri.startsWith('data:') || photo.uri.length > 600 ? '' : photo.uri;
  return {
    uri,
    latitud: photo.latitud,
    longitud: photo.longitud,
    capturedAt: photo.capturedAt,
  };
}

async function leanUri(uri: string, prefix: string): Promise<string> {
  if (!uri) return '';
  if (uri.startsWith('data:')) {
    try {
      return await dataUriToFile(uri, `${prefix}_${Date.now()}.bin`);
    } catch {
      return '';
    }
  }
  if (uri.length > 600) return '';
  return uri;
}

/**
 * Formulario liviano para AsyncStorage: solo rutas cortas file://.
 * Nunca embebe fotos/firmas en base64.
 */
export async function leanHogaresFormForStorage(form: HogaresFormData): Promise<HogaresFormData> {
  const [
    rutaFotoUri,
    firmaTec,
    firmaProp,
    firmaT1,
    firmaT2,
    fotoCedula,
    docFront,
    docBack,
  ] = await Promise.all([
    leanUri(form.rutaFotoUri, 'ruta'),
    leanUri(form.tecnico.firmaUri, 'firma_tec'),
    leanUri(form.propietario.firmaUri, 'firma_prop'),
    leanUri(form.testigo1.firmaUri, 'firma_t1'),
    leanUri(form.testigo2.firmaUri, 'firma_t2'),
    leanUri(form.propietario.fotoConCedulaUri, 'foto_cedula'),
    leanUri(form.docIdentidadFrontal.uri, 'doc_front'),
    leanUri(form.docIdentidadPosterior.uri, 'doc_back'),
  ]);

  return {
    ...form,
    rutaFotoUri,
    fotoFachadaCerca: leanPhoto(form.fotoFachadaCerca),
    fotoFachadaPanoramica: leanPhoto(form.fotoFachadaPanoramica),
    fotoAccesoVivienda: leanPhoto(form.fotoAccesoVivienda),
    fotoObstaculo: leanPhoto(form.fotoObstaculo),
    fotoCroquisCableado: leanPhoto(form.fotoCroquisCableado),
    fotoUbicacionMastil: leanPhoto(form.fotoUbicacionMastil),
    fotoTomasCercanasMastil: leanPhoto(form.fotoTomasCercanasMastil),
    fotoLineaVistaPac: leanPhoto(form.fotoLineaVistaPac),
    fotoTorresLineaVista: leanPhoto(form.fotoTorresLineaVista),
    fotoRouterWifi: leanPhoto(form.fotoRouterWifi),
    fotoPanoramicaViviendas: leanPhoto(form.fotoPanoramicaViviendas),
    docIdentidadFrontal: { ...leanPhoto(form.docIdentidadFrontal), uri: docFront },
    docIdentidadPosterior: { ...leanPhoto(form.docIdentidadPosterior), uri: docBack },
    tecnico: { ...form.tecnico, firmaUri: firmaTec },
    propietario: {
      ...form.propietario,
      firmaUri: firmaProp,
      fotoConCedulaUri: fotoCedula,
    },
    testigo1: { ...form.testigo1, firmaUri: firmaT1 },
    testigo2: { ...form.testigo2, firmaUri: firmaT2 },
    // El PDF ya está en disco; no duplicar basura
    pdfUri: form.pdfUri && form.pdfUri.length < 600 && !form.pdfUri.startsWith('data:') ? form.pdfUri : '',
  };
}
