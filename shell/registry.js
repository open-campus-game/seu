// 主菜单模块清单。新增模块只需增加一条记录与对应目录。
export const modules=[
 {
  id:'campus-walking',kind:'campus',badge:'主模块',title:'漫步东南大学',
  image:'./campus-walking/assets/images/auditorium.jpg',
  accent:'#84efe7',
  tags:['第一人称漫游','25 个观景点'],
  action:'进入漫步',route:'#/walk',
  load:()=>import('../campus-walking/index.js')
 },
 {
  id:'sipailou-2058',kind:'game',badge:'游戏模块',title:'决战四牌楼：2058',
  image:'./games/sipailou-2058/assets/images/home.jpg',
  accent:'#ffb451',
  tags:['第一人称战役','约 5 分钟'],
  action:'开始行动',route:'#/games/sipailou-2058',
  load:()=>import('../games/sipailou-2058/index.js')
 }
]
export function findModule(id){return modules.find(m=>m.id===id)||null}
