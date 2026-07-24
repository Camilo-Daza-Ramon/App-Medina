import * as FileSystem from 'expo-file-system/legacy';
import type { HogaresFormData } from '../types/hogares';
import { AuthExpiredError } from '../types/auth';
import { MEDINA_API_BASE } from './auth';
import { buildActaFileName } from './hogaresPdf';
import { buildHogaresApiDatos } from './hogaresApiDatos';
import { getAccessToken, clearSession } from './storage';

const HOGAR_URL = `${MEDINA_API_BASE}/hogar`;

export type UploadHogarResponse = {
  success: boolean;
  message: string;
  id?: number;
  archivo?: string;
  usuario_id?: number;
};

type UploadParams = {
  form: HogaresFormData;
  pdfUri: string;
};

/** Copia el PDF a un archivo con el nombre oficial antes de subirlo. */
async function prepareNamedPdf(pdfUri: string, fileName: string): Promise<string> {
  const dir = FileSystem.cacheDirectory || FileSystem.documentDirectory;
  if (!dir) return pdfUri;

  const dest = `${dir}${fileName}`;
  if (dest === pdfUri) return pdfUri;

  try {
    const info = await FileSystem.getInfoAsync(dest);
    if (info.exists) {
      await FileSystem.deleteAsync(dest, { idempotent: true });
    }

    const base64 = await FileSystem.readAsStringAsync(pdfUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    await FileSystem.writeAsStringAsync(dest, base64, {
      encoding: FileSystem.EncodingType.Base64,
    });
    return dest;
  } catch {
    return pdfUri;
  }
}

export async function uploadHogarActaPayload({
  datos,
  pdfUri,
  fileName,
}: {
  datos: Record<string, string>;
  pdfUri: string;
  fileName: string;
}): Promise<UploadHogarResponse> {
  if (!pdfUri) {
    throw new Error('No hay PDF para enviar.');
  }

  const token = await getAccessToken();
  if (!token) {
    throw new AuthExpiredError('No hay sesión activa. Inicia sesión de nuevo.');
  }

  const fileUri = await prepareNamedPdf(pdfUri, fileName);

  const result = await FileSystem.uploadAsync(HOGAR_URL, fileUri, {
    httpMethod: 'POST',
    uploadType: FileSystem.FileSystemUploadType.MULTIPART,
    fieldName: 'archivo',
    mimeType: 'application/pdf',
    parameters: {
      datos: JSON.stringify(datos),
    },
    headers: {
      Accept: 'application/json',
      'X-Medina-Token': token,
      Authorization: `Bearer ${token}`,
    },
  });

  if (result.status === 401) {
    await clearSession();
    throw new AuthExpiredError('Token inválido o expirado. Inicia sesión de nuevo.');
  }

  let data: UploadHogarResponse;
  try {
    data = JSON.parse(result.body) as UploadHogarResponse;
  } catch {
    throw new Error(
      result.body
        ? `Respuesta inválida del servidor (${result.status}).`
        : 'La respuesta del servidor no es válida.',
    );
  }

  if (result.status < 200 || result.status >= 300 || !data.success) {
    if (result.status === 422) {
      throw new Error(data.message || 'Datos incompletos: revisa el PDF y el formulario.');
    }
    if (result.status >= 500) {
      throw new Error(data.message || 'Error del servidor al guardar el acta.');
    }
    throw new Error(data.message || `No se pudo subir el acta (${result.status}).`);
  }

  return data;
}

export async function uploadHogarActa({
  form,
  pdfUri,
}: UploadParams): Promise<UploadHogarResponse> {
  return uploadHogarActaPayload({
    datos: buildHogaresApiDatos(form),
    pdfUri,
    fileName: buildActaFileName(form.actaNumero, form.viviendaNumero),
  });
}

export function isAuthExpiredError(err: unknown): err is AuthExpiredError {
  return err instanceof AuthExpiredError || (err as { name?: string })?.name === 'AuthExpiredError';
}
