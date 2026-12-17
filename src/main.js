import {parseHash} from './shell/router.js'
import {findModule} from './shell/registry.js'
import {renderHub} from './shell/hub.js'

const boot=document.getElementById('boot'),app=document.getElementById('app')
let current=null,loadToken=0
function hideBoot(){if(boot)boot.hidden=true}
function showError(message){
 if(boot){boot.hidden=false;boot.querySelector('#loading').textContent=message;boot.querySelector('progress').hidden=true;boot.querySelector('button').hidden=false}
}
function navigate(hash){
 if(location.hash===hash){render()}
 else location.hash=hash
}
function cleanup(){
 if(current){try{current.instance.unmount()}catch(e){console.warn('模块卸载异常',e)}current=null}
 app.innerHTML=''
}
async function render(){
 const token=++loadToken
 const route=parseHash(location.hash)
 cleanup()
 if(route.name==='hub'){
  document.title='开放校园 · 东南大学'
  renderHub(app,navigate);hideBoot();return
 }
 const mod=findModule(route.name==='campus-walking'?'campus-walking':route.id)
 if(!mod){renderHub(app,navigate);hideBoot();return}
 document.title=`${mod.title} · 开放校园 · 东南大学`
 if(boot){boot.hidden=false;boot.querySelector('#loading').textContent=`正在载入「${mod.title}」…`;boot.querySelector('progress').hidden=false;boot.querySelector('button').hidden=true}
 const container=document.createElement('div');container.className='module-root';app.append(container)
 try{
  const entry=await mod.load()
  if(token!==loadToken)return
  const instance=entry.mount({container,route:{name:mod.id,spot:route.spot||null},navigate})
  current={id:mod.id,instance}
  hideBoot()
 }catch(error){
  console.error(error)
  if(token===loadToken)showError('模块加载失败：'+(error?.message||error))
 }
}
addEventListener('hashchange',render)
if(!location.hash||location.hash==='#')history.replaceState(null,'','#/')
render()
