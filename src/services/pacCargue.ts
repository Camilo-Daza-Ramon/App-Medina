import type { PacFormData } from '../types/pac';
import { buildPacApiDatos } from './pacApiDatos';

export function buildPacCarguePayload(form: PacFormData) {
  return {
    tipo: 'pac' as const,
    version: 1,
    generadoEn: new Date().toISOString(),
    ...buildPacApiDatos(form),
    tecnico_nombre: form.tecnico.nombre,
    tecnico_cedula: form.tecnico.cedula,
    propietario_nombre: form.propietario.nombre,
    propietario_cedula: form.propietario.cedula,
    testigo1_nombre: form.testigo1.nombre,
    testigo1_cedula: form.testigo1.cedula,
    testigo2_nombre: form.testigo2.nombre,
    testigo2_cedula: form.testigo2.cedula,
  };
}

export function buildPacDisplayTitle(actaNumero: string, pacNumero: string) {
  const acta = (actaNumero || 'S-N').trim();
  const pac = (pacNumero || 'S-N').trim();
  return `PAC ${acta} - ${pac}`;
}
