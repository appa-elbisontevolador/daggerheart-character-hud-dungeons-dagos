import {keys,canView,canEdit,displayResource,isAvailable,isInverted,readThresholds,applyThresholdDamage,changeResource} from './resources.mjs';
const ID='daggerheart-character-hud';
const t=k=>game.i18n.localize(`DCH.${k}`);
const levels=()=>CONST.DOCUMENT_OWNERSHIP_LEVELS;
let root, token, mode='open', busy=false, frame, prefs={x:115,y:100,scale:100,thresholds:true};
const icons={hitPoints:'fa-heart',stress:'fa-brain',armor:'fa-shield-halved',hope:'fa-star'};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function button(icon,label,fn){const b=el('button','dch-btn');b.type='button';b.title=label;b.setAttribute('aria-label',label);const i=el('i',`fa-solid ${icon}`);i.setAttribute('aria-hidden','true');b.append(i);b.addEventListener('click',fn);return b;}
function save(){game.settings.set(ID,'layout',{...prefs}).catch(console.error);}
function fit(){if(!root)return;root.style.setProperty('--dch-scale',prefs.scale/100);root.style.transform=`scale(${prefs.scale/100})`;const r=root.getBoundingClientRect();prefs.x=clamp(prefs.x,0,Math.max(0,innerWidth-r.width));prefs.y=clamp(prefs.y,0,Math.max(0,innerHeight-r.height));root.style.left=`${prefs.x}px`;root.style.top=`${prefs.y}px`;}
function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(render);}
function drag(handle,resize=false){handle.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button'))return;e.preventDefault();e.stopPropagation();handle.setPointerCapture(e.pointerId);const start={px:e.clientX,py:e.clientY,...prefs};const move=ev=>{if(resize){prefs.scale=clamp(Math.round(start.scale+(ev.clientY-start.py)/3),50,200);}else{prefs.x=start.x+ev.clientX-start.px;prefs.y=start.y+ev.clientY-start.py;}fit();};const end=()=>{handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',end);handle.removeEventListener('pointercancel',end);save();};handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',end);handle.addEventListener('pointercancel',end);});}
function choose(next){token=next??null;schedule();}
function fallback(){return canvas.tokens?.controlled?.at(-1)??[...game.user.targets].at(-1)??null;}
async function edit(key,delta,threshold=null){if(busy)return;const actor=token?.actor;if(!canView(actor,game.user,levels()))return;busy=true;schedule();try{if(threshold)await applyThresholdDamage(actor,threshold,game.user,levels());else await changeResource(actor,key,isInverted(key)?-delta:delta,game.user,levels());}catch(e){console.error(ID,e);ui.notifications.error(t('error'));}finally{busy=false;schedule();}}
function renderThresholds(actor){
 const section=el('section','dch-thresholds');
 const toggle=el('button','dch-threshold-toggle');toggle.type='button';
 toggle.setAttribute('aria-expanded',String(prefs.thresholds!==false));
 const arrow=el('i',`fa-solid ${prefs.thresholds!==false?'fa-chevron-down':'fa-chevron-right'}`);arrow.setAttribute('aria-hidden','true');
 toggle.append(arrow,el('span','',t('thresholds')));
 toggle.addEventListener('click',()=>{prefs.thresholds=prefs.thresholds===false;save();schedule();});
 section.append(toggle);
 if(prefs.thresholds!==false){
  const values=readThresholds(actor);
  if(!values){section.append(el('small','',t('thresholdsUnavailable')));return section;}
  const group=el('div','dch-threshold-grid');
  const hp=displayResource(actor,'hitPoints');
  for(const item of values){
   const b=el('button',`dch-threshold dch-threshold-${item.key}`);b.type='button';
   b.append(el('span','',t(item.key)),el('b','',item.range));
   b.title=game.i18n.format('DCH.applyDamage',{severity:t(item.key),hp:item.damage});
   b.setAttribute('aria-label',b.title);
   b.disabled=!item.valid||!hp||hp.value<=0||busy||!canEdit(actor,game.user,levels());
   b.addEventListener('click',()=>edit('hitPoints',0,item.key));
   group.append(b);
  }
  section.append(group);
 }
 return section;
}
function render(){root?.remove();root=null;const actor=token?.actor;if(!token||(!game.user.isGM&&!token.visible)||!canView(actor,game.user,levels()))return;
 root=el('section',`dch-panel dch-${mode}`);root.setAttribute('aria-label',t('title'));document.body.append(root);
 const head=el('header','dch-head');root.append(head);drag(head);
 if(mode==='closed'){const launcher=button('fa-chevron-right',`${t('open')} — ${actor.name}`,()=>{mode='open';schedule();});launcher.classList.add('dch-launcher');const portrait=el('img','dch-launcher-portrait');portrait.src=actor.img||'icons/svg/mystery-man.svg';portrait.alt='';portrait.draggable=false;launcher.prepend(portrait);head.append(launcher);fit();return;}
 if(mode==='open')head.append(el('span','dch-title',t('title')));
 head.append(button(mode==='open'?'fa-chevron-left':'fa-chevron-right',t(mode==='open'?'collapse':'open'),()=>{mode=mode==='open'?'compact':'open';schedule();}),button('fa-xmark',t('close'),()=>{mode='closed';schedule();}));
 const profile=el('div','dch-profile');const img=el('img');img.src=actor.img||'icons/svg/mystery-man.svg';img.alt=actor.name;profile.append(img);if(mode==='open'){profile.append(el('strong','',actor.name));profile.append(el('small','',canEdit(actor,game.user,levels())?t('edit'):t('read')));}root.append(profile);
 if(mode==='open')root.append(renderThresholds(actor));
 for(const key of keys){const r=displayResource(actor,key);const line=el('div',`dch-resource dch-${key}`);const label=el('div','dch-label');const icon=el('i',`fa-solid ${icons[key]}`);icon.title=t(key);label.append(icon);if(mode==='open')label.append(el('span','',t(key)));label.append(el('b','',r?`${r.value}/${r.max}`:'—'));line.append(label);if(mode==='open'&&r){const track=el('div','dch-track');const editable=canEdit(actor,game.user,levels())&&!busy;const minus=button('fa-minus',t('minus'),()=>edit(key,-1));minus.disabled=!editable||r.value<=0;const plus=button('fa-plus',t('plus'),()=>edit(key,1));plus.disabled=!editable||r.value>=r.max;if(canEdit(actor,game.user,levels()))track.append(minus);const pips=el('div','dch-pips');for(let i=0;i<Math.min(r.max,60);i++)pips.append(el('span',i<r.value?'filled':''));track.append(pips);if(canEdit(actor,game.user,levels()))track.append(plus);line.append(track,el('small','',t(isAvailable(key)?'available':'marked')));}root.append(line);}
 if(mode==='open'){const footer=el('footer','dch-footer');const range=el('input');range.type='range';range.min='50';range.max='200';range.value=prefs.scale;range.title=t('scale');range.setAttribute('aria-label',t('scale'));const size=el('span','',`${prefs.scale}%`);range.addEventListener('input',()=>{prefs.scale=Number(range.value);size.textContent=`${prefs.scale}%`;fit();});range.addEventListener('change',save);footer.append(range,size,button('fa-rotate-left',t('reset'),()=>{prefs={...prefs,x:115,y:100,scale:100};save();schedule();}));root.append(footer);const grip=el('div','dch-grip','◢');grip.title=t('scale');root.append(grip);drag(grip,true);}fit();}
Hooks.once('init',()=>{game.settings.register(ID,'layout',{scope:'client',config:false,type:Object,default:{x:115,y:100,scale:100,thresholds:true}});game.settings.register(ID,'followTarget',{name:'DCH.followTarget',scope:'client',config:true,type:Boolean,default:true});});
Hooks.once('ready',()=>{if(game.system.id!=='daggerheart')return;prefs={...prefs,...game.settings.get(ID,'layout')};prefs.scale=clamp(Number(prefs.scale)||100,50,200);Hooks.on('controlToken',(obj,controlled)=>{if(controlled)choose(obj);else if(token===obj){token=fallback();schedule();}});Hooks.on('targetToken',(user,obj,targeted)=>{if(user.id!==game.user.id||!game.settings.get(ID,'followTarget'))return;if(targeted)choose(obj);else if(token===obj){token=fallback();schedule();}});for(const hook of ['updateActor','updateItem','createItem','deleteItem','updateActiveEffect','createActiveEffect','deleteActiveEffect','updateToken','updateUser'])Hooks.on(hook,schedule);Hooks.on('deleteToken',doc=>{if(token?.document?.id===doc.id)choose(null);});Hooks.on('canvasReady',()=>choose(null));Hooks.on('canvasTearDown',()=>choose(null));window.addEventListener('resize',fit);choose(fallback());});
