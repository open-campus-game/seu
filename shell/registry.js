// 主菜单卡片与模块入口清单。新增模块只需增加一条记录与对应目录。
export const modules=[
 {
  id:'campus-walking',kind:'campus',badge:'主模块',title:'漫步东南大学',
  subtitle:'AI开放世界校园 · 东南大学四牌楼校区',
  description:'没有任务与计时的第一人称校园漫游。走过南大门、梧桐道、大礼堂、前工院、西操场与老体育馆，查看 25 个观景点、校园图与建筑志。',
  image:'./campus-walking/assets/images/auditorium.jpg',
  accent:'#84efe7',
  tags:['第一人称漫游','25 个观景点','键鼠 / 触屏'],
  action:'进入漫步',route:'#/walk',spot:null,
  load:()=>import('../campus-walking/index.js')
 },
 {
  id:'sipailou-2058',kind:'game',badge:'游戏模块',title:'决战四牌楼：2058',
  subtitle:'失去的七分钟',
  description:'约 5 分钟的第一人称科幻战役。从南大门出发，经梧桐道进入前工院与西操场两条支线，收集两枚钟芯后登上大礼堂舞台迎战黑钟。',
  image:'./games/sipailou-2058/assets/images/home.jpg',
  accent:'#ffb451',
  tags:['第一人称战役','约 5 分钟','键鼠 / 触屏'],
  action:'开始行动',route:'#/games/sipailou-2058',spot:null,
  load:()=>import('../games/sipailou-2058/index.js')
 }
]
export function findModule(id){return modules.find(m=>m.id===id)||null}
