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
import type { FirmanteBlock, PhotoEvidence, SiNo } from '../../types/hogares';
import { PAC_FOTO_FIELDS, type PacFormData } from '../../types/pac';

export type PacStepProps = {
  form: PacFormData;
  patch: (key: keyof PacFormData, value: PacFormData[keyof PacFormData]) => void;
};

export function PacFichaStep({
  form,
  patch,
  gpsLoading,
  onGps,
}: PacStepProps & { gpsLoading: boolean; onGps: () => void }) {
  return (
    <FormSection title="Ficha técnica · Diagnóstico estado actual de los PAC y CC">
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
        label="PAC / CC número"
        value={form.pacNumero}
        onChangeText={(t) => patch('pacNumero', t.replace(/[^0-9A-Za-z\-]/g, ''))}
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

export function PacGeneralidadesStep({
  form,
  patch,
  onEnergiaChange,
}: PacStepProps & { onEnergiaChange: (v: SiNo) => void }) {
  return (
    <>
      <FormSection title="1. Datos del predio / comunidad">
        <FormField
          label="Nombre completo del beneficiario / representante"
          value={form.beneficiarioNombre}
          onChangeText={(t) => patch('beneficiarioNombre', t)}
          placeholder="Nombre completo"
        />
        <FormField
          label="Documento de identidad"
          value={form.beneficiarioDocumento}
          onChangeText={(t) => patch('beneficiarioDocumento', t.replace(/[^0-9]/g, ''))}
          keyboardType="number-pad"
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
          onChangeText={(t) => patch('telefono', t.replace(/[^0-9]/g, ''))}
          keyboardType="phone-pad"
          placeholder="Celular o fijo"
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
          label="Observaciones generales"
          value={form.observacionesServicios}
          onChangeText={(t) => patch('observacionesServicios', t)}
          multiline
          placeholder="Observaciones de servicios..."
        />
      </FormSection>
    </>
  );
}

export function PacUbicacionStep({
  form,
  patch,
  onPickPhoto,
}: PacStepProps & { onPickPhoto: () => void }) {
  const geo = form.referentesGeograficos;
  const edi = form.referentesEdificaciones;

  return (
    <>
      <FormSection title="Ruta utilizada">
        <FormField
          label="Descripción de la ruta"
          value={form.rutaDescripcion}
          onChangeText={(t) => patch('rutaDescripcion', t)}
          multiline
          placeholder="Describe cómo llegar al PAC/CC..."
        />
        <PhotoField
          label="Foto de la ruta / mapa"
          uri={form.rutaFotoUri}
          onPick={onPickPhoto}
          onClear={() => patch('rutaFotoUri', '')}
          placeholderText="Tomar o adjuntar foto"
        />
      </FormSection>

      <FormSection title="Referentes geográficos">
        <SiNoField
          label="Ríos"
          value={geo.rios}
          onChange={(v) => patch('referentesGeograficos', { ...geo, rios: v })}
        />
        <SiNoField
          label="Quebradas"
          value={geo.quebradas}
          onChange={(v) => patch('referentesGeograficos', { ...geo, quebradas: v })}
        />
        <SiNoField
          label="Cerros"
          value={geo.cerros}
          onChange={(v) => patch('referentesGeograficos', { ...geo, cerros: v })}
        />
        <SiNoField
          label="Otros"
          value={geo.otros}
          onChange={(v) => patch('referentesGeograficos', { ...geo, otros: v })}
        />
        <FormField
          label="¿Cuál?"
          value={geo.cual}
          onChangeText={(t) => patch('referentesGeograficos', { ...geo, cual: t })}
          placeholder="Especificar"
        />
      </FormSection>

      <FormSection title="Referentes edificaciones">
        <SiNoField
          label="Estaciones de Policía"
          value={edi.estacionesPolicia}
          onChange={(v) =>
            patch('referentesEdificaciones', { ...edi, estacionesPolicia: v })
          }
        />
        <SiNoField
          label="Salones comunales"
          value={edi.salonesComunales}
          onChange={(v) =>
            patch('referentesEdificaciones', { ...edi, salonesComunales: v })
          }
        />
        <SiNoField
          label="Iglesias"
          value={edi.iglesias}
          onChange={(v) => patch('referentesEdificaciones', { ...edi, iglesias: v })}
        />
        <SiNoField
          label="Colegios"
          value={edi.colegios}
          onChange={(v) => patch('referentesEdificaciones', { ...edi, colegios: v })}
        />
        <FormField
          label="¿Cuál?"
          value={edi.cual}
          onChangeText={(t) => patch('referentesEdificaciones', { ...edi, cual: t })}
          placeholder="Especificar"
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
          placeholder="Ej: Motocicleta"
        />
      </FormSection>
    </>
  );
}

export function PacLevantamientoStep({ form, patch }: PacStepProps) {
  return (
    <FormSection title="II. Levantamiento PAC/CC">
      <SiNoField
        label="¿La Comunidad y/o Punto de Acceso Comunitario cuenta con fluido eléctrico?"
        value={form.fluidoElectricoPac}
        onChange={(v) => patch('fluidoElectricoPac', v)}
      />
      <ChoiceGroup
        label="Tipo de alimentación"
        options={['Interconexión', 'Fotovoltaico']}
        value={form.tipoAlimentacion}
        onChange={(opt) => patch('tipoAlimentacion', opt)}
      />
      <SiNoField
        label="¿La Comunidad y/o punto de acceso comunitario cumple con el espacio necesario para la instalación de un poste de 16 Mts?"
        value={form.espacioPoste16mts}
        onChange={(v) => patch('espacioPoste16mts', v)}
      />
      <FormField
        label="Observación espacio poste"
        value={form.espacioPosteObservacion}
        onChangeText={(t) => patch('espacioPosteObservacion', t)}
        multiline
        placeholder="Observaciones..."
      />
      <SiNoField
        label="¿Existe presencia de árboles de gran tamaño (tronco, copa) en el PAC/CC?"
        value={form.presenciaArboles}
        onChange={(v) => patch('presenciaArboles', v)}
      />
      <FormField
        label="¿De qué tamaño?"
        value={form.arbolesTamano}
        onChangeText={(t) => patch('arbolesTamano', t)}
        placeholder="Ej: Mediano / Alto"
      />
      <SiNoField
        label="¿Se puede retirar?"
        value={form.arbolesSePuedeRetirar}
        onChange={(v) => patch('arbolesSePuedeRetirar', v)}
      />
      <SiNoField
        label="¿Se puede acceder de forma fácil a la PAC/CC con vehículo?"
        value={form.accesoVehiculo}
        onChange={(v) => patch('accesoVehiculo', v)}
      />
      <FormField
        label="Forma de acceder"
        value={form.formaAcceder}
        onChangeText={(t) => patch('formaAcceder', t)}
        placeholder="Ej: A pie / Motocicleta"
      />
    </FormSection>
  );
}

export function PacSocializacionStep() {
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

export function PacFotosStep({
  form,
  onPickEvidence,
  onClearEvidence,
  patch,
}: {
  form: PacFormData;
  onPickEvidence: (key: (typeof PAC_FOTO_FIELDS)[number]['key'], withCoords: boolean) => void;
  onClearEvidence: (key: (typeof PAC_FOTO_FIELDS)[number]['key']) => void;
  patch: PacStepProps['patch'];
}) {
  return (
    <FormSection title="Registro fotográfico PAC/CC">
      {PAC_FOTO_FIELDS.map((item) => {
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
      <FormField
        label="Distancia calculada PAC/CC ↔ hogares seleccionados"
        value={form.distanciaPacHogares}
        onChangeText={(t) => patch('distanciaPacHogares', t)}
        multiline
        placeholder="Ej: PAC–Hogar 1: 50 m; PAC–Hogar 2: 80 m..."
      />
    </FormSection>
  );
}

export function PacInfoImportanteStep({ form, patch }: PacStepProps) {
  return (
    <FormSection title="Información importante">
      <InfoBanner title="Autorización">
        Que el firmante autoriza de manera permanente que en este sitio se realicen actividades
        de instalación de la Zona WiFi.
      </InfoBanner>
      <SiNoField
        label="Se presentan limitaciones técnicas en la ubicación indicada"
        value={form.limitacionesTecnicas}
        onChange={(v) => patch('limitacionesTecnicas', v)}
      />
      <FormField
        label="Si es sí, ¿cuál es?"
        value={form.limitacionesTecnicasDesc}
        onChangeText={(t) => patch('limitacionesTecnicasDesc', t)}
        multiline
        placeholder="Describe la limitación..."
      />
      <SiNoField
        label="Existen aspectos de seguridad a tener en cuenta (vandalismo, robo, entre otros)"
        value={form.aspectosSeguridad}
        onChange={(v) => patch('aspectosSeguridad', v)}
      />
      <FormField
        label="Detalle de aspectos de seguridad"
        value={form.aspectosSeguridadDesc}
        onChangeText={(t) => patch('aspectosSeguridadDesc', t)}
        multiline
        placeholder="Describe los aspectos..."
      />
      <InfoBanner title="Aviso">
        En el caso que no se acepte la instalación de los equipos por tanto no se presentará el
        servicio de internet WiFi, la comunidad no tendrá derecho al servicio posteriormente.
      </InfoBanner>
    </FormSection>
  );
}

export function PacObservacionesSitioStep({ form, patch }: PacStepProps) {
  return (
    <FormSection title="Observaciones en sitio">
      <FormField
        label="Observaciones"
        value={form.observacionesEnSitio}
        onChangeText={(t) => patch('observacionesEnSitio', t)}
        multiline
        placeholder="Describe lo observado en sitio..."
      />
    </FormSection>
  );
}

export function PacFirmasStep({
  form,
  onChangeFirmante,
  onRequestDrawSignature,
  onUploadSignature,
  onClearSignature,
  onUploadFotoPropietario,
  onClearFotoPropietario,
}: {
  form: PacFormData;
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
      <PacFirmanteCard
        title="Firma técnico"
        required
        value={form.tecnico}
        onChangeNombre={(v) => onChangeFirmante('tecnico', 'nombre', v)}
        onChangeCedula={(v) => onChangeFirmante('tecnico', 'cedula', v)}
        onDraw={() => onRequestDrawSignature('tecnico')}
        onUploadFirma={() => onUploadSignature('tecnico')}
        onClearFirma={() => onClearSignature('tecnico')}
      />
      <PacFirmanteCard
        title="Firma propietario / representante"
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
      <PacFirmanteCard
        title="Firma testigo 1"
        value={form.testigo1}
        onChangeNombre={(v) => onChangeFirmante('testigo1', 'nombre', v)}
        onChangeCedula={(v) => onChangeFirmante('testigo1', 'cedula', v)}
        onDraw={() => onRequestDrawSignature('testigo1')}
        onUploadFirma={() => onUploadSignature('testigo1')}
        onClearFirma={() => onClearSignature('testigo1')}
      />
      <PacFirmanteCard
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

function PacFirmanteCard({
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
          label="Foto del propietario/representante con la cédula en la mano"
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
  optional: { color: '#7A8FA1', marginBottom: 8, fontSize: 12 },
  preview: {
    width: '100%',
    height: 110,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(7, 50, 79, 0.12)',
    marginBottom: 8,
  },
  clearBtn: { alignSelf: 'flex-start', marginBottom: 10 },
  clearText: { color: '#C0392B', fontWeight: '600', fontSize: 13 },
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
  emptyText: { color: '#7A8FA1' },
  row: { flexDirection: 'row', gap: 8 },
  btn: {
    flex: 1,
    backgroundColor: '#07324F',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  btnText: { color: '#FFF', fontWeight: '700' },
  btnAlt: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(7, 50, 79, 0.2)',
    paddingVertical: 12,
    alignItems: 'center',
  },
  btnAltText: { color: '#07324F', fontWeight: '700' },
});
