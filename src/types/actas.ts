export type ActaTipo = 'hogares' | 'pac';

export type ActaSyncStatus = 'pending' | 'synced';

export type ActaRecord = {
  id: string;
  tipo: ActaTipo;
  titulo: string;
  createdAt: string;
  updatedAt: string;
  syncStatus: ActaSyncStatus;
  /**
   * JSON de respuestas del formulario (sin imágenes).
   * Se conserva localmente para consulta / auditoría.
   */
  data: Record<string, unknown>;
  /**
   * Payload plano listo para el campo form-data `datos`
   * de POST /hogar o POST /pac.
   */
  apiDatos?: Record<string, string>;
  /** Adjuntos locales: PDF y (hogares) recibo público. */
  attachments: {
    pdfUri?: string;
    pdfFileName?: string;
    reciboPublicoUri?: string;
  };
};

export type ActaCounts = {
  pending: number;
  synced: number;
};
