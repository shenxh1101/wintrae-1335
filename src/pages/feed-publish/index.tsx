import React, { useState } from 'react';
import { View, Text, Button, Textarea, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { useAppStore } from '@/store/appStore';
import type { Route, RideRecord } from '@/types';

const FeedPublishPage: React.FC = () => {
  const router = useRouter();
  const rideId = router.params.rideId as string | undefined;
  const routeId = router.params.routeId as string | undefined;

  const [content, setContent] = useState('');
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const [showRoutePicker, setShowRoutePicker] = useState(false);

  const routes = useAppStore(state => state.routes);
  const addFeed = useAppStore(state => state.addFeed);
  const getRideRecordById = useAppStore(state => state.getRideRecordById);

  const rideRecord: RideRecord | undefined = rideId ? getRideRecordById(rideId) : undefined;

  React.useEffect(() => {
    if (rideRecord && rideRecord.routeId) {
      const r = routes.find(rt => rt.id === rideRecord.routeId);
      if (r) setSelectedRoute(r);
    } else if (routeId) {
      const r = routes.find(rt => rt.id === routeId);
      if (r) setSelectedRoute(r);
    }
  }, [rideRecord, routeId, routes]);

  React.useEffect(() => {
    if (rideRecord && !content) {
      const routeText = rideRecord.routeName ? `「${rideRecord.routeName}」路线` : '';
      const pbText = rideRecord.isNewPB ? '🏆 刷新了个人最佳！' : '';
      setContent(`今天骑行${routeText}骑行了${rideRecord.distance.toFixed(1)}公里，均速${rideRecord.avgSpeed.toFixed(1)}km/h，消耗了${Math.floor(rideRecord.calories)}大卡！${pbText}`.trim());
    }
  }, [rideRecord, content]);

  const MAX_CONTENT = 500;

  const handlePublish = () => {
    if (!content.trim()) {
      Taro.showToast({ title: '请输入动态内容', icon: 'none' });
      return;
    }
    if (content.trim().length < 5) {
      Taro.showToast({ title: '内容至少5个字', icon: 'none' });
      return;
    }

    addFeed({
      content: content.trim(),
      images: [],
      routeId: selectedRoute?.id || rideRecord?.routeId,
      routeName: selectedRoute?.name || rideRecord?.routeName,
      rideId: rideId || rideRecord?.id,
      distance: rideRecord?.distance || selectedRoute?.distance
    });

    Taro.vibrateShort({ type: 'medium' });
    Taro.showToast({ title: '发布成功！', icon: 'success' });
    console.log('[FeedPublish] Feed published:', {
      content: content.trim(),
      route: selectedRoute?.name
    });

    setTimeout(() => {
      Taro.navigateBack();
    }, 800);
  };

  const handleSelectRoute = (route: Route) => {
    setSelectedRoute(route);
    setShowRoutePicker(false);
    console.log('[FeedPublish] Route selected:', route.name);
  };

  const handleClearRoute = (e) => {
    e.stopPropagation && e.stopPropagation();
    setSelectedRoute(null);
  };

  return (
    <View className={styles.publishPage}>
      <View className={styles.pageHeader}>
        <Text className={styles.pageTitle}>✏️ 发布动态</Text>
        <Button className={styles.cancelBtn} onClick={() => Taro.navigateBack()}>取消</Button>
      </View>

      <ScrollView scrollY>
        <View className={styles.formSection}>
          <View className={styles.formGroup}>
            <Text className={styles.formLabel}>分享你的骑行心得</Text>
            <Textarea
              className={styles.textarea}
              placeholder='今天的骑行感受如何？有没有遇到什么有趣的事？'
              value={content}
              onInput={(e) => {
                const val = e.detail.value;
                if (val.length <= MAX_CONTENT) setContent(val);
              }}
              maxlength={MAX_CONTENT}
              showConfirmBar={false}
              autoHeight
            />
            <View className={styles.charCount}>
              <Text>{content.length}/{MAX_CONTENT}</Text>
            </View>
          </View>

          <View className={styles.formGroup}>
            <Text className={styles.formLabel}>关联骑行路线 (可选)</Text>
            {selectedRoute ? (
              <View className={styles.selectedRoute}>
                <View className={styles.selectedRouteInfo}>
                  <Text className={styles.selectedRouteName}>🚴 {selectedRoute.name}</Text>
                  <Text className={styles.selectedRouteDist}>{selectedRoute.distance} km</Text>
                </View>
                <Button className={styles.clearBtn} onClick={handleClearRoute}>清除</Button>
              </View>
            ) : (
              <View
                className={styles.routeSelector}
                onClick={() => setShowRoutePicker(true)}
              >
                <Text className={styles.routeSelectorPlaceholder}>选择一条关联的路线...</Text>
                <Text className={styles.routeSelectorArrow}>›</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <View className={styles.publishBar}>
        <Button
          className={styles.publishBtn}
          disabled={!content.trim()}
          onClick={handlePublish}
        >
          发布动态
        </Button>
      </View>

      {showRoutePicker && (
        <View className={styles.modalMask} onClick={() => setShowRoutePicker(false)}>
          <View className={styles.modalContent} onClick={(e) => e.stopPropagation && e.stopPropagation()}>
            <Text className={styles.modalTitle}>选择关联路线</Text>
            <ScrollView scrollY className={styles.routeList}>
              {routes.length === 0 ? (
                <Text className={styles.emptyText}>暂无保存的路线</Text>
              ) : (
                routes.map(route => (
                  <View
                    key={route.id}
                    className={styles.routeOption}
                    onClick={() => handleSelectRoute(route)}
                  >
                    <Text className={styles.routeOptionName}>{route.name}</Text>
                    <Text className={styles.routeOptionMeta}>
                      {route.type === 'commute' ? '🚇 通勤' : route.type === 'weekend' ? '🌲 周末' : '🌆 休闲'} · {route.distance} km
                    </Text>
                  </View>
                ))
              )}
            </ScrollView>
            <View className={styles.modalActions}>
              <Button
                className={classnames(styles.modalBtn, styles.cancel)}
                onClick={() => setShowRoutePicker(false)}
              >
                取消
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default FeedPublishPage;
