import React, { useEffect, useMemo } from 'react';
import { View, Text, ScrollView, Image, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import dayjs from 'dayjs';
import styles from './index.module.scss';
import RideButton from '@/components/RideButton';
import StatCard from '@/components/StatCard';
import ProgressRing from '@/components/ProgressRing';
import { useRideStore } from '@/store/rideStore';
import { useAppStore } from '@/store/appStore';
import { formatDistance, formatDuration, formatDurationShort, formatSpeed, formatCalories, formatDate } from '@/utils/format';
import type { RideRecord } from '@/types';

const HomePage: React.FC = () => {
  const {
    status,
    elapsedSeconds,
    currentDistance,
    currentSpeed,
    currentElevation,
    currentCalories
  } = useRideStore();

  const routes = useAppStore(state => state.routes);
  const goals = useAppStore(state => state.goals);
  const rideRecords = useAppStore(state => state.rideRecords);
  const getSummary = useAppStore(state => state.getSummary);
  const getCompletedRideRecords = useAppStore(state => state.getCompletedRideRecords);

  const weeklySummary = useMemo(() => getSummary('week'), [getSummary, rideRecords]);
  const monthlySummary = useMemo(() => getSummary('month'), [getSummary, rideRecords]);
  const recentRides = useMemo(() => getCompletedRideRecords().slice(0, 5), [getCompletedRideRecords, rideRecords]);

  useEffect(() => {
    console.log('[HomePage] Mounted, ride status:', status);
  }, [status]);

  const weeklyGoal = useMemo(
    () => goals.find(g => g.period === 'weekly' && g.unit === 'km'),
    [goals, rideRecords]
  );
  const goalPercent = useMemo(
    () => weeklyGoal ? Math.min(100, (weeklyGoal.current / weeklyGoal.target) * 100) : 0,
    [weeklyGoal]
  );

  const todayDate = dayjs().format('M月D日 dddd');
  const hour = dayjs().hour();
  const greeting = hour < 6 ? '凌晨好' : hour < 12 ? '早上好' : hour < 14 ? '中午好' : hour < 18 ? '下午好' : '晚上好';

  const favoriteRoutes = useMemo(() => routes.filter(r => r.isFavorite).slice(0, 4), [routes]);

  const goRouteDetail = (id: string) => {
    Taro.navigateTo({ url: `/pages/route-detail/index?id=${id}` });
  };

  const goAllRoutes = () => {
    Taro.switchTab({ url: '/pages/route/index' });
  };

  const goRideDetail = (id: string) => {
    Taro.navigateTo({ url: `/pages/ride-detail/index?id=${id}` });
  };

  const goStats = () => {
    Taro.switchTab({ url: '/pages/stats/index' });
  };

  const goRideList = () => {
    Taro.navigateTo({ url: '/pages/ride-list/index' });
  };

  return (
    <ScrollView
      className={styles.homePage}
      scrollY
      refresherEnabled
      refresherTriggered={false}
      onRefresherRefresh={() => {
        console.log('[HomePage] Pull to refresh');
        setTimeout(() => Taro.stopPullDownRefresh(), 800);
      }}
    >
      <View className={styles.heroSection}>
        <View className={styles.greetingRow}>
          <View>
            <Text className={styles.greeting}>
              {greeting}，<Text className={styles.greetingName}>骑友</Text> 👋
            </Text>
            <View>
              <Text className={styles.dateText}>{todayDate} · 适宜骑行</Text>
            </View>
          </View>
          <View className={styles.avatarIcon}>
            <Text>🚴</Text>
          </View>
        </View>

        <View className={styles.todayOverview}>
          <View className={styles.overviewLeft}>
            <ProgressRing
              value={weeklyGoal?.current || 0}
              max={weeklyGoal?.target || 150}
              size={180}
              strokeWidth={14}
              color='#22C55E'
              unit='%'
              label='周目标'
              displayValue={Math.round(goalPercent)}
            />
          </View>
          <View className={styles.overviewRight}>
            <Text className={styles.overviewTitle}>本周进度</Text>
            <View className={styles.todayStats}>
              <View className={styles.miniStat}>
                <Text className={styles.miniValue}>{weeklySummary.distance}</Text>
                <Text className={styles.miniLabel}>公里 (km)</Text>
              </View>
              <View className={styles.miniStat}>
                <Text className={styles.miniValue}>{weeklySummary.rides}</Text>
                <Text className={styles.miniLabel}>骑行次数</Text>
              </View>
              <View className={styles.miniStat}>
                <Text className={styles.miniValue}>{formatCalories(weeklySummary.calories)}</Text>
                <Text className={styles.miniLabel}>卡路里</Text>
              </View>
              <View className={styles.miniStat}>
                <Text className={styles.miniValue}>{formatDurationShort(weeklySummary.duration)}</Text>
                <Text className={styles.miniLabel}>总时长</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      <View className={styles.rideControlSection}>
        <View className={styles.sectionTitleRow}>
          <Text className={styles.sectionTitle}>
            {status === 'idle' ? '🚀 开始你的骑行' : status === 'ongoing' ? '🔵 骑行记录中...' : '🟠 已暂停'}
          </Text>
          {status !== 'idle' && (
            <Text className={styles.sectionMore}>
              计时 {formatDuration(elapsedSeconds)}
            </Text>
          )}
        </View>
        <RideButton />
        {status !== 'idle' && (
          <View className={styles.realtimeStats}>
            <StatCard
              type='distance'
              value={formatDistance(currentDistance)}
              unit='km'
              label='里程'
            />
            <StatCard
              type='speed'
              value={formatSpeed(currentSpeed)}
              unit='km/h'
              label='当前速度'
            />
            <StatCard
              type='elevation'
              value={currentElevation.toFixed(0)}
              unit='m'
              label='累计爬升'
            />
            <StatCard
              type='calorie'
              value={formatCalories(currentCalories)}
              unit='kcal'
              label='消耗热量'
            />
          </View>
        )}
      </View>

      <View className={styles.routesSection}>
        <View className={styles.sectionTitleRow}>
          <Text className={styles.sectionTitle}>⭐ 常用路线</Text>
          <Button className={styles.sectionMore} onClick={goAllRoutes}>查看全部 ›</Button>
        </View>
        <ScrollView scrollX className={styles.routesScroll} enhanced showScrollbar={false}>
          {favoriteRoutes.map(route => (
            <View
              key={route.id}
              className={styles.routeQuickCard}
              onClick={() => goRouteDetail(route.id)}
            >
              <View className={styles.routeQuickCover}>
                <Image
                  className={styles.routeQuickImg}
                  src={route.coverImage}
                  mode='aspectFill'
                  onError={(e) => console.error('[HomePage] Route cover error:', e)}
                />
              </View>
              <View className={styles.routeQuickInfo}>
                <Text className={styles.routeQuickName}>{route.name}</Text>
                <View className={styles.routeQuickStats}>
                  <Text className={styles.routeQuickStat}>🛣️ {route.distance}km</Text>
                  <Text className={styles.routeQuickStat}>⏱️ {formatDurationShort(route.duration)}</Text>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      </View>

      <View className={styles.historySection}>
        <View className={styles.historyHeader}>
          <Text className={styles.historyTitle}>
            <Text className={styles.historyTitleEmoji}>📜</Text>
            最近骑行记录
          </Text>
          <View style={{ display: 'flex', gap: 8 }}>
            <Button
              className={styles.historyMoreBtn}
              style={{
                background: 'rgba(59, 130, 246, 0.15)',
                color: '#3B82F6'
              }}
              onClick={goRideList}
            >
              📋 记录库
            </Button>
            <Button className={styles.historyMoreBtn} onClick={goStats}>
              统计 ›
            </Button>
          </View>
        </View>

        {recentRides.length === 0 ? (
          <View className={styles.historyEmpty}>
            <Text className={styles.historyEmptyIcon}>🚲</Text>
            <Text className={styles.historyEmptyText}>
              还没有骑行记录{'\n'}
              点击下方按钮开始第一次骑行吧！
            </Text>
          </View>
        ) : (
          recentRides.map((ride: RideRecord) => (
            <View
              key={ride.id}
              className={styles.historyItem}
              onClick={() => goRideDetail(ride.id)}
            >
              <View className={styles.historyItemHeader}>
                <Text className={styles.historyItemDate}>
                  {formatDate(ride.startedAt)} · {dayjs(ride.startedAt).format('HH:mm')}
                </Text>
                <View>
                  <Text className={styles.historyItemDistance}>
                    {formatDistance(ride.distance)}
                  </Text>
                  <Text className={styles.historyItemDistanceUnit}>km</Text>
                </View>
              </View>
              <View className={styles.historyItemStats}>
                <Text className={styles.historyItemStat}>⏱️ {formatDurationShort(ride.duration)}</Text>
                <Text className={styles.historyItemStat}>⚡ {formatSpeed(ride.avgSpeed)}km/h</Text>
                <Text className={styles.historyItemStat}>🔥 {formatCalories(ride.calories)}kcal</Text>
                {ride.routeName && (
                  <Text className={styles.historyItemRouteTag}>🚴 {ride.routeName}</Text>
                )}
              </View>
            </View>
          ))
        )}
      </View>

      <View className={styles.bannerSection}>
        <Text className={styles.bannerEmoji}>🏆</Text>
        <Text className={styles.bannerTitle}>本月骑行挑战</Text>
        <Text className={styles.bannerDesc}>
          完成 500km 即可解锁「月度骑士」勋章！距离目标还有 {Math.max(0, 500 - monthlySummary.distance).toFixed(0)}km
        </Text>
        <View className={styles.bannerProgress}>
          <View className={styles.bannerBar}>
            <View className={styles.bannerBarFill} style={{ width: `${Math.min((monthlySummary.distance / 500) * 100, 100)}%` }} />
          </View>
          <Text className={styles.bannerPercent}>{Math.min(Math.round((monthlySummary.distance / 500) * 100), 100)}%</Text>
        </View>
      </View>
    </ScrollView>
  );
};

export default HomePage;
