import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import Taro from '@tarojs/taro';
import type {
  Route, RoutePoint, RideRecord, Equipment, EquipmentPart,
  Feed, FeedComment, DailyStat, Goal, PersonalBest
} from '@/types';
import { mockRoutes } from '@/data/mockRoutes';
import { mockEquipments } from '@/data/mockEquipments';
import { mockFeeds } from '@/data/mockFeeds';
import { mockGoals, mockPersonalBests, totalStats } from '@/data/mockStats';
import { addMonths } from '@/utils/format';

interface AppState {
  rideRecords: RideRecord[];
  routes: Route[];
  equipments: Equipment[];
  feeds: Feed[];
  goals: Goal[];
  personalBests: PersonalBest[];
  likedFeeds: Record<string, boolean>;

  addRideRecord: (record: RideRecord) => void;
  updateRideRecord: (id: string, updates: Partial<RideRecord>) => void;
  addRoute: (route: Omit<Route, 'id' | 'useCount' | 'createdAt' | 'points' | 'coverImage' | 'isFavorite'> & { coverImage?: string }) => void;
  updateRoute: (id: string, updates: Partial<Route>) => void;
  toggleRouteFavorite: (id: string) => void;
  addRoutePoint: (routeId: string, point: Omit<RoutePoint, 'id'>) => void;
  updateEquipment: (id: string, updates: Partial<Equipment>) => void;
  updateEquipmentPart: (eqId: string, partName: string, updates: Partial<EquipmentPart>) => void;
  addEquipment: (eq: Omit<Equipment, 'id' | 'totalKm'> & { totalKm?: number }) => void;
  addFeed: (feed: Omit<Feed, 'id' | 'likes' | 'isLiked' | 'commentsCount' | 'comments' | 'createdAt' | 'userId' | 'userName' | 'userAvatar'>) => void;
  toggleFeedLike: (feedId: string) => { likes: number; isLiked: boolean };
  addComment: (feedId: string, comment: Omit<FeedComment, 'id' | 'createdAt' | 'likes' | 'userId' | 'userName' | 'userAvatar'>) => FeedComment;
  updatePersonalBest: (record: RideRecord) => { hasNewPB: boolean; newPBs: PersonalBest[] };
  getDailyStats: (period: 'week' | 'month') => DailyStat[];
  getSummary: (period: 'week' | 'month') => { distance: number; duration: number; rides: number; calories: number };
  getComments: (feedId: string) => FeedComment[];
  incrementRouteUseCount: (routeId: string) => void;
  getRideRecordById: (id: string) => RideRecord | undefined;
  getRideRecordsByRoute: (routeId: string) => RideRecord[];
  getCompletedRideRecords: () => RideRecord[];
  addEquipmentMileage: (equipmentId: string, distance: number) => void;
  getFeedsByRideId: (rideId: string) => Feed[];
  filterRideRecords: (filters: {
    routeId?: string;
    startDate?: string;
    endDate?: string;
    minDistance?: number;
    maxDistance?: number;
  }) => RideRecord[];
}

const STORAGE_KEY = 'ridetrack_app_state_v1';

const taroStorage = {
  getItem: async (name: string) => {
    try {
      const res = await Taro.getStorage({ key: name });
      return res.data;
    } catch (e) {
      console.error('[AppStore] Storage getItem error:', name, e);
      return null;
    }
  },
  setItem: async (name: string, value: string) => {
    try {
      await Taro.setStorage({ key: name, data: value });
    } catch (e) {
      console.error('[AppStore] Storage setItem error:', name, e);
    }
  },
  removeItem: async (name: string) => {
    try {
      await Taro.removeStorage({ key: name });
    } catch (e) {
      console.error('[AppStore] Storage removeItem error:', name, e);
    }
  }
};

const calcPartStatus = (part: EquipmentPart): { percent: number; status: 'good' | 'warning' | 'danger'; days: number } => {
  const kmPercent = Math.min(100, (part.currentKm / part.lifespanKm) * 100);
  const nextDate = addMonths(part.lastReplacedAt, part.lifespanMonths);
  const now = new Date();
  const days = Math.ceil((new Date(nextDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  const monthsPercent = Math.min(100, ((part.lifespanMonths * 30 - Math.max(0, days)) / (part.lifespanMonths * 30)) * 100);
  const percent = Math.max(kmPercent, monthsPercent);
  let status: 'good' | 'warning' | 'danger' = 'good';
  if (percent >= 85 || days <= 7) status = 'danger';
  else if (percent >= 65 || days <= 30) status = 'warning';
  return { percent, status, days };
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      rideRecords: [],
      routes: mockRoutes,
      equipments: mockEquipments,
      feeds: mockFeeds,
      goals: mockGoals,
      personalBests: mockPersonalBests,
      likedFeeds: {},

      addRideRecord: (record) => {
        console.log('[AppStore] Adding ride record:', record);
        const pbResult = get().updatePersonalBest(record);
        const recordWithPB = { ...record, isNewPB: pbResult.hasNewPB };
        set((state) => ({
          rideRecords: [...state.rideRecords, recordWithPB]
        }));
        const distance = +record.distance.toFixed(1);
        set((state) => ({
          goals: state.goals.map(g => {
            if (g.period === 'weekly' && g.unit === 'km') {
              const newCurrent = +(g.current + distance).toFixed(1);
              return { ...g, current: newCurrent };
            }
            if (g.period === 'weekly' && g.unit === '次') {
              return { ...g, current: g.current + 1 };
            }
            if (g.period === 'monthly' && g.unit === 'km') {
              const newCurrent = +(g.current + distance).toFixed(1);
              return { ...g, current: newCurrent };
            }
            if (g.period === 'monthly' && g.unit === 'kcal') {
              return { ...g, current: g.current + Math.floor(record.calories) };
            }
            return g;
          })
        }));
        Taro.vibrateShort({ type: 'heavy' });
      },

      updateRideRecord: (id, updates) => {
        console.log('[AppStore] Updating ride record:', id, updates);
        set((state) => ({
          rideRecords: state.rideRecords.map(r =>
            r.id === id ? { ...r, ...updates } : r
          )
        }));
      },

      addRoute: (routeData) => {
        console.log('[AppStore] Adding route:', routeData);
        const newRoute: Route = {
          id: `route_${Date.now()}`,
          useCount: 0,
          createdAt: new Date().toISOString().split('T')[0],
          points: [],
          coverImage: routeData.coverImage || 'https://picsum.photos/id/1015/750/500',
          isFavorite: false,
          calories: Math.round(routeData.distance * 35),
          elevation: 0,
          duration: Math.round(routeData.distance * 4 * 60),
          difficulty: 0,
          ...routeData
        };
        set((state) => ({
          routes: [newRoute, ...state.routes]
        }));
        return newRoute;
      },

      updateRoute: (id, updates) => {
        console.log('[AppStore] Updating route:', id, updates);
        set((state) => ({
          routes: state.routes.map(r => r.id === id ? { ...r, ...updates } : r)
        }));
      },

      toggleRouteFavorite: (id) => {
        console.log('[AppStore] Toggle favorite route:', id);
        set((state) => ({
          routes: state.routes.map(r =>
            r.id === id ? { ...r, isFavorite: !r.isFavorite } : r
          )
        }));
      },

      addRoutePoint: (routeId, pointData) => {
        console.log('[AppStore] Adding point to route:', routeId, pointData);
        const newPoint: RoutePoint = {
          id: `point_${Date.now()}`,
          ...pointData
        };
        set((state) => ({
          routes: state.routes.map(r =>
            r.id === routeId
              ? { ...r, points: [...r.points, newPoint] }
              : r
          )
        }));
        return newPoint;
      },

      incrementRouteUseCount: (routeId) => {
        set((state) => ({
          routes: state.routes.map(r =>
            r.id === routeId
              ? { ...r, useCount: r.useCount + 1 }
              : r
          )
        }));
      },

      updateEquipment: (id, updates) => {
        console.log('[AppStore] Updating equipment:', id, updates);
        set((state) => ({
          equipments: state.equipments.map(e =>
            e.id === id ? { ...e, ...updates } : e
          )
        }));
      },

      updateEquipmentPart: (eqId, partName, updates) => {
        console.log('[AppStore] Updating equipment part:', eqId, partName, updates);
        set((state) => ({
          equipments: state.equipments.map(e =>
            e.id === eqId
              ? {
                  ...e,
                  parts: e.parts.map(p =>
                    p.name === partName ? { ...p, ...updates } : p
                  )
                }
              : e
          )
        }));
      },

      addEquipment: (eqData) => {
        console.log('[AppStore] Adding equipment:', eqData);
        const newEq: Equipment = {
          id: `eq_${Date.now()}`,
          totalKm: 0,
          image: 'https://picsum.photos/id/1/750/500',
          ...eqData
        };
        set((state) => ({
          equipments: [...state.equipments, newEq]
        }));
        return newEq;
      },

      addFeed: (feedData) => {
        console.log('[AppStore] Adding feed:', feedData);
        const newFeed: Feed = {
          id: `feed_${Date.now()}`,
          likes: 0,
          isLiked: false,
          commentsCount: 0,
          comments: [],
          createdAt: new Date().toISOString(),
          userId: 'me',
          userName: '我',
          userAvatar: 'https://picsum.photos/id/64/200/200',
          ...feedData
        };
        set((state) => ({
          feeds: [newFeed, ...state.feeds]
        }));
        return newFeed;
      },

      toggleFeedLike: (feedId) => {
        console.log('[AppStore] Toggle like for feed:', feedId);
        const currentLiked = get().likedFeeds[feedId] || false;
        const newLiked = !currentLiked;

        set((state) => ({
          feeds: state.feeds.map(f =>
            f.id === feedId
              ? {
                  ...f,
                  likes: newLiked ? f.likes + 1 : Math.max(0, f.likes - 1),
                  isLiked: newLiked
                }
              : f
          ),
          likedFeeds: {
            ...state.likedFeeds,
            [feedId]: newLiked
          }
        }));

        const feed = get().feeds.find(f => f.id === feedId);
        return { likes: feed?.likes || 0, isLiked: newLiked };
      },

      addComment: (feedId, commentData) => {
        console.log('[AppStore] Adding comment to feed:', feedId, commentData);
        const newComment: FeedComment = {
          id: `comment_${Date.now()}`,
          createdAt: new Date().toISOString(),
          likes: 0,
          userId: 'me',
          userName: '我',
          userAvatar: 'https://picsum.photos/id/64/200/200',
          ...commentData
        };
        set((state) => ({
          feeds: state.feeds.map(f =>
            f.id === feedId
              ? {
                  ...f,
                  comments: [...f.comments, newComment],
                  commentsCount: f.commentsCount + 1
                }
              : f
          )
        }));
        return newComment;
      },

      getComments: (feedId) => {
        const feed = get().feeds.find(f => f.id === feedId);
        return feed?.comments || [];
      },

      updatePersonalBest: (record) => {
        console.log('[AppStore] Checking personal bests against new record');
        const hours = record.duration / 3600;
        const avgSpeed = hours > 0 ? record.distance / hours : 0;
        const achieved: PersonalBest[] = [];

        set((state) => {
          const newPBs = [...state.personalBests];
          const nowStr = new Date().toISOString().split('T')[0];

          const updatePB = (name: string, newValue: number, unit: string, icon: string) => {
            const idx = newPBs.findIndex(p => p.name === name);
            if (idx >= 0 && newValue > newPBs[idx].value) {
              console.log(`[AppStore] New PB: ${name} ${newValue}${unit} (old: ${newPBs[idx].value})`);
              const updated = {
                ...newPBs[idx],
                value: Math.round(newValue * 10) / 10,
                achievedAt: nowStr
              };
              newPBs[idx] = updated;
              achieved.push(updated);
              return true;
            }
            return false;
          };

          updatePB('单次最长距离', record.distance, 'km', 'distance');
          updatePB('单次最长时间', hours, 'h', 'duration');
          if (avgSpeed > 0) updatePB('最高巡航均速', avgSpeed, 'km/h', 'speed');

          return { personalBests: newPBs };
        });

        return { hasNewPB: achieved.length > 0, newPBs: achieved };
      },

      getDailyStats: (period) => {
        const records = get().rideRecords;
        const now = new Date();
        const days = period === 'week' ? 7 : 30;
        const stats: DailyStat[] = [];

        const formatDateKey = (d: Date) =>
          `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`;

        for (let i = days - 1; i >= 0; i--) {
          const d = new Date(now);
          d.setDate(d.getDate() - i);
          const key = formatDateKey(d);

          const dayRecords = records.filter(r => {
            const rDate = new Date(r.startedAt);
            return formatDateKey(rDate) === key && r.status === 'completed';
          });

          stats.push({
            date: key,
            distance: +dayRecords.reduce((s, r) => s + r.distance, 0).toFixed(1),
            duration: dayRecords.reduce((s, r) => s + r.duration, 0),
            rides: dayRecords.length
          });
        }
        return stats;
      },

      getSummary: (period) => {
        const stats = get().getDailyStats(period);
        let distance = 0, duration = 0, rides = 0;
        stats.forEach(s => {
          distance += s.distance;
          duration += s.duration;
          rides += s.rides;
        });
        return {
          distance: +distance.toFixed(1),
          duration,
          rides,
          calories: Math.floor(distance * 35)
        };
      },

      getRideRecordById: (id) => {
        return get().rideRecords.find(r => r.id === id);
      },

      getRideRecordsByRoute: (routeId) => {
        return get().rideRecords
          .filter(r => r.routeId === routeId && r.status === 'completed')
          .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
      },

      getCompletedRideRecords: () => {
        return get().rideRecords
          .filter(r => r.status === 'completed')
          .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
      },

      addEquipmentMileage: (equipmentId, distance) => {
        console.log('[AppStore] Adding mileage to equipment:', equipmentId, distance);
        set((state) => ({
          equipments: state.equipments.map(eq =>
            eq.id === equipmentId
              ? {
                  ...eq,
                  totalKm: +(eq.totalKm + distance).toFixed(1),
                  parts: eq.parts.map(p => ({
                    ...p,
                    currentKm: +(p.currentKm + distance).toFixed(1)
                  }))
                }
              : eq
          )
        }));
      },

      getFeedsByRideId: (rideId) => {
        return get().feeds.filter(f => f.rideId === rideId);
      },

      filterRideRecords: (filters) => {
        let records = get().rideRecords.filter(r => r.status === 'completed');
        if (filters.routeId) {
          records = records.filter(r => r.routeId === filters.routeId);
        }
        if (filters.startDate) {
          records = records.filter(r => r.startedAt >= filters.startDate!);
        }
        if (filters.endDate) {
          records = records.filter(r => r.startedAt <= filters.endDate! + 'T23:59:59');
        }
        if (filters.minDistance) {
          records = records.filter(r => r.distance >= filters.minDistance!);
        }
        if (filters.maxDistance) {
          records = records.filter(r => r.distance <= filters.maxDistance!);
        }
        return records.sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime();
      }
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => taroStorage),
      partialize: (state) => ({
        rideRecords: state.rideRecords,
        routes: state.routes,
        equipments: state.equipments,
        feeds: state.feeds,
        goals: state.goals,
        personalBests: state.personalBests,
        likedFeeds: state.likedFeeds
      })
    }
  )
);

export { calcPartStatus };
