import { StyleSheet, View } from 'react-native';

export function LoginBackground() {
  return (
    <View style={styles.root} pointerEvents="none">
      <View style={styles.base} />
      <View style={styles.gradientSoft} />

      <View style={[styles.blob, styles.blobTopLeft]} />
      <View style={[styles.blob, styles.blobTopRight]} />
      <View style={[styles.blob, styles.blobBottom]} />

      <View style={[styles.hex, styles.hexOne]} />
      <View style={[styles.hex, styles.hexTwo]} />
      <View style={[styles.hex, styles.hexThree]} />

      <View style={[styles.ring, styles.ringOne]} />
      <View style={[styles.ring, styles.ringTwo]} />
      <View style={[styles.wave, styles.waveOne]} />
      <View style={[styles.wave, styles.waveTwo]} />
      <View style={[styles.wave, styles.waveThree]} />

      <View style={styles.hill} />
      <View style={styles.hillSoft} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  base: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#07324F',
  },
  gradientSoft: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(31, 158, 122, 0.18)',
  },
  blob: {
    position: 'absolute',
    borderRadius: 999,
  },
  blobTopLeft: {
    width: 260,
    height: 260,
    top: -80,
    left: -90,
    backgroundColor: 'rgba(20, 90, 140, 0.45)',
  },
  blobTopRight: {
    width: 220,
    height: 220,
    top: 40,
    right: -70,
    backgroundColor: 'rgba(46, 168, 120, 0.22)',
  },
  blobBottom: {
    width: 320,
    height: 320,
    bottom: -140,
    left: -40,
    backgroundColor: 'rgba(14, 110, 90, 0.28)',
  },
  hex: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.10)',
    transform: [{ rotate: '30deg' }],
    borderRadius: 18,
  },
  hexOne: {
    top: 120,
    right: 28,
    opacity: 0.9,
  },
  hexTwo: {
    top: 280,
    left: -20,
    width: 90,
    height: 90,
    opacity: 0.55,
  },
  hexThree: {
    bottom: 180,
    right: 40,
    width: 70,
    height: 70,
    opacity: 0.4,
  },
  ring: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  ringOne: {
    width: 180,
    height: 180,
    top: 70,
    left: 40,
  },
  ringTwo: {
    width: 110,
    height: 110,
    bottom: 120,
    right: 24,
    borderColor: 'rgba(60, 179, 113, 0.25)',
  },
  wave: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: 'rgba(180, 220, 255, 0.14)',
    borderBottomColor: 'transparent',
    borderLeftColor: 'transparent',
  },
  waveOne: {
    width: 70,
    height: 70,
    top: 210,
    left: 70,
    transform: [{ rotate: '-20deg' }],
  },
  waveTwo: {
    width: 95,
    height: 95,
    top: 198,
    left: 58,
    transform: [{ rotate: '-20deg' }],
  },
  waveThree: {
    width: 120,
    height: 120,
    top: 186,
    left: 46,
    transform: [{ rotate: '-20deg' }],
  },
  hill: {
    position: 'absolute',
    bottom: -60,
    left: -40,
    right: -40,
    height: 180,
    borderTopLeftRadius: 180,
    borderTopRightRadius: 180,
    backgroundColor: 'rgba(34, 139, 90, 0.22)',
  },
  hillSoft: {
    position: 'absolute',
    bottom: -90,
    left: 40,
    right: -80,
    height: 200,
    borderTopLeftRadius: 200,
    borderTopRightRadius: 200,
    backgroundColor: 'rgba(20, 100, 80, 0.18)',
  },
});
