import React, { useState, useMemo } from 'react';
import { View, Text, Input, ScrollView, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import RouteCard from '@/components/RouteCard';
import { mockRoutes } from '@/data/mockRoutes';
import type { Route } from '@/types';

type FilterType = 'all' | 'commute' | 'weekend' | 'leisure';

const filterOptions: { key: FilterType; label: string; icon: string }[] = [
  { key: 'all', label: '全部路线', icon: '🗺️' },
  { key: 'commute', label: '通勤', icon: '🚇' },
  { key: 'weekend', label: '周末', icon: '🌲' },
  { key: 'leisure', label: '休闲', icon: '🌆' }
];

const legendItems = [
  { icon: '💧', label: '补给点' },
  { icon: '⚠️', label: '危险路口' },
  { icon: '🏞️', label: '景点' }
];

const RoutePage: React.FC = () => {
  const [filter, setFilter] = useState<FilterType>('all');
  const [searchText, setSearchText] = useState('');
  const [routes, setRoutes] = useState<Route[]>(mockRoutes);

  const filteredRoutes = useMemo(() => {
    let result = routes;
    if (filter !== 'all') {
      result = result.filter(r => r.type === filter);
    }
    if (searchText.trim()) {
      const kw = searchText.toLowerCase();
      result = result.filter(r =>
        r.name.toLowerCase().includes(kw) ||
        r.description.toLowerCase().includes(kw)
      );
    }
    return result;
  }, [routes, filter, searchText]);

  const handleToggleFavorite = (id: string) => {
    Taro.vibrateShort({ type: 'light' });
    setRoutes(prev => prev.map(r =>
      r.id === id ? { ...r, isFavorite: !r.isFavorite } : r
    ));
    console.log('[RoutePage] Toggle favorite for route:', id);
  };

  const goDetail = (id: string) => {
    Taro.navigateTo({ url: `/pages/route-detail/index?id=${id}` });
  };

  const handleAddRoute = () => {
    Taro.showToast({ title: '功能开发中', icon: 'none' });
    console.log('[RoutePage] Add route clicked');
  };

  return (
    <View className={styles.routePage}>
      <View className={styles.pageHeader}>
        <View className={styles.searchBox}>
          <Text className={styles.searchIcon}>🔍</Text>
          <Input
            className={styles.searchInput}
            placeholder='搜索路线名称、描述...'
            placeholderClass={styles.searchInput}
            value={searchText}
            onInput={(e) => setSearchText(e.detail.value)}
            confirmType='search'
          />
        </View>

        <ScrollView scrollX className={styles.filterTabs} enhanced showScrollbar={false}>
          {filterOptions.map(opt => (
            <View
              key={opt.key}
              className={classnames(styles.filterTab, filter === opt.key && styles.active)}
              onClick={() => setFilter(opt.key)}
            >
              <Text>{opt.icon}</Text>
              <Text className={styles.filterTabText}>{opt.label}</Text>
            </View>
          ))}
        </ScrollView>

        <View className={styles.legendSection}>
          <Text className={styles.legendTitle}>📍 标记点图例</Text>
          <View className={styles.legendItems}>
            {legendItems.map(item => (
              <View key={item.label} className={styles.legendItem}>
                <Text className={styles.legendIcon}>{item.icon}</Text>
                <Text className={styles.legendLabel}>{item.label}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      <ScrollView
        scrollY
        className={styles.routeList}
        refresherEnabled
        refresherTriggered={false}
        onRefresherRefresh={() => {
          console.log('[RoutePage] Refresh routes');
          setTimeout(() => Taro.stopPullDownRefresh(), 800);
        }}
      >
        {filteredRoutes.length === 0 ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>🗺️</Text>
            <Text className={styles.emptyText}>
              {searchText ? '没有找到匹配的路线' : '暂无该分类的路线'}
            </Text>
          </View>
        ) : (
          filteredRoutes.map(route => (
            <RouteCard
              key={route.id}
              route={route}
              onClick={() => goDetail(route.id)}
              onFavoriteToggle={() => handleToggleFavorite(route.id)}
            />
          ))
        )}
      </ScrollView>

      <Button className={styles.addRouteBtn} onClick={handleAddRoute}>+</Button>
    </View>
  );
};

export default RoutePage;
