import React, { useState, useMemo } from 'react';
import { View, Text, Image, Button, Input, Textarea, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import dayjs from 'dayjs';
import styles from './index.module.scss';
import { useAppStore } from '@/store/appStore';
import { useRideStore } from '@/store/rideStore';
import {
  formatDurationShort, formatDistance, formatSpeed, formatCalories,
  getDifficultyLabel, getDifficultyColor, formatDate
} from '@/utils/format';
import type { RoutePoint, RideRecord } from '@/types';

const typeOptions: { key: 'supply' | 'danger' | 'scenic'; label: string; icon: string }[] = [
  { key: 'supply', label: '补给点', icon: '💧' },
  { key: 'danger', label: '危险路口', icon: '⚠️' },
  { key: 'scenic', label: '景点', icon: '🏞️' }
];

const RouteDetailPage: React.FC = () => {
  const router = useRouter();
  const routeId = router.params.id as string;

  const routes = useAppStore(state => state.routes);
  const toggleRouteFavorite = useAppStore(state => state.toggleRouteFavorite);
  const addRoutePoint = useAppStore(state => state.addRoutePoint);
  const incrementRouteUseCount = useAppStore(state => state.incrementRouteUseCount);
  const getRideRecordsByRoute = useAppStore(state => state.getRideRecordsByRoute);

  const startRide = useRideStore(state => state.startRide);
  const rideStatus = useRideStore(state => state.status);

  const [showAddPointModal, setShowAddPointModal] = useState(false);
  const [newPoint, setNewPoint] = useState({
    name: '',
    type: 'supply' as 'supply' | 'danger' | 'scenic',
    description: ''
  });

  const addFeed = useAppStore(state => state.addFeed);

  const route = useMemo(() => routes.find(r => r.id === routeId), [routes, routeId]);
  const allRideRecords = useMemo(
    () => getRideRecordsByRoute(routeId).slice(0, 10),
    [getRideRecordsByRoute, routeId]
  );
  const rideHistory = useMemo(
    () => allRideRecords.slice(0, 5),
    [allRideRecords]
  );

  const reviewStats = useMemo(() => {
    const records = allRideRecords;
    if (records.length < 2) return null;

    const best = {
      distance: Math.max(...records.map(r => r.distance)),
      avgSpeed: Math.max(...records.map(r => r.avgSpeed)),
      elevation: Math.max(...records.map(r => r.elevation)),
      duration: Math.min(...records.map(r => r.duration))
    };

    const avg = {
      distance: records.reduce((sum, r) => sum + r.distance, 0) / records.length,
      avgSpeed: records.reduce((sum, r) => sum + r.avgSpeed, 0) / records.length,
      elevation: records.reduce((sum, r) => sum + r.elevation, 0) / records.length,
      duration: records.reduce((sum, r) => sum + r.duration, 0) / records.length
    };

    const first = records[records.length - 1];
    const latest = records[0];
    const speedChange = ((latest.avgSpeed - first.avgSpeed) / first.avgSpeed) * 100;
    const distanceChange = ((latest.distance - first.distance) / first.distance) * 100;

    const trend = {
      speed: {
        value: speedChange,
        direction: speedChange > 2 ? 'up' : speedChange < -2 ? 'down' : 'flat',
        text: speedChange > 2 ? `均速提升 ${speedChange.toFixed(1)}%` : speedChange < -2 ? `均速下降 ${Math.abs(speedChange).toFixed(1)}%` : '均速持平'
      },
      distance: {
        value: distanceChange,
        direction: distanceChange > 2 ? 'up' : distanceChange < -2 ? 'down' : 'flat',
        text: distanceChange > 2 ? `里程增加 ${distanceChange.toFixed(1)}%` : distanceChange < -2 ? `里程减少 ${Math.abs(distanceChange).toFixed(1)}%` : '里程持平'
      }
    };

    const bestRide = {
      distance: records.find(r => Math.abs(r.distance - best.distance) < 0.1),
      avgSpeed: records.find(r => Math.abs(r.avgSpeed - best.avgSpeed) < 0.1),
      elevation: records.find(r => Math.abs(r.elevation - best.elevation) < 0.1)
    };

    return { best, avg, total: records.length, trend, bestRide };
  }, [allRideRecords]);

  const getTrend = (records: RideRecord[], key: keyof RideRecord, higherIsBetter = true) => {
    if (records.length < 2) return null;
    const first = records[0][key] as number;
    const last = records[records.length - 1][key] as number;
    const diff = last - first;
    const percent = first === 0 ? 0 : (diff / first) * 100;
    if (Math.abs(percent) < 2) return { icon: '→', cls: 'flat', text: '持平' };
    const isGood = higherIsBetter ? diff > 0 : diff < 0;
    return {
      icon: diff > 0 ? '↑' : '↓',
      cls: isGood ? 'up' : 'down',
      text: `${diff > 0 ? '+' : ''}${percent.toFixed(1)}%`
    };
  };

  const goRideDetail = (id: string) => {
    Taro.navigateTo({ url: `/pages/ride-detail/index?id=${id}` });
  };

  const handlePublishReview = () => {
    if (!route || !reviewStats) return;

    const latest = allRideRecords[0];
    const avg = reviewStats.avg;
    const best = reviewStats.best;
    const trend = reviewStats.trend;

    const trendEmoji = trend.speed.direction === 'up' ? '📈' : trend.speed.direction === 'down' ? '📉' : '➡️';

    const content = `「${route.name}」路线复盘📊\n\n📈 进步趋势：\n${trend.speed.text}\n${trend.distance.text}\n\n📊 历史数据（共${reviewStats.total}次）：\n平均里程：${avg.distance.toFixed(1)}km\n平均均速：${avg.avgSpeed.toFixed(1)}km/h\n最佳均速：${best.avgSpeed.toFixed(1)}km/h 🏆\n最高爬升：${best.elevation.toFixed(0)}m ⛰️\n\n${trendEmoji} 最近一次：\n${latest.distance.toFixed(1)}km · ${formatDurationShort(latest.duration)} · 均速${latest.avgSpeed.toFixed(1)}km/h${latest.isNewPB ? ' · 🏆 新纪录！' : ''}`;

    addFeed({
      content,
      images: [],
      routeId: route.id,
      routeName: route.name,
      distance: latest.distance
    });

    Taro.vibrateShort({ type: 'medium' });
    Taro.showToast({ title: '已发布到动态', icon: 'success' });
    setTimeout(() => {
      Taro.switchTab({ url: '/pages/feed/index' });
    }, 800);
  };

  const handleBack = () => {
    Taro.navigateBack();
  };

  const handleToggleFav = () => {
    if (route) {
      Taro.vibrateShort({ type: 'light' });
      toggleRouteFavorite(route.id);
    }
  };

  const handleStartRide = () => {
    if (!route) return;
    if (rideStatus !== 'idle') {
      Taro.showToast({ title: '有骑行正在进行中', icon: 'none' });
      return;
    }
    Taro.showModal({
      title: '开始骑行',
      content: `确定要开始「${route.name}」路线吗？`,
      confirmText: '开始',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          incrementRouteUseCount(route.id);
          startRide(route.id, route.name);
          Taro.switchTab({ url: '/pages/home/index' });
        }
      }
    });
  };

  const handleAddPoint = () => {
    console.log('[RouteDetail] Open add point modal');
    setNewPoint({ name: '', type: 'supply', description: '' });
    setShowAddPointModal(true);
  };

  const handleSavePoint = () => {
    if (!route) return;
    if (!newPoint.name.trim()) {
      Taro.showToast({ title: '请输入标记点名称', icon: 'none' });
      return;
    }
    addRoutePoint(route.id, {
      name: newPoint.name.trim(),
      type: newPoint.type,
      description: newPoint.description.trim() || '',
      latitude: 0,
      longitude: 0
    });
    Taro.vibrateShort({ type: 'medium' });
    Taro.showToast({ title: '标记点已添加', icon: 'success' });
    setShowAddPointModal(false);
    console.log('[RouteDetail] Point saved:', newPoint);
  };

  if (!route) {
    return (
      <View className={styles.detailPage}>
        <View className={styles.emptyState}>
          <Text className={styles.emptyIcon}>🗺️</Text>
          <Text className={styles.emptyText}>路线不存在</Text>
          <Button className={styles.modalBtn} onClick={handleBack}>返回</Button>
        </View>
      </View>
    );
  }

  const typeInfo = {
    commute: { label: '通勤', icon: '🚇' },
    weekend: { label: '周末', icon: '🌲' },
    leisure: { label: '休闲', icon: '🌆' }
  }[route.type] || { label: '休闲', icon: '🌆' };

  return (
    <View className={styles.detailPage}>
      <View className={styles.coverSection}>
        <Image
          className={styles.coverImage}
          src={route.coverImage}
          mode='aspectFill'
          onError={(e) => console.error('[RouteDetail] Cover image error:', e)}
        />
        <View className={styles.coverOverlay}>
          <View className={styles.topBar}>
            <Button className={styles.backBtn} onClick={handleBack}>‹</Button>
            <Button className={styles.favBtn} onClick={handleToggleFav}>
              {route.isFavorite ? '❤️' : '🤍'}
            </Button>
          </View>
          <View className={styles.coverInfo}>
            <Text className={styles.routeName}>{route.name}</Text>
            <View className={styles.routeMeta}>
              <Text className={styles.metaTag}>{typeInfo.icon} {typeInfo.label}</Text>
              <Text className={styles.metaTag}>🛣️ {route.distance}km</Text>
              <Text
                className={styles.difficultyTag}
                style={{ color: getDifficultyColor(route.difficulty) }}
              >
                ★ {getDifficultyLabel(route.difficulty)}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <ScrollView scrollY className={styles.contentSection}>
        <View className={styles.statsCard}>
          <View className={styles.statItem}>
            <Text className={styles.statEmoji}>�️</Text>
            <Text className={styles.statValue}>{route.distance}</Text>
            <Text className={styles.statLabel}>公里</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statEmoji}>⏱️</Text>
            <Text className={styles.statValue}>{formatDurationShort(route.duration)}</Text>
            <Text className={styles.statLabel}>预计</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statEmoji}>⛰️</Text>
            <Text className={styles.statValue}>{route.elevation}</Text>
            <Text className={styles.statLabel}>爬升(m)</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statEmoji}>🔥</Text>
            <Text className={styles.statValue}>{route.calories}</Text>
            <Text className={styles.statLabel}>卡路里</Text>
          </View>
        </View>

        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>📝 路线说明</Text>
        </View>
        <View className={styles.descriptionCard}>
          <Text className={styles.descriptionText}>{route.description}</Text>
        </View>

        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>� 最近骑行记录</Text>
        </View>
        {rideHistory.length === 0 ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📋</Text>
            <Text className={styles.emptyText}>还没有骑过这条路线</Text>
          </View>
        ) : (
          <View className={styles.historySection}>
            {rideHistory.map((ride: RideRecord) => (
              <View
                key={ride.id}
                className={styles.historyItem}
                onClick={() => goRideDetail(ride.id)}
              >
                <View className={styles.historyItemHeader}>
                  <Text className={styles.historyItemDate}>
                    {formatDate(ride.startedAt)} · {dayjs(ride.startedAt).format('HH:mm')}
                  </Text>
                  <Text className={styles.historyItemDistance}>
                    {formatDistance(ride.distance)} km
                  </Text>
                </View>
                <View className={styles.historyItemStats}>
                  <Text className={styles.historyItemStat}>⏱️ {formatDurationShort(ride.duration)}</Text>
                  <Text className={styles.historyItemStat}>⚡ {formatSpeed(ride.avgSpeed)}km/h</Text>
                  <Text className={styles.historyItemStat}>🔥 {formatCalories(ride.calories)}kcal</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {allRideRecords.length >= 2 && (
          <View className={styles.reviewSection}>
            <View className={styles.reviewHeader}>
              <Text className={styles.reviewTitle}>
                <Text className={styles.reviewTitleEmoji}>📊</Text>
                路线复盘
              </Text>
              <Button className={styles.reviewPublishBtn} onClick={handlePublishReview}>
                发布动态
              </Button>
            </View>

            {reviewStats && (
              <View style={{
                display: 'flex',
                gap: 16,
                marginBottom: 24,
                flexWrap: 'wrap'
              }}>
                <View style={{
                  flex: 1,
                  minWidth: '45%',
                  padding: 20,
                  background: reviewStats.trend.speed.direction === 'up' ? 'rgba(34, 197, 94, 0.08)' : reviewStats.trend.speed.direction === 'down' ? 'rgba(239, 68, 68, 0.08)' : 'rgba(156, 163, 175, 0.1)',
                  borderRadius: 16,
                  border: `2rpx solid ${reviewStats.trend.speed.direction === 'up' ? 'rgba(34, 197, 94, 0.3)' : reviewStats.trend.speed.direction === 'down' ? 'rgba(239, 68, 68, 0.3)' : 'rgba(156, 163, 175, 0.3)'}`
                }}>
                  <Text style={{ fontSize: 24, color: '#6B7280', marginBottom: 8, display: 'block' }}>📈 均速趋势</Text>
                  <Text style={{
                    fontSize: 32,
                    fontWeight: 700,
                    color: reviewStats.trend.speed.direction === 'up' ? '#16A34A' : reviewStats.trend.speed.direction === 'down' ? '#DC2626' : '#6B7280'
                  }}>
                    {reviewStats.trend.speed.direction === 'up' ? '↑' : reviewStats.trend.speed.direction === 'down' ? '↓' : '→'}
                    {Math.abs(reviewStats.trend.speed.value).toFixed(1)}%
                  </Text>
                  <Text style={{ fontSize: 22, color: '#6B7280', marginTop: 4, display: 'block' }}>
                    {reviewStats.trend.speed.direction === 'up' ? '表现不错，继续保持！' : reviewStats.trend.speed.direction === 'down' ? '最近速度下降了，加油！' : '状态稳定，再接再厉！'}
                  </Text>
                </View>

                <View style={{
                  flex: 1,
                  minWidth: '45%',
                  padding: 20,
                  background: reviewStats.trend.distance.direction === 'up' ? 'rgba(34, 197, 94, 0.08)' : reviewStats.trend.distance.direction === 'down' ? 'rgba(239, 68, 68, 0.08)' : 'rgba(156, 163, 175, 0.1)',
                  borderRadius: 16,
                  border: `2rpx solid ${reviewStats.trend.distance.direction === 'up' ? 'rgba(34, 197, 94, 0.3)' : reviewStats.trend.distance.direction === 'down' ? 'rgba(239, 68, 68, 0.3)' : 'rgba(156, 163, 175, 0.3)'}`
                }}>
                  <Text style={{ fontSize: 24, color: '#6B7280', marginBottom: 8, display: 'block' }}>🛣️ 里程趋势</Text>
                  <Text style={{
                    fontSize: 32,
                    fontWeight: 700,
                    color: reviewStats.trend.distance.direction === 'up' ? '#16A34A' : reviewStats.trend.distance.direction === 'down' ? '#DC2626' : '#6B7280'
                  }}>
                    {reviewStats.trend.distance.direction === 'up' ? '↑' : reviewStats.trend.distance.direction === 'down' ? '↓' : '→'}
                    {Math.abs(reviewStats.trend.distance.value).toFixed(1)}%
                  </Text>
                  <Text style={{ fontSize: 22, color: '#6B7280', marginTop: 4, display: 'block' }}>
                    对比第一次骑行
                  </Text>
                </View>
              </View>
            )}

            {reviewStats?.bestRide.avgSpeed && (
              <View
                onClick={() => goRideDetail(reviewStats.bestRide.avgSpeed!.id)}
                style={{
                  marginBottom: 24,
                  padding: 20,
                  background: 'linear-gradient(135deg, rgba(250, 204, 21, 0.15), rgba(245, 158, 11, 0.1))',
                  borderRadius: 16,
                  border: '2rpx solid rgba(245, 158, 11, 0.4)',
                  cursor: 'pointer'
                }}
              >
                <View style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View>
                    <Text style={{ fontSize: 24, color: '#B45309', fontWeight: 600, marginBottom: 8, display: 'block' }}>
                      🏆 最佳均速纪录
                    </Text>
                    <Text style={{ fontSize: 36, fontWeight: 700, color: '#92400E' }}>
                      {reviewStats.best.avgSpeed.toFixed(1)}
                      <Text style={{ fontSize: 24, color: '#B45309', fontWeight: 500 }}> km/h</Text>
                    </Text>
                    <Text style={{ fontSize: 22, color: '#92400E', marginTop: 8, display: 'block' }}>
                      {dayjs(reviewStats.bestRide.avgSpeed.startedAt).format('YYYY年MM月DD日 HH:mm')}
                    </Text>
                  </View>
                  <Text style={{ fontSize: 24, color: '#B45309' }}>查看详情 ›</Text>
                </View>
              </View>
            )}

            <View className={styles.reviewCompareTable}>
              <View className={styles.reviewTable} style={{ display: 'table' }}>
                <View style={{ display: 'table-row' }}>
                  <Text className={styles.reviewTable} style={{ display: 'table-cell' }}>日期</Text>
                  <Text className={styles.reviewTable} style={{ display: 'table-cell' }}>里程</Text>
                  <Text className={styles.reviewTable} style={{ display: 'table-cell' }}>均速</Text>
                  <Text className={styles.reviewTable} style={{ display: 'table-cell' }}>爬升</Text>
                </View>
                {allRideRecords.map((ride, idx) => {
                  const speedTrend = getTrend(allRideRecords.slice(idx), 'avgSpeed');
                  return (
                    <View key={ride.id} onClick={() => goRideDetail(ride.id)} style={{ display: 'table-row', cursor: 'pointer' }}>
                      <View className={styles.reviewTable} style={{ display: 'table-cell' }}>
                        <View className={styles.reviewDateCell}>
                          <Text className={styles.reviewDate}>
                            {dayjs(ride.startedAt).format('MM-DD')}
                            {ride.isNewPB && <Text className={styles.reviewPB}>🏆PB</Text>}
                          </Text>
                          <Text className={styles.reviewTime}>{dayjs(ride.startedAt).format('HH:mm')}</Text>
                        </View>
                      </View>
                      <Text className={styles.reviewTable} style={{ display: 'table-cell' }}>
                        <Text className={ride.distance === reviewStats?.best.distance ? styles.reviewBest : ''}>
                          {ride.distance.toFixed(1)}
                        </Text>
                        <Text style={{ fontSize: 20, color: '#9CA3AF' }}>km</Text>
                      </Text>
                      <Text className={styles.reviewTable} style={{ display: 'table-cell' }}>
                        <Text className={ride.avgSpeed === reviewStats?.best.avgSpeed ? styles.reviewBest : ''}>
                          {ride.avgSpeed.toFixed(1)}
                        </Text>
                        <Text style={{ fontSize: 20, color: '#9CA3AF' }}>km/h</Text>
                        {speedTrend && (
                          <Text className={`${styles.reviewTrend} ${styles[speedTrend.cls]}`}>
                            {speedTrend.icon}
                          </Text>
                        )}
                      </Text>
                      <Text className={styles.reviewTable} style={{ display: 'table-cell' }}>
                        <Text className={ride.elevation === reviewStats?.best.elevation ? styles.reviewBest : ''}>
                          {ride.elevation.toFixed(0)}
                        </Text>
                        <Text style={{ fontSize: 20, color: '#9CA3AF' }}>m</Text>
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {reviewStats && (
              <View className={styles.reviewSummary}>
                <View className={styles.reviewSummaryItem}>
                  <Text className={styles.reviewSummaryLabel}>总次数</Text>
                  <Text className={styles.reviewSummaryValue}>{reviewStats.total}</Text>
                  <Text className={styles.reviewSummaryUnit}>次</Text>
                </View>
                <View className={styles.reviewSummaryItem}>
                  <Text className={styles.reviewSummaryLabel}>平均里程</Text>
                  <Text className={styles.reviewSummaryValue}>{reviewStats.avg.distance.toFixed(1)}</Text>
                  <Text className={styles.reviewSummaryUnit}>km</Text>
                </View>
                <View className={styles.reviewSummaryItem}>
                  <Text className={styles.reviewSummaryLabel}>最佳均速</Text>
                  <Text className={styles.reviewSummaryValue}>{reviewStats.best.avgSpeed.toFixed(1)}</Text>
                  <Text className={styles.reviewSummaryUnit}>km/h</Text>
                </View>
                <View className={styles.reviewSummaryItem}>
                  <Text className={styles.reviewSummaryLabel}>最高爬升</Text>
                  <Text className={styles.reviewSummaryValue}>{reviewStats.best.elevation.toFixed(0)}</Text>
                  <Text className={styles.reviewSummaryUnit}>m</Text>
                </View>
              </View>
            )}
          </View>
        )}

        {allRideRecords.length > 0 && allRideRecords.length < 2 && (
          <View className={styles.reviewSection}>
            <View className={styles.reviewEmpty}>
              <Text className={styles.reviewEmptyIcon}>📊</Text>
              <Text className={styles.reviewEmptyText}>
                再骑一次「{route.name}」路线{'\n'}
                就能看到路线复盘和成绩对比了 🏃
              </Text>
            </View>
          </View>
        )}

        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>📍 路线标记点</Text>
          <Button className={styles.addBtn} onClick={handleAddPoint}>
            <Text>+ 添加</Text>
          </Button>
        </View>

        {route.points.length === 0 ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📍</Text>
            <Text className={styles.emptyText}>暂无标记点</Text>
          </View>
        ) : (
          <View className={styles.pointsList}>
            {route.points.map(point => (
              <View
                key={point.id}
                className={classnames(styles.pointCard, styles[`type${point.type.charAt(0).toUpperCase() + point.type.slice(1)}`])}
              >
                <View className={styles.pointIcon}>
                  <Text>
                    {point.type === 'supply' ? '💧' : point.type === 'danger' ? '⚠️' : '🏞️'}
                  </Text>
                </View>
                <View className={styles.pointInfo}>
                  <Text className={styles.pointName}>{point.name}</Text>
                  {point.description && (
                    <Text className={styles.pointDesc}>{point.description}</Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <Button className={styles.startRideBtn} onClick={handleStartRide}>
        <Text>🚴 开始骑行此路线</Text>
      </Button>

      {showAddPointModal && (
        <View className={styles.modalMask} onClick={() => setShowAddPointModal(false)}>
          <View className={styles.modalContent} onClick={(e) => e.stopPropagation && e.stopPropagation()}>
            <Text className={styles.modalTitle}>📍 添加标记点</Text>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>标记点类型</Text>
              <View className={styles.typeSelector}>
                {typeOptions.map(opt => (
                  <Button
                    key={opt.key}
                    className={classnames(styles.typeOption, newPoint.type === opt.key && styles.active)}
                    onClick={() => setNewPoint({ ...newPoint, type: opt.key })}
                  >
                    <Text>{opt.icon}</Text>
                    <Text>{opt.label}</Text>
                  </Button>
                ))}
              </View>
            </View>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>标记点名称</Text>
              <Input
                className={styles.formInput}
                placeholder='如：滨江公园便利店'
                value={newPoint.name}
                onInput={(e) => setNewPoint({ ...newPoint, name: e.detail.value })}
                maxlength={20}
              />
            </View>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>备注说明 (可选)</Text>
              <Textarea
                className={styles.formTextarea}
                placeholder='简要描述这个点的特点，如：补水点、车多注意等'
                value={newPoint.description}
                onInput={(e) => setNewPoint({ ...newPoint, description: e.detail.value })}
                maxlength={100}
              />
            </View>

            <View className={styles.modalActions}>
              <Button
                className={classnames(styles.modalBtn, styles.cancel)}
                onClick={() => setShowAddPointModal(false)}
              >
                取消
              </Button>
              <Button
                className={classnames(styles.modalBtn, styles.confirm)}
                onClick={handleSavePoint}
              >
                保存
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default RouteDetailPage;
