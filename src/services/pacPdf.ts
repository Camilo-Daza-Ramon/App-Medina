import * as Print from 'expo-print';
import * as FileSystem from 'expo-file-system/legacy';
import type { PacFormData } from '../types/pac';
import { PAC_FOTO_FIELDS } from '../types/pac';
import type { PhotoEvidence, SiNo } from '../types/hogares';
import { assetToDataUri, uriToCompressedDataUri } from './pdfImages';

/**
 * Genera el Acta de replanteo PAC/CC con la misma estructura oficial
 * adaptada desde hogaresPdf. Campos sin dato quedan en blanco.
 */

function esc(v: string) {
  return (v || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function box(v: SiNo | string, expect: string) {
  const on = v === expect;
  return `<span class="cb ${on ? 'on' : 'off'}">${on ? '✓' : ''}</span>`;
}

function img(src: string, cls = 'img') {
  if (!src) return '';
  return `<img class="${cls}" src="${src}" />`;
}

function photoBox(title: string, photo: PhotoEvidence, src: string) {
  const coords =
    photo.latitud || photo.longitud
      ? `<div class="coords">Lat: ${esc(photo.latitud)} &nbsp; Lon: ${esc(photo.longitud)}</div>`
      : '';
  return `<td class="ph">
    <div class="ph-h">${esc(title)}<span class="tag">Fotos</span></div>
    <div class="ph-b">${img(src, 'img ph-img')}${coords || '<div class="ph-empty"></div>'}</div>
  </td>`;
}

const STYLES = `
@page { size: A4 portrait; margin: 8mm; }
* { box-sizing: border-box; }
body { margin: 0; padding: 0; font-family: Arial, Helvetica, sans-serif; font-size: 8.5px; color: #000; }
table { width: 100%; border-collapse: collapse; table-layout: fixed; }
td, th { border: 1px solid #000; vertical-align: top; padding: 3px 4px; }
.hdr img { width: 100%; display: block; }
.band { background: #d9d9d9; text-align: center; font-weight: 700; border: 1px solid #000; padding: 4px; margin-top: 5px; page-break-after: avoid; }
.band2 { background: #d9d9d9; font-weight: 700; text-align: center; padding: 3px; border-bottom: 1px solid #000; margin: -3px -4px 3px; }
.lbl { background: #efefef; font-weight: 700; }
.c { text-align: center; }
.s { font-size: 7.5px; }
.blank { min-height: 28px; }
.img { max-width: 100%; max-height: 110px; object-fit: contain; display: block; margin: 2px auto; }
.img.sign { max-height: 78px; max-width: 100%; height: 78px; width: auto; }
.img.ph-img { width: 100%; height: 148px; max-height: 148px; object-fit: contain; }
.ph { width: 50%; }
.ph-h { background: #d9d9d9; font-weight: 700; font-size: 7px; min-height: 24px; position: relative; margin: -3px -4px 3px; padding: 3px 16px 3px 4px; }
.tag { position: absolute; right: 1px; top: 1px; writing-mode: vertical-rl; transform: rotate(180deg); font-size: 6px; border: 1px solid #000; padding: 0 1px; background: #eee; }
.ph-b { min-height: 152px; height: 152px; overflow: hidden; }
.ph-empty { min-height: 148px; }
.coords { font-size: 6.5px; }
.firma { min-height: 120px; }
.fline { border-bottom: 1px solid #000; min-height: 80px; margin-bottom: 3px; display: flex; align-items: center; justify-content: center; }
.huella { width: 70px; height: 92px; border: 1px solid #000; border-radius: 8px; float: right; overflow: hidden; text-align: center; }
.huella img { width: 100%; height: 100%; object-fit: cover; }
.huella span { display: block; margin-top: 32px; font-size: 7px; font-weight: 700; }
.nb td { border: none; padding: 0; }
.cb {
  display: inline-block;
  width: 12px;
  height: 12px;
  border: 1.6px solid #000;
  text-align: center;
  line-height: 11px;
  font-size: 9px;
  font-weight: 700;
  vertical-align: -2px;
  margin: 0 3px 0 1px;
  background: #fff;
  color: transparent;
}
.cb.on { background: #07324F; color: #fff; border-color: #07324F; }
.cb.off { background: #fff; color: transparent; }
.sec { page-break-inside: avoid; }
`;

function buildHtml(form: PacFormData, assets: Record<string, string>) {
  const h = assets.header;
  const f = form;
  const a = assets;

  const header = h ? `<div class="hdr"><img src="${h}" /></div>` : '';

  const [foto1, foto2, foto3, foto4] = PAC_FOTO_FIELDS;

  return `<!DOCTYPE html><html><head><meta charset="utf-8"/><style>${STYLES}</style></head><body>
${header}
<div class="band">OXI GEB GERENCIAS 2026 MEDINA - ACTA DE REPLANTEO PAC/CC</div>
<table><tr>
  <td class="lbl" style="width:18%">OBJETO DEL CONTRATO</td>
  <td>IMPLEMENTACIÓN DE INTERNET DE ACCESO PÚBLICO EN EL MUNICIPIO DE MEDINA DEL DEPARTAMENTO DE CUNDINAMARCA - CONVENIO 041 - 2026</td>
</tr></table>

<div class="band">FICHA TÉCNICA DIAGNOSTICO ESTADO ACTUAL DE LOS PAC Y CC</div>
<table>
  <tr>
    <td><b>Contratista:</b> ${esc(f.contratista)}</td>
    <td><b>Profesional Encargado:</b> ${esc(f.profesionalEncargado)}</td>
    <td><b>Fecha:</b> ${esc(f.fecha)}</td>
  </tr>
  <tr>
    <td><b>Acta N°:</b> ${esc(f.actaNumero)}</td>
    <td><b>Profesional Interventoria:</b> ${esc(f.profesionalInterventoria)}</td>
    <td><b>Interventoria:</b> ${esc(f.interventoria)}</td>
  </tr>
  <tr>
    <td><b>Vereda y/o Comunidad:</b> ${esc(f.veredaComunidad)}</td>
    <td><b>Departamento:</b> ${esc(f.departamento)}</td>
    <td><b>Municipio:</b> ${esc(f.municipio)}</td>
  </tr>
  <tr>
    <td><b>PAC/CC N°:</b> ${esc(f.pacNumero)}</td>
    <td colspan="2"><b>Coordenadas</b> &nbsp; Latitud: ${esc(f.latitud)} &nbsp; Longitud: ${esc(f.longitud)}</td>
  </tr>
</table>

<div class="band">GENERALIDADES</div>
<table>
  <tr>
    <td style="width:34%">
      <b>1. DATOS DEL PREDIO</b><br/>
      Nombre y Apellido del Beneficiario: ${esc(f.beneficiarioNombre)}<br/>
      Documento de Identidad: ${esc(f.beneficiarioDocumento)}<br/>
      Dirección/Nombre predio: ${esc(f.predioDireccion)}<br/>
      Teléfono: ${esc(f.telefono)}
    </td>
    <td style="width:36%">
      <b>2. SERVICIOS PÚBLICOS</b><br/>
      1. Agua y alcantarillado &nbsp; SI ${box(f.aguaAlcantarillado,'SI')} &nbsp; NO ${box(f.aguaAlcantarillado,'NO')}<br/>
      2. Energía (SDL) &nbsp; SI ${box(f.energia,'SI')} &nbsp; NO ${box(f.energia,'NO')}<br/>
      3. Gas &nbsp; SI ${box(f.gas,'SI')} &nbsp; NO ${box(f.gas,'NO')}<br/>
      5.Telefonía/Televisión/Internet &nbsp; SI ${box(f.telefoniaTvInternet,'SI')} &nbsp; NO ${box(f.telefoniaTvInternet,'NO')}
    </td>
    <td style="width:12%" class="c">
      <b>Acepta la solución</b><br/><br/>
      SI ${box(f.aceptaSolucion,'SI')}<br/>
      NO ${box(f.aceptaSolucion,'NO')}
    </td>
    <td style="width:18%">
      <b>Observaciones generales</b>
      <div class="blank">${esc(f.observacionesServicios)}</div>
    </td>
  </tr>
</table>

<div class="band">UBICACIÓN Y TRASLADO</div>
<table>
  <tr>
    <td style="width:34%">
      <div class="band2">RUTA UTILIZADA</div>
      <div>${esc(f.rutaDescripcion)}</div>
      ${img(a.ruta)}
    </td>
    <td style="width:33%">
      <div class="band2">Referentes geograficos</div>
      Rios: SI ${box(f.referentesGeograficos.rios,'SI')} NO ${box(f.referentesGeograficos.rios,'NO')}<br/>
      Quebradas: SI ${box(f.referentesGeograficos.quebradas,'SI')} NO ${box(f.referentesGeograficos.quebradas,'NO')}<br/>
      Cerros: SI ${box(f.referentesGeograficos.cerros,'SI')} NO ${box(f.referentesGeograficos.cerros,'NO')}<br/>
      Otros: SI ${box(f.referentesGeograficos.otros,'SI')} NO ${box(f.referentesGeograficos.otros,'NO')}<br/>
      ¿Cuál? ${esc(f.referentesGeograficos.cual)}
    </td>
    <td style="width:33%">
      <div class="band2">Referentes Edificaciones</div>
      Estaciones de Policia SI ${box(f.referentesEdificaciones.estacionesPolicia,'SI')} NO ${box(f.referentesEdificaciones.estacionesPolicia,'NO')}<br/>
      Salones comunales SI ${box(f.referentesEdificaciones.salonesComunales,'SI')} NO ${box(f.referentesEdificaciones.salonesComunales,'NO')}<br/>
      Iglesias SI ${box(f.referentesEdificaciones.iglesias,'SI')} NO ${box(f.referentesEdificaciones.iglesias,'NO')}<br/>
      Colegios SI ${box(f.referentesEdificaciones.colegios,'SI')} NO ${box(f.referentesEdificaciones.colegios,'NO')}<br/>
      ¿Cual? ${esc(f.referentesEdificaciones.cual)}
    </td>
  </tr>
  <tr>
    <td colspan="3"><b>Tiempo de traslado:</b> ${esc(f.tiempoTraslado)} &nbsp;&nbsp; <b>Transporte utilizado:</b> ${esc(f.transporteUtilizado)}</td>
  </tr>
</table>

<div class="band">II. LEVANTAMIENTO PAC/CC</div>
<div style="border:1px solid #000;border-bottom:none;padding:4px" class="s">
  El sistema de internet en el PAC/CC está compuesto por un poste de 16 Mts, antena y equipos de zona WiFi; por favor validar las siguientes preguntas:
</div>
<table>
  <tr><td>¿La Comunidad y/o Punto de Acceso Comunitario cuenta con fluido eléctrico? SI ${box(f.fluidoElectricoPac,'SI')} NO ${box(f.fluidoElectricoPac,'NO')}
    &nbsp; TIPO Interconexión ${box(f.tipoAlimentacion,'Interconexión')} Fotovoltaico ${box(f.tipoAlimentacion,'Fotovoltaico')}</td></tr>
  <tr><td>¿La Comunidad y/o punto de acceso comunitario cumple con el espacio necesario para la instalación de un poste de 16 Mts?
    SI ${box(f.espacioPoste16mts,'SI')} NO ${box(f.espacioPoste16mts,'NO')}
    &nbsp; Observación: ${esc(f.espacioPosteObservacion)}</td></tr>
  <tr><td>¿Existe presencia de árboles de gran tamaño (tronco, copa) en el PAC/CC?
    SI ${box(f.presenciaArboles,'SI')} NO ${box(f.presenciaArboles,'NO')}
    &nbsp; De que tamaño? ${esc(f.arbolesTamano)}
    &nbsp; ¿Se puede retirar? SI ${box(f.arbolesSePuedeRetirar,'SI')} NO ${box(f.arbolesSePuedeRetirar,'NO')}</td></tr>
  <tr><td>¿Se puede acceder de forma fácil a la PAC/CC con vehículo? SI ${box(f.accesoVehiculo,'SI')} NO ${box(f.accesoVehiculo,'NO')}
    &nbsp; Forma de acceder: ${esc(f.formaAcceder)}</td></tr>
</table>

<div class="band">Socialización</div>
<div style="border:1px solid #000;padding:6px">
  Se le informa que cada usuario será beneficiario del servicio de internet que, para este caso, se acepta la instalación de los equipos respectivos
</div>

<div class="band">REGISTRO FOTOGRÁFICO PAC/CC</div>
<table>
  <tr>
    ${photoBox(foto1.label, f.fotoTorresLineaVista, a.f1)}
    ${photoBox(foto2.label, f.fotoGeoPacPoste, a.f2)}
  </tr>
  <tr>
    ${photoBox(foto3.label, f.fotoGeoComunidadPoste, a.f3)}
    ${photoBox(foto4.label, f.fotoDistanciaPacHogares, a.f4)}
  </tr>
  <tr>
    <td colspan="2"><b>Distancia PAC/CC ↔ hogares seleccionados:</b> ${esc(f.distanciaPacHogares)}</td>
  </tr>
</table>

<div class="band">INFORMACIÓN IMPORTANTE</div>
<table>
  <tr><td>Que el firmante autoriza de manera permanente que en este sitio se realicen actividades de instalación de la Zona WiFi.</td></tr>
  <tr><td>Se presentan limitaciones técnicas en la ubicación indicada, si es si, cual es?
    SI ${box(f.limitacionesTecnicas,'SI')} NO ${box(f.limitacionesTecnicas,'NO')} ${esc(f.limitacionesTecnicasDesc)}</td></tr>
  <tr><td>Existen aspectos de seguridad que se debe tener en cuenta para evitar (Vandalismo, Robo entre otros)
    SI ${box(f.aspectosSeguridad,'SI')} NO ${box(f.aspectosSeguridad,'NO')} ${esc(f.aspectosSeguridadDesc)}</td></tr>
  <tr><td>En el caso que no se acepte la instalación de los equipos por tanto no se presentará el servicio de internet WiFi, la comunidad no tendrá derecho al servicio posteriormente.</td></tr>
</table>

<div class="band">VI. OBSERVACIONES EN SITIO</div>
<div style="border:1px solid #000;min-height:50px;padding:6px;white-space:pre-wrap">${esc(f.observacionesEnSitio)}</div>

<div class="band">III. FIRMAS RESPONSABLES</div>
<table>
  <tr>
    <td style="width:50%" class="firma">
      <table class="nb"><tr>
        <td style="width:78%">
          <div class="fline">${img(a.firmaProp,'img sign')}</div>
          <b>Firma Responsable Propietario / poseedor / arrendatario:</b><br/>
          Nombre completo : ${esc(f.propietario.nombre)}<br/>
          Cedula de ciudadania : ${esc(f.propietario.cedula)}
        </td>
        <td style="width:22%">
          <div class="huella">${a.fotoCedula ? img(a.fotoCedula) : '<span>FOTO<br/>CÉDULA</span>'}</div>
        </td>
      </tr></table>
    </td>
    <td style="width:50%" class="firma">
      <div class="fline">${img(a.firmaT1,'img sign')}</div>
      <b>Firma Testigo (Opcional) :</b><br/>
      Nombre completo : ${esc(f.testigo1.nombre)}<br/>
      Cedula de ciudadania : ${esc(f.testigo1.cedula)}
    </td>
  </tr>
  <tr>
    <td class="firma">
      <div class="fline">${img(a.firmaTec,'img sign')}</div>
      <b>Firma Responsable Profesional SISTECO S.A.S. :</b><br/>
      Nombre completo : ${esc(f.tecnico.nombre)}<br/>
      Cedula de ciudadania : ${esc(f.tecnico.cedula)}
    </td>
    <td class="firma">
      <div class="fline">${img(a.firmaT2,'img sign')}</div>
      <b>Firma Testigo (Opcional) :</b><br/>
      Nombre completo : ${esc(f.testigo2.nombre)}<br/>
      Cedula de ciudadania : ${esc(f.testigo2.cedula)}
    </td>
  </tr>
</table>
</body></html>`;
}

export function buildPacFileName(actaNumero: string, pacNumero: string) {
  const acta = (actaNumero || 'S-N').replace(/[\\/:*?"<>|]/g, '-').trim();
  const pac = (pacNumero || 'S-N').replace(/[\\/:*?"<>|]/g, '-').trim();
  return `PAC ${acta} - ${pac}.pdf`;
}

/** Nombre seguro para guardar en caché (sin espacios problemáticos). */
function buildStorageFileName(actaNumero: string, pacNumero: string) {
  const acta = (actaNumero || 'SN').replace(/[^\w\-]+/g, '_');
  const pac = (pacNumero || 'SN').replace(/[^\w\-]+/g, '_');
  return `PAC_${acta}_${pac}.pdf`;
}

/**
 * Escribe el PDF en la caché de la app (legible para compartir/SAF).
 * Usa base64 de expo-print para no depender del URI temporal de Print.
 */
async function persistPdfFromBase64(
  base64: string,
  actaNumero: string,
  pacNumero: string,
): Promise<string> {
  const fileName = buildStorageFileName(actaNumero, pacNumero);
  const dir = FileSystem.cacheDirectory || FileSystem.documentDirectory;
  if (!dir) throw new Error('No hay directorio de almacenamiento disponible.');

  const dest = `${dir}${fileName}`;
  const info = await FileSystem.getInfoAsync(dest);
  if (info.exists) {
    await FileSystem.deleteAsync(dest, { idempotent: true });
  }

  await FileSystem.writeAsStringAsync(dest, base64, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const check = await FileSystem.getInfoAsync(dest);
  if (!check.exists) {
    throw new Error('No se pudo guardar el PDF en el dispositivo.');
  }
  return dest;
}

/**
 * URI para Sharing / Print.
 * Expo Sharing solo acepta file:// (ya no content://).
 */
export async function getShareablePdfUri(localUri: string): Promise<string> {
  if (!localUri) return localUri;
  if (localUri.startsWith('file://')) return localUri;
  if (localUri.startsWith('/')) return `file://${localUri}`;
  return localUri;
}

export async function generatePacActaPdf(form: PacFormData): Promise<string> {
  const header = await assetToDataUri(require('../../assets/header_pdf.png'));

  // Comprimir en lotes para no saturar memoria con el acta completa.
  const compress = (uri: string, w = 720, q = 0.58) => uriToCompressedDataUri(uri, w, q);
  const loadSig = (uri: string) => uriToCompressedDataUri(uri, 560, 0.75);

  const photoUris = [
    form.rutaFotoUri,
    form.fotoTorresLineaVista.uri,
    form.fotoGeoPacPoste.uri,
    form.fotoGeoComunidadPoste.uri,
    form.fotoDistanciaPacHogares.uri,
    form.propietario.fotoConCedulaUri,
  ];

  const photos: string[] = [];
  for (let i = 0; i < photoUris.length; i += 3) {
    const batch = await Promise.all(photoUris.slice(i, i + 3).map((u) => compress(u)));
    photos.push(...batch);
  }

  const [firmaTec, firmaProp, firmaT1, firmaT2] = await Promise.all([
    loadSig(form.tecnico.firmaUri),
    loadSig(form.propietario.firmaUri),
    loadSig(form.testigo1.firmaUri),
    loadSig(form.testigo2.firmaUri),
  ]);

  const [ruta, f1, f2, f3, f4, fotoCedula] = photos;

  const html = buildHtml(form, {
    header,
    ruta: ruta || '',
    f1: f1 || '',
    f2: f2 || '',
    f3: f3 || '',
    f4: f4 || '',
    firmaTec,
    firmaProp,
    firmaT1,
    firmaT2,
    fotoCedula: fotoCedula || '',
  });

  const result = await Print.printToFileAsync({
    html,
    width: 595,
    height: 842,
    base64: true,
  });

  if (result.base64) {
    return persistPdfFromBase64(result.base64, form.actaNumero, form.pacNumero);
  }

  return persistPdfCopy(result.uri, form.actaNumero, form.pacNumero);
}

async function persistPdfCopy(
  tempUri: string,
  actaNumero: string,
  pacNumero: string,
): Promise<string> {
  const fileName = buildStorageFileName(actaNumero, pacNumero);
  const dir = FileSystem.cacheDirectory || FileSystem.documentDirectory;
  if (!dir) throw new Error('No hay directorio de almacenamiento disponible.');

  const dest = `${dir}${fileName}`;
  try {
    const info = await FileSystem.getInfoAsync(dest);
    if (info.exists) await FileSystem.deleteAsync(dest, { idempotent: true });
  } catch {
    // ignore
  }

  try {
    const base64 = await FileSystem.readAsStringAsync(tempUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    await FileSystem.writeAsStringAsync(dest, base64, {
      encoding: FileSystem.EncodingType.Base64,
    });
    return dest;
  } catch {
    try {
      await FileSystem.downloadAsync(tempUri, dest);
      return dest;
    } catch {
      return tempUri;
    }
  }
}

export async function savePacToUserFolder(
  pdfUri: string,
  actaNumero: string,
  pacNumero: string,
): Promise<{ ok: boolean; fileName: string; canceled?: boolean; error?: string }> {
  const fileName = buildPacFileName(actaNumero, pacNumero);
  const displayName = fileName.replace(/\.pdf$/i, '');

  try {
    const permissions = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
    if (!permissions.granted) {
      return { ok: false, fileName, canceled: true };
    }

    const localPath = pdfUri.startsWith('content://') ? pdfUri : pdfUri;

    let base64: string;
    try {
      base64 = await FileSystem.readAsStringAsync(localPath, {
        encoding: FileSystem.EncodingType.Base64,
      });
    } catch {
      return {
        ok: false,
        fileName,
        error: 'No se pudo leer el PDF para copiarlo a la carpeta.',
      };
    }

    const destUri = await FileSystem.StorageAccessFramework.createFileAsync(
      permissions.directoryUri,
      displayName,
      'application/pdf',
    );
    await FileSystem.writeAsStringAsync(destUri, base64, {
      encoding: FileSystem.EncodingType.Base64,
    });

    return { ok: true, fileName };
  } catch (err) {
    console.error(err);
    return {
      ok: false,
      fileName,
      error: err instanceof Error ? err.message : 'Error al guardar',
    };
  }
}
