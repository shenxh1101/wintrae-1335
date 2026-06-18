import type { Equipment } from '@/types';

const now = new Date();
const monthsAgo = (m: number) => {
  const d = new Date(now);
  d.setMonth(d.getMonth() - m);
  return d.toISOString();
};

export const mockEquipments: Equipment[] = [
  {
    id: 'e1',
    name: '闪电 Allez Sprint',
    brand: 'Specialized',
    model: 'Allez Sprint 2024',
    type: '公路车',
    purchaseDate: monthsAgo(14),
    totalKm: 4820,
    image: 'https://picsum.photos/id/1/750/500',
    notes: '主力通勤车，升级了碳轮组',
    parts: [
      { name: '外胎（前）', lastReplacedAt: monthsAgo(2), lifespanMonths: 6, lifespanKm: 3000, currentKm: 980 },
      { name: '外胎（后）', lastReplacedAt: monthsAgo(1), lifespanMonths: 4, lifespanKm: 2500, currentKm: 520 },
      { name: '刹车片', lastReplacedAt: monthsAgo(3), lifespanMonths: 6, lifespanKm: 4000, currentKm: 1450 },
      { name: '链条', lastReplacedAt: monthsAgo(4), lifespanMonths: 6, lifespanKm: 3500, currentKm: 1820 },
      { name: '变速线', lastReplacedAt: monthsAgo(8), lifespanMonths: 12, lifespanKm: 6000, currentKm: 3200 }
    ]
  },
  {
    id: 'e2',
    name: '崔克 Marlin 7',
    brand: 'Trek',
    model: 'Marlin 7 Gen 3',
    type: '山地车',
    purchaseDate: monthsAgo(8),
    totalKm: 1650,
    image: 'https://picsum.photos/id/2/750/500',
    notes: '周末越野用，偶尔通勤',
    parts: [
      { name: '外胎（前）', lastReplacedAt: monthsAgo(3), lifespanMonths: 8, lifespanKm: 2000, currentKm: 780 },
      { name: '外胎（后）', lastReplacedAt: monthsAgo(3), lifespanMonths: 8, lifespanKm: 2000, currentKm: 780 },
      { name: '碟刹片', lastReplacedAt: monthsAgo(6), lifespanMonths: 12, lifespanKm: 4000, currentKm: 1200 },
      { name: '链条', lastReplacedAt: monthsAgo(5), lifespanMonths: 6, lifespanKm: 2500, currentKm: 950 },
      { name: '前叉油', lastReplacedAt: monthsAgo(8), lifespanMonths: 12, lifespanKm: 3000, currentKm: 1650 }
    ]
  },
  {
    id: 'e3',
    name: '小布折叠车',
    brand: 'Brompton',
    model: 'C Line Explore',
    type: '折叠车',
    purchaseDate: monthsAgo(5),
    totalKm: 980,
    image: 'https://picsum.photos/id/3/750/500',
    notes: '地铁接驳神器，非常轻便',
    parts: [
      { name: '外胎', lastReplacedAt: monthsAgo(5), lifespanMonths: 12, lifespanKm: 3000, currentKm: 980 },
      { name: '刹车片', lastReplacedAt: monthsAgo(5), lifespanMonths: 10, lifespanKm: 3000, currentKm: 980 },
      { name: '链条', lastReplacedAt: monthsAgo(5), lifespanMonths: 8, lifespanKm: 3000, currentKm: 980 },
      { name: '折叠铰链润滑', lastReplacedAt: monthsAgo(2), lifespanMonths: 2, lifespanKm: 500, currentKm: 420 }
    ]
  },
  {
    id: 'e4',
    name: 'Giant Escape 3',
    brand: 'Giant',
    model: 'Escape 3 City',
    type: '平把公路车',
    purchaseDate: monthsAgo(20),
    totalKm: 6200,
    image: 'https://picsum.photos/id/6/750/500',
    notes: '旧车，雨天通勤备用',
    parts: [
      { name: '外胎（前）', lastReplacedAt: monthsAgo(6), lifespanMonths: 12, lifespanKm: 4000, currentKm: 2100 },
      { name: '外胎（后）', lastReplacedAt: monthsAgo(5), lifespanMonths: 12, lifespanKm: 4000, currentKm: 1800 },
      { name: 'V刹块', lastReplacedAt: monthsAgo(2), lifespanMonths: 4, lifespanKm: 2000, currentKm: 650 },
      { name: '链条', lastReplacedAt: monthsAgo(9), lifespanMonths: 12, lifespanKm: 4000, currentKm: 3200 },
      { name: '中轴', lastReplacedAt: monthsAgo(12), lifespanMonths: 24, lifespanKm: 8000, currentKm: 4100 }
    ]
  }
];

export const getEquipmentById = (id: string): Equipment | undefined => {
  return mockEquipments.find(e => e.id === id);
};
