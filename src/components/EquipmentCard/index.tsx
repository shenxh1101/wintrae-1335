import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';
import type { Equipment, EquipmentPart } from '@/types';
import { formatDateFull, calculateDaysUntil, addMonths } from '@/utils/format';

export interface EquipmentCardProps {
  equipment: Equipment;
  onClick?: () => void;
  showParts?: boolean;
}

interface PartStatus {
  percent: number;
  status: 'good' | 'warning' | 'danger';
  remainingKm: number;
  remainingDays: number;
}

const calcPartStatus = (part: EquipmentPart): PartStatus => {
  const kmPercent = Math.min(100, (part.currentKm / part.lifespanKm) * 100);
  const nextDate = addMonths(part.lastReplacedAt, part.lifespanMonths);
  const days = calculateDaysUntil(nextDate);
  const monthsPercent = Math.min(100, ((part.lifespanMonths * 30 - Math.max(0, days)) / (part.lifespanMonths * 30)) * 100);
  const percent = Math.max(kmPercent, monthsPercent);
  let status: 'good' | 'warning' | 'danger' = 'good';
  if (percent >= 85 || days <= 7) status = 'danger';
  else if (percent >= 65 || days <= 30) status = 'warning';
  return {
    percent,
    status,
    remainingKm: Math.max(0, part.lifespanKm - part.currentKm),
    remainingDays: days
  };
};

const getEquipmentStatus = (equipment: Equipment): { label: string; className: string } => {
  let hasDanger = false;
  let hasWarning = false;
  equipment.parts.forEach(p => {
    const s = calcPartStatus(p);
    if (s.status === 'danger') hasDanger = true;
    else if (s.status === 'warning') hasWarning = true;
  });
  if (hasDanger) return { label: '⚠️ 急需保养', className: 'statusAttention' };
  if (hasWarning) return { label: '⏰ 即将保养', className: 'statusWarning' };
  return { label: '✅ 状态良好', className: 'statusGood' };
};

const EquipmentCard: React.FC<EquipmentCardProps> = ({ equipment, onClick, showParts = true }) => {
  const statusInfo = getEquipmentStatus(equipment);

  return (
    <View className={styles.equipmentCard} onClick={onClick}>
      <View className={styles.cardHeader}>
        <Image
          className={styles.equipmentImage}
          src={equipment.image}
          mode='aspectFill'
          onError={(e) => console.error('[EquipmentCard] Image load error:', e)}
        />
        <View className={styles.headerInfo}>
          <View className={styles.nameRow}>
            <Text className={styles.equipmentName}>{equipment.name}</Text>
            <View className={classnames(styles.statusTag, styles[statusInfo.className])}>
              <Text>{statusInfo.label}</Text>
            </View>
          </View>
          <Text className={styles.brandModel}>{equipment.brand} {equipment.model} · {equipment.type}</Text>
          <View className={styles.totalKmRow}>
            <Text className={styles.totalKm}>{equipment.totalKm.toLocaleString()}</Text>
            <Text className={styles.kmUnit}>km 总里程</Text>
          </View>
        </View>
      </View>
      {showParts && equipment.parts.length > 0 && (
        <>
          <View className={styles.divider} />
          <View className={styles.partsSection}>
            <Text className={styles.partsTitle}>核心部件状态（显示{Math.min(3, equipment.parts.length)}项）</Text>
            <View className={styles.partsList}>
              {equipment.parts.slice(0, 3).map((part) => {
                const s = calcPartStatus(part);
                return (
                  <View key={part.name} className={styles.partItem}>
                    <View className={styles.partInfo}>
                      <Text className={styles.partName}>{part.name}</Text>
                      <Text className={styles.partDetail}>
                        上次更换：{formatDateFull(part.lastReplacedAt).slice(5)}
                      </Text>
                    </View>
                    <View className={styles.progressWrapper}>
                      <View className={styles.progressBar}>
                        <View
                          className={classnames(styles.progressFill, styles[s.status])}
                          style={{ width: `${s.percent}%` }}
                        />
                      </View>
                      <Text className={styles.progressText}>
                        {s.remainingDays <= 0 ? '已超时' : `剩 ${s.remainingDays}天`}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        </>
      )}
    </View>
  );
};

export default EquipmentCard;
