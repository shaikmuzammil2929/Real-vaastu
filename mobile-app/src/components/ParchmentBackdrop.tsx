import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

export function ParchmentBackdrop() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {/* Top-Left Compass Rose Watermark */}
      <Svg
        width={210}
        height={210}
        viewBox="0 0 220 220"
        style={styles.compass}
      >
        <Circle cx="110" cy="110" r="102" stroke="#B59247" strokeWidth="1.2" fill="none" opacity={0.14} />
        <Circle cx="110" cy="110" r="88" stroke="#B59247" strokeWidth="1" strokeDasharray="3 4" fill="none" opacity={0.14} />
        <Circle cx="110" cy="110" r="68" stroke="#B59247" strokeWidth="0.9" fill="none" opacity={0.12} />
        <Line x1="110" y1="8" x2="110" y2="212" stroke="#B59247" strokeWidth="1" opacity={0.12} />
        <Line x1="8" y1="110" x2="212" y2="110" stroke="#B59247" strokeWidth="1" opacity={0.12} />
        <Line x1="38" y1="38" x2="182" y2="182" stroke="#B59247" strokeWidth="0.8" opacity={0.09} />
        <Line x1="182" y1="38" x2="38" y2="182" stroke="#B59247" strokeWidth="0.8" opacity={0.09} />
      </Svg>

      {/* Left Botanical Leaves */}
      <Svg width={96} height={96} viewBox="0 0 110 110" style={styles.leafLeft}>
        <Path d="M6,104 C16,74 34,54 60,44 C48,72 30,94 6,104 Z" fill="#8AA058" opacity={0.45} />
        <Path d="M4,106 C10,68 18,36 38,18 C36,48 26,82 4,106 Z" fill="#A3B66E" opacity={0.4} />
        <Path d="M12,106 C38,94 62,92 84,84 C62,104 38,108 12,106 Z" fill="#7C944C" opacity={0.4} />
      </Svg>

      {/* Right Botanical Leaves */}
      <Svg width={96} height={96} viewBox="0 0 110 110" style={styles.leafRight}>
        <Path d="M104,104 C94,74 76,54 50,44 C62,72 80,94 104,104 Z" fill="#8AA058" opacity={0.45} />
        <Path d="M106,106 C100,68 92,36 72,18 C74,48 84,82 106,106 Z" fill="#A3B66E" opacity={0.4} />
        <Path d="M98,106 C72,94 48,92 26,84 C48,104 72,108 98,106 Z" fill="#7C944C" opacity={0.4} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  compass: {
    position: 'absolute',
    top: -30,
    left: -35,
  },
  leafLeft: {
    position: 'absolute',
    left: -8,
    bottom: 66,
  },
  leafRight: {
    position: 'absolute',
    right: -8,
    bottom: 66,
  },
});
