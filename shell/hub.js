import {modules} from './registry.js'

function gameCard(game){
 return `<a class="hub-entry hub-entry-game" href="${game.route}" data-route="${game.route}">
  <img src="${game.image}" loading="lazy" alt="">
  <span><strong>${game.title}</strong><small>${game.tags.join('　·　')}</small></span>
  <b aria-hidden="true">↗</b>
 </a>`
}

export function renderHub(root){
 const games=modules.filter(m=>m.kind==='game')
 const main=modules.find(m=>m.kind==='campus')
 root.innerHTML=`
 <div class="hub">
  <header>
   <strong><svg width="42" viewBox="0 0 48 32" fill="currentColor" aria-hidden="true">
    <path d="M4 7 24 0l20 7v2H4zM6 11h36v2H6zM8 15h4v12H8zm9 0h4v12h-4zm10 0h4v12h-4zm9 0h4v12h-4zM4 29h40v3H4z"/>
   </svg>开放校园</strong>
   <span>南京　 /　 四牌楼校区</span>
  </header>
  <main>
   <section>
    <div class="hub-label">SOUTHEAST UNIVERSITY</div>
    <h1>${main.title}</h1>
    <p>${main.tags.join('　·　')}</p>
    <a class="hub-entry hub-entry-main" href="${main.route}" data-route="${main.route}">${main.action} <span>⟶</span></a>
   </section>
   ${games.length?`<section class="shelf" aria-label="校园游戏">
    <div class="shelf-bar">校园游戏
     ${games.length>1?`<button class="browse">全部游戏 ( ${games.length} )</button>
     <button aria-label="上一款">←</button><button aria-label="下一款">→</button>`:''}
    </div>
    <div aria-live="polite">${gameCard(games[0])}</div>
   </section>`:''}
  </main>
  <footer>SIPAILOU <i></i> 32°03′ N　118°47′ E</footer>
 </div>`
 root.onclick=event=>{
  const link=event.target.closest('a[data-route]')
  if(!link||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
  modules.find(m=>m.route===link.dataset.route)?.prepare?.()
 }
 if(games.length<2)return
 const shelf=root.querySelector('.shelf')
 const [browse,prev,next]=shelf.querySelectorAll('button')
 let index=0
 function step(delta){
  index=(index+delta+games.length)%games.length
  shelf.querySelector('[aria-live]').innerHTML=gameCard(games[index])
 }
 prev.onclick=()=>step(-1)
 next.onclick=()=>step(1)
 const dialog=document.createElement('dialog')
 dialog.setAttribute('aria-label','全部校园游戏')
 dialog.innerHTML=`<div class="shelf-bar">校园游戏 · ${games.length}<button aria-label="关闭">×</button></div>
  <div class="catalog">${games.map(gameCard).join('')}</div>`
 shelf.append(dialog)
 dialog.querySelector('button').onclick=()=>dialog.close()
 browse.onclick=()=>dialog.showModal()
}
