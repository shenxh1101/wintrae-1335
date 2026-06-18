import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';

export interface StatCardProps {
  type: 'distance' | 'speed' | 'elevation' | 'calorie';
  value: string | number;
  unit: string;
  label: string;
  onClick?: () => void;
}

const iconMap: Record<string, string> = {
  distance: '🛣️',
  speed: '⚡',
  elevation: '⛰️',
  calorie: '🔥'
};

const StatCard: React.FC<StatCardProps> = ({ type, value, unit, label, onClick }) => {
  return (
    <View className={styles.statCard} onClick={onClick}>
      <View className={classnames(styles.iconWrapper, styles[`icon${type.charAt(0).toUpperCase() + type.slice(1)}`])}>
        <Text className={styles.iconEmoji}>{iconMap[type]}</Text>
      </View>
      <View className={styles.textContent}>
        <View className={styles.valueRow}>
          <Text className={styles.value}>{value}</Text>
          <Text className={styles.unit}>{unit}</Text>
        </View>
        <Text className={styles.label}>{label}</Text>
      </View>
    </View>
  );
};

export default StatCard;
