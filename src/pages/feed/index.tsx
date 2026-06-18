import React, { useState } from 'react';
import { View, Text, ScrollView, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import FeedCard from '@/components/FeedCard';
import { useAppStore } from '@/store/appStore';

type FeedType = 'recommend' | 'follow' | 'nearby';

const tabs: { key: FeedType; label: string; icon: string }[] = [
  { key: 'recommend', label: '推荐', icon: '🔥' },
  { key: 'follow', label: '关注', icon: '⭐' },
  { key: 'nearby', label: '附近', icon: '📍' }
];

const FeedPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<FeedType>('recommend');

  const feeds = useAppStore(state => state.feeds);
  const toggleFeedLike = useAppStore(state => state.toggleFeedLike);

  const goPublish = () => {
    Taro.navigateTo({ url: '/pages/feed-publish/index' });
    console.log('[FeedPage] Go to publish');
  };

  const goComment = (id: string) => {
    Taro.navigateTo({ url: `/pages/feed-comment/index?id=${id}` });
    console.log('[FeedPage] Go to comment for feed:', id);
  };

  const handleLike = (feedId: string) => {
    return toggleFeedLike(feedId);
  };

  const handleRouteClick = (routeId: string) => {
    Taro.vibrateShort({ type: 'light' });
    Taro.navigateTo({ url: `/pages/route-detail/index?id=${routeId}` });
  };

  return (
    <View className={styles.feedPage}>
      <View className={styles.pageHeader}>
        <Text className={styles.pageTitle}>💬 骑友动态</Text>
        <Button className={styles.publishBtn} onClick={goPublish}>
          ✏️ 发布</Button>
      </View>

      <ScrollView scrollX className={styles.tabsRow} enhanced showScrollbar={false}>
        {tabs.map(tab => (
          <View
            key={tab.key}
            className={classnames(styles.tabItem, activeTab === tab.key && styles.active)}
            onClick={() => setActiveTab(tab.key)}
          >
            <Text>{tab.icon}</Text>
            <Text className={styles.tabText}>{tab.label}</Text>
          </View>
        ))}
      </ScrollView>

      <ScrollView
        scrollY
        refresherEnabled
        refresherTriggered={false}
        onRefresherRefresh={() => {
          console.log('[FeedPage] Refresh feed');
          setTimeout(() => Taro.stopPullDownRefresh(), 800);
        }}
      >
        {activeTab === 'recommend' ? (
          feeds.map(feed => (
            <FeedCard
              key={feed.id}
              feed={feed}
              onCommentClick={() => goComment(feed.id)}
              onLikeClick={() => handleLike(feed.id)}
              onRouteClick={handleRouteClick}
            />
          ))
        ) : (
            <View className={styles.emptyState}>
              <Text className={styles.emptyIcon}>👀</Text>
              <Text className={styles.emptyText}>
                {activeTab === 'follow' ? '还没有关注的骑友' : '附近暂无骑友动态'}
                {'\n'}快去推荐页逛逛吧～'}
              </Text>
            </View>
          )}
      </ScrollView>
    </View>
  );
};

export default FeedPage;
