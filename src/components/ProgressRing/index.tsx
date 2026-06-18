import React from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';

export interface ProgressRingProps {
  value: number;
  max: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
  unit?: string;
  displayValue?: string | number;
}

const ProgressRing: React.FC<ProgressRingProps> = ({
  value,
  max,
  size = 200,
  strokeWidth = 12,
  color = '#22C55E',
  label,
  unit,
  displayValue
}) => {
  const percent = Math.min(100, Math.max(0, (value / max) * 100));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  const viewBox = `0 0 ${size} ${size}`;
  const cx = size / 2;
  const cy = size / 2;
  const display = displayValue !== undefined ? displayValue : Math.round(percent);

  return (
    <View className={styles.progressRing} style={{ width: size, height: size }}>
      <svg className={styles.ringSvg} width={size} height={size} viewBox={viewBox}>
        <circle
          className={styles.ringBg}
          cx={cx}
          cy={cy}
          r={radius}
          strokeWidth={strokeWidth}
        />
        <circle
          className={styles.ringProgress}
          cx={cx}
          cy={cy}
          r={radius}
          strokeWidth={strokeWidth}
          stroke={color}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <View className={styles.centerContent}>
        <Text className={styles.centerValue}>{display}</Text>
        {unit && <Text className={styles.centerUnit}>{unit}</Text>}
        {label && <Text className={styles.centerLabel}>{label}</Text>}
      </View>
    </View>
  );
};

export default ProgressRing;
