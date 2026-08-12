import { StyleSheet, Text, View } from 'react-native';

type Block = {
  title: string;
  body: string;
  bullets?: string[];
};

const BLOCKS: Block[] = [
  {
    title: 'Medina se conecta con el futuro',
    body:
      'El municipio de Medina cuenta con un proyecto de Internet de Acceso Público, auspiciado por el Ministerio de Tecnologías de la Información y las Comunicaciones – MinTIC y ENLAZA – Grupo Energía Bogotá (GEB).',
  },
  {
    title: 'Internet gratuito por 4 años',
    body:
      'El servicio de Internet será gratuito durante cuatro (4) años, beneficiando a los hogares y comunidades vinculadas al proyecto. Una vez finalizado este periodo, el proyecto pasará a la Alcaldía Municipal de Medina, de acuerdo con las condiciones establecidas para garantizar su continuidad.',
  },
  {
    title: 'Los equipos son en comodato',
    body:
      'Los equipos instalados en los hogares y en las Zonas WiFi son suministrados en calidad de comodato. Por eso, no son para la venta ni deben ser retirados, trasladados o manipulados sin autorización.',
  },
  {
    title: 'Cuidarlos es responsabilidad de todos',
    body: 'Cada familia y usuario beneficiario tiene el compromiso de:',
    bullets: [
      'Cuidar y proteger los equipos.',
      'Utilizarlos adecuadamente.',
      'No desconectarlos ni manipularlos sin autorización.',
      'Prevenir daños, pérdidas o hurtos.',
      'Reportar oportunamente cualquier daño o situación de riesgo.',
      'Hacer un uso responsable del servicio.',
      'Proteger las Zonas WiFi para beneficio de toda la comunidad.',
    ],
  },
  {
    title: 'Creemos en el sentido de pertenencia',
    body:
      'Esta infraestructura representa una oportunidad para Medina: educación, trabajo, emprendimiento, comunicación, acceso a servicios digitales y desarrollo comunitario. El buen funcionamiento del proyecto depende también de nuestro compromiso.',
  },
];

/** Guion que el técnico debe leerle al usuario en la visita. */
export function TerminosSpeech() {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.kicker}>Léelo en voz alta al usuario</Text>
        <Text style={styles.headerTitle}>Términos y condiciones del proyecto</Text>
        <Text style={styles.headerHint}>
          Explica estos puntos con claridad antes de continuar. El usuario debe entender el
          servicio, el comodato y su responsabilidad con los equipos.
        </Text>
      </View>

      {BLOCKS.map((block) => (
        <View key={block.title} style={styles.block}>
          <Text style={styles.blockTitle}>{block.title}</Text>
          <Text style={styles.blockBody}>{block.body}</Text>
          {block.bullets?.map((item) => (
            <View key={item} style={styles.bulletRow}>
              <Text style={styles.bulletMark}>•</Text>
              <Text style={styles.bulletText}>{item}</Text>
            </View>
          ))}
        </View>
      ))}

      <View style={styles.reminder}>
        <Text style={styles.reminderLabel}>Recuerda</Text>
        <Text style={styles.reminderLine}>El internet es gratuito.</Text>
        <Text style={styles.reminderLine}>Los equipos son en comodato.</Text>
        <Text style={styles.reminderLine}>Cuidarlos es responsabilidad de todos.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(7, 50, 79, 0.12)',
    overflow: 'hidden',
    marginBottom: 16,
  },
  header: {
    backgroundColor: '#07324F',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  kicker: {
    color: '#8FD4C8',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 6,
  },
  headerHint: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 13,
    lineHeight: 18,
  },
  block: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 4,
  },
  blockTitle: {
    color: '#07324F',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 6,
  },
  blockBody: {
    color: '#244A63',
    fontSize: 13.5,
    lineHeight: 20,
    marginBottom: 8,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
    paddingRight: 8,
  },
  bulletMark: {
    color: '#1A7A6D',
    fontSize: 16,
    lineHeight: 20,
    marginRight: 8,
    fontWeight: '700',
  },
  bulletText: {
    flex: 1,
    color: '#244A63',
    fontSize: 13.5,
    lineHeight: 20,
  },
  reminder: {
    margin: 16,
    marginTop: 10,
    backgroundColor: '#E8F6F3',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(26, 122, 109, 0.2)',
  },
  reminderLabel: {
    color: '#1A7A6D',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  reminderLine: {
    color: '#07324F',
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 20,
  },
});
