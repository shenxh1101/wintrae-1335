import React, { useMemo } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import dayjs from 'dayjs';
import styles from './index.module.scss';
import { useAppStore } from '@/store/appStore';
import {
  formatDistance, formatDuration, formatDurationShort,
  formatSpeed, formatCalories, formatDateFull
} from '@/utils/format';
import type { RideRecord } from '@/types';

const RideDetailPage: React.FC = () => {
  const router = useRouter();
  const rideId = router.params.id as string;

  const getRideRecordById = useAppStore(state => state.getRideRecordById);
  const addFeed = useAppStore(state => state.addFeed);

  const record: RideRecord | undefined = useMemo(
    () => getRideRecordById(rideId),
    [getRideRecordById, rideId]
  );

  if (!record) {
    return (
      <ScrollView scrollY className={styles.detailPage}>
        <View className={styles.emptyState}>
          <Text className={styles.emptyIcon}>🚴</Text>
          <Text className={styles.emptyText}>该骑行记录不存在{'\n'}或已被删除</Text>
          <Button className={styles.backBtn} onClick={() => Taro.navigateBack()}>
            返回
          </Button>
        </View>
      </ScrollView>
    );
  }

  const startTimeText = dayjs(record.startedAt).format('HH:mm');
  const endTimeText = record.endedAt ? dayjs(record.endedAt).format('HH:mm') : '-';
  const dateText = formatDateFull(record.startedAt);

  const handleBack = () => {
    Taro.navigateBack();
  };

  const handleGoRoute = () => {
    if (record.routeId) {
      Taro.navigateTo({
        url: `/pages/route-detail/index?id=${record.routeId}`
      });
    }
  };

  const handleShare = () => {
    const routeText = record.routeName ? `「${record.routeName}」路线` : '';
    const content = `今天骑行${routeText}骑行了${formatDistance(record.distance)}公里，均速${formatSpeed(record.avgSpeed)}km/h，消耗了${formatCalories(record.calories)}大卡！🚴‍♂️`;
    addFeed({
      content,
      images: [],
      routeId: record.routeId,
      routeName: record.routeName,
      distance: record.distance
    });
    Taro.showToast({ title: '已分享到动态', icon: 'success' });
    setTimeout(() => {
      Taro.switchTab({ url: '/pages/feed/index' });
    }, 600);
  };

  return (
    <ScrollView scrollY className={styles.detailPage}>
      <View className={styles.pageHeader}>
        <Text className={styles.dateText}>
          {dateText} · {startTimeText}-{endTimeText}
        </Text>
        <View className={styles.distanceRow}>
          <Text className={styles.distanceValue}>{formatDistance(record.distance)}</Text>
          <Text className={styles.distanceUnit}>km</Text>
        </View>
        {record.routeName && (
          <View className={styles.routeTag}>🚴 {record.routeName}</View>
        )}
      </View>

      <View className={styles.statsSection}>
        <View className={styles.statsGrid}>
          <View className={styles.statCard}>
            <View className={styles.statHeader}>
              <Text className={styles.statEmoji}>⏱️</Text>
              <Text className={styles.statLabel}>骑行时长</Text>
            </View>
            <View>
              <Text className={styles.statValue}>{formatDurationShort(record.duration)}</Text>
            </View>
          </View>

          <View className={styles.statCard}>
            <View className={styles.statHeader}>
              <Text className={styles.statEmoji}>⚡</Text>
              <Text className={styles.statLabel}>平均速度</Text>
            </View>
            <View>
              <Text className={styles.statValue}>{formatSpeed(record.avgSpeed)}</Text>
              <Text className={styles.statUnit}>km/h</Text>
            </View>
          </View>

          <View className={styles.statCard}>
            <View className={styles.statHeader}>
              <Text className={styles.statEmoji}>🚀</Text>
              <Text className={styles.statLabel}>最高速度</Text>
            </View>
            <View>
              <Text className={styles.statValue}>{formatSpeed(record.maxSpeed)}</Text>
              <Text className={styles.statUnit}>km/h</Text>
            </View>
          </View>

          <View className={styles.statCard}>
            <View className={styles.statHeader}>
              <Text className={styles.statEmoji}>⛰️</Text>
              <Text className={styles.statLabel}>累计爬升</Text>
            </View>
            <View>
              <Text className={styles.statValue}>{record.elevation.toFixed(0)}</Text>
              <Text className={styles.statUnit}>m</Text>
            </View>
          </View>
        </View>
      </View>

      <View className={styles.sectionWrap}>
        <View className={styles.infoCard}>
          <View className={styles.sectionTitle}>
            <Text className={styles.sectionEmoji}>📋</Text>
            详细信息
          </View>

          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>消耗热量</Text>
            <Text className={styles.infoValue}>🔥 {formatCalories(record.calories)} kcal</Text>
          </View>

          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>开始时间</Text>
            <Text className={styles.infoValue}>🕐 {dayjs(record.startedAt).format('YYYY-MM-DD HH:mm')}</Text>
          </View>

          {record.endedAt && (
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>结束时间</Text>
              <Text className={styles.infoValue}>🕔 {dayjs(record.endedAt).format('YYYY-MM-DD HH:mm')}</Text>
            </View>
          )}

          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>骑行时长</Text>
            <Text className={styles.infoValue}>⏱️ {formatDuration(record.duration)}</Text>
          </View>

          {record.routeName && (
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>关联路线</Text>
              <View
                onClick={handleGoRoute}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  color: '#22C55E',
                  fontWeight: 500
                }}
              >
                <Text>🚴 {record.routeName} ›</Text>
              </View>
            </View>
          )}
        </View>
      </View>

      <View className={styles.actionRow}>
        <Button className={styles.secondaryBtn} onClick={handleShare}>
          📤 分享
        </Button>
        <Button className={styles.primaryBtn} onClick={handleBack}>
          返回
        </Button>
      </View>
    </ScrollView>
  );
};

export default RideDetailPage;
