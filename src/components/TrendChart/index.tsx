import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';
import type { DailyStat } from '@/types';

export interface TrendChartProps {
  title: string;
  data: DailyStat[];
  unit?: string;
  period?: 'week' | 'month';
}

const TrendChart: React.FC<TrendChartProps> = ({ title, data, unit = 'km', period = 'week' }) => {
  const total = data.reduce((sum, d) => sum + d.distance, 0);
  const maxValue = Math.max(...data.map(d => d.distance), 1);

  const weekLabels = ['一', '二', '三', '四', '五', '六', '日'];

  const getLabel = (idx: number): string => {
    if (period === 'week' && data.length <= 7) {
      const date = new Date(data[idx].date);
      const dayOfWeek = date.getDay();
      return weekLabels[dayOfWeek === 0 ? 6 : dayOfWeek - 1];
    }
    const date = new Date(data[idx].date);
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  const peakIdx = data.reduce((maxI, d, i, arr) => d.distance > arr[maxI].distance ? i : maxI, 0);
  const displayData = period === 'month' ? data.filter((_, i) => i % 3 === 0 || i === data.length - 1) : data;

  return (
    <View className={styles.trendChart}>
      <View className={styles.chartHeader}>
        <Text className={styles.chartTitle}>{title}</Text>
        <View className={styles.summaryRow}>
          <Text className={styles.summaryValue}>{total.toFixed(1)}</Text>
          <Text className={styles.summaryUnit}>{unit}</Text>
        </View>
      </View>
      <View className={styles.chartBody}>
        {displayData.map((item, idx) => {
          const heightPercent = (item.distance / maxValue) * 100;
          const realIdx = period === 'month' ? data.indexOf(item) : idx;
          const isPeak = realIdx === peakIdx && item.distance > 0;
          return (
            <View key={item.date} className={styles.barWrapper}>
              <View className={styles.barContainer}>
                <View
                  className={classnames(styles.bar, {
                    [styles.empty]: item.distance === 0,
                    [styles.peak]: isPeak
                  })}
                  style={{ height: item.distance === 0 ? '8%' : `${heightPercent}%` }}
                >
                  {item.distance >= maxValue * 0.3 && (
                    <Text className={styles.barValue}>{item.distance.toFixed(0)}</Text>
                  )}
                </View>
              </View>
              <Text className={styles.barLabel}>{getLabel(realIdx)}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default TrendChart;
