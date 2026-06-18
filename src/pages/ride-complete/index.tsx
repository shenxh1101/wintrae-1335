import React, { useMemo, useState } from 'react';
import { View, Text, Button, ScrollView, Image } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import dayjs from 'dayjs';
import styles from './index.module.scss';
import { useAppStore } from '@/store/appStore';
import {
  formatDistance, formatDuration, formatDurationShort,
  formatSpeed, formatCalories, formatDateFull
} from '@/utils/format';
import type { RideRecord, PersonalBest, Equipment } from '@/types';

const RideCompletePage: React.FC = () => {
  const router = useRouter();
  const rideId = router.params.id as string;

  const getRideRecordById = useAppStore(state => state.getRideRecordById);
  const personalBests = useAppStore(state => state.personalBests);
  const addFeed = useAppStore(state => state.addFeed);
  const equipments = useAppStore(state => state.equipments);
  const addEquipmentMileage = useAppStore(state => state.addEquipmentMileage);
  const updateRideRecord = useAppStore(state => state.updateRideRecord);

  const [showEquipmentPicker, setShowEquipmentPicker] = useState(false);
  const [record, setRecord] = useState<RideRecord | undefined>(() => getRideRecordById(rideId));
  const [hasAddedMileage, setHasAddedMileage] = useState(!!record?.equipmentId);
  const [isProcessing, setIsProcessing] = useState(false);

  React.useEffect(() => {
    const r = getRideRecordById(rideId);
    setRecord(r);
    if (r?.equipmentId) {
      setHasAddedMileage(true);
    }
  }, [getRideRecordById, rideId]);

  if (!record) {
    return (
      <ScrollView scrollY className={styles.completePage}>
        <View style={{ padding: 100, textAlign: 'center' }}>
          <Text>记录不存在</Text>
          <Button
            onClick={() => Taro.switchTab({ url: '/pages/home/index' })}
          >
            返回首页
          </Button>
        </View>
      </ScrollView>
    );
  }

  const startTimeText = dayjs(record.startedAt).format('HH:mm');
  const endTimeText = record.endedAt ? dayjs(record.endedAt).format('HH:mm') : '-';
  const dateText = formatDateFull(record.startedAt);

  const newPBs: PersonalBest[] = [];
  const hours = record.duration / 3600;
  const avgSpeed = hours > 0 ? record.distance / hours : 0;

  personalBests.forEach(pb => {
    if (pb.name === '单次最长距离' && Math.abs(pb.value - record.distance) < 0.1 && record.distance > 0) {
      newPBs.push(pb);
    }
    if (pb.name === '单次最长时间' && Math.abs(pb.value - hours) < 0.1 && hours > 0) {
      newPBs.push(pb);
    }
    if (pb.name === '最高巡航均速' && Math.abs(pb.value - avgSpeed) < 0.1 && avgSpeed > 0) {
      newPBs.push(pb);
    }
  });

  const handleGoHome = () => {
    Taro.switchTab({ url: '/pages/home/index' });
  };

  const handleGoStats = () => {
    Taro.switchTab({ url: '/pages/stats/index' });
  };

  const handlePublish = () => {
    Taro.navigateTo({
      url: `/pages/feed-publish/index?rideId=${record.id}`
    });
  };

  const handleShare = () => {
    const routeText = record.routeName ? `「${record.routeName}」路线` : '';
    const pbText = record.isNewPB ? '🏆 刷新了个人最佳！' : '';
    const content = `今天骑行${routeText}骑行了${formatDistance(record.distance)}公里，均速${formatSpeed(record.avgSpeed)}km/h，消耗了${formatCalories(record.calories)}大卡！${pbText} 🚴‍♂️`.trim();
    addFeed({
      content,
      images: [],
      routeId: record.routeId,
      routeName: record.routeName,
      rideId: record.id,
      distance: record.distance
    });
    Taro.showToast({ title: '已分享到动态', icon: 'success' });
    setTimeout(() => {
      Taro.switchTab({ url: '/pages/feed/index' });
    }, 600);
  };

  const handleGoEquipment = () => {
    if (record?.equipmentId) {
      Taro.switchTab({ url: '/pages/equipment/index' });
    }
  };

  const handleGoEquipmentEdit = () => {
    if (record?.equipmentId) {
      Taro.navigateTo({ url: `/pages/equipment-edit/index?id=${record.equipmentId}` });
    }
  };

  const handleSelectEquipment = async (eq: Equipment) => {
    if (hasAddedMileage) {
      Taro.showToast({ title: '已累计过里程', icon: 'none' });
      return;
    }

    const eqBefore = equipments.find(e => e.id === eq.id);
    const kmBefore = eqBefore?.totalKm || 0;
    const partsBefore = eqBefore?.parts.map(p => ({ name: p.name, km: p.currentKm })) || [];

    Taro.showModal({
      title: '累计里程',
      content: `确定将本次 ${formatDistance(record.distance)}km 累计到「${eq.name}」吗？\n\n当前里程：${kmBefore.toFixed(1)} km\n累计后将：${(kmBefore + record.distance).toFixed(1)} km\n\n这会同步更新轮胎、刹车、链条等所有部件的保养状态。`,
      confirmText: '确定累计',
      cancelText: '取消',
      success: async (res) => {
        if (res.confirm) {
          setIsProcessing(true);
          try {
            await new Promise(resolve => setTimeout(resolve, 300));
            addEquipmentMileage(eq.id, record.distance);
            updateRideRecord(record.id, {
              equipmentId: eq.id,
              equipmentName: eq.name
            });
            setHasAddedMileage(true);
            setRecord(prev => prev ? { ...prev, equipmentId: eq.id, equipmentName: eq.name } : prev);
            setShowEquipmentPicker(false);

            const updatedEq = useAppStore.getState().equipments.find(e => e.id === eq.id);
            const newKm = updatedEq?.totalKm || 0;
            Taro.showModal({
              title: '✅ 累计成功',
              content: `「${eq.name}」里程已更新：\n${kmBefore.toFixed(1)} km → ${newKm.toFixed(1)} km (+${record.distance.toFixed(1)} km)\n\n轮胎、刹车、链条等部件的保养状态已同步更新。`,
              confirmText: '去装备页查看',
              cancelText: '知道了',
              success: (res2) => {
                if (res2.confirm) {
                  handleGoEquipment();
                }
              }
            });
          } catch (error) {
            console.error('[RideComplete] Add mileage error:', error);
            Taro.showToast({ title: '累计失败，请重试', icon: 'none' });
          } finally {
            setIsProcessing(false);
          }
        }
      }
    });
  };

  return (
    <ScrollView scrollY className={styles.completePage}>
      <View className={styles.heroSection}>
        <View className={styles.successBadge}>✅ 骑行完成</View>
        <View className={styles.heroTitle}>干得漂亮！🚴</View>
        <View className={styles.heroSubtitle}>
          {dateText} · {startTimeText}-{endTimeText}
        </View>
        {record.routeName && (
          <View className={styles.routeTag}>🚴 {record.routeName}</View>
        )}
      </View>

      <View className={styles.statsSection}>
        <View className={styles.mainStatCard}>
          <View className={styles.mainStatLabel}>总里程</View>
          <View>
            <Text className={styles.mainStatValue}>{formatDistance(record.distance)}</Text>
            <Text className={styles.mainStatUnit}>km</Text>
          </View>
        </View>

        <View className={styles.statsGrid}>
          <View className={styles.statItem}>
            <View className={styles.statHeader}>
              <Text className={styles.statEmoji}>⏱️</Text>
              <Text className={styles.statLabel}>骑行时长</Text>
            </View>
            <View>
              <Text className={styles.statValue}>{formatDurationShort(record.duration)}</Text>
            </View>
          </View>

          <View className={styles.statItem}>
            <View className={styles.statHeader}>
              <Text className={styles.statEmoji}>⚡</Text>
              <Text className={styles.statLabel}>平均速度</Text>
            </View>
            <View>
              <Text className={styles.statValue}>{formatSpeed(record.avgSpeed)}</Text>
              <Text className={styles.statUnit}>km/h</Text>
            </View>
          </View>

          <View className={styles.statItem}>
            <View className={styles.statHeader}>
              <Text className={styles.statEmoji}>🚀</Text>
              <Text className={styles.statLabel}>最高速度</Text>
            </View>
            <View>
              <Text className={styles.statValue}>{formatSpeed(record.maxSpeed)}</Text>
              <Text className={styles.statUnit}>km/h</Text>
            </View>
          </View>

          <View className={styles.statItem}>
            <View className={styles.statHeader}>
              <Text className={styles.statEmoji}>⛰️</Text>
              <Text className={styles.statLabel}>累计爬升</Text>
            </View>
            <View>
              <Text className={styles.statValue}>{record.elevation.toFixed(0)}</Text>
              <Text className={styles.statUnit}>m</Text>
            </View>
          </View>
        </View>
      </View>

      <View className={styles.infoSection}>
        <View className={styles.infoCard}>
          <View className={styles.infoTitle}>
            <Text className={styles.infoTitleEmoji}>📋</Text>
            骑行详情
          </View>

          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>消耗热量</Text>
            <Text className={styles.infoValue}>🔥 {formatCalories(record.calories)} kcal</Text>
          </View>

          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>开始时间</Text>
            <Text className={styles.infoValue}>🕐 {dayjs(record.startedAt).format('YYYY-MM-DD HH:mm')}</Text>
          </View>

          {record.endedAt && (
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>结束时间</Text>
              <Text className={styles.infoValue}>🕔 {dayjs(record.endedAt).format('YYYY-MM-DD HH:mm')}</Text>
            </View>
          )}

          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>骑行时长</Text>
            <Text className={styles.infoValue}>⏱️ {formatDuration(record.duration)}</Text>
          </View>

          {record.routeName && (
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>关联路线</Text>
              <Text className={styles.infoValue}>🚴 {record.routeName}</Text>
            </View>
          )}
          {record.equipmentName && (
            <View className={styles.infoRow}>
              <Text className={styles.infoLabel}>使用车辆</Text>
              <Text className={styles.infoValue}>🚲 {record.equipmentName} ✅</Text>
            </View>
          )}
        </View>

        {newPBs.length > 0 && (
          <View className={styles.achievementTip}>
            <Text className={styles.achievementEmoji}>🏆</Text>
            <View className={styles.achievementContent}>
              <Text className={styles.achievementTitle}>新纪录！</Text>
              <Text className={styles.achievementText}>
                {newPBs.map(pb =>
                  `${pb.name}：${pb.value}${pb.unit}`
                ).join('；')}
              </Text>
            </View>
          </View>
        )}
</View>
      </View>

      <View className={styles.actionSection}>
        {!hasAddedMileage && !isProcessing && (
          <View style={{ marginBottom: 24 }}>
            <Button
              className={styles.secondaryBtn}
              style={{ width: '100%', height: 88, marginBottom: 12 }}
              onClick={() => setShowEquipmentPicker(true)}
            >
              🚲 选择车辆累计里程
            </Button>
            <Text style={{ fontSize: 24, color: '#6B7280', textAlign: 'center', display: 'block' }}>
              累计后将更新车辆所有部件的保养状态
            </Text>
          </View>
        )}

        {isProcessing && (
          <View style={{ marginBottom: 24, textAlign: 'center' }}>
            <Text style={{ fontSize: 28, color: '#22C55E' }}>⏳ 正在累计里程...</Text>
          </View>
        )}

        {hasAddedMileage && record?.equipmentId && (
          <View
            onClick={handleGoEquipmentEdit}
            style={{
              marginBottom: 24, padding: 24, background: 'rgba(34, 197, 94, 0.08)',
              borderRadius: 16, border: '2rpx solid rgba(34, 197, 94, 0.3)'
            }}
          >
            <View style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={{ fontSize: 28, fontWeight: 600, color: '#16A34A', marginBottom: 4 }}>
                  ✅ 已累计到 {record.equipmentName}
                </Text>
                <Text style={{ fontSize: 24, color: '#6B7280' }}>
                  车辆及部件保养状态已更新，点击查看详情 ›
                </Text>
              </View>
              <Text style={{ fontSize: 32 }}>🚲</Text>
            </View>
          </View>
        )}

        <View className={styles.actionRow}>
          <Button className={styles.primaryBtn} onClick={handlePublish}>
            ✏️ 分享心得
          </Button>
          <Button className={styles.secondaryBtn} onClick={handleShare}>
            📤 一键分享
          </Button>
        </View>

        <View className={styles.actionRow}>
          <Button className={styles.secondaryBtn} onClick={handleGoStats}>
            📊 查看统计
          </Button>
          <Button className={styles.primaryBtn} onClick={handleGoHome}>
            🏠 返回首页
          </Button>
        </View>
      </View>

      {showEquipmentPicker && (
        <View style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', zIndex: 100,
          display: 'flex', alignItems: 'flex-end', justifyContent: 'center'
        }}
          onClick={() => setShowEquipmentPicker(false)}
        >
          <View style={{
            background: 'white', width: '100%', maxHeight: '60%',
            borderTopLeftRadius: 32, borderTopRightRadius: 32,
            padding: 32
          }}
            onClick={(e) => e.stopPropagation && e.stopPropagation()}
          >
            <View style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <Text style={{ fontSize: 34, fontWeight: 600 }}>选择车辆</Text>
              <Text
                style={{ fontSize: 28, color: '#22C55E' }}
                onClick={() => setShowEquipmentPicker(false)}
              >
                取消
              </Text>
            </View>
            <ScrollView scrollY style={{ maxHeight: 500 }}>
              {equipments.map(eq => (
                <View
                  key={eq.id}
                  onClick={() => handleSelectEquipment(eq)}
                  style={{
                    display: 'flex', alignItems: 'center',
                    padding: 24, borderRadius: 16,
                    marginBottom: 12, background: '#F9FAFB'
                  }}
                >
                  <Image
                    src={eq.image}
                    style={{ width: 80, height: 80, borderRadius: 12, marginRight: 20 }}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 30, fontWeight: 600, marginBottom: 4 }}>
                      {eq.name}
                    </Text>
                    <Text style={{ fontSize: 24, color: '#6B7280' }}>
                      {eq.brand} {eq.model} · 已骑行 {eq.totalKm} km
                    </Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      )}
    </ScrollView>
  );
};

export default RideCompletePage;
