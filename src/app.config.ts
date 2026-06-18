export default defineAppConfig({
  pages: [
    'pages/home/index',
    'pages/route/index',
    'pages/equipment/index',
    'pages/feed/index',
    'pages/stats/index',
    'pages/route-detail/index',
    'pages/equipment-edit/index',
    'pages/feed-publish/index',
    'pages/feed-comment/index',
    'pages/ride-complete/index',
    'pages/ride-detail/index',
    'pages/ride-list/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#22C55E',
    navigationBarTitleText: '骑迹 RideTrack',
    navigationBarTextStyle: 'white',
    backgroundColor: '#F0FDF4'
  },
  tabBar: {
    color: '#86909C',
    selectedColor: '#22C55E',
    backgroundColor: '#FFFFFF',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '首页'
      },
      {
        pagePath: 'pages/route/index',
        text: '路线'
      },
      {
        pagePath: 'pages/equipment/index',
        text: '装备'
      },
      {
        pagePath: 'pages/feed/index',
        text: '动态'
      },
      {
        pagePath: 'pages/stats/index',
        text: '统计'
      }
    ]
  }
})
