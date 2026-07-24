import { StyleSheet, View } from 'react-native';

type AppIconProps = {
  name:
    | 'home-outline'
    | 'document-text-outline'
    | 'chevron-forward'
    | 'chevron-back'
    | 'settings-outline'
    | 'log-out-outline'
    | 'pending-upload'
    | 'cloud-synced';
  size?: number;
  color?: string;
};

export function AppIcon({ name, size = 22, color = '#07324F' }: AppIconProps) {
  if (name === 'pending-upload') {
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'flex-end' }}>
        <View
          style={{
            width: size * 0.78,
            height: size * 0.42,
            borderWidth: 2,
            borderColor: color,
            borderRadius: size * 0.22,
            marginBottom: 2,
          }}
        />
        <View
          style={{
            position: 'absolute',
            top: size * 0.08,
            width: 2.4,
            height: size * 0.42,
            backgroundColor: color,
            borderRadius: 2,
          }}
        />
        <View
          style={{
            position: 'absolute',
            top: size * 0.08,
            width: size * 0.28,
            height: size * 0.28,
            borderLeftWidth: 2.4,
            borderTopWidth: 2.4,
            borderColor: color,
            transform: [{ rotate: '45deg' }],
          }}
        />
      </View>
    );
  }

  if (name === 'cloud-synced') {
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <View
          style={{
            width: size * 0.78,
            height: size * 0.42,
            borderWidth: 2,
            borderColor: color,
            borderRadius: size * 0.22,
          }}
        />
        <View
          style={{
            position: 'absolute',
            bottom: size * 0.18,
            width: size * 0.28,
            height: size * 0.16,
            borderLeftWidth: 2.4,
            borderBottomWidth: 2.4,
            borderColor: color,
            transform: [{ rotate: '-45deg' }],
          }}
        />
      </View>
    );
  }

  if (name === 'chevron-forward' || name === 'chevron-back') {
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <View
          style={{
            width: size * 0.38,
            height: size * 0.38,
            borderTopWidth: 2.2,
            borderRightWidth: 2.2,
            borderColor: color,
            transform: [{ rotate: name === 'chevron-forward' ? '45deg' : '-135deg' }],
          }}
        />
      </View>
    );
  }

  if (name === 'home-outline') {
    const w = size * 0.78;
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <View
          style={{
            width: 0,
            height: 0,
            borderLeftWidth: w / 2,
            borderRightWidth: w / 2,
            borderBottomWidth: w * 0.45,
            borderLeftColor: 'transparent',
            borderRightColor: 'transparent',
            borderBottomColor: color,
            marginBottom: -1,
          }}
        />
        <View
          style={{
            width: w * 0.72,
            height: w * 0.5,
            borderWidth: 2,
            borderTopWidth: 0,
            borderColor: color,
            borderBottomLeftRadius: 2,
            borderBottomRightRadius: 2,
          }}
        />
      </View>
    );
  }

  if (name === 'document-text-outline') {
    const w = size * 0.62;
    const h = size * 0.78;
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <View
          style={{
            width: w,
            height: h,
            borderWidth: 2,
            borderColor: color,
            borderRadius: 3,
            paddingTop: 6,
            paddingHorizontal: 4,
            gap: 3,
          }}
        >
          <View style={{ height: 2, backgroundColor: color, borderRadius: 1 }} />
          <View style={{ height: 2, backgroundColor: color, borderRadius: 1, width: '70%' }} />
          <View style={{ height: 2, backgroundColor: color, borderRadius: 1, width: '85%' }} />
        </View>
      </View>
    );
  }

  if (name === 'settings-outline') {
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <View
          style={{
            width: size * 0.72,
            height: size * 0.72,
            borderRadius: size * 0.36,
            borderWidth: 3,
            borderColor: color,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <View
            style={{
              width: size * 0.22,
              height: size * 0.22,
              borderRadius: size * 0.11,
              backgroundColor: color,
            }}
          />
        </View>
        <View style={[styles.cogTooth, { backgroundColor: color, top: 1, width: 3, height: size * 0.18 }]} />
        <View style={[styles.cogTooth, { backgroundColor: color, bottom: 1, width: 3, height: size * 0.18 }]} />
        <View style={[styles.cogTooth, { backgroundColor: color, left: 1, width: size * 0.18, height: 3 }]} />
        <View style={[styles.cogTooth, { backgroundColor: color, right: 1, width: size * 0.18, height: 3 }]} />
      </View>
    );
  }

  // log-out-outline
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: size * 0.55,
          height: size * 0.7,
          borderWidth: 2,
          borderColor: color,
          borderRadius: 3,
          marginRight: 4,
        }}
      />
      <View
        style={{
          position: 'absolute',
          right: 2,
          width: size * 0.35,
          height: 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  cogTooth: {
    position: 'absolute',
    borderRadius: 1,
  },
});
