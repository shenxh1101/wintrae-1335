import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';
import type { Route } from '@/types';
import { formatDurationShort, getDifficultyLabel, getDifficultyColor } from '@/utils/format';

export interface RouteCardProps {
  route: Route;
  onClick?: () => void;
  onFavoriteToggle?: () => void;
}

const typeTagMap: Record<string, { label: string; className: string }> = {
  commute: { label: '🚇 通勤', className: 'typeCommute' },
  weekend: { label: '🌲 周末', className: 'typeWeekend' },
  leisure: { label: '🌆 休闲', className: 'typeLeisure' }
};

const RouteCard: React.FC<RouteCardProps> = ({ route, onClick, onFavoriteToggle }) => {
  const typeInfo = typeTagMap[route.type] || typeTagMap.leisure;

  return (
    <View className={styles.routeCard} onClick={onClick}>
      <View className={styles.coverWrapper}>
        <Image
          className={styles.coverImage}
          src={route.coverImage}
          mode='aspectFill'
          onError={(e) => console.error('[RouteCard] Image load error:', e)}
        />
        <View className={styles.coverOverlay} />
        <View className={classnames(styles.typeTag, styles[typeInfo.className])}>
          <Text>{typeInfo.label}</Text>
        </View>
        <View
          className={styles.favoriteIcon}
          onClick={(e) => {
            e.stopPropagation && e.stopPropagation();
            onFavoriteToggle && onFavoriteToggle();
          }}
        >
          <Text>{route.isFavorite ? '❤️' : '🤍'}</Text>
        </View>
        <View className={styles.coverOverlay}>
          <Text className={styles.routeName}>{route.name}</Text>
          <View className={styles.difficultyBadge}>
            <Text className={styles.difficultyText} style={{ color: getDifficultyColor(route.difficulty) }}>
              ★ {getDifficultyLabel(route.difficulty)}
            </Text>
          </View>
        </View>
      </View>
      <View className={styles.cardContent}>
        <Text className={styles.description}>{route.description}</Text>
        <View className={styles.statsRow}>
          <View className={styles.statsItems}>
            <View className={styles.statItem}>
              <Text className={styles.statEmoji}>🛣️</Text>
              <Text className={styles.statText}>
                <Text className={styles.statValue}>{route.distance}</Text>km
              </Text>
            </View>
            <View className={styles.statItem}>
              <Text className={styles.statEmoji}>⏱️</Text>
              <Text className={styles.statText}>
                <Text className={styles.statValue}>{formatDurationShort(route.duration)}</Text>
              </Text>
            </View>
            <View className={styles.statItem}>
              <Text className={styles.statEmoji}>⛰️</Text>
              <Text className={styles.statText}>
                <Text className={styles.statValue}>{route.elevation}</Text>m
              </Text>
            </View>
          </View>
          <Text className={styles.useCount}>使用 {route.useCount} 次</Text>
        </View>
      </View>
    </View>
  );
};

export default RouteCard;
