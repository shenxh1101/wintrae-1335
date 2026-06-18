import type { Route } from '@/types';

export const mockRoutes: Route[] = [
  {
    id: 'r1',
    name: '江湾通勤线',
    type: 'commute',
    distance: 12.5,
    duration: 45 * 60,
    elevation: 85,
    calories: 420,
    difficulty: 1,
    isFavorite: true,
    useCount: 42,
    coverImage: 'https://picsum.photos/id/1015/750/500',
    description: '沿江绿道骑行，风景优美，红绿灯较少。途径滨江公园和江湾大桥，适合日常通勤。',
    createdAt: '2025-12-01',
    points: [
      { id: 'p1', name: '起点地铁站', type: 'supply', latitude: 31.23, longitude: 121.47, description: '可在此租借共享单车' },
      { id: 'p2', name: '滨江公园便利店', type: 'supply', latitude: 31.24, longitude: 121.49, description: '24小时便利店，可补水补给' },
      { id: 'p3', name: '江湾大桥下立交', type: 'danger', latitude: 31.25, longitude: 121.50, description: '车流量大，注意避让机动车' }
    ]
  },
  {
    id: 'r2',
    name: '佘山周末挑战',
    type: 'weekend',
    distance: 58.3,
    duration: 3.5 * 3600,
    elevation: 420,
    calories: 2150,
    difficulty: 3,
    isFavorite: true,
    useCount: 8,
    coverImage: 'https://picsum.photos/id/1018/750/500',
    description: '经典佘山环线，途经森林公园、辰山植物园，爬坡路段较多，适合周末长距离拉练。',
    createdAt: '2026-01-15',
    points: [
      { id: 'p4', name: '佘山北入口', type: 'scenic', latitude: 31.09, longitude: 121.19, description: '风景绝佳，可拍照留念' },
      { id: 'p5', name: '森林公园补给站', type: 'supply', latitude: 31.10, longitude: 121.20, description: '提供水和运动饮料' },
      { id: 'p6', name: '辰山爬坡段', type: 'danger', latitude: 31.08, longitude: 121.17, description: '坡度约8%，新手建议推行' }
    ]
  },
  {
    id: 'r3',
    name: '内环休闲夜骑',
    type: 'leisure',
    distance: 22.8,
    duration: 90 * 60,
    elevation: 120,
    calories: 780,
    difficulty: 1,
    isFavorite: false,
    useCount: 15,
    coverImage: 'https://picsum.photos/id/1036/750/500',
    description: '夜景超美的夜骑路线，途经陆家嘴、外滩、南京西路，适合下班后放松骑行。',
    createdAt: '2026-02-20',
    points: [
      { id: 'p7', name: '陆家嘴环路', type: 'scenic', latitude: 31.24, longitude: 121.50, description: '三件套夜景最佳拍摄点' },
      { id: 'p8', name: '外滩观景平台', type: 'scenic', latitude: 31.24, longitude: 121.49, description: '万国建筑群夜景' }
    ]
  },
  {
    id: 'r4',
    name: '嘉定古镇美食线',
    type: 'weekend',
    distance: 36.5,
    duration: 2 * 3600,
    elevation: 180,
    calories: 1280,
    difficulty: 2,
    isFavorite: true,
    useCount: 5,
    coverImage: 'https://picsum.photos/id/1039/750/500',
    description: '骑行至嘉定古镇，沿途品尝南翔小笼包，路线平坦适合全家出游。',
    createdAt: '2026-03-10',
    points: [
      { id: 'p9', name: '南翔小笼总店', type: 'supply', latitude: 31.29, longitude: 121.23, description: '百年老字号，必打卡' },
      { id: 'p10', name: 'G15跨线桥', type: 'danger', latitude: 31.28, longitude: 121.30, description: '非机动车道较窄，减速慢行' }
    ]
  },
  {
    id: 'r5',
    name: '郊野公园晨练',
    type: 'leisure',
    distance: 18.2,
    duration: 70 * 60,
    elevation: 60,
    calories: 560,
    difficulty: 0,
    isFavorite: false,
    useCount: 23,
    coverImage: 'https://picsum.photos/id/1044/750/500',
    description: '嘉北郊野公园环线，全程专用自行车道，清晨空气清新，适合晨练。',
    createdAt: '2026-04-05',
    points: [
      { id: 'p11', name: '公园东门停车场', type: 'supply', latitude: 31.38, longitude: 121.23, description: '有公共厕所和饮水点' }
    ]
  },
  {
    id: 'r6',
    name: '通勤快线B',
    type: 'commute',
    distance: 9.8,
    duration: 35 * 60,
    elevation: 45,
    calories: 320,
    difficulty: 0,
    isFavorite: false,
    useCount: 18,
    coverImage: 'https://picsum.photos/id/292/750/500',
    description: '走小路避开主干道，时间虽短但红绿灯多，适合赶时间的通勤。',
    createdAt: '2026-04-20',
    points: [
      { id: 'p12', name: 'XX路口', type: 'danger', latitude: 31.22, longitude: 121.45, description: '早高峰拥堵，建议提前绕行' }
    ]
  },
  {
    id: 'r7',
    name: '滴水湖环湖',
    type: 'weekend',
    distance: 45.0,
    duration: 2.5 * 3600,
    elevation: 30,
    calories: 1680,
    difficulty: 2,
    isFavorite: false,
    useCount: 3,
    coverImage: 'https://picsum.photos/id/312/750/500',
    description: '滴水湖正圆环湖路线，全程平坦无坡，海风拂面，适合长距离耐力训练。',
    createdAt: '2026-05-01',
    points: [
      { id: 'p13', name: '南汇嘴观海公园', type: 'scenic', latitude: 30.90, longitude: 121.95, description: '东海日出最佳观景点' },
      { id: 'p14', name: '环湖大道驿站', type: 'supply', latitude: 30.92, longitude: 121.92, description: '自行车修理点+便利店' }
    ]
  },
  {
    id: 'r8',
    name: '崇明岛骑游',
    type: 'weekend',
    distance: 85.0,
    duration: 5 * 3600,
    elevation: 65,
    calories: 3200,
    difficulty: 4,
    isFavorite: false,
    useCount: 2,
    coverImage: 'https://picsum.photos/id/326/750/500',
    description: '崇明岛全岛经典路线，沿途稻田、湿地、农家乐，适合两天一夜深度游。',
    createdAt: '2026-05-15',
    points: [
      { id: 'p15', name: '西沙湿地', type: 'scenic', latitude: 31.72, longitude: 121.20, description: '观鸟胜地，秋季最美' },
      { id: 'p16', name: '陈海公路路口', type: 'danger', latitude: 31.62, longitude: 121.40, description: '大型卡车较多，注意安全' },
      { id: 'p17', name: '东滩湿地门口', type: 'supply', latitude: 31.52, longitude: 121.97, description: '门票处有便利店' }
    ]
  }
];

export const getRouteById = (id: string): Route | undefined => {
  return mockRoutes.find(r => r.id === id);
};
