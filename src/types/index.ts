export interface RoutePoint {
  id: string;
  name: string;
  type: 'supply' | 'danger' | 'scenic';
  latitude: number;
  longitude: number;
  description?: string;
}

export interface Route {
  id: string;
  name: string;
  type: 'commute' | 'weekend' | 'leisure';
  distance: number;
  duration: number;
  elevation: number;
  calories: number;
  difficulty: number;
  isFavorite: boolean;
  useCount: number;
  points: RoutePoint[];
  coverImage: string;
  description: string;
  createdAt: string;
}

export interface RideRecord {
  id: string;
  routeId?: string;
  routeName?: string;
  equipmentId?: string;
  equipmentName?: string;
  isNewPB?: boolean;
  distance: number;
  duration: number;
  avgSpeed: number;
  maxSpeed: number;
  elevation: number;
  calories: number;
  status: 'ongoing' | 'paused' | 'completed';
  startedAt: string;
  endedAt?: string;
}

export interface EquipmentPart {
  name: string;
  lastReplacedAt: string;
  lifespanMonths: number;
  lifespanKm: number;
  currentKm: number;
}

export interface Equipment {
  id: string;
  name: string;
  brand: string;
  model: string;
  type: string;
  purchaseDate: string;
  totalKm: number;
  image: string;
  parts: EquipmentPart[];
  notes?: string;
}

export interface FeedComment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  createdAt: string;
  likes: number;
}

export interface Feed {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  images: string[];
  routeId?: string;
  routeName?: string;
  rideId?: string;
  distance?: number;
  likes: number;
  isLiked: boolean;
  commentsCount: number;
  comments: FeedComment[];
  createdAt: string;
}

export interface DailyStat {
  date: string;
  distance: number;
  duration: number;
  rides: number;
}

export interface Goal {
  id: string;
  name: string;
  target: number;
  current: number;
  unit: string;
  period: 'weekly' | 'monthly';
}

export interface PersonalBest {
  id: string;
  name: string;
  value: number;
  unit: string;
  achievedAt: string;
  icon: string;
}

export type RideStatus = 'idle' | 'ongoing' | 'paused';
