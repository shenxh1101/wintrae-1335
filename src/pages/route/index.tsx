import React, { useState, useMemo } from 'react';
import { View, Text, Input, ScrollView, Button, Textarea } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import RouteCard from '@/components/RouteCard';
import { useAppStore } from '@/store/appStore';
import type { Route } from '@/types';

type FilterType = 'all' | 'commute' | 'weekend' | 'leisure';

const filterOptions: { key: FilterType; label: string; icon: string }[] = [
  { key: 'all', label: '全部路线', icon: '🗺️' },
  { key: 'commute', label: '通勤', icon: '🚇' },
  { key: 'weekend', label: '周末', icon: '🌲' },
  { key: 'leisure', label: '休闲', icon: '🌆' }
];

const typeOptions: { key: FilterType; label: string; icon: string }[] = [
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
  const [showAddModal, setShowAddModal] = useState(false);
  const [newRoute, setNewRoute] = useState({
    name: '',
    type: 'commute' as 'commute' | 'weekend' | 'leisure',
    distance: '',
    description: '',
    difficulty: 1
  });

  const routes = useAppStore(state => state.routes);
  const toggleRouteFavorite = useAppStore(state => state.toggleRouteFavorite);
  const addRoute = useAppStore(state => state.addRoute);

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
    toggleRouteFavorite(id);
    console.log('[RoutePage] Toggle favorite for route:', id);
  };

  const goDetail = (id: string) => {
    Taro.navigateTo({ url: `/pages/route-detail/index?id=${id}` });
  };

  const handleAddRoute = () => {
    console.log('[RoutePage] Open add route modal');
    setNewRoute({
      name: '',
      type: 'commute',
      distance: '',
      description: '',
      difficulty: 1
    });
    setShowAddModal(true);
  };

  const handleSaveRoute = () => {
    if (!newRoute.name.trim()) {
      Taro.showToast({ title: '请输入路线名称', icon: 'none' });
      return;
    }
    const distance = parseFloat(newRoute.distance);
    if (isNaN(distance) || distance <= 0) {
      Taro.showToast({ title: '请输入有效的里程', icon: 'none' });
      return;
    }

    const coverImages = [
      'https://picsum.photos/id/1015/750/500',
      'https://picsum.photos/id/1018/750/500',
      'https://picsum.photos/id/1036/750/500',
      'https://picsum.photos/id/1039/750/500',
      'https://picsum.photos/id/1044/750/500'
    ];

    addRoute({
      name: newRoute.name.trim(),
      type: newRoute.type,
      distance: distance,
      description: newRoute.description.trim() || '一条不错的骑行路线',
      difficulty: newRoute.difficulty,
      coverImage: coverImages[Math.floor(Math.random() * coverImages.length)]
    });

    Taro.vibrateShort({ type: 'medium' });
    Taro.showToast({ title: '路线已保存', icon: 'success' });
    setShowAddModal(false);
    console.log('[RoutePage] Route saved:', newRoute);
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

      {showAddModal && (
        <View className={styles.modalMask} onClick={() => setShowAddModal(false)}>
          <View className={styles.modalContent} onClick={(e) => e.stopPropagation && e.stopPropagation()}>
            <Text className={styles.modalTitle}>📝 新增路线</Text>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>路线名称</Text>
              <Input
                className={styles.formInput}
                placeholder='给这条路线起个名字'
                value={newRoute.name}
                onInput={(e) => setNewRoute({ ...newRoute, name: e.detail.value })}
                maxlength={30}
              />
            </View>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>路线类型</Text>
              <View className={styles.typeSelector}>
                {typeOptions.map(opt => (
                  <Button
                    key={opt.key}
                    className={classnames(styles.typeOption, newRoute.type === opt.key && styles.active)}
                    onClick={() => setNewRoute({ ...newRoute, type: opt.key })}
                  >
                    <Text>{opt.icon}</Text>
                    <Text>{opt.label}</Text>
                  </Button>
                ))}
              </View>
            </View>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>里程 (km)</Text>
              <Input
                className={styles.formInput}
                type='digit'
                placeholder='例如：15.5'
                value={newRoute.distance}
                onInput={(e) => setNewRoute({ ...newRoute, distance: e.detail.value })}
              />
            </View>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>难度等级</Text>
              <View className={styles.difficultyRow}>
                <View className={styles.difficultyStars}>
                  {[1, 2, 3, 4, 5].map(n => (
                    <Button
                      key={n}
                      className={styles.starBtn}
                      onClick={() => setNewRoute({ ...newRoute, difficulty: n })}
                    >
                      <Text>{n <= newRoute.difficulty ? '⭐' : '☆'}</Text>
                    </Button>
                  ))}
                </View>
                <Text className={styles.formLabel} style={{ marginBottom: 0 }}>
                  {['休闲', '轻松', '中等', '挑战', '极限'][newRoute.difficulty - 1]}
                </Text>
              </View>
            </View>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>路线说明</Text>
              <Textarea
                className={styles.formTextarea}
                placeholder='描述一下这条路线的特点、沿途风景等'
                value={newRoute.description}
                onInput={(e) => setNewRoute({ ...newRoute, description: e.detail.value })}
                maxlength={200}
              />
            </View>

            <View className={styles.modalActions}>
              <Button
                className={classnames(styles.modalBtn, styles.cancel)}
                onClick={() => setShowAddModal(false)}
              >
                取消
              </Button>
              <Button
                className={classnames(styles.modalBtn, styles.confirm)}
                onClick={handleSaveRoute}
              >
                保存路线
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default RoutePage;
