import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import dayjs from 'dayjs';
import styles from './index.module.scss';
import TrendChart from '@/components/TrendChart';
import ProgressRing from '@/components/ProgressRing';
import { useAppStore } from '@/store/appStore';
import {
  formatCalories, formatDurationShort, formatDistance, formatSpeed, formatDate
} from '@/utils/format';
import type { RideRecord } from '@/types';

type Period = 'week' | 'month';

const bestIconMap: Record<string, string> = {
  distance: '🛣️',
  duration: '⏱️',
  speed: '⚡',
  week: '📅',
  elevation: '⛰️',
  streak: '🔥'
};

const StatsPage: React.FC = () => {
  const [period, setPeriod] = useState<Period>('week');

  const goals = useAppStore(state => state.goals);
  const personalBests = useAppStore(state => state.personalBests);
  const rideRecords = useAppStore(state => state.rideRecords);
  const getDailyStats = useAppStore(state => state.getDailyStats);
  const getSummary = useAppStore(state => state.getSummary);

  const currentStats = useMemo(() => getDailyStats(period), [getDailyStats, period, rideRecords]);
  const currentSummary = useMemo(() => getSummary(period), [getSummary, period, rideRecords]);
  const currentGoals = useMemo(() => goals.filter(g =>
    period === 'week' ? g.period === 'weekly' : g.period === 'monthly'
  ), [goals, period, rideRecords]);

  const totalStats = useMemo(() => {
    const completedRecords = rideRecords.filter(r => r.status === 'completed');
    const totalDistance = completedRecords.reduce((s, r) => s + r.distance, 0);
    const totalDuration = completedRecords.reduce((s, r) => s + r.duration, 0);
    const totalCalories = completedRecords.reduce((s, r) => s + r.calories, 0);
    return {
      totalDistance: +totalDistance.toFixed(1),
      totalRides: completedRecords.length,
      totalHours: +(totalDuration / 3600).toFixed(1),
      totalCalories: Math.floor(totalCalories),
      avgDistance: completedRecords.length > 0 ? +(totalDistance / completedRecords.length).toFixed(1) : 0,
      avgDuration: completedRecords.length > 0 ? Math.round(totalDuration / 60 / completedRecords.length) : 0
    };
  }, [rideRecords]);

  const periodRides = useMemo(() => {
    const days = period === 'week' ? 7 : 30;
    const cutoff = dayjs().subtract(days - 1, 'day').startOf('day');
    return rideRecords
      .filter(r => r.status === 'completed' && dayjs(r.startedAt).isAfter(cutoff))
      .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
  }, [rideRecords, period]);

  const goRideDetail = (id: string) => {
    Taro.navigateTo({ url: `/pages/ride-detail/index?id=${id}` });
  };

  const goRideList = () => {
    Taro.navigateTo({ url: '/pages/ride-list/index' });
  };

  const goalColors = ['#22C55E', '#3B82F6', '#8B5CF6', '#F59E0B'];

  const summaryItems = useMemo(() => ([
    {
      emoji: '🛣️',
      value: currentSummary.distance,
      label: '里程(km)'
    },
    {
      emoji: '🚴',
      value: currentSummary.rides,
      label: '次数'
    },
    {
      emoji: '⏱️',
      value: formatDurationShort(currentSummary.duration),
      label: '时长'
    },
    {
      emoji: '🔥',
      value: formatCalories(currentSummary.calories),
      label: '卡路里'
    }
  ]), [currentSummary]);

  return (
    <View className={styles.statsPage}>
      <View className={styles.pageHeader}>
        <Text className={styles.pageTitle}>📊 骑行统计</Text>

        <View className={styles.periodSwitcher}>
          <Button
            className={classnames(styles.periodBtn, period === 'week' && styles.active)}
            onClick={() => setPeriod('week')}
          >
            📆 本周
          </Button>
          <Button
            className={classnames(styles.periodBtn, period === 'month' && styles.active)}
            onClick={() => setPeriod('month')}
          >
            🗓️ 本月
          </Button>
        </View>

        <View className={styles.summaryGrid}>
          {summaryItems.map((item, idx) => (
            <View key={idx} className={styles.summaryItem}>
              <Text className={styles.summaryEmoji}>{item.emoji}</Text>
              <Text className={styles.summaryValue}>{item.value}</Text>
              <Text className={styles.summaryLabel}>{item.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <ScrollView
        scrollY
        refresherEnabled
        refresherTriggered={false}
        onRefresherRefresh={() => {
          console.log('[StatsPage] Refresh stats');
          setTimeout(() => Taro.stopPullDownRefresh(), 800);
        }}
      >
        <Text className={styles.sectionTitle}>📈 趋势分析</Text>
        <TrendChart
          title={`${period === 'week' ? '本周' : '本月'}每日骑行距离`}
          data={currentStats}
          period={period}
        />

        <Text className={styles.sectionTitle}>🎯 目标完成度</Text>
        <View className={styles.goalsSection}>
          {currentGoals.map((goal, idx) => {
            const percent = Math.min(100, (goal.current / goal.target) * 100);
            return (
              <View key={goal.id} className={styles.goalCard}>
                <ProgressRing
                  value={goal.current}
                  max={goal.target}
                  size={100}
                  strokeWidth={8}
                  color={goalColors[idx % goalColors.length]}
                  displayValue={Math.round(percent)}
                  unit='%'
                />
                <View className={styles.goalInfo}>
                  <Text className={styles.goalName}>{goal.name}</Text>
                  <Text className={styles.goalDetail}>
                    {goal.current}/{goal.target} {goal.unit}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        <Text className={styles.sectionTitle}>🏆 个人最佳成绩</Text>
        <View className={styles.bestGrid}>
          {personalBests.map(pb => (
            <View key={pb.id} className={styles.bestCard}>
              <View className={styles.bestHeader}>
                <Text className={styles.bestEmoji}>{bestIconMap[pb.icon] || '🎖️'}</Text>
                <Text className={styles.bestName}>{pb.name}</Text>
              </View>
              <View className={styles.bestValue}>
                <Text className={styles.bestNumber}>{pb.value}</Text>
                <Text className={styles.bestUnit}>{pb.unit}</Text>
              </View>
              <Text className={styles.bestDate}>达成于 {pb.achievedAt}</Text>
            </View>
          ))}
        </View>

        <View className={styles.totalSection}>
          <Text className={styles.totalTitle}>💎 累计骑行数据</Text>
          <View className={styles.totalGrid}>
            <View className={styles.totalItem}>
              <Text className={styles.totalValue}>{(totalStats.totalDistance < 1000 ? totalStats.totalDistance.toFixed(0) : (totalStats.totalDistance / 1000).toFixed(1))}{totalStats.totalDistance >= 1000 ? 'k' : ''}</Text>
              <Text className={styles.totalLabel}>总里程 (km)</Text>
            </View>
            <View className={styles.totalItem}>
              <Text className={styles.totalValue}>{totalStats.totalRides}</Text>
              <Text className={styles.totalLabel}>总次数</Text>
            </View>
            <View className={styles.totalItem}>
              <Text className={styles.totalValue}>{totalStats.totalHours}</Text>
              <Text className={styles.totalLabel}>总时长 (h)</Text>
            </View>
            <View className={styles.totalItem}>
              <Text className={styles.totalValue}>{formatCalories(totalStats.totalCalories)}</Text>
              <Text className={styles.totalLabel}>总卡路里</Text>
            </View>
            <View className={styles.totalItem}>
              <Text className={styles.totalValue}>{totalStats.avgDistance}</Text>
              <Text className={styles.totalLabel}>均距 (km)</Text>
            </View>
            <View className={styles.totalItem}>
              <Text className={styles.totalValue}>{totalStats.avgDuration}</Text>
              <Text className={styles.totalLabel}>均时 (min)</Text>
            </View>
          </View>
        </View>

        <View className={styles.ridesSection}>
          <View style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <Text className={styles.sectionTitle} style={{ marginBottom: 0 }}>
              🚴 {period === 'week' ? '本周' : '本月'}骑行记录
            </Text>
            <Button
              onClick={goRideList}
              style={{
                padding: '8rpx 20rpx',
                background: 'rgba(59, 130, 246, 0.15)',
                color: '#3B82F6',
                borderRadius: 20,
                fontSize: 24,
                fontWeight: 500
              }}
            >
              📋 完整记录库 ›
            </Button>
          </View>
          {periodRides.length === 0 ? (
            <View className={styles.rideListEmpty}>
              <Text className={styles.rideListEmptyIcon}>🚲</Text>
              <Text className={styles.rideListEmptyText}>
                {period === 'week' ? '本周还没有骑行记录' : '本月还没有骑行记录'}
                {'\n'}去首页开始你的第一次骑行吧！
              </Text>
            </View>
          ) : (
            periodRides.map((ride: RideRecord) => (
              <View
                key={ride.id}
                className={styles.rideItem}
                onClick={() => goRideDetail(ride.id)}
              >
                <View className={styles.rideItemHeader}>
                  <View>
                    <Text className={styles.rideItemDate}>
                      {formatDate(ride.startedAt)} · {dayjs(ride.startedAt).format('HH:mm')}
                    </Text>
                    {ride.routeName && (
                      <Text className={styles.rideItemRouteTag}>
                        🚴 {ride.routeName}
                      </Text>
                    )}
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
    </View>
  );
};

export default StatsPage;
