import React from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { useRideStore } from '@/store/rideStore';
import styles from './index.module.scss';
import type { RideStatus } from '@/types';

const RideButton: React.FC = () => {
  const { status, startRide, pauseRide, resumeRide, endRide, resetRide } = useRideStore();

  const handleStart = () => {
    Taro.vibrateShort({ type: 'medium' });
    startRide();
    console.log('[RideButton] Start ride');
  };

  const handlePause = () => {
    Taro.vibrateShort({ type: 'light' });
    pauseRide();
    console.log('[RideButton] Pause ride');
  };

  const handleResume = () => {
    Taro.vibrateShort({ type: 'light' });
    resumeRide();
    console.log('[RideButton] Resume ride');
  };

  const handleEnd = () => {
    Taro.showModal({
      title: '结束骑行',
      content: '确定要结束本次骑行记录吗？',
      confirmText: '结束',
      cancelText: '继续',
      confirmColor: '#EF4444',
      success: (res) => {
        if (res.confirm) {
          Taro.vibrateShort({ type: 'medium' });
          const record = endRide();
          if (record) {
            Taro.showToast({
              title: `完成 ${record.distance.toFixed(1)}km！`,
              icon: 'success',
              duration: 2000
            });
          }
          console.log('[RideButton] End ride, record:', record);
        }
      }
    });
  };

  const handleReset = () => {
    Taro.showModal({
      title: '放弃记录',
      content: '本次骑行数据将不被保存，确定放弃吗？',
      confirmText: '放弃',
      cancelText: '取消',
      confirmColor: '#EF4444',
      success: (res) => {
        if (res.confirm) {
          resetRide();
        }
      }
    });
  };

  const renderMainButton = () => {
    const btnClass = classnames(styles.mainButton, {
      [styles.ongoing]: status === 'ongoing',
      [styles.paused]: status === 'paused'
    });

    if (status === 'idle') {
      return (
        <Button className={btnClass} onClick={handleStart}>
          <View className={styles.buttonInner}>
            <Text className={styles.buttonEmoji}>🚴</Text>
            <Text className={styles.buttonText}>开始骑行</Text>
          </View>
        </Button>
      );
    }

    if (status === 'ongoing') {
      return (
        <Button className={btnClass} onClick={handlePause}>
          <View className={styles.buttonInner}>
            <Text className={styles.buttonEmoji}>⏸️</Text>
            <Text className={styles.buttonText}>暂停</Text>
          </View>
        </Button>
      );
    }

    return (
      <Button className={btnClass} onClick={handleResume}>
        <View className={styles.buttonInner}>
          <Text className={styles.buttonEmoji}>▶️</Text>
          <Text className={styles.buttonText}>继续</Text>
        </View>
      </Button>
    );
  };

  const renderSubButtons = () => {
    if (status === 'idle') {
      return null;
    }

    return (
      <View className={styles.subButtons}>
        {status === 'paused' && (
          <Button className={styles.subButton} onClick={handleReset}>
            <Text className={styles.subButtonEmoji}>✖️</Text>
            <Text className={styles.subButtonText}>放弃</Text>
          </Button>
        )}
        <Button className={styles.subButton} onClick={handleEnd}>
          <Text className={styles.subButtonEmoji}>✅</Text>
          <Text className={styles.subButtonText}>结束</Text>
        </Button>
      </View>
    );
  };

  const hintMap: Record<RideStatus, string> = {
    idle: '点击按钮开启你的骑行之旅',
    ongoing: '正在记录中，数据会实时更新',
    paused: '骑行已暂停，点击继续恢复记录'
  };

  return (
    <View className={styles.rideButtonWrapper}>
      {renderMainButton()}
      {renderSubButtons()}
      <Text className={styles.hintText}>{hintMap[status]}</Text>
    </View>
  );
};

export default RideButton;
