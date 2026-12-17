import {modules} from './registry.js'
export function renderHub(root,navigate){
 const games=modules.filter(m=>m.kind==='game')
 const main=modules.find(m=>m.kind==='campus')||modules[0]
 const entry=m=>{
  if(m.kind==='campus')return `
   <button class="hub-entry hub-entry-main" data-route="${m.route}" style="--accent:${m.accent}">
    <span class="hub-entry-copy">
     <span class="hub-entry-kicker">${m.badge} · 校园本体</span>
     <strong>${m.title}</strong>
     <span class="hub-entry-sub">${m.tags.join(' · ')}</span>
    </span>
    <span class="hub-entry-go">${m.action} <i>↗</i></span>
   </button>`
  return `
   <button class="hub-entry hub-entry-game" data-route="${m.route}" style="--accent:${m.accent}">
    <img class="hub-entry-thumb" src="${m.image}" alt="${m.title} 实机截图" loading="lazy">
    <span class="hub-entry-copy">
     <span class="hub-entry-kicker">${m.badge} · ${m.tags[0]||'独立玩法'}</span>
     <strong>${m.title}</strong>
     <span class="hub-entry-sub">${m.subtitle} · ${m.tags.slice(1).join(' · ')}</span>
    </span>
    <span class="hub-entry-go">${m.action} <i>↗</i></span>
   </button>`
 }
 root.innerHTML=`
 <div class="hub">
  <div class="hub-bg" style="background-image:url('./shell/hub-hero.jpg')" aria-hidden="true"></div>
  <div class="hub-glow" aria-hidden="true"></div>
  <div class="hub-edition top">◈　AI开放世界校园　/　东南大学 · 四牌楼校区</div>
  <main class="hub-cover">
   <div class="hub-tag">AI OPEN WORLD　━━━　真实校园底座 · 可扩展玩法</div>
   <h1>AI开放世界校园<em>东南大学</em></h1>
   <p class="hub-lead">不是校园景观，而是以真实校园为底座的 3D 开放世界。<br>自由漫步，或进入附加在校园之上的独立游戏模块。</p>
   <div class="hub-entries">${entry(main)}${games.map(entry).join('')}</div>
   <div class="hub-more"><a href="./CONTRIBUTING.md" target="_blank" rel="noopener">＋ 更多独立玩法筹备中 · 欢迎参与共建</a></div>
   <div class="hub-utility">
    <a href="./docs/campus/design.md" target="_blank" rel="noopener">◇ 设计方案</a>
    <a href="./docs/games/README.md" target="_blank" rel="noopener">◇ 模块文档</a>
    <a href="./CONTRIBUTING.md" target="_blank" rel="noopener">◇ 参与贡献</a>
    <a href="https://github.com/open-campus-game/seu" target="_blank" rel="noopener">◇ GitHub</a>
   </div>
  </main>
  <div class="hub-edition lower">AI OPEN WORLD CAMPUS　/　32°03′ N　118°47′ E</div>
 </div>`
 root.querySelectorAll('[data-route]').forEach(btn=>btn.addEventListener('click',()=>navigate(btn.dataset.route)))
}
