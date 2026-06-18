import type { DailyStat, Goal, PersonalBest } from '@/types';

const now = new Date();
const formatDateKey = (d: Date) => `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`;

const generateWeekData = (): DailyStat[] => {
  const data: DailyStat[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const hasRide = Math.random() > 0.25;
    data.push({
      date: formatDateKey(d),
      distance: hasRide ? +(8 + Math.random() * 40).toFixed(1) : 0,
      duration: hasRide ? Math.floor((30 + Math.random() * 150) * 60) : 0,
      rides: hasRide ? (Math.random() > 0.7 ? 2 : 1) : 0
    });
  }
  return data;
};

const generateMonthData = (): DailyStat[] => {
  const data: DailyStat[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const hasRide = Math.random() > 0.35;
    data.push({
      date: formatDateKey(d),
      distance: hasRide ? +(5 + Math.random() * 50).toFixed(1) : 0,
      duration: hasRide ? Math.floor((20 + Math.random() * 180) * 60) : 0,
      rides: hasRide ? (Math.random() > 0.8 ? 2 : 1) : 0
    });
  }
  return data;
};

export const weeklyStats: DailyStat[] = generateWeekData();
export const monthlyStats: DailyStat[] = generateMonthData();

export const weeklySummary = (() => {
  let distance = 0, duration = 0, rides = 0;
  weeklyStats.forEach(s => {
    distance += s.distance;
    duration += s.duration;
    rides += s.rides;
  });
  return { distance: +distance.toFixed(1), duration, rides, calories: Math.floor(distance * 35) };
})();

export const monthlySummary = (() => {
  let distance = 0, duration = 0, rides = 0;
  monthlyStats.forEach(s => {
    distance += s.distance;
    duration += s.duration;
    rides += s.rides;
  });
  return { distance: +distance.toFixed(1), duration, rides, calories: Math.floor(distance * 35) };
})();

export const mockGoals: Goal[] = [
  { id: 'g1', name: '每周骑行距离', target: 150, current: weeklySummary.distance, unit: 'km', period: 'weekly' },
  { id: 'g2', name: '每周骑行次数', target: 5, current: weeklySummary.rides, unit: '次', period: 'weekly' },
  { id: 'g3', name: '每月骑行距离', target: 500, current: monthlySummary.distance, unit: 'km', period: 'monthly' },
  { id: 'g4', name: '每月卡路里', target: 15000, current: monthlySummary.calories, unit: 'kcal', period: 'monthly' }
];

export const mockPersonalBests: PersonalBest[] = [
  { id: 'pb1', name: '单次最长距离', value: 98.5, unit: 'km', achievedAt: '2026-05-18', icon: 'distance' },
  { id: 'pb2', name: '单次最长时间', value: 5.2, unit: 'h', achievedAt: '2026-05-18', icon: 'duration' },
  { id: 'pb3', name: '最高巡航均速', value: 32.8, unit: 'km/h', achievedAt: '2026-04-22', icon: 'speed' },
  { id: 'pb4', name: '单周最高里程', value: 286.4, unit: 'km', achievedAt: '2026-05-W3', icon: 'week' },
  { id: 'pb5', name: '累计总爬升', value: 8420, unit: 'm', achievedAt: '2026-06-10', icon: 'elevation' },
  { id: 'pb6', name: '连续打卡天数', value: 28, unit: '天', achievedAt: '2026-03-28', icon: 'streak' }
];

export const totalStats = {
  totalDistance: 3820.5,
  totalRides: 218,
  totalHours: 186.5,
  totalCalories: 133700,
  avgDistance: 17.5,
  avgDuration: 51.3
};
