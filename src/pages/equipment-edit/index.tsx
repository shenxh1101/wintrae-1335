import React from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';

const EquipmentEditPage: React.FC = () => {
  return (
    <View className={styles.placeholderPage}>
      <Text className={styles.placeholderIcon}>🔧</Text>
      <Text className={styles.placeholderTitle}>装备编辑</Text>
      <Text className={styles.placeholderDesc}>
        功能正在开发中...
        {'\n'}即将支持装备信息编辑、部件更换记录、保养提醒设置等功能
      </Text>
      <Button className={styles.backBtn} onClick={() => Taro.navigateBack()}>返回</Button>
    </View>
  );
};

export default EquipmentEditPage;
