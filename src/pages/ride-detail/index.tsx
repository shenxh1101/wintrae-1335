import React, { useMemo } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import dayjs from 'dayjs';
import classnames from 'classnames';
import styles from './index.module.scss';
import { useAppStore } from '@/store/appStore';
import {
  formatDistance, formatDuration, formatDurationShort,
  formatSpeed, formatCalories, formatDateFull, formatDate
} from '@/utils/format';
import type { RideRecord, Feed, Equipment } from '@/types';

const RideDetailPage: React.FC = () => {
  const router = useRouter();
  const rideId = router.params.id as string;

  const getRideRecordById = useAppStore(state => state.getRideRecordById);
  const addFeed = useAppStore(state => state.addFeed);
  const getFeedsByRideId = useAppStore(state => state.getFeedsByRideId);
  const equipments = useAppStore(state => state.equipments);
  const routes = useAppStore(state => state.routes);

  const record: RideRecord | undefined = useMemo(
    () => getRideRecordById(rideId),
    [getRideRecordById, rideId]
  );

  const relatedFeeds = useMemo(
    () => getFeedsByRideId(rideId),
    [getFeedsByRideId, rideId]
  );

  const equipment: Equipment | undefined = useMemo(
    () => record?.equipmentId ? equipments.find(e => e.id === record.equipmentId) : undefined,
    [equipments, record?.equipmentId]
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

  const goRouteDetail = () => {
    if (record?.routeId) {
      Taro.navigateTo({ url: `/pages/route-detail/index?id=${record.routeId}` });
    }
  };

  const goEquipmentEdit = () => {
    if (record?.equipmentId) {
      Taro.navigateTo({ url: `/pages/equipment-edit/index?id=${record.equipmentId}` });
    }
  };

  const goFeedDetail = (feedId: string) => {
    Taro.navigateTo({ url: `/pages/feed-comment/index?id=${feedId}` });
  };

  const goPublish = () => {
    Taro.navigateTo({ url: `/pages/feed-publish/index?rideId=${record.id}` });
  };

  const handleShare = () => {
    const routeText = record.routeName ? `「${record.routeName}」路线` : '';
    const pbText = record.isNewPB ? '🏆 刷新了个人最佳！' : '';
    const content = `今天骑行${routeText}骑行了${formatDistance(record.distance)}公里，均速${formatSpeed(record.avgSpeed)}km/h，消耗了${formatCalories(record.calories)}大卡！${pbText} 🚴‍♂️`.trim();
    addFeed({
      content,
      images: [],
      routeId: record.routeId,
      routeName: record.routeName,
      rideId: record.id,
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
          {record.isNewPB && (
            <Text style={{
              display: 'inline-block', marginLeft: 12, padding: '4rpx 12rpx',
              background: 'rgba(245, 158, 11, 0.3)', color: '#FEF3C7',
              borderRadius: 20, fontSize: 22, fontWeight: 600
            }}>
              🏆 新纪录
            </Text>
          )}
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
                onClick={goRouteDetail}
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
          {equipment && (
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>使用车辆</Text>
              <View
                onClick={goEquipmentEdit}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  color: '#3B82F6',
                  fontWeight: 500
                }}
              >
                <Text>🚲 {equipment.name} ›</Text>
              </View>
            </View>
          )}
          {record.isNewPB && (
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>个人最佳</Text>
              <Text style={{ color: '#B45309', fontWeight: 600 }}>
                🏆 本次刷新了个人纪录
              </Text>
            </View>
          )}
        </View>
      </View>

      {relatedFeeds.length > 0 && (
        <View className={styles.sectionWrap}>
          <View className={styles.infoCard}>
            <View className={styles.sectionTitle}>
              <Text className={styles.sectionEmoji}>💬</Text>
              相关动态 ({relatedFeeds.length})
            </View>
            {relatedFeeds.map((feed: Feed) => (
              <View
                key={feed.id}
                onClick={() => goFeedDetail(feed.id)}
                className={styles.infoRow}
                style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 8 }}
              >
                <Text style={{ fontSize: 28, color: '#1F2937', lineHeight: 1.5 }}>
                  {feed.content}
                </Text>
                <View style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                  <Text style={{ fontSize: 24, color: '#6B7280' }}>
                    {formatDate(feed.createdAt)}
                  </Text>
                  <Text style={{ fontSize: 24, color: '#6B7280' }}>
                    ❤️ {feed.likes}
                  </Text>
                  <Text style={{ fontSize: 24, color: '#6B7280' }}>
                    💬 {feed.commentsCount}
                  </Text>
                  <Text style={{ fontSize: 24, color: '#22C55E' }}>
                    查看详情 ›
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}

      <View className={styles.actionRow}>
        <Button className={styles.secondaryBtn} onClick={goPublish}>
          ✏️ 分享心得
        </Button>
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
