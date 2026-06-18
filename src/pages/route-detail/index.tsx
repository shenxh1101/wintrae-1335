import React from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';

const RouteDetailPage: React.FC = () => {
  return (
    <View className={styles.placeholderPage}>
      <Text className={styles.placeholderIcon}>🗺️</Text>
      <Text className={styles.placeholderTitle}>路线详情</Text>
      <Text className={styles.placeholderDesc}>
        功能正在开发中...
        {'\n'}即将支持路线地图展示、标记点管理、路线导出分享等功能
      </Text>
      <Button className={styles.backBtn} onClick={() => Taro.navigateBack()}>返回</Button>
    </View>
  );
};

export default RouteDetailPage;
