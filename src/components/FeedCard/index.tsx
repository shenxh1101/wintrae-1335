import React, { useState } from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import type { Feed } from '@/types';
import { formatDate } from '@/utils/format';

export interface FeedCardProps {
  feed: Feed;
  onClick?: () => void;
  onCommentClick?: () => void;
  onLikeClick?: () => { likes: number; isLiked: boolean } | void;
  onRouteClick?: (routeId: string) => void;
}

const FeedCard: React.FC<FeedCardProps> = ({ feed, onClick, onCommentClick, onLikeClick, onRouteClick }) => {
  const [isLiked, setIsLiked] = useState(feed.isLiked);
  const [likes, setLikes] = useState(feed.likes);

  React.useEffect(() => {
    setIsLiked(feed.isLiked);
    setLikes(feed.likes);
  }, [feed.isLiked, feed.likes]);

  const handleLike = (e) => {
    e.stopPropagation && e.stopPropagation();
    Taro.vibrateShort({ type: 'light' });
    if (onLikeClick) {
      const result = onLikeClick();
      if (result) {
        setIsLiked(result.isLiked);
        setLikes(result.likes);
      }
    } else {
      if (isLiked) {
        setLikes(likes - 1);
      } else {
        setLikes(likes + 1);
      }
      setIsLiked(!isLiked);
    }
    console.log('[FeedCard] Toggle like for feed:', feed.id, 'new state:', !isLiked);
  };

  const handleComment = (e) => {
    e.stopPropagation && e.stopPropagation();
    onCommentClick && onCommentClick();
  };

  const gridClass =
    feed.images.length === 1 ? styles.single :
    feed.images.length === 2 ? styles.double :
    feed.images.length >= 3 ? styles.triple : '';

  const imagesToShow = feed.images.slice(0, feed.images.length === 4 ? 4 : feed.images.length >= 3 ? 3 : feed.images.length);

  return (
    <View className={styles.feedCard} onClick={onClick}>
      <View className={styles.cardHeader}>
        <Image
          className={styles.avatar}
          src={feed.userAvatar}
          mode='aspectFill'
          onError={(e) => console.error('[FeedCard] Avatar load error:', e)}
        />
        <View className={styles.userInfo}>
          <Text className={styles.userName}>{feed.userName}</Text>
          <Text className={styles.publishTime}>{formatDate(feed.createdAt)}</Text>
        </View>
      </View>

      <Text className={styles.feedContent}>{feed.content}</Text>

      {imagesToShow.length > 0 && (
        <View className={classnames(styles.imagesGrid, gridClass)}>
          {imagesToShow.map((img, idx) => (
            <Image
              key={idx}
              className={styles.feedImage}
              src={img}
              mode='aspectFill'
              onError={(e) => console.error('[FeedCard] Feed image load error:', e)}
            />
          ))}
        </View>
      )}

      {feed.routeName && (
        <View
          className={styles.routeTag}
          onClick={(e) => {
            e.stopPropagation && e.stopPropagation();
            if (onRouteClick && feed.routeId) {
              onRouteClick(feed.routeId);
            }
          }}
          style={onRouteClick && feed.routeId ? { cursor: 'pointer' } : {}}
        >
          <Text className={styles.routeTagText}>🚴 {feed.routeName}</Text>
          {feed.distance && (
            <Text className={styles.routeTagDistance}>· {feed.distance}km</Text>
          )}
          {onRouteClick && feed.routeId && (
            <Text style={{ fontSize: 20, marginLeft: 6, color: '#22C55E' }}>›</Text>
          )}
        </View>
      )}

      <View className={styles.actionBar}>
        <View className={styles.actionItem} onClick={handleLike}>
          <Text className={styles.actionEmoji}>{isLiked ? '❤️' : '🤍'}</Text>
          <Text className={classnames(styles.actionText, isLiked && styles.liked)}>{likes}</Text>
        </View>
        <View className={styles.actionItem} onClick={handleComment}>
          <Text className={styles.actionEmoji}>💬</Text>
          <Text className={styles.actionText}>{feed.commentsCount}</Text>
        </View>
        <View className={styles.actionItem}>
          <Text className={styles.actionEmoji}>🔗</Text>
          <Text className={styles.actionText}>分享</Text>
        </View>
      </View>
    </View>
  );
};

export default FeedCard;
