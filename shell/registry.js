import {primeAudio} from '../utils/game-audio.js'
// 主菜单模块清单。新增模块只需增加一条记录与对应目录。
import {prepareIntroAudio} from '../games/campus-armor/intro-audio.js'
export const modules=[
 {
  id:'campus-walking',kind:'campus',title:'漫步东南大学',
  tags:['第一人称漫游','25 个观景点'],
  action:'开始漫步',route:'#/walk',
  load:()=>import('../campus-walking/index.js')
 },
 {
  id:'sipailou-2058',kind:'game',title:'决战四牌楼：2058',
  image:'./games/sipailou-2058/assets/images/black-bell.jpg',
  tags:['第一人称战役','约 5 分钟'],
  route:'#/games/sipailou-2058',prepare:()=>primeAudio('sipailou-2058',['pa-gate','advance']),
  load:()=>import('../games/sipailou-2058/index.js')
 },
 {
  id:'campus-armor',kind:'game',title:'四牌楼：失控的装甲',
  image:'./games/campus-armor/assets/images/cover.jpg',
  tags:['坦克战','四关短战役'],route:'#/games/campus-armor',prepare:prepareIntroAudio,
  load:()=>import('../games/campus-armor/index.js')
 }
]
export function findModule(id){return modules.find(m=>m.id===id)||null}
