import React, { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

interface SparklineChartProps {
  data: number[];
  width?: number;
  height?: number;
  strokeColor: string;
  gradientId?: string;
  strokeWidth?: number;
}

export const SparklineChart: React.FC<SparklineChartProps> = ({
  data,
  width = 96,
  height = 38,
  strokeColor,
  gradientId = 'sparkGrad',
  strokeWidth = 2,
}) => {
  const geometry = useMemo(() => {
    if (!data || data.length < 2) {
      return null;
    }

    const padX = 4;
    const padY = 5;
    const innerW = width - padX * 2;
    const innerH = height - padY * 2;

    const min = Math.min(...data);
    const max = Math.max(...data);
    const span = max - min || 1;

    const points = data.map((val, idx) => {
      const x = padX + (idx / (data.length - 1)) * innerW;
      const y = padY + innerH - ((val - min) / span) * innerH;
      return { x, y };
    });

    let linePath = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const midX = (prev.x + curr.x) / 2;
      linePath += ` C ${midX.toFixed(1)} ${prev.y.toFixed(1)}, ${midX.toFixed(1)} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
    }

    const last = points[points.length - 1];
    const first = points[0];
    const areaPath = `${linePath} L ${last.x.toFixed(1)} ${height} L ${first.x.toFixed(1)} ${height} Z`;

    return { linePath, areaPath, last };
  }, [data, width, height]);

  if (!geometry) {
    return <View style={{ width, height }} />;
  }

  return (
    <Svg width={width} height={height}>
      <Defs>
        <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor={strokeColor} stopOpacity="0.28" />
          <Stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
        </LinearGradient>
      </Defs>
      <Path d={geometry.areaPath} fill={`url(#${gradientId})`} />
      <Path
        d={geometry.linePath}
        fill="none"
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx={geometry.last.x} cy={geometry.last.y} r={3} fill={strokeColor} />
    </Svg>
  );
};
