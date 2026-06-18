import React, { useState, useMemo } from 'react';
import { View, Text, Image, Button, Input, ScrollView } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import dayjs from 'dayjs';
import styles from './index.module.scss';
import { useAppStore, calcPartStatus } from '@/store/appStore';
import { formatDateFull, calculateDaysUntil, addMonths } from '@/utils/format';
import type { EquipmentPart } from '@/types';

interface EditingPart {
  name: string;
  lastReplacedAt: string;
  currentKm: string;
}

interface MaintenanceTodo {
  part: EquipmentPart;
  status: 'danger' | 'warning';
  days: number;
  kmLeft: number;
  percent: number;
  nextDate: string;
}

interface CalendarEntry {
  part: EquipmentPart;
  status: 'danger' | 'warning' | 'good';
  days: number;
  nextDate: string;
  nextDateObj: dayjs.Dayjs;
}

const EquipmentEditPage: React.FC = () => {
  const router = useRouter();
  const eqId = router.params.id as string;

  const equipments = useAppStore(state => state.equipments);
  const updateEquipmentPart = useAppStore(state => state.updateEquipmentPart);
  const updateEquipment = useAppStore(state => state.updateEquipment);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editingPart, setEditingPart] = useState<EditingPart | null>(null);
  const [totalKmInput, setTotalKmInput] = useState('');

  const equipment = useMemo(() => equipments.find(e => e.id === eqId), [equipments, eqId]);

  if (!equipment) {
    return (
      <ScrollView scrollY className={styles.editPage}>
        <View className={styles.emptyState}>
          <Text className={styles.emptyIcon}>🚴</Text>
          <Text className={styles.emptyText}>装备不存在</Text>
          <Button className={styles.backBtn} onClick={() => Taro.navigateBack()}>返回</Button>
        </View>
      </ScrollView>
    );
  }

  if (totalKmInput === '') {
    setTotalKmInput(equipment.totalKm.toString());
  }

  const handleEditPart = (part: EquipmentPart) => {
    console.log('[EquipmentEdit] Edit part:', part.name);
    const dateStr = part.lastReplacedAt.split('T')[0];
    setEditingPart({
      name: part.name,
      lastReplacedAt: dateStr,
      currentKm: part.currentKm.toString()
    });
    setShowEditModal(true);
  };

  const handleSavePart = () => {
    if (!editingPart) return;
    if (!editingPart.lastReplacedAt) {
      Taro.showToast({ title: '请选择更换日期', icon: 'none' });
      return;
    }
    const currentKm = parseInt(editingPart.currentKm);
    if (isNaN(currentKm) || currentKm < 0) {
      Taro.showToast({ title: '请输入有效的里程', icon: 'none' });
      return;
    }

    const lastReplacedAt = new Date(editingPart.lastReplacedAt).toISOString();
    updateEquipmentPart(equipment.id, editingPart.name, {
      lastReplacedAt,
      currentKm
    });

    Taro.vibrateShort({ type: 'medium' });
    Taro.showToast({ title: '已更新部件信息', icon: 'success' });
    setShowEditModal(false);
    setEditingPart(null);
    console.log('[EquipmentEdit] Part saved:', editingPart);
  };

  const handleSaveTotalKm = () => {
    const km = parseInt(totalKmInput);
    if (isNaN(km) || km < 0) {
      Taro.showToast({ title: '请输入有效的总里程', icon: 'none' });
      return;
    }
    if (km !== equipment.totalKm) {
      updateEquipment(equipment.id, { totalKm: km });
      Taro.vibrateShort({ type: 'light' });
      Taro.showToast({ title: '总里程已更新', icon: 'success' });
      console.log('[EquipmentEdit] Total km updated:', km);
    }
  };

  const handleReplaceNow = (partName: string) => {
    console.log('[EquipmentEdit] Quick replace part:', partName);
    Taro.showModal({
      title: '确认更换',
      content: `确定要记录「${partName}」今天更换吗？里程将归零。`,
      confirmText: '确定更换',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          updateEquipmentPart(equipment.id, partName, {
            lastReplacedAt: new Date().toISOString(),
            currentKm: 0
          });
          Taro.vibrateShort({ type: 'medium' });
          Taro.showToast({ title: '已记录更换', icon: 'success' });
        }
      }
    });
  };

  const getStatusText = (part: EquipmentPart) => {
    const s = calcPartStatus(part);
    if (s.status === 'danger') return '急需更换';
    if (s.status === 'warning') return '即将保养';
    return '状态良好';
  };

  const partEmojiMap: Record<string, string> = {
    '前轮轮胎': '🛞',
    '后轮轮胎': '🛞',
    '前刹车片': '🛑',
    '后刹车片': '🛑',
    '链条': '🔗',
    '牙盘': '⚙️',
    '飞轮': '⚙️',
    '轮组轴承': '🔩'
  };

  const getPartEmoji = (name: string): string => {
    for (const key in partEmojiMap) {
      if (name.includes(key)) return partEmojiMap[key];
    }
    return '🔧';
  };

  const todos: MaintenanceTodo[] = useMemo(() => {
    const list: MaintenanceTodo[] = [];
    equipment.parts.forEach(part => {
      const s = calcPartStatus(part);
      if (s.status !== 'good') {
        const nextDate = addMonths(part.lastReplacedAt, part.lifespanMonths);
        list.push({
          part,
          status: s.status as 'danger' | 'warning',
          days: s.days,
          kmLeft: Math.max(0, part.lifespanKm - part.currentKm),
          percent: s.percent,
          nextDate
        });
      }
    });
    list.sort((a, b) => {
      if (a.status === 'danger' && b.status !== 'danger') return -1;
      if (b.status === 'danger' && a.status !== 'danger') return 1;
      return a.days - b.days;
    });
    return list;
  }, [equipment]);

  const calendar: CalendarEntry[] = useMemo(() => {
    const list: CalendarEntry[] = [];
    equipment.parts.forEach(part => {
      const s = calcPartStatus(part);
      const nextDate = addMonths(part.lastReplacedAt, part.lifespanMonths);
      list.push({
        part,
        status: s.status as 'danger' | 'warning' | 'good',
        days: s.days,
        nextDate,
        nextDateObj: dayjs(nextDate)
      });
    });
    list.sort((a, b) => a.nextDateObj.valueOf() - b.nextDateObj.valueOf());
    return list;
  }, [equipment]);

  return (
    <View className={styles.editPage}>
      <ScrollView scrollY>
        <View className={styles.pageHeader}>
          <Text className={styles.pageTitle}>🔧 装备详情</Text>
        </View>

        <View className={styles.basicSection}>
          <View className={styles.equipmentHeader}>
            <Image
              className={styles.equipmentImage}
              src={equipment.image}
              mode='aspectFill'
              onError={(e) => console.error('[EquipmentEdit] Image error:', e)}
            />
            <View className={styles.equipmentInfo}>
              <Text className={styles.equipmentName}>{equipment.name}</Text>
              <Text className={styles.equipmentBrand}>{equipment.brand} {equipment.model}</Text>
              <Text className={styles.equipmentType}>{equipment.type}</Text>
            </View>
          </View>

          <View className={styles.formGroup}>
            <Text className={styles.formLabel}>车辆总里程 (km)</Text>
            <View style={{ display: 'flex', gap: '16rpx' }}>
              <Input
                className={styles.formInput}
                style={{ flex: 1 }}
                type='number'
                value={totalKmInput}
                onInput={(e) => setTotalKmInput(e.detail.value)}
              />
              <Button
                className={styles.editBtn}
                style={{ alignSelf: 'center' }}
                onClick={handleSaveTotalKm}
              >
                保存
              </Button>
            </View>
          </View>

          <View className={styles.formGroup}>
            <Text className={styles.formLabel}>购买日期</Text>
            <View className={styles.formInput} style={{
              display: 'flex',
              alignItems: 'center',
              color: '#4E5969'
            }}>
              <Text>{formatDateFull(equipment.purchaseDate)}</Text>
            </View>
          </View>
        </View>

        <View className={styles.partsSection}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>🛠️ 部件维护记录</Text>
            <Text className={styles.sectionTip}>点击编辑更新状态</Text>
          </View>
          <View className={styles.partsList}>
            {equipment.parts.map(part => {
              const s = calcPartStatus(part);
              const nextDate = addMonths(part.lastReplacedAt, part.lifespanMonths);
              const daysLeft = calculateDaysUntil(nextDate);
              const kmLeft = Math.max(0, part.lifespanKm - part.currentKm);
              return (
                <View key={part.name} className={styles.partCard}>
                  <View className={styles.partHeader}>
                    <View className={styles.partNameRow}>
                      <Text className={styles.partName}>{part.name}</Text>
                      <Text className={classnames(styles.partStatus, styles[s.status])}>
                        {getStatusText(part)}
                      </Text>
                    </View>
                    <Button
                      className={styles.editBtn}
                      onClick={() => handleEditPart(part)}
                    >
                      ✏️ 编辑
                    </Button>
                  </View>
                  <View className={styles.partInfoRow}>
                    <View className={styles.partInfoItem}>
                      <Text className={styles.partInfoLabel}>上次更换</Text>
                      <Text className={styles.partInfoValue}>
                        {formatDateFull(part.lastReplacedAt).slice(5)}
                      </Text>
                    </View>
                    <View className={styles.partInfoItem}>
                      <Text className={styles.partInfoLabel}>已使用里程</Text>
                      <Text className={styles.partInfoValue}>{part.currentKm} km</Text>
                    </View>
                  </View>
                  <View className={styles.progressRow}>
                    <View className={styles.progressLabelRow}>
                      <Text className={styles.progressLabelText}>寿命进度</Text>
                      <Text className={classnames(styles.progressValueText, styles[s.status])}>
                        {s.percent.toFixed(0)}%
                      </Text>
                    </View>
                    <View className={styles.progressBar}>
                      <View
                        className={classnames(styles.progressFill, styles[s.status])}
                        style={{ width: `${Math.min(s.percent, 100)}%` }}
                      />
                    </View>
                    <View className={styles.progressLabelRow} style={{ marginTop: '8rpx' }}>
                      <Text className={styles.progressLabelText}>
                        还剩 {kmLeft}km / {daysLeft <= 0 ? '已超时' : `${daysLeft}天`}
                      </Text>
                      <Button
                        className={styles.editBtn}
                        onClick={() => handleReplaceNow(part.name)}
                      >
                        🔄 记录已更换
                      </Button>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        <View className={styles.todoSection}>
          <View className={styles.todoHeader}>
            <View className={styles.todoTitle}>
              <Text className={styles.todoTitleEmoji}>📋</Text>
              保养待办
            </View>
            {todos.length > 0 && (
              <Text className={styles.todoCount}>{todos.length}</Text>
            )}
          </View>

          {todos.length === 0 ? (
            <View className={styles.todoEmpty}>
              <Text className={styles.todoEmptyIcon}>✅</Text>
              <Text className={styles.todoEmptyText}>
                暂无保养待办{'\n'}
                所有部件状态良好！
              </Text>
            </View>
          ) : (
            todos.map(todo => (
              <View
                key={todo.part.name}
                className={classnames(styles.todoItem, styles[todo.status])}
              >
                <View className={styles.todoItemHeader}>
                  <View className={styles.todoItemPart}>
                    <Text className={styles.todoItemEmoji}>
                      {getPartEmoji(todo.part.name)}
                    </Text>
                    <Text className={styles.todoItemName}>{todo.part.name}</Text>
                  </View>
                  <Text className={classnames(styles.todoItemBadge, styles[todo.status])}>
                    {todo.status === 'danger' ? '⚠️ 紧急' : '⏰ 提醒'}
                  </Text>
                </View>

                <View className={styles.todoItemInfo}>
                  <View className={styles.todoInfoItem}>
                    <Text className={styles.todoInfoLabel}>预计保养时间</Text>
                    <Text className={classnames(styles.todoInfoValue, styles[todo.status])}>
                      {todo.days <= 0 ? '已超时' : `${todo.days}天后`}
                    </Text>
                  </View>
                  <View className={styles.todoInfoItem}>
                    <Text className={styles.todoInfoLabel}>剩余寿命</Text>
                    <Text className={classnames(styles.todoInfoValue, styles[todo.status])}>
                      {todo.kmLeft <= 0 ? '已超限' : `${todo.kmLeft}km`}
                    </Text>
                  </View>
                  <View className={styles.todoInfoItem}>
                    <Text className={styles.todoInfoLabel}>下次更换日</Text>
                    <Text className={styles.todoInfoValue}>
                      {formatDateFull(todo.nextDate).slice(5)}
                    </Text>
                  </View>
                  <View className={styles.todoInfoItem}>
                    <Text className={styles.todoInfoLabel}>损耗进度</Text>
                    <Text className={styles.todoInfoValue}>
                      {todo.percent.toFixed(0)}%
                    </Text>
                  </View>
                </View>

                <View className={styles.todoItemAction}>
                  <Button
                    className={classnames(styles.todoActionBtn, styles.secondary)}
                    onClick={() => handleEditPart(todo.part)}
                  >
                    ✏️ 编辑
                  </Button>
                  <Button
                    className={classnames(styles.todoActionBtn, styles.primary)}
                    onClick={() => handleReplaceNow(todo.part.name)}
                  >
                    🔄 记录已更换
                  </Button>
                </View>
              </View>
            ))
          )}
        </View>

        <View className={styles.calendarSection}>
          <Text className={styles.calendarTitle}>
            <Text className={styles.calendarTitleEmoji}>📅</Text>
            保养日历
          </Text>
          <View className={styles.calendarCard}>
            {calendar.map(entry => (
              <View key={entry.part.name} className={styles.calendarItem}>
                <View className={classnames(styles.calendarDateBox, styles[entry.status])}>
                  <Text className={styles.calendarMonth}>
                    {entry.nextDateObj.month() + 1}月
                  </Text>
                  <Text className={classnames(styles.calendarDay, styles[entry.status])}>
                    {entry.nextDateObj.date()}
                  </Text>
                </View>
                <View className={styles.calendarInfo}>
                  <Text className={styles.calendarPartName}>
                    {getPartEmoji(entry.part.name)} {entry.part.name}
                  </Text>
                  <Text className={classnames(styles.calendarHint, entry.status !== 'good' && styles[entry.status])}>
                    {entry.days <= 0
                      ? `已超出 ${Math.abs(entry.days)} 天，建议立即更换`
                      : entry.days <= 7
                        ? `仅剩 ${entry.days} 天，需尽快处理`
                        : entry.days <= 30
                          ? `${entry.days} 天后需要保养`
                          : `${entry.days} 天后需要保养`
                    }
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {showEditModal && editingPart && (
        <View className={styles.modalMask} onClick={() => setShowEditModal(false)}>
          <View className={styles.modalContent} onClick={(e) => e.stopPropagation && e.stopPropagation()}>
            <Text className={styles.modalTitle}>编辑「{editingPart.name}」</Text>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>更换日期</Text>
              <Input
                className={styles.formInput}
                type='idcard'
                placeholder='YYYY-MM-DD'
                value={editingPart.lastReplacedAt}
                onInput={(e) => setEditingPart({ ...editingPart, lastReplacedAt: e.detail.value })}
              />
            </View>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>当前已使用里程</Text>
              <View className={styles.inputWithUnit}>
                <Input
                  className={styles.formInput}
                  type='number'
                  placeholder='0'
                  value={editingPart.currentKm}
                  onInput={(e) => setEditingPart({ ...editingPart, currentKm: e.detail.value })}
                />
                <Text className={styles.inputUnit}>km</Text>
              </View>
            </View>

            <View className={styles.modalActions}>
              <Button
                className={classnames(styles.modalBtn, styles.cancel)}
                onClick={() => setShowEditModal(false)}
              >
                取消
              </Button>
              <Button
                className={classnames(styles.modalBtn, styles.confirm)}
                onClick={handleSavePart}
              >
                保存
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default EquipmentEditPage;
