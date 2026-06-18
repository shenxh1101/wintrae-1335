import type { Feed } from '@/types';

const now = new Date();
const hoursAgo = (h: number) => {
  const d = new Date(now);
  d.setHours(d.getHours() - h);
  return d.toISOString();
};
const daysAgo = (d: number) => {
  const date = new Date(now);
  date.setDate(date.getDate() - d);
  return date.toISOString();
};

export const mockFeeds: Feed[] = [
  {
    id: 'f1',
    userId: 'u1',
    userName: '追风少年Leo',
    userAvatar: 'https://picsum.photos/id/64/200/200',
    content: '今天凌晨4点半起床骑了趟佘山，山顶的日出真的太美了！累并快乐着，全程58km，均速26.8，继续加油💪 #晨骑 #佘山日出',
    images: ['https://picsum.photos/id/1015/750/500', 'https://picsum.photos/id/1018/750/500'],
    routeId: 'r2',
    routeName: '佘山周末挑战',
    distance: 58.3,
    likes: 128,
    isLiked: true,
    commentsCount: 23,
    createdAt: hoursAgo(3),
    comments: [
      { id: 'c1', userId: 'u2', userName: '骑行老炮', userAvatar: 'https://picsum.photos/id/91/200/200', content: '太卷了吧兄弟！下次带我一个', createdAt: hoursAgo(2), likes: 8 },
      { id: 'c2', userId: 'u3', userName: '单车小白', userAvatar: 'https://picsum.photos/id/177/200/200', content: '日出那张照片真的绝了', createdAt: hoursAgo(1), likes: 5 }
    ]
  },
  {
    id: 'f2',
    userId: 'u2',
    userName: '骑行老炮',
    userAvatar: 'https://picsum.photos/id/91/200/200',
    content: '夜骑内环意外发现一家超棒的咖啡店，就在外滩源附近。老板也是骑行爱好者，给骑友打8折！推荐给大家☕️🚴',
    images: ['https://picsum.photos/id/431/750/500'],
    routeId: 'r3',
    routeName: '内环休闲夜骑',
    distance: 22.8,
    likes: 87,
    isLiked: false,
    commentsCount: 12,
    createdAt: hoursAgo(8),
    comments: [
      { id: 'c3', userId: 'u4', userName: '咖啡与单车', userAvatar: 'https://picsum.photos/id/338/200/200', content: '求具体位置！', createdAt: hoursAgo(7), likes: 3 }
    ]
  },
  {
    id: 'f3',
    userId: 'u4',
    userName: '咖啡与单车',
    userAvatar: 'https://picsum.photos/id/338/200/200',
    content: '周末崇明岛骑游圆满结束！85km全程骑完，虽然最后10km腿真的在抖，但看到稻田和夕阳那一刻一切都值了。感谢同行的小伙伴们❤️',
    images: ['https://picsum.photos/id/326/750/500', 'https://picsum.photos/id/1039/750/500', 'https://picsum.photos/id/1080/750/500'],
    routeId: 'r8',
    routeName: '崇明岛骑游',
    distance: 85.0,
    likes: 256,
    isLiked: false,
    commentsCount: 45,
    createdAt: daysAgo(2),
    comments: [
      { id: 'c4', userId: 'u1', userName: '追风少年Leo', userAvatar: 'https://picsum.photos/id/64/200/200', content: '真的羡慕啊，我也想去崇明', createdAt: daysAgo(2), likes: 12 },
      { id: 'c5', userId: 'u5', userName: '单车女孩', userAvatar: 'https://picsum.photos/id/1027/200/200', content: '稻田那张照片真治愈！', createdAt: daysAgo(1), likes: 7 }
    ]
  },
  {
    id: 'f4',
    userId: 'u5',
    userName: '单车女孩',
    userAvatar: 'https://picsum.photos/id/1027/200/200',
    content: '通勤第100天打卡！从最开始25km/h气喘吁吁，到现在30km/h巡航，感谢一路坚持的自己。骑行真的能改变一个人✨ #通勤骑行',
    images: ['https://picsum.photos/id/580/750/500'],
    routeId: 'r1',
    routeName: '江湾通勤线',
    distance: 12.5,
    likes: 189,
    isLiked: true,
    commentsCount: 31,
    createdAt: daysAgo(4),
    comments: []
  },
  {
    id: 'f5',
    userId: 'u6',
    userName: 'Garage Mechanic',
    userAvatar: 'https://picsum.photos/id/119/200/200',
    content: '周末在家自己给大闪电做了个大保健：换链条、洗飞轮、调变速、上新胎。完工后骑出去试了一圈，那种顺滑的感觉，懂的都懂🛠️',
    images: ['https://picsum.photos/id/160/750/500', 'https://picsum.photos/id/201/750/500'],
    likes: 64,
    isLiked: false,
    commentsCount: 18,
    createdAt: daysAgo(6),
    comments: [
      { id: 'c6', userId: 'u7', userName: '机械小白', userAvatar: 'https://picsum.photos/id/119/200/200', content: '求教怎么调变速！总是蹭链条', createdAt: daysAgo(5), likes: 2 }
    ]
  },
  {
    id: 'f6',
    userId: 'u3',
    userName: '单车小白',
    userAvatar: 'https://picsum.photos/id/177/200/200',
    content: '新手提问：第一次骑超过30km，屁股疼到怀疑人生，大家有什么坐垫推荐吗？还是说需要适应一段时间？',
    images: [],
    likes: 42,
    isLiked: false,
    commentsCount: 56,
    createdAt: daysAgo(8),
    comments: [
      { id: 'c7', userId: 'u2', userName: '骑行老炮', userAvatar: 'https://picsum.photos/id/91/200/200', content: '先适应100km，还疼再换坐垫！过来人经验', createdAt: daysAgo(7), likes: 15 },
      { id: 'c8', userId: 'u8', userName: '装备党', userAvatar: 'https://picsum.photos/id/220/200/200', content: '直接上Selle Italia，一步到位', createdAt: daysAgo(7), likes: 8 }
    ]
  },
  {
    id: 'f7',
    userId: 'u8',
    userName: '装备党',
    userAvatar: 'https://picsum.photos/id/220/200/200',
    content: '新入手的碳轮终于到了！开箱+安装，对比旧轮组轻了整整500g，期待周末上山试手感。#升级装备 #碳轮真香',
    images: ['https://picsum.photos/id/8/750/500', 'https://picsum.photos/id/9/750/500'],
    likes: 98,
    isLiked: true,
    commentsCount: 22,
    createdAt: daysAgo(10),
    comments: []
  },
  {
    id: 'f8',
    userId: 'u9',
    userName: '滴水湖骑士',
    userAvatar: 'https://picsum.photos/id/237/200/200',
    content: '五一去滴水湖骑了一圈，环湖路真的太舒服了，全程平坦无坡，就是太阳有点大晒黑了三个度😂 大家一定要做好防晒！',
    images: ['https://picsum.photos/id/312/750/500'],
    routeId: 'r7',
    routeName: '滴水湖环湖',
    distance: 45.0,
    likes: 112,
    isLiked: false,
    commentsCount: 19,
    createdAt: daysAgo(15),
    comments: []
  }
];

export const getFeedById = (id: string): Feed | undefined => {
  return mockFeeds.find(f => f.id === id);
};
