import {modules} from './registry.js'
export function renderHub(root,navigate){
 const games=modules.filter(m=>m.kind==='game')
 const main=modules.find(m=>m.kind==='campus')||modules[0]
 const entry=m=>{
  if(m.kind==='campus')return `
   <button class="hub-entry hub-entry-main" data-route="${m.route}" style="--accent:${m.accent}">
    <span class="hub-entry-copy">
     <span class="hub-entry-kicker">${m.badge}</span>
     <strong>${m.title}</strong>
     <span class="hub-entry-sub">${m.tags.join(' · ')}</span>
    </span>
    <span class="hub-entry-go">${m.action} <i>↗</i></span>
   </button>`
  return `
   <button class="hub-entry hub-entry-game" data-route="${m.route}" style="--accent:${m.accent}">
    <img class="hub-entry-thumb" src="${m.image}" alt="${m.title}" loading="lazy">
    <span class="hub-entry-copy">
     <span class="hub-entry-kicker">${m.badge}</span>
     <strong>${m.title}</strong>
     <span class="hub-entry-sub">${m.tags.join(' · ')}</span>
    </span>
    <span class="hub-entry-go">${m.action} <i>↗</i></span>
   </button>`
 }
 root.innerHTML=`
 <div class="hub">
  <div class="hub-bg" style="background-image:url('./shell/hub-hero.jpg')" aria-hidden="true"></div>
  <div class="hub-glow" aria-hidden="true"></div>
  <div class="hub-edition top">◈　南京　/　东南大学 · 四牌楼校区</div>
  <main class="hub-cover">
   <h1>AI开放世界校园<em>东南大学</em></h1>
   <div class="hub-entries">${entry(main)}${games.map(entry).join('')}</div>
  </main>
  <div class="hub-edition lower">SEU · SIPAILOU　/　32°03′ N　118°47′ E</div>
 </div>`
 root.querySelectorAll('[data-route]').forEach(btn=>btn.addEventListener('click',()=>navigate(btn.dataset.route)))
}
