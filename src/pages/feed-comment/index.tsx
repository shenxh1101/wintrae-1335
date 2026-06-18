import React from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';

const FeedCommentPage: React.FC = () => {
  return (
    <View className={styles.placeholderPage}>
      <Text className={styles.placeholderIcon}>💬</Text>
      <Text className={styles.placeholderTitle}>评论详情</Text>
      <Text className={styles.placeholderDesc}>
        功能正在开发中...
        {'\n'}即将支持查看评论列表、回复评论、点赞互动等功能
      </Text>
      <Button className={styles.backBtn} onClick={() => Taro.navigateBack()}>返回</Button>
    </View>
  );
};

export default FeedCommentPage;
