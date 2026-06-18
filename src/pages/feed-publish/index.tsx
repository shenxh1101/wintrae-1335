import React from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';

const FeedPublishPage: React.FC = () => {
  return (
    <View className={styles.placeholderPage}>
      <Text className={styles.placeholderIcon}>✏️</Text>
      <Text className={styles.placeholderTitle}>发布动态</Text>
      <Text className={styles.placeholderDesc}>
        功能正在开发中...
        {'\n'}即将支持发布图文内容、关联骑行路线、添加话题标签等功能
      </Text>
      <Button className={styles.backBtn} onClick={() => Taro.navigateBack()}>返回</Button>
    </View>
  );
};

export default FeedPublishPage;
