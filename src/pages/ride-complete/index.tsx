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
import type { RideRecord, PersonalBest } from '@/types';

const RideCompletePage: React.FC = () => {
  const router = useRouter();
  const rideId = router.params.id as string;

  const getRideRecordById = useAppStore(state => state.getRideRecordById);
  const personalBests = useAppStore(state => state.personalBests);
  const addFeed = useAppStore(state => state.addFeed);

  const record: RideRecord | undefined = useMemo(
    () => getRideRecordById(rideId),
    [getRideRecordById, rideId]
  );

  if (!record) {
    return (
      <ScrollView scrollY className={styles.completePage}>
        <View style={{ padding: 100, textAlign: 'center' }}>
          <Text>记录不存在</Text>
          <Button
            onClick={() => Taro.switchTab({ url: '/pages/home/index' })}
          >
            返回首页
          </Button>
        </View>
      </ScrollView>
    );
  }

  const startTimeText = dayjs(record.startedAt).format('HH:mm');
  const endTimeText = record.endedAt ? dayjs(record.endedAt).format('HH:mm') : '-';
  const dateText = formatDateFull(record.startedAt);

  const newPBs: PersonalBest[] = [];
  const hours = record.duration / 3600;
  const avgSpeed = hours > 0 ? record.distance / hours : 0;

  personalBests.forEach(pb => {
    if (pb.name === '单次最长距离' && Math.abs(pb.value - record.distance) < 0.1 && record.distance > 0) {
      newPBs.push(pb);
    }
    if (pb.name === '单次最长时间' && Math.abs(pb.value - hours) < 0.1 && hours > 0) {
      newPBs.push(pb);
    }
    if (pb.name === '最高巡航均速' && Math.abs(pb.value - avgSpeed) < 0.1 && avgSpeed > 0) {
      newPBs.push(pb);
    }
  });

  const handleGoHome = () => {
    Taro.switchTab({ url: '/pages/home/index' });
  };

  const handleGoStats = () => {
    Taro.switchTab({ url: '/pages/stats/index' });
  };

  const handlePublish = () => {
    Taro.navigateTo({
      url: '/pages/feed-publish/index'
    });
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
    <ScrollView scrollY className={styles.completePage}>
      <View className={styles.heroSection}>
        <View className={styles.successBadge}>✅ 骑行完成</View>
        <View className={styles.heroTitle}>干得漂亮！🚴</View>
        <View className={styles.heroSubtitle}>
          {dateText} · {startTimeText}-{endTimeText}
        </View>
        {record.routeName && (
          <View className={styles.routeTag}>🚴 {record.routeName}</View>
        )}
      </View>

      <View className={styles.statsSection}>
        <View className={styles.mainStatCard}>
          <View className={styles.mainStatLabel}>总里程</View>
          <View>
            <Text className={styles.mainStatValue}>{formatDistance(record.distance)}</Text>
            <Text className={styles.mainStatUnit}>km</Text>
          </View>
        </View>

        <View className={styles.statsGrid}>
          <View className={styles.statItem}>
            <View className={styles.statHeader}>
              <Text className={styles.statEmoji}>⏱️</Text>
              <Text className={styles.statLabel}>骑行时长</Text>
            </View>
            <View>
              <Text className={styles.statValue}>{formatDurationShort(record.duration)}</Text>
            </View>
          </View>

          <View className={styles.statItem}>
            <View className={styles.statHeader}>
              <Text className={styles.statEmoji}>⚡</Text>
              <Text className={styles.statLabel}>平均速度</Text>
            </View>
            <View>
              <Text className={styles.statValue}>{formatSpeed(record.avgSpeed)}</Text>
              <Text className={styles.statUnit}>km/h</Text>
            </View>
          </View>

          <View className={styles.statItem}>
            <View className={styles.statHeader}>
              <Text className={styles.statEmoji}>🚀</Text>
              <Text className={styles.statLabel}>最高速度</Text>
            </View>
            <View>
              <Text className={styles.statValue}>{formatSpeed(record.maxSpeed)}</Text>
              <Text className={styles.statUnit}>km/h</Text>
            </View>
          </View>

          <View className={styles.statItem}>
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

      <View className={styles.infoSection}>
        <View className={styles.infoCard}>
          <View className={styles.infoTitle}>
            <Text className={styles.infoTitleEmoji}>📋</Text>
            骑行详情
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
              <Text className={styles.infoValue}>🚴 {record.routeName}</Text>
            </View>
          )}
        </View>

        {newPBs.length > 0 && (
          <View className={styles.achievementTip}>
            <Text className={styles.achievementEmoji}>🏆</Text>
            <View className={styles.achievementContent}>
              <Text className={styles.achievementTitle}>新纪录！</Text>
              <Text className={styles.achievementText}>
                {newPBs.map(pb =>
                  `${pb.name}：${pb.value}${pb.unit}`
                ).join('；')}
              </Text>
            </View>
          </View>
        )}
      </View>

      <View className={styles.actionSection}>
        <View className={styles.actionRow}>
          <Button className={styles.primaryBtn} onClick={handlePublish}>
            ✏️ 分享心得
          </Button>
          <Button className={styles.secondaryBtn} onClick={handleShare}>
            📤 一键分享
          </Button>
        </View>

        <View className={styles.actionRow}>
          <Button className={styles.secondaryBtn} onClick={handleGoStats}>
            📊 查看统计
          </Button>
          <Button className={styles.primaryBtn} onClick={handleGoHome}>
            🏠 返回首页
          </Button>
        </View>
      </View>
    </ScrollView>
  );
};

export default RideCompletePage;
