import React, { useMemo } from 'react';
import { View, Text, ScrollView, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import EquipmentCard from '@/components/EquipmentCard';
import { mockEquipments } from '@/data/mockEquipments';
import type { Equipment, EquipmentPart } from '@/types';
import { calculateDaysUntil, addMonths } from '@/utils/format';

const calcPartStatus = (part: EquipmentPart) => {
  const kmPercent = Math.min(100, (part.currentKm / part.lifespanKm) * 100);
  const nextDate = addMonths(part.lastReplacedAt, part.lifespanMonths);
  const days = calculateDaysUntil(nextDate);
  const monthsPercent = Math.min(100, ((part.lifespanMonths * 30 - Math.max(0, days)) / (part.lifespanMonths * 30)) * 100);
  const percent = Math.max(kmPercent, monthsPercent);
  let status: 'good' | 'warning' | 'danger' = 'good';
  if (percent >= 85 || days <= 7) status = 'danger';
  else if (percent >= 65 || days <= 30) status = 'warning';
  return { status, days };
};

const getEquipmentStatus = (equipment: Equipment) => {
  let hasDanger = false;
  let hasWarning = false;
  let partsAttention: string[] = [];
  equipment.parts.forEach(p => {
    const s = calcPartStatus(p);
    if (s.status === 'danger') {
      hasDanger = true;
      partsAttention.push(p.name);
    } else if (s.status === 'warning') {
      hasWarning = true;
      if (partsAttention.length < 2) partsAttention.push(p.name);
    }
  });
  return { hasDanger, hasWarning, partsAttention };
};

const maintenanceTips = [
  { icon: '🛢️', text: '链条建议每3000km或3个月更换，每次骑行后擦油保养' },
  { icon: '🛞', text: '外胎磨损到磨损标记线时必须更换，防止爆胎' },
  { icon: '🛑', text: '刹车片剩1/3厚度时建议更换，雨天骑行后检查磨损' },
  { icon: '⚙️', text: '变速线和刹车线每半年或5000km检查更换一次' }
];

const EquipmentPage: React.FC = () => {
  const summary = useMemo(() => {
    let totalAttention = 0;
    let totalWarning = 0;
    let attentionItems: string[] = [];
    mockEquipments.forEach(eq => {
      const s = getEquipmentStatus(eq);
      if (s.hasDanger) {
        totalAttention++;
        attentionItems.push(`${eq.name}：${s.partsAttention.join('、')}`);
      } else if (s.hasWarning) {
        totalWarning++;
      }
    });
    return { totalAttention, totalWarning, attentionItems };
  }, []);

  const bannerType = summary.totalAttention > 0 ? 'attention' : summary.totalWarning > 0 ? 'warning' : 'good';

  const bannerContent = {
    attention: {
      icon: '🚨',
      title: `${summary.totalAttention}辆车急需保养`,
      desc: summary.attentionItems.slice(0, 2).join('；') + (summary.attentionItems.length > 2 ? '...' : '')
    },
    warning: {
      icon: '⏰',
      title: `${summary.totalWarning}辆车即将到保养期`,
      desc: '建议提前准备配件，安排时间进行保养'
    },
    good: {
      icon: '✅',
      title: '所有装备状态良好',
      desc: '继续保持良好的维护习惯，快乐骑行！'
    }
  }[bannerType];

  const goEdit = (id?: string) => {
    const url = id ? `/pages/equipment-edit/index?id=${id}` : '/pages/equipment-edit/index';
    Taro.navigateTo({ url });
    console.log('[EquipmentPage] Navigate to edit:', id || 'new');
  };

  return (
    <View className={styles.equipmentPage}>
      <View className={styles.pageHeader}>
        <Text className={styles.pageTitle}>🔧 装备维护</Text>
        <Text className={styles.pageSubtitle}>管理你的爱车，保持最佳状态</Text>

        <View className={classnames(styles.reminderBanner, styles[bannerType])}>
          <Text className={styles.reminderIcon}>{bannerContent.icon}</Text>
          <View className={styles.reminderContent}>
            <Text className={styles.reminderTitle}>{bannerContent.title}</Text>
            <Text className={styles.reminderDesc}>{bannerContent.desc}</Text>
          </View>
        </View>
      </View>

      <ScrollView
        scrollY
        refresherEnabled
        refresherTriggered={false}
        onRefresherRefresh={() => {
          console.log('[EquipmentPage] Refresh equipment');
          setTimeout(() => Taro.stopPullDownRefresh(), 800);
        }}
      >
        <View className={styles.sectionTitleRow}>
          <Text className={styles.sectionTitle}>我的装备</Text>
          <Text className={styles.sectionCount}>共 {mockEquipments.length} 辆</Text>
        </View>

        {mockEquipments.map(eq => (
          <EquipmentCard
            key={eq.id}
            equipment={eq}
            onClick={() => goEdit(eq.id)}
          />
        ))}

        <View className={styles.tipsSection}>
          <Text className={styles.tipsTitle}>💡 保养小贴士</Text>
          <View className={styles.tipsList}>
            {maintenanceTips.map((tip, idx) => (
              <View key={idx} className={styles.tipItem}>
                <Text className={styles.tipIcon}>{tip.icon}</Text>
                <Text className={styles.tipText}>{tip.text}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <Button className={styles.addBtn} onClick={() => goEdit()}>+</Button>
    </View>
  );
};

export default EquipmentPage;
