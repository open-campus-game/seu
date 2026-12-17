import {modules} from './registry.js'
export function renderHub(root,navigate){
 const games=modules.filter(m=>m.kind==='game')
 const main=modules.find(m=>m.kind==='campus')||modules[0]
 const card=(m,primary)=>`
  <article class="hub-card ${primary?'hub-card-main':'hub-card-game'}" style="--accent:${m.accent}">
   <div class="hub-card-media"><img src="${m.image}" alt="${m.title}" loading="${primary?'eager':'lazy'}"></div>
   <div class="hub-card-body">
    <div class="hub-card-top"><span class="hub-badge">${m.badge}</span><span class="hub-id">${m.id}</span></div>
    <h2>${m.title}</h2><p class="hub-sub">${m.subtitle}</p>
    <p class="hub-desc">${m.description}</p>
    <div class="hub-tags">${m.tags.map(t=>`<span>${t}</span>`).join('')}</div>
    <button class="hub-enter" data-route="${m.route}">${m.action} <span>↗</span></button>
   </div>
  </article>`
 root.innerHTML=`
 <div class="hub">
  <div class="hub-backdrop" style="background-image:url('${new URL(main.image,location.href).href}')" aria-hidden="true"></div>
  <div class="hub-inner">
   <header class="hub-header">
    <div class="hub-brand"><strong>AI开放世界校园 <em>· 东南大学</em></strong><small>AI OPEN WORLD CAMPUS · SEU · 四牌楼校区</small></div>
    <nav class="hub-links"><a href="./docs/campus/design.md" target="_blank" rel="noopener">设计方案</a><a href="./docs/games/README.md" target="_blank" rel="noopener">游戏模块</a><a href="https://github.com/open-campus-game/seu" target="_blank" rel="noopener">GitHub</a></nav>
   </header>
   <main class="hub-main">
    <section class="hub-intro"><p class="hub-kicker">AI 驱动的开放世界 · 真实校园底座</p><h1>AI开放世界校园<span>·</span>东南大学</h1><p class="hub-lead">以真实还原的校园布局与建筑为底座，自由漫步，也可以选择附加在校园之上的独立游戏模块。</p></section>
    <section class="hub-modules">
     <div class="hub-section-title"><span>主模块</span><i></i></div>
     ${card(main,true)}
     <div class="hub-section-title"><span>游戏模块</span><i></i><small>每个游戏独立运行、独立操控、独立设置</small></div>
     <div class="hub-games">${games.map(g=>card(g,false)).join('')}
      <article class="hub-card hub-card-more"><div class="hub-card-body"><div class="hub-card-top"><span class="hub-badge">扩展中</span></div><h2>更多玩法筹备中</h2><p class="hub-desc">欢迎基于这座 AI开放世界校园制作新的独立游戏模块：RPG、剧情、解谜、导览或竞速。</p><a class="hub-link" href="./CONTRIBUTING.md" target="_blank" rel="noopener">参与贡献 →</a></div></article>
     </div>
    </section>
   </main>
   <footer class="hub-footer"><span>非东南大学官方项目 · 社区开源共建</span><span>MIT License · 模型署名见各游戏模块</span></footer>
  </div>
 </div>`
 root.querySelectorAll('[data-route]').forEach(btn=>btn.addEventListener('click',()=>navigate(btn.dataset.route)))
}
