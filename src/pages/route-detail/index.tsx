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

  const route = useMemo(() => routes.find(r => r.id === routeId), [routes, routeId]);
  const rideHistory = useMemo(
    () => getRideRecordsByRoute(routeId).slice(0, 5),
    [getRideRecordsByRoute, routeId]
  );

  const goRideDetail = (id: string) => {
    Taro.navigateTo({ url: `/pages/ride-detail/index?id=${id}` });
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

        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>�📍 路线标记点</Text>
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
