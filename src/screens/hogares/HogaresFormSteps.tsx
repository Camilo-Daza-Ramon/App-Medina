import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  ChoiceGroup,
  FormField,
  FormSection,
  GpsFields,
  InfoBanner,
  PhotoField,
  SiNoField,
} from '../../components/form/FormControls';
import { TerminosSpeech } from '../../components/form/TerminosSpeech';
import {
  FOTO_INTERIOR_FIELDS,
  emptyPhoto,
  type FirmanteBlock,
  type HogaresFormData,
  type PhotoEvidence,
  type SiNo,
} from '../../types/hogares';

export type StepProps = {
  form: HogaresFormData;
  patch: (key: keyof HogaresFormData, value: HogaresFormData[keyof HogaresFormData]) => void;
};

export function FichaStep({
  form,
  patch,
  gpsLoading,
  onGps,
}: StepProps & { gpsLoading: boolean; onGps: () => void }) {
  return (
    <FormSection title="Ficha técnica · Diagnóstico estado actual">
      <FormField label="Contratista" value={form.contratista} onChangeText={() => undefined} editable={false} />
      <FormField
        label="Profesional encargado"
        value={form.profesionalEncargado}
        onChangeText={(t) => patch('profesionalEncargado', t)}
        placeholder="Nombre del profesional"
      />
      <FormField label="Fecha" value={form.fecha} onChangeText={() => undefined} editable={false} />
      <FormField
        label="Acta número"
        value={form.actaNumero}
        onChangeText={(t) => patch('actaNumero', t.replace(/[^0-9]/g, ''))}
        keyboardType="number-pad"
        placeholder="Ej: 1024"
      />
      <FormField
        label="Profesional interventoría"
        value={form.profesionalInterventoria}
        onChangeText={(t) => patch('profesionalInterventoria', t)}
        placeholder="Nombre del profesional de interventoría"
      />
      <FormField
        label="Interventoría"
        value={form.interventoria}
        onChangeText={(t) => patch('interventoria', t)}
        placeholder="Nombre de la interventoría"
      />
      <FormField
        label="Vereda y/o comunidad"
        value={form.veredaComunidad}
        onChangeText={(t) => patch('veredaComunidad', t)}
        placeholder="Ej: Vereda El Carmen"
      />
      <FormField label="Departamento" value={form.departamento} onChangeText={() => undefined} editable={false} />
      <FormField label="Municipio" value={form.municipio} onChangeText={() => undefined} editable={false} />
      <FormField
        label="Vivienda número"
        value={form.viviendaNumero}
        onChangeText={(t) => patch('viviendaNumero', t.replace(/[^0-9]/g, ''))}
        keyboardType="number-pad"
        placeholder="Ej: 15"
      />
      <GpsFields
        latitud={form.latitud}
        longitud={form.longitud}
        loading={gpsLoading}
        onCapture={onGps}
      />
    </FormSection>
  );
}

export function GeneralidadesStep({
  form,
  patch,
  onEnergiaChange,
}: StepProps & { onEnergiaChange: (v: SiNo) => void }) {
  return (
    <>
      <FormSection title="1. Datos del predio">
        <FormField
          label="Nombre completo del beneficiario"
          value={form.beneficiarioNombre}
          onChangeText={(t) => patch('beneficiarioNombre', t)}
          placeholder="Nombre y apellidos"
        />
        <FormField
          label="Documento de identidad"
          value={form.beneficiarioDocumento}
          onChangeText={(t) => patch('beneficiarioDocumento', t)}
          placeholder="Número de documento"
        />
        <FormField
          label="Dirección / nombre del predio"
          value={form.predioDireccion}
          onChangeText={(t) => patch('predioDireccion', t)}
          placeholder="Dirección o nombre del predio"
        />
        <FormField
          label="Teléfono"
          value={form.telefono}
          onChangeText={(t) => patch('telefono', t)}
          keyboardType="phone-pad"
          placeholder="Ej: 3001234567"
        />
        <FormField
          label="Teléfono 2 (opcional)"
          value={form.telefono2}
          onChangeText={(t) => patch('telefono2', t)}
          keyboardType="phone-pad"
          placeholder="Segundo número de contacto"
        />
        <FormField
          label="Correo electrónico"
          value={form.correoElectronico}
          onChangeText={(t) => patch('correoElectronico', t)}
          keyboardType="email-address"
          placeholder="correo@ejemplo.com"
        />
      </FormSection>

      <FormSection title="2. Servicios públicos">
        <SiNoField
          label="1. Agua y alcantarillado"
          value={form.aguaAlcantarillado}
          onChange={(v) => patch('aguaAlcantarillado', v)}
        />
        <SiNoField
          label="2. Energía (SDL)"
          value={form.energia}
          onChange={onEnergiaChange}
          hint="Si seleccionas NO, se omite el diagnóstico y se salta hasta Observaciones en sitio."
        />
        <SiNoField label="3. Gas" value={form.gas} onChange={(v) => patch('gas', v)} />
        <SiNoField
          label="5. Telefonía / Televisión / Internet"
          value={form.telefoniaTvInternet}
          onChange={(v) => patch('telefoniaTvInternet', v)}
        />
        <SiNoField
          label="Acepta la solución"
          value={form.aceptaSolucion}
          onChange={(v) => patch('aceptaSolucion', v)}
        />
        <FormField
          label="Observaciones"
          value={form.observacionesServicios}
          onChangeText={(t) => patch('observacionesServicios', t)}
          multiline
          placeholder="Observaciones sobre servicios públicos"
        />
      </FormSection>
    </>
  );
}

export function SocioeconomicaStep({
  form,
  patch,
  onPickRecibo,
  onClearRecibo,
}: StepProps & {
  onPickRecibo: () => void;
  onClearRecibo: () => void;
}) {
  return (
    <>
      <InfoBanner title="Solo base de datos">
        Esta información se envía al servidor con el acta, pero no aparece en el PDF.
      </InfoBanner>

      <FormSection title="Información socioeconómica">
        <SiNoField
          label="¿Vivienda propia? (NO = arrendada)"
          value={form.viviendaPropia}
          onChange={(v) => patch('viviendaPropia', v)}
        />

        <ChoiceGroup
          label="¿Con quién vive?"
          options={['HIJOS', 'CONYUGUE', 'PADRES', 'OTRO']}
          value=""
          onChange={() => undefined}
          multi
          values={form.viveCon}
          onChangeMulti={(values) => patch('viveCon', values)}
        />
        {form.viveCon.includes('OTRO') ? (
          <FormField
            label="¿Con quién? (otro)"
            value={form.viveConOtro}
            onChangeText={(t) => patch('viveConOtro', t)}
            placeholder="Especifica"
          />
        ) : null}

        <ChoiceGroup
          label="Estado civil"
          options={['Soltero', 'Casado', 'Unión libre', 'Viudo', 'Separado', 'Divorciado']}
          value={form.estadoCivil}
          onChange={(v) => patch('estadoCivil', v)}
        />

        <FormField
          label="Conformación del grupo familiar"
          value={form.conformacionGrupoFamiliar}
          onChangeText={(t) => patch('conformacionGrupoFamiliar', t)}
          multiline
          placeholder="Describe la conformación del grupo familiar"
        />

        <SiNoField
          label="¿Hay niños en el hogar?"
          value={form.hayNinos}
          onChange={(v) => patch('hayNinos', v)}
        />

        <ChoiceGroup
          label="Grado de escolaridad"
          options={[
            'Ninguno',
            'Primaria',
            'Bachiller',
            'Técnico',
            'Tecnólogo',
            'Universitario',
            'Otro',
          ]}
          value={form.gradoEscolaridad}
          onChange={(v) => patch('gradoEscolaridad', v)}
        />

        <FormField
          label="Actividad comercial"
          value={form.actividadComercial}
          onChangeText={(t) => patch('actividadComercial', t)}
          placeholder="Ej: Comercio, agricultura, oficios varios..."
        />

        <FormField
          label="Referencia personal · Nombre"
          value={form.referenciaPersonalNombre}
          onChangeText={(t) => patch('referenciaPersonalNombre', t)}
          placeholder="Nombre de la referencia"
        />
        <FormField
          label="Referencia personal · Teléfono"
          value={form.referenciaPersonalTelefono}
          onChangeText={(t) => patch('referenciaPersonalTelefono', t)}
          keyboardType="phone-pad"
          placeholder="Número de la referencia"
        />

        <SiNoField
          label="¿Trabaja?"
          value={form.trabaja}
          onChange={(v) => patch('trabaja', v)}
        />

        <PhotoField
          label="Recibo público"
          uri={form.reciboPublicoUri}
          onPick={onPickRecibo}
          onClear={onClearRecibo}
          placeholderText="Adjuntar foto del recibo público"
        />
      </FormSection>
    </>
  );
}

export function UbicacionStep({
  form,
  patch,
  onPickPhoto,
}: StepProps & { onPickPhoto: () => void }) {
  return (
    <>
      <FormSection title="Ruta utilizada">
        <FormField
          label="Descripción"
          value={form.rutaDescripcion}
          onChangeText={(t) => patch('rutaDescripcion', t)}
          multiline
        />
        <PhotoField
          label="Foto / captura de Google Maps"
          uri={form.rutaFotoUri}
          onPick={onPickPhoto}
          onClear={() => patch('rutaFotoUri', '')}
          placeholderText="Adjuntar captura de Google Maps"
        />
      </FormSection>

      <FormSection title="Referentes geográficos">
        <SiNoField
          label="Ríos"
          value={form.referentesGeograficos.rios}
          onChange={(v) =>
            patch('referentesGeograficos', { ...form.referentesGeograficos, rios: v })
          }
        />
        <SiNoField
          label="Quebradas"
          value={form.referentesGeograficos.quebradas}
          onChange={(v) =>
            patch('referentesGeograficos', { ...form.referentesGeograficos, quebradas: v })
          }
        />
        <SiNoField
          label="Cerros"
          value={form.referentesGeograficos.cerros}
          onChange={(v) =>
            patch('referentesGeograficos', { ...form.referentesGeograficos, cerros: v })
          }
        />
        <SiNoField
          label="Otros"
          value={form.referentesGeograficos.otros}
          onChange={(v) =>
            patch('referentesGeograficos', { ...form.referentesGeograficos, otros: v })
          }
        />
        <FormField
          label="¿Cuál?"
          value={form.referentesGeograficos.cual}
          onChangeText={(t) =>
            patch('referentesGeograficos', { ...form.referentesGeograficos, cual: t })
          }
        />
      </FormSection>

      <FormSection title="Referentes edificaciones">
        <SiNoField
          label="Estaciones de policía"
          value={form.referentesEdificaciones.estacionesPolicia}
          onChange={(v) =>
            patch('referentesEdificaciones', {
              ...form.referentesEdificaciones,
              estacionesPolicia: v,
            })
          }
        />
        <SiNoField
          label="Salones comunales"
          value={form.referentesEdificaciones.salonesComunales}
          onChange={(v) =>
            patch('referentesEdificaciones', {
              ...form.referentesEdificaciones,
              salonesComunales: v,
            })
          }
        />
        <SiNoField
          label="Iglesias"
          value={form.referentesEdificaciones.iglesias}
          onChange={(v) =>
            patch('referentesEdificaciones', { ...form.referentesEdificaciones, iglesias: v })
          }
        />
        <SiNoField
          label="Colegios"
          value={form.referentesEdificaciones.colegios}
          onChange={(v) =>
            patch('referentesEdificaciones', { ...form.referentesEdificaciones, colegios: v })
          }
        />
        <FormField
          label="¿Cuál?"
          value={form.referentesEdificaciones.cual}
          onChangeText={(t) =>
            patch('referentesEdificaciones', { ...form.referentesEdificaciones, cual: t })
          }
        />
      </FormSection>

      <FormSection title="Traslado">
        <FormField
          label="Tiempo de traslado"
          value={form.tiempoTraslado}
          onChangeText={(t) => patch('tiempoTraslado', t)}
          placeholder="Ej: 45 minutos"
        />
        <FormField
          label="Transporte utilizado"
          value={form.transporteUtilizado}
          onChangeText={(t) => patch('transporteUtilizado', t)}
        />
      </FormSection>
    </>
  );
}

export function ViviendaStep({ form, patch }: StepProps) {
  return (
    <>
      <FormSection title="Tipo de vivienda">
        <ChoiceGroup
          label="Selecciona una o varias"
          options={['Casa', 'Choza', 'Palafito', 'Otro']}
          value=""
          onChange={() => undefined}
          multi
          values={form.tipoVivienda}
          onChangeMulti={(values) => patch('tipoVivienda', values)}
        />
        {form.tipoVivienda.includes('Otro') ? (
          <FormField
            label="¿Cuál?"
            value={form.tipoViviendaOtro}
            onChangeText={(t) => patch('tipoViviendaOtro', t)}
          />
        ) : null}
      </FormSection>

      <FormSection title="Material predominante techo">
        <ChoiceGroup
          label="Selecciona una o varias"
          options={['Eternit', 'Barro', 'Paja', 'Plástico', 'Plancha', 'Zinc', 'Otro']}
          value=""
          onChange={() => undefined}
          multi
          values={form.materialTecho}
          onChangeMulti={(values) => patch('materialTecho', values)}
        />
        {form.materialTecho.includes('Otro') ? (
          <FormField
            label="¿Cuál?"
            value={form.materialTechoOtro}
            onChangeText={(t) => patch('materialTechoOtro', t)}
          />
        ) : null}
      </FormSection>

      <FormSection title="Material predominante cerramiento">
        <ChoiceGroup
          label="Selecciona una o varias"
          options={[
            'Mampostería',
            'Fique',
            'Maderas',
            'Plástico',
            'Tapiales',
            'Costal',
            'Bareque',
            'Otro',
          ]}
          value=""
          onChange={() => undefined}
          multi
          values={form.materialCerramiento}
          onChangeMulti={(values) => patch('materialCerramiento', values)}
        />
        {form.materialCerramiento.includes('Otro') ? (
          <FormField
            label="¿Cuál?"
            value={form.materialCerramientoOtro}
            onChangeText={(t) => patch('materialCerramientoOtro', t)}
          />
        ) : null}
      </FormSection>

      <FormSection title="Observaciones">
        <FormField
          label="Observaciones particulares"
          value={form.observacionesParticulares}
          onChangeText={(t) => patch('observacionesParticulares', t)}
          multiline
        />
        <FormField
          label="Observaciones generales"
          value={form.observacionesGenerales}
          onChangeText={(t) => patch('observacionesGenerales', t)}
          multiline
        />
      </FormSection>
    </>
  );
}

export function LevantamientoStep({ form, patch }: StepProps) {
  return (
    <>
      <FormSection title="Fluido eléctrico">
        <SiNoField
          label="¿La vivienda cuenta con fluido eléctrico?"
          value={form.fluidoElectrico}
          onChange={(v) => patch('fluidoElectrico', v)}
        />
        <ChoiceGroup
          label="Tipo de alimentación"
          options={['Interconexión', 'Fotovoltaico', 'Otro']}
          value={form.tipoAlimentacion}
          onChange={(v) => patch('tipoAlimentacion', v)}
        />
        {form.tipoAlimentacion === 'Otro' ? (
          <FormField
            label="¿Cuál?"
            value={form.tipoAlimentacionCual}
            onChangeText={(t) => patch('tipoAlimentacionCual', t)}
          />
        ) : null}
      </FormSection>

      <FormSection title="Espacio para instalación del mástil">
        <ChoiceGroup
          label="¿La vivienda cumple con el espacio necesario?"
          options={['Pared', 'Techo', 'Piso']}
          value=""
          onChange={() => undefined}
          multi
          values={form.espacioMastil}
          onChangeMulti={(values) => patch('espacioMastil', values)}
        />
        <FormField
          label="Observación"
          value={form.espacioMastilObservacion}
          onChangeText={(t) => patch('espacioMastilObservacion', t)}
          multiline
        />
      </FormSection>

      <FormSection title="Árboles">
        <SiNoField
          label="¿Existe presencia de árboles de gran tamaño?"
          value={form.presenciaArboles}
          onChange={(v) => patch('presenciaArboles', v)}
        />
        <FormField
          label="¿De qué tamaño?"
          value={form.arbolesTamano}
          onChangeText={(t) => patch('arbolesTamano', t)}
        />
        <SiNoField
          label="¿Se puede podar?"
          value={form.arbolesSePuedePodar}
          onChange={(v) => patch('arbolesSePuedePodar', v)}
        />
      </FormSection>

      <FormSection title="Distancia y fibra">
        <FormField
          label="Distancia entre cada una de las casas de la comunidad"
          value={form.distanciaCasas}
          onChangeText={(t) => patch('distanciaCasas', t)}
        />
        <SiNoField
          label="¿Es posible tender fibra por su cercanía?"
          value={form.tenderFibra}
          onChange={(v) => patch('tenderFibra', v)}
        />
      </FormSection>

      <FormSection title="Acceso">
        <SiNoField
          label="¿Se puede acceder de forma fácil con vehículo?"
          value={form.accesoVehiculo}
          onChange={(v) => patch('accesoVehiculo', v)}
        />
        <FormField
          label="Forma de acceder"
          value={form.formaAcceder}
          onChangeText={(t) => patch('formaAcceder', t)}
          multiline
        />
      </FormSection>
    </>
  );
}

export function RiesgosStep({ form, patch }: StepProps) {
  return (
    <>
      <FormSection title="Inundación">
        <SiNoField
          label="¿La zona tiene riesgo de inundación?"
          value={form.riesgoInundacion}
          onChange={(v) => patch('riesgoInundacion', v)}
        />
        <FormField
          label="¿Cuál es la cota de inundación?"
          value={form.cotaInundacion}
          onChangeText={(t) => patch('cotaInundacion', t)}
        />
        <SiNoField
          label="¿Es necesario un plan de manejo de aguas lluvia?"
          value={form.planAguasLluvia}
          onChange={(v) => patch('planAguasLluvia', v)}
        />
      </FormSection>

      <FormSection title="Deslizamientos">
        <SiNoField
          label="¿La zona tiene riesgo de deslizamientos?"
          value={form.riesgoDeslizamientos}
          onChange={(v) => patch('riesgoDeslizamientos', v)}
        />
      </FormSection>

      <FormSection title="Seguridad">
        <SiNoField
          label="¿Riesgos públicos o posibles hurtos futuros?"
          value={form.riesgosPublicos}
          onChange={(v) => patch('riesgosPublicos', v)}
        />
      </FormSection>

      <FormSection title="Riesgos eléctricos">
        <SiNoField
          label="¿Riesgo por sistemas eléctricos existentes?"
          value={form.riesgosElectricos}
          onChange={(v) => patch('riesgosElectricos', v)}
        />
      </FormSection>
    </>
  );
}

export function SocializacionStep() {
  return (
    <>
      <InfoBanner title="Socialización">
        Se le informa que cada usuario será beneficiario del servicio de internet que, para este
        caso, se acepta la instalación de los equipos respectivos.
      </InfoBanner>
      <TerminosSpeech />
    </>
  );
}

export function FotosStep({
  form,
  onPickEvidence,
  onClearEvidence,
}: {
  form: HogaresFormData;
  onPickEvidence: (key: (typeof FOTO_INTERIOR_FIELDS)[number]['key'], withCoords: boolean) => void;
  onClearEvidence: (key: (typeof FOTO_INTERIOR_FIELDS)[number]['key']) => void;
}) {
  return (
    <FormSection title="III. Registro fotográfico interior">
      {FOTO_INTERIOR_FIELDS.map((item) => {
        const photo = form[item.key] as PhotoEvidence;
        const coordsText =
          item.withCoords && photo.uri
            ? `Coords: ${photo.latitud || '—'}, ${photo.longitud || '—'}`
            : undefined;

        return (
          <PhotoField
            key={item.key}
            label={`${item.label}${item.withCoords ? ' (con coordenadas)' : ''}`}
            uri={photo.uri}
            coordsText={coordsText}
            onPick={() => onPickEvidence(item.key, item.withCoords)}
            onClear={() => onClearEvidence(item.key)}
            placeholderText="Tomar o adjuntar 1 fotografía"
          />
        );
      })}
    </FormSection>
  );
}

export function DocumentoStep({
  form,
  patch,
  onPickEvidence,
}: StepProps & {
  onPickEvidence: (key: 'docIdentidadFrontal' | 'docIdentidadPosterior') => void;
}) {
  return (
    <FormSection title="IV. Documento de identificación del beneficiario">
      <PhotoField
        label="12. Documento de identidad - Frontal"
        uri={form.docIdentidadFrontal.uri}
        onPick={() => onPickEvidence('docIdentidadFrontal')}
        onClear={() => patch('docIdentidadFrontal', emptyPhoto())}
      />
      <FormField
        label="Observaciones (frontal)"
        value={form.docIdentidadFrontalObs}
        onChangeText={(t) => patch('docIdentidadFrontalObs', t)}
        multiline
      />
      <PhotoField
        label="13. Documento de identidad - Posterior"
        uri={form.docIdentidadPosterior.uri}
        onPick={() => onPickEvidence('docIdentidadPosterior')}
        onClear={() => patch('docIdentidadPosterior', emptyPhoto())}
      />
      <FormField
        label="Observaciones (posterior)"
        value={form.docIdentidadPosteriorObs}
        onChangeText={(t) => patch('docIdentidadPosteriorObs', t)}
        multiline
      />
    </FormSection>
  );
}

export function InfoImportanteStep({ form, patch }: StepProps) {
  return (
    <>
      <InfoBanner title="V. Información importante">
        El firmante autoriza el registro de la información de replanteo de la vivienda y autoriza
        permanentemente actividades de instalación para la prestación del servicio de Internet.
      </InfoBanner>

      <FormSection title="Limitaciones técnicas">
        <SiNoField
          label="¿Existen limitaciones técnicas en la ubicación?"
          value={form.limitacionesTecnicas}
          onChange={(v) => patch('limitacionesTecnicas', v)}
        />
        {form.limitacionesTecnicas === 'SI' ? (
          <FormField
            label="Descripción de la limitación"
            value={form.limitacionesTecnicasDesc}
            onChangeText={(t) => patch('limitacionesTecnicasDesc', t)}
            multiline
          />
        ) : null}
      </FormSection>

      <FormSection title="Aspectos de seguridad">
        <InfoBanner title="Nota">
          Existen aspectos de seguridad que se deben tener en cuenta para evitar (vandalismo, robo,
          entre otros).
        </InfoBanner>
        <SiNoField
          label="¿Existen aspectos de seguridad a considerar?"
          value={form.aspectosSeguridad}
          onChange={(v) => patch('aspectosSeguridad', v)}
        />
        {form.aspectosSeguridad === 'SI' ? (
          <FormField
            label="Descripción"
            value={form.aspectosSeguridadDesc}
            onChangeText={(t) => patch('aspectosSeguridadDesc', t)}
            multiline
          />
        ) : null}
      </FormSection>

      <InfoBanner title="Aviso">
        En caso de que no se acepte la instalación de los equipos, no se prestará el servicio de
        Internet y el usuario no tendrá derecho al servicio posteriormente.
      </InfoBanner>
    </>
  );
}

export function ObservacionesSitioStep({ form, patch, sinEnergia }: StepProps & { sinEnergia: boolean }) {
  return (
    <>
      {sinEnergia ? <TerminosSpeech /> : null}
      <FormSection title="VI. Observaciones en sitio">
        {sinEnergia ? (
          <InfoBanner title="Flujo corto">
            Energía (SDL) = NO. Se omitió el diagnóstico detallado. Registra aquí las observaciones
            en sitio.
          </InfoBanner>
        ) : null}
        <FormField
          label="Observaciones"
          value={form.observacionesEnSitio}
          onChangeText={(t) => patch('observacionesEnSitio', t)}
          multiline
          placeholder="Describe lo observado en sitio..."
        />
      </FormSection>
    </>
  );
}

export function FirmasStep({
  form,
  onChangeFirmante,
  onRequestDrawSignature,
  onUploadSignature,
  onClearSignature,
  onUploadFotoPropietario,
  onClearFotoPropietario,
}: {
  form: HogaresFormData;
  onChangeFirmante: (
    role: 'tecnico' | 'propietario' | 'testigo1' | 'testigo2',
    field: 'nombre' | 'cedula',
    value: string,
  ) => void;
  onRequestDrawSignature: (
    role: 'tecnico' | 'propietario' | 'testigo1' | 'testigo2',
  ) => void;
  onUploadSignature: (
    role: 'tecnico' | 'propietario' | 'testigo1' | 'testigo2',
  ) => void;
  onClearSignature: (
    role: 'tecnico' | 'propietario' | 'testigo1' | 'testigo2',
  ) => void;
  onUploadFotoPropietario: () => void;
  onClearFotoPropietario: () => void;
}) {
  return (
    <>
      <FirmanteCard
        title="Firma técnico"
        required
        value={form.tecnico}
        onChangeNombre={(v) => onChangeFirmante('tecnico', 'nombre', v)}
        onChangeCedula={(v) => onChangeFirmante('tecnico', 'cedula', v)}
        onDraw={() => onRequestDrawSignature('tecnico')}
        onUploadFirma={() => onUploadSignature('tecnico')}
        onClearFirma={() => onClearSignature('tecnico')}
      />
      <FirmanteCard
        title="Firma propietario"
        required
        value={form.propietario}
        onChangeNombre={(v) => onChangeFirmante('propietario', 'nombre', v)}
        onChangeCedula={(v) => onChangeFirmante('propietario', 'cedula', v)}
        onDraw={() => onRequestDrawSignature('propietario')}
        onUploadFirma={() => onUploadSignature('propietario')}
        onClearFirma={() => onClearSignature('propietario')}
        showFotoCedula
        onUploadFoto={onUploadFotoPropietario}
        onClearFoto={onClearFotoPropietario}
      />
      <FirmanteCard
        title="Firma testigo 1"
        value={form.testigo1}
        onChangeNombre={(v) => onChangeFirmante('testigo1', 'nombre', v)}
        onChangeCedula={(v) => onChangeFirmante('testigo1', 'cedula', v)}
        onDraw={() => onRequestDrawSignature('testigo1')}
        onUploadFirma={() => onUploadSignature('testigo1')}
        onClearFirma={() => onClearSignature('testigo1')}
      />
      <FirmanteCard
        title="Firma testigo 2"
        value={form.testigo2}
        onChangeNombre={(v) => onChangeFirmante('testigo2', 'nombre', v)}
        onChangeCedula={(v) => onChangeFirmante('testigo2', 'cedula', v)}
        onDraw={() => onRequestDrawSignature('testigo2')}
        onUploadFirma={() => onUploadSignature('testigo2')}
        onClearFirma={() => onClearSignature('testigo2')}
      />
    </>
  );
}

function FirmanteCard({
  title,
  required,
  value,
  onChangeNombre,
  onChangeCedula,
  onDraw,
  onUploadFirma,
  onClearFirma,
  showFotoCedula,
  onUploadFoto,
  onClearFoto,
}: {
  title: string;
  required?: boolean;
  value: FirmanteBlock;
  onChangeNombre: (v: string) => void;
  onChangeCedula: (v: string) => void;
  onDraw: () => void;
  onUploadFirma: () => void;
  onClearFirma: () => void;
  showFotoCedula?: boolean;
  onUploadFoto?: () => void;
  onClearFoto?: () => void;
}) {
  return (
    <FormSection title={title}>
      {!required ? (
        <Text style={firmanteStyles.optional}>
          Opcional: puedes dejarlo vacío si no aplica.
        </Text>
      ) : null}
      <FormField
        label="Nombre"
        value={value.nombre}
        onChangeText={onChangeNombre}
        placeholder="Nombre completo"
      />
      <FormField
        label="Cédula"
        value={value.cedula}
        onChangeText={onChangeCedula}
        keyboardType="number-pad"
        placeholder="Número de cédula"
      />

      {value.firmaUri ? (
        <View>
          <Image source={{ uri: value.firmaUri }} style={firmanteStyles.preview} resizeMode="contain" />
          <Pressable style={firmanteStyles.clearBtn} onPress={onClearFirma}>
            <Text style={firmanteStyles.clearText}>Quitar firma</Text>
          </Pressable>
        </View>
      ) : (
        <View style={firmanteStyles.emptyBox}>
          <Text style={firmanteStyles.emptyText}>Sin firma aún</Text>
        </View>
      )}

      <View style={firmanteStyles.row}>
        <Pressable style={firmanteStyles.btn} onPress={onDraw}>
          <Text style={firmanteStyles.btnText}>Firmar</Text>
        </Pressable>
        <Pressable style={firmanteStyles.btnAlt} onPress={onUploadFirma}>
          <Text style={firmanteStyles.btnAltText}>Subir firma</Text>
        </Pressable>
      </View>

      {showFotoCedula && onUploadFoto && onClearFoto ? (
        <PhotoField
          label="Foto del propietario con la cédula en la mano"
          uri={value.fotoConCedulaUri}
          onPick={onUploadFoto}
          onClear={onClearFoto}
          placeholderText="Tomar o adjuntar foto con cédula"
        />
      ) : null}
    </FormSection>
  );
}

const firmanteStyles = StyleSheet.create({
  optional: {
    color: '#7A8FA1',
    marginBottom: 8,
    fontSize: 12,
  },
  preview: {
    width: '100%',
    height: 110,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(7, 50, 79, 0.12)',
    marginBottom: 8,
  },
  clearBtn: {
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  clearText: {
    color: '#C0392B',
    fontWeight: '600',
    fontSize: 13,
  },
  emptyBox: {
    height: 90,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(7, 50, 79, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    backgroundColor: '#F4F7FA',
  },
  emptyText: {
    color: '#7A8FA1',
    fontSize: 13,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 4,
  },
  btn: {
    flex: 1,
    backgroundColor: '#07324F',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  btnText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  btnAlt: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(7, 50, 79, 0.18)',
    paddingVertical: 12,
    alignItems: 'center',
  },
  btnAltText: {
    color: '#07324F',
    fontWeight: '700',
  },
});

