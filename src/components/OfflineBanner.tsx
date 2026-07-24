import { StyleSheet, Text, View } from 'react-native';

type OfflineBannerProps = {
  visible: boolean;
  message?: string;
};

export function OfflineBanner({
  visible,
  message = 'Sin conexión. Puedes trabajar offline; la subida al servidor estará bloqueada.',
}: OfflineBannerProps) {
  if (!visible) return null;
  return (
    <View style={styles.banner}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: 'rgba(212, 160, 23, 0.2)',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(138, 106, 16, 0.25)',
  },
  text: {
    color: '#8A6A10',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
});
