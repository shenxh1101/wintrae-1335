import React, { useState, useMemo } from 'react';
import { View, Text, Button, Input, Image, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { useAppStore } from '@/store/appStore';
import { formatDate } from '@/utils/format';

const FeedCommentPage: React.FC = () => {
  const router = useRouter();
  const feedId = router.params.id as string;

  const feeds = useAppStore(state => state.feeds);
  const getComments = useAppStore(state => state.getComments);
  const addComment = useAppStore(state => state.addComment);
  const toggleFeedLike = useAppStore(state => state.toggleFeedLike);

  const [commentText, setCommentText] = useState('');
  const [localFeed, setLocalFeed] = useState(() => feeds.find(f => f.id === feedId));
  const [localComments, setLocalComments] = useState(() => getComments(feedId));
  const [isLiked, setIsLiked] = useState(() => {
    const feed = feeds.find(f => f.id === feedId);
    return feed?.isLiked || false;
  });
  const [likesCount, setLikesCount] = useState(() => {
    const feed = feeds.find(f => f.id === feedId);
    return feed?.likes || 0;
  });

  React.useEffect(() => {
    const freshFeed = feeds.find(f => f.id === feedId);
    if (freshFeed) {
      setLocalFeed(freshFeed);
      setIsLiked(freshFeed.isLiked);
      setLikesCount(freshFeed.likes);
    }
    const freshComments = getComments(feedId);
    if (freshComments.length > 0) {
      setLocalComments(freshComments);
    }
  }, [feeds, feedId, getComments]);

  const feed = useMemo(() => localFeed || feeds.find(f => f.id === feedId), [localFeed, feeds, feedId]);
  const comments = useMemo(() => localComments.length > 0 ? localComments : getComments(feedId), [localComments, getComments, feedId]);

  if (!feed) {
    return (
      <View className={styles.commentPage}>
        <View className={styles.emptyState}>
          <Text className={styles.emptyIcon}>💬</Text>
          <Text className={styles.emptyText}>动态不存在</Text>
          <Button className={styles.sendBtn} onClick={() => Taro.navigateBack()}>返回</Button>
        </View>
      </View>
    );
  }

  const handleLike = () => {
    Taro.vibrateShort({ type: 'light' });
    const result = toggleFeedLike(feedId);
    setIsLiked(result.isLiked);
    setLikesCount(result.likes);
    setLocalFeed(prev => prev ? { ...prev, isLiked: result.isLiked, likes: result.likes } : null);
    console.log('[FeedComment] Like toggled:', result);
  };

  const handleRouteClick = (routeId: string) => {
    Taro.vibrateShort({ type: 'light' });
    Taro.navigateTo({ url: `/pages/route-detail/index?id=${routeId}` });
  };

  const handleSendComment = () => {
    if (!commentText.trim()) return;
    if (commentText.trim().length < 2) {
      Taro.showToast({ title: '评论至少2个字', icon: 'none' });
      return;
    }

    const newComment = addComment(feedId, {
      content: commentText.trim()
    });

    setLocalComments(prev => [...prev, newComment]);
    setLocalFeed(prev => prev ? {
      ...prev,
      commentsCount: prev.commentsCount + 1,
      comments: [...prev.comments, newComment]
    } : null);

    Taro.vibrateShort({ type: 'light' });
    Taro.showToast({ title: '评论成功', icon: 'success' });
    setCommentText('');
    console.log('[FeedComment] Comment added:', newComment);
  };

  return (
    <View className={styles.commentPage}>
      <ScrollView scrollY style={{ flex: 1, paddingBottom: '180rpx' }}>
        <View className={styles.feedSection}>
          <View className={styles.feedHeader}>
            <Image
              className={styles.avatar}
              src={feed.userAvatar}
              mode='aspectFill'
              onError={(e) => console.error('[FeedComment] Avatar error:', e)}
            />
            <View className={styles.userInfo}>
              <Text className={styles.userName}>{feed.userName}</Text>
              <Text className={styles.publishTime}>{formatDate(feed.createdAt)}</Text>
            </View>
          </View>
          <Text className={styles.feedContent}>{feed.content}</Text>
          {feed.routeName && (
            <View
              className={styles.routeTag}
              onClick={() => feed.routeId && handleRouteClick(feed.routeId)}
              style={feed.routeId ? { cursor: 'pointer' } : {}}
            >
              <Text className={styles.routeTagText}>
                🚴 {feed.routeName}
                {feed.distance ? ` · ${feed.distance}km` : ''}
              </Text>
              {feed.routeId && (
                <Text style={{ fontSize: 20, marginLeft: 6, color: '#22C55E' }}>›</Text>
              )}
            </View>
          )}
          <View className={styles.actionBar}>
            <View className={styles.actionItem} onClick={handleLike}>
              <Text className={styles.actionEmoji}>{isLiked ? '❤️' : '🤍'}</Text>
              <Text className={classnames(styles.actionText, isLiked && styles.liked)}>{likesCount}</Text>
            </View>
            <View className={styles.actionItem}>
              <Text className={styles.actionEmoji}>💬</Text>
              <Text className={styles.actionText}>{comments.length}</Text>
            </View>
          </View>
        </View>

        <View className={styles.commentsSection}>
          <Text className={styles.commentsHeader}>
            全部评论 {comments.length > 0 ? `(${comments.length})` : ''}
          </Text>
          {comments.length === 0 ? (
            <View className={styles.emptyState}>
              <Text className={styles.emptyIcon}>💭</Text>
              <Text className={styles.emptyText}>还没有评论，来抢沙发吧～</Text>
            </View>
          ) : (
            <View className={styles.commentsList}>
              {comments.map(comment => (
                <View key={comment.id} className={styles.commentItem}>
                  <Image
                    className={styles.commentAvatar}
                    src={comment.userAvatar}
                    mode='aspectFill'
                    onError={(e) => console.error('[FeedComment] Comment avatar error:', e)}
                  />
                  <View className={styles.commentContent}>
                    <View className={styles.commentHeader}>
                      <Text className={styles.commentUser}>{comment.userName}</Text>
                      <Text className={styles.commentTime}>{formatDate(comment.createdAt)}</Text>
                    </View>
                    <Text className={styles.commentText}>{comment.content}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <View className={styles.inputBar}>
        <Input
          className={styles.commentInput}
          placeholder='说点什么...'
          value={commentText}
          onInput={(e) => setCommentText(e.detail.value)}
          confirmType='send'
          onConfirm={handleSendComment}
          maxlength={200}
        />
        <Button
          className={styles.sendBtn}
          disabled={!commentText.trim()}
          onClick={handleSendComment}
        >
          发送
        </Button>
      </View>
    </View>
  );
};

export default FeedCommentPage;
