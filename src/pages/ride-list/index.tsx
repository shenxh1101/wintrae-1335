import React, { useState, useMemo } from 'react';
import { View, Text, Button, ScrollView, Input } from '@tarojs/components';
import Taro from '@tarojs/taro';
import dayjs from 'dayjs';
import classnames from 'classnames';
import styles from './index.module.scss';
import { useAppStore } from '@/store/appStore';
import {
  formatDistance, formatDurationShort, formatSpeed, formatCalories, formatDate
} from '@/utils/format';
import type { RideRecord, Route } from '@/types';

type FilterType = 'route' | 'date' | 'distance';

interface Filters {
  routeId: string | null;
  startDate: string | null;
  endDate: string | null;
  minDistance: number | null;
  maxDistance: number | null;
}

const RideListPage: React.FC = () => {
  const routes = useAppStore(state => state.routes);
  const filterRideRecords = useAppStore(state => state.filterRideRecords);
  const getRideRecordsByRoute = useAppStore(state => state.getRideRecordsByRoute);

  const [filters, setFilters] = useState<Filters>({
    routeId: null,
    startDate: null,
    endDate: null,
    minDistance: null,
    maxDistance: null
  });

  const [showFilterModal, setShowFilterModal] = useState(false);
  const [activeFilterType, setActiveFilterType] = useState<FilterType | null>(null);
  const [pageReady, setPageReady] = useState(false);
  const [tempStartDate, setTempStartDate] = useState<string>(filters.startDate || '');
  const [tempEndDate, setTempEndDate] = useState<string>(filters.endDate || '');
  const [tempMinDist, setTempMinDist] = useState<string>(filters.minDistance?.toString() || '');
  const [tempMaxDist, setTempMaxDist] = useState<string>(filters.maxDistance?.toString() || '');

  React.useEffect(() => {
    setPageReady(true);
    return () => setPageReady(false);
  }, []);

  const previewFilters = useMemo(() => {
    const liveFilters: any = {
      routeId: filters.routeId || undefined
    };
    if (activeFilterType === 'date') {
      liveFilters.startDate = tempStartDate || undefined;
      liveFilters.endDate = tempEndDate || undefined;
    } else {
      liveFilters.startDate = filters.startDate || undefined;
      liveFilters.endDate = filters.endDate || undefined;
    }
    if (activeFilterType === 'distance') {
      liveFilters.minDistance = tempMinDist ? parseFloat(tempMinDist) : undefined;
      liveFilters.maxDistance = tempMaxDist ? parseFloat(tempMaxDist) : undefined;
    } else {
      liveFilters.minDistance = filters.minDistance || undefined;
      liveFilters.maxDistance = filters.maxDistance || undefined;
    }
    return liveFilters;
  }, [filters, activeFilterType, tempStartDate, tempEndDate, tempMinDist, tempMaxDist]);

  const filteredRecords = useMemo(() => {
    return filterRideRecords(previewFilters);
  }, [filterRideRecords, previewFilters]);

  const summary = useMemo(() => {
    let distance = 0;
    let duration = 0;
    filteredRecords.forEach(r => {
      distance += r.distance;
      duration += r.duration;
    });
    return {
      rides: filteredRecords.length,
      distance: +distance.toFixed(1),
      hours: +(duration / 3600).toFixed(1)
    };
  }, [filteredRecords]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.routeId) count++;
    if (filters.startDate || filters.endDate) count++;
    if (filters.minDistance || filters.maxDistance) count++;
    return count;
  }, [filters]);

  const selectedRoute: Route | undefined = useMemo(
    () => routes.find(r => r.id === filters.routeId),
    [routes, filters.routeId]
  );

  const openFilter = (type: FilterType) => {
    setActiveFilterType(type);
    setTempStartDate(filters.startDate || '');
    setTempEndDate(filters.endDate || '');
    setTempMinDist(filters.minDistance?.toString() || '');
    setTempMaxDist(filters.maxDistance?.toString() || '');
    setShowFilterModal(true);
  };

  const selectRouteInstant = (routeId: string | null) => {
    setFilters(prev => ({ ...prev, routeId }));
    Taro.vibrateShort({ type: 'light' });
  };

  const applyFilter = () => {
    if (activeFilterType === 'route') {
      setShowFilterModal(false);
      setActiveFilterType(null);
      return;
    }
    const newFilters: Filters = {
      ...filters,
      startDate: activeFilterType === 'date' ? (tempStartDate || null) : filters.startDate,
      endDate: activeFilterType === 'date' ? (tempEndDate || null) : filters.endDate,
      minDistance: activeFilterType === 'distance' ? (tempMinDist ? parseFloat(tempMinDist) : null) : filters.minDistance,
      maxDistance: activeFilterType === 'distance' ? (tempMaxDist ? parseFloat(tempMaxDist) : null) : filters.maxDistance
    };
    setFilters(newFilters);
    setShowFilterModal(false);
    setActiveFilterType(null);
    Taro.vibrateShort({ type: 'light' });
  };

  const clearAllFilters = () => {
    setFilters({
      routeId: null,
      startDate: null,
      endDate: null,
      minDistance: null,
      maxDistance: null
    });
    Taro.vibrateShort({ type: 'medium' });
    Taro.showToast({ title: '已清除所有筛选', icon: 'success' });
  };

  const clearFilter = (type: FilterType) => {
    const newFilters: Filters = { ...filters };
    if (type === 'route') {
      newFilters.routeId = null;
    } else if (type === 'date') {
      newFilters.startDate = null;
      newFilters.endDate = null;
      setTempStartDate('');
      setTempEndDate('');
    } else if (type === 'distance') {
      newFilters.minDistance = null;
      newFilters.maxDistance = null;
      setTempMinDist('');
      setTempMaxDist('');
    }
    setFilters(newFilters);
    Taro.vibrateShort({ type: 'light' });
  };

  const clearAllFilters = () => {
    setFilters({
      routeId: null,
      startDate: null,
      endDate: null,
      minDistance: null,
      maxDistance: null
    });
  };

  const goRideDetail = (id: string) => {
    Taro.navigateTo({ url: `/pages/ride-detail/index?id=${id}` });
  };

  const goHome = () => {
    Taro.switchTab({ url: '/pages/home/index' });
  };

  const getDateRangeText = () => {
    if (filters.startDate && filters.endDate) {
      return `${filters.startDate} ~ ${filters.endDate}`;
    }
    if (filters.startDate) return `${filters.startDate} 之后`;
    if (filters.endDate) return `${filters.endDate} 之前`;
    return '';
  };

  const getDistanceRangeText = () => {
    if (filters.minDistance && filters.maxDistance) {
      return `${filters.minDistance} - ${filters.maxDistance} km`;
    }
    if (filters.minDistance) return `≥ ${filters.minDistance} km`;
    if (filters.maxDistance) return `≤ ${filters.maxDistance} km`;
    return '';
  };

  return (
    <View className={styles.listPage}>
      <ScrollView scrollY>
        <View className={styles.filterBar}>
          <Button
            className={classnames(styles.filterChip, filters.routeId && styles.active)}
            onClick={() => openFilter('route')}
          >
            <Text>🛣️</Text>
            <Text>{selectedRoute?.name || '选择路线'}</Text>
            {filters.routeId && <Text onClick={(e) => { e.stopPropagation && e.stopPropagation(); clearFilter('route'); }}>×</Text>}
          </Button>

          <Button
            className={classnames(styles.filterChip, (filters.startDate || filters.endDate) && styles.active)}
            onClick={() => openFilter('date')}
          >
            <Text>📅</Text>
            <Text>{getDateRangeText() || '选择日期'}</Text>
            {(filters.startDate || filters.endDate) && <Text onClick={(e) => { e.stopPropagation && e.stopPropagation(); clearFilter('date'); }}>×</Text>}
          </Button>

          <Button
            className={classnames(styles.filterChip, (filters.minDistance || filters.maxDistance) && styles.active)}
            onClick={() => openFilter('distance')}
          >
            <Text>📏</Text>
            <Text>{getDistanceRangeText() || '选择距离'}</Text>
            {(filters.minDistance || filters.maxDistance) && <Text onClick={(e) => { e.stopPropagation && e.stopPropagation(); clearFilter('distance'); }}>×</Text>}
          </Button>

          {activeFiltersCount > 0 && (
            <Button className={styles.filterChip} onClick={clearAllFilters}>
              <Text>🔄</Text>
              <Text>清除全部</Text>
            </Button>
          )}
        </View>

        <View className={styles.statsSummary}>
          <View className={styles.statsItem}>
            <Text className={styles.statsItemValue}>{summary.rides}</Text>
            <Text className={styles.statsItemLabel}>次数</Text>
          </View>
          <View className={styles.statsItem}>
            <Text className={styles.statsItemValue}>{summary.distance}</Text>
            <Text className={styles.statsItemLabel}>里程(km)</Text>
          </View>
          <View className={styles.statsItem}>
            <Text className={styles.statsItemValue}>{summary.hours}</Text>
            <Text className={styles.statsItemLabel}>时长(h)</Text>
          </View>
        </View>
        {showFilterModal && activeFilterType !== 'route' && (
          <View style={{
            padding: '12rpx 24rpx', background: 'rgba(245, 158, 11, 0.1)', color: '#B45309', fontSize: 22, textAlign: 'center', margin: '0 24rpx 12rpx', borderRadius: 8 }}>
            👀 正在预览筛选结果，点击「应用」按钮确认
          </View>
        )}

        <View className={styles.rideList}>
          {filteredRecords.length === 0 ? (
            <View className={styles.emptyState}>
              <Text className={styles.emptyIcon}>📭</Text>
              <Text className={styles.emptyTitle}>暂无骑行记录</Text>
              <Text className={styles.emptyDesc}>
                {activeFiltersCount > 0
                  ? '当前筛选条件下没有记录\n试试调整筛选条件'
                  : '还没有骑行记录\n点击下方按钮开始第一次骑行吧'
                }
              </Text>
              {activeFiltersCount === 0 && (
                <Button className={styles.emptyActionBtn} onClick={goHome}>
                  🚴 去骑行
                </Button>
              )}
            </View>
          ) : (
            filteredRecords.map((ride: RideRecord) => (
              <View
                key={ride.id}
                className={styles.rideItem}
                onClick={() => goRideDetail(ride.id)}
              >
                <View className={styles.rideItemHeader}>
                  <View className={styles.rideItemDateGroup}>
                    <Text className={styles.rideItemDate}>
                      {formatDate(ride.startedAt)} · {dayjs(ride.startedAt).format('HH:mm')}
                    </Text>
                    <View className={styles.rideItemTags}>
                      {ride.routeName && (
                        <Text className={classnames(styles.rideItemTag, styles.route)}>
                          🚴 {ride.routeName}
                        </Text>
                      )}
                      {ride.equipmentName && (
                        <Text className={classnames(styles.rideItemTag, styles.equipment)}>
                          🚲 {ride.equipmentName}
                        </Text>
                      )}
                      {ride.isNewPB && (
                        <Text className={classnames(styles.rideItemTag, styles.pb)}>
                          🏆 新纪录
                        </Text>
                      )}
                    </View>
                  </View>
                  <View className={styles.rideItemDistance}>
                    <Text className={styles.rideItemDistanceValue}>
                      {formatDistance(ride.distance)}
                    </Text>
                    <Text className={styles.rideItemDistanceUnit}>km</Text>
                  </View>
                </View>
                <View className={styles.rideItemStats}>
                  <View className={styles.rideItemStat}>
                    <Text className={styles.rideItemStatLabel}>时长</Text>
                    <Text className={styles.rideItemStatValue}>
                      {formatDurationShort(ride.duration)}
                    </Text>
                  </View>
                  <View className={styles.rideItemStat}>
                    <Text className={styles.rideItemStatLabel}>均速</Text>
                    <Text className={styles.rideItemStatValue}>
                      {formatSpeed(ride.avgSpeed)}km/h
                    </Text>
                  </View>
                  <View className={styles.rideItemStat}>
                    <Text className={styles.rideItemStatLabel}>热量</Text>
                    <Text className={styles.rideItemStatValue}>
                      {formatCalories(ride.calories)}kcal
                    </Text>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {showFilterModal && (
        <View
          className={styles.filterModalBackdrop}
          onClick={() => setShowFilterModal(false)}
        >
          <View
            className={styles.filterModal}
            onClick={(e) => e.stopPropagation && e.stopPropagation()}
          >
            <View className={styles.filterModalHeader}>
              <Text className={styles.filterModalTitle}>
                {activeFilterType === 'route' && '筛选路线'}
                {activeFilterType === 'date' && '筛选日期'}
                {activeFilterType === 'distance' && '筛选距离'}
              </Text>
              <Text
                className={styles.filterModalClose}
                onClick={() => setShowFilterModal(false)}
              >
                取消
              </Text>
            </View>

            {activeFilterType === 'route' && (
              <View className={styles.filterSection}>
                <Text className={styles.filterSectionTitle}>选择要查看的路线（点击即生效）</Text>
                <View className={styles.filterOptionGrid}>
                  <Button
                    key="all"
                    className={classnames(styles.filterOption, !filters.routeId && styles.active)}
                    onClick={() => selectRouteInstant(null)}
                  >
                    全部路线
                  </Button>
                  {routes.map(r => (
                    <Button
                      key={r.id}
                      className={classnames(styles.filterOption, filters.routeId === r.id && styles.active)}
                      onClick={() => selectRouteInstant(r.id)}
                    >
                      {r.name}
                      <Text style={{ fontSize: 20, color: '#9CA3AF', marginLeft: 8 }}>
                        ({getRideRecordsByRoute ? getRideRecordsByRoute(r.id).length : 0}次)
                      </Text>
                    </Button>
                  ))}
                </View>
              </View>
            )}

            {activeFilterType === 'date' && (
              <View className={styles.filterSection}>
                <Text className={styles.filterSectionTitle}>选择日期范围</Text>
                <View className={styles.filterInputRow}>
                  <Input
                    className={styles.filterInput}
                    type="number"
                    placeholder="开始日期"
                    value={tempStartDate}
                    onInput={(e) => setTempStartDate(e.detail.value)}
                  />
                  <Text className={styles.filterDivider}>~</Text>
                  <Input
                    className={styles.filterInput}
                    type="number"
                    placeholder="结束日期"
                    value={tempEndDate}
                    onInput={(e) => setTempEndDate(e.detail.value)}
                  />
                </View>
                <Text style={{ fontSize: 24, color: '#6B7280', marginTop: 12, textAlign: 'center' }}>
                  格式示例：2026-06-01
                </Text>
              </View>
            )}

            {activeFilterType === 'distance' && (
              <View className={styles.filterSection}>
                <Text className={styles.filterSectionTitle}>选择距离范围（km）</Text>
                <View className={styles.filterInputRow}>
                  <Input
                    className={styles.filterInput}
                    type="digit"
                    placeholder="最小距离"
                    value={tempMinDist}
                    onInput={(e) => setTempMinDist(e.detail.value)}
                  />
                  <Text className={styles.filterDivider}>~</Text>
                  <Input
                    className={styles.filterInput}
                    type="digit"
                    placeholder="最大距离"
                    value={tempMaxDist}
                    onInput={(e) => setTempMaxDist(e.detail.value)}
                  />
                </View>
              </View>
            )}

            {activeFilterType !== 'route' && (
              <Button className={styles.filterApplyBtn} onClick={applyFilter}>
                {activeFilterType === 'date' ? '应用日期筛选' : '应用距离筛选'}
              </Button>
            )}
          </View>
        </View>
      )}
    </View>
  );
};

export default RideListPage;
