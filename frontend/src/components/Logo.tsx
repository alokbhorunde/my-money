import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface Props {
  size?: number;
  style?: any;
}

export default function Logo({ size = 40, style }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 2048 2048" style={style}>
      {/* White background square */}
      <Path d="M 0 0 L 2048 0 L 2048 2048 L 0 2048 L 0 0 z" fill="rgb(254,254,254)" />
      {/* Dark graphic/letter shape */}
      <Path d="M 607.759 662.209 L 854.694 662.148 L 1027.84 914.7 C 1084.42 869.224 1144.02 818.244 1199.64 771.256 L 1090.74 662.191 L 1446.12 662.21 L 1446.1 1017.65 L 1360.02 931.759 L 1342.63 914.387 L 1027.14 1177.83 L 903.388 1081.18 L 903.435 1350.94 L 607.775 1350.93 L 607.759 662.209 z" fill="rgb(29,29,29)" />
      {/* Green indicator dot */}
      <Path d="M 1301.61 1054.59 C 1388.22 1045.91 1465.37 1109.31 1473.66 1195.95 C 1481.94 1282.6 1418.19 1359.47 1331.51 1367.35 C 1245.38 1375.19 1169.12 1311.94 1160.89 1225.85 C 1152.66 1139.76 1215.56 1063.21 1301.61 1054.59 z" fill="rgb(45,137,64)" />
    </Svg>
  );
}
