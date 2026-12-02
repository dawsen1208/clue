import {initMobileClear} from './mobile-clear.mjs?v=clear-2';
import {setupNarration} from './narration.mjs?v=locate-map';
import {setupFeedback} from './feedback.mjs?v=map-first-1';
import {progressKey,trailDraft,readDraft} from './progress.mjs?v=map-first-1';
import {setupExperience,refreshExperience,enhanceIndoor,mountFloorExplorer,focusGuide,setSheet,sheetLevel} from './experience.mjs?v=recommend-1';
import {journeyMarkup,journeyNext,journeySteps} from './visual-journey.mjs?v=room-sign';
import {places,sources,checked,buildings} from './data.mjs?v=pins-1';
import {sampleFacilities,facilityTypes,facilityGlyph,facilityOrder,facilitiesIn} from './facilities.mjs?v=fac-2';
import {findPlaces,floorName,distance,mapToGeo,geoToMap,inCampus} from './core.mjs';
import {withSampleDestinations,scenarioOrigin,walkMinutes,isDemo} from './concept.mjs?v=start-first';
import {decorateAbout,decorateScene,playEntrance,showCaseClosed} from './theme.mjs?v=opening-scope';
import {popularPlaces,isPopularContext} from './popular.mjs';
import {setupExplorer,refreshExplorer,showExplorerList,traceSelection,tweenMap,stopMapTween,animateMapStage} from './explorer.mjs?v=recommend-1';
import {originPoints,initialGuideStage,walkingRoute,accessMatch,closestToilet} from './campus-routing.mjs?v=start-first';
import {locateRouteMap,levelsFor} from './map-first.mjs?v=locate-map';
import {buildingPhotos} from './building-photos.mjs?v=20261124-2';
import {guestAccount,saveGuest} from './guest-account.mjs';
import {setupProactive} from './proactive.mjs?v=5';
let proactive=null;
const en=document.documentElement.lang==='en',t=(zh,eng)=>en?eng:zh,$=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),name=p=>en?p.name:p.zh;
const paths={search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',room:'<path d="M5 21V3h14v18M3 21h18M9 7h6m-6 4h6m0 5h.1"/>',toilet:'<circle cx="8" cy="4" r="1.5"/><circle cx="17" cy="4" r="1.5"/><path d="M5 9h6l1 6H4l1-6Zm1 6v6m4-6v6m5-12h4v7h-4V9Zm1 7v5m2-5v5"/>',pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',bookmark:'<path d="M6 3h12v19l-6-4-6 4V3Z"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',check:'<path d="m5 12 5 5L20 6"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',locate:'<circle cx="12" cy="12" r="6"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/>',bell:'<path d="M6 9a6 6 0 0 1 12 0v6l2 3H4l2-3V9Zm4 12h4"/>',steps:'<path d="M3 20h5v-5h5v-5h5V5h4"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-11v1"/>'};
const icon=i=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[i]||paths.pin}</svg>`;
const browserStorage=(()=>{try{return window.localStorage;}catch{return null;}})();
const guest=guestAccount(browserStorage);
let saved=[...guest.saved];
saveGuest(browserStorage,guest);
let initialMode='concept';try{initialMode=sessionStorage.getItem('clue:mode')==='evidence'?'evidence':'concept';}catch{}
// Start point: only remembered on this device, so a fresh device always opens on Step 1.
const originKey='clue:origin';
function savedOrigin(){try{const o=JSON.parse(localStorage.getItem(originKey)||'null');if(!o)return null;return originPoints.find(p=>p.id===o.id)||(Number.isFinite(o.x)&&Number.isFinite(o.y)?o:null);}catch{return null;}}
const state={period:'7',mode:initialMode,query:'',category:'all',accessible:false,neutral:false,origin:savedOrigin(),selected:null,guide:null,stage:0,view:'find',pick:false,reminders:true,muted:false,timer:null,snooze:null,stepFree:false,stepCollapsed:false,building:null,pendingPlace:null,startStage:0,recommended:false};
const demoDirectory=[...withSampleDestinations(places,originPoints),...sampleFacilities()];
const demo=()=>isDemo(state.mode),directory=()=>demo()?demoDirectory:places,bOf=p=>originPoints.find(b=>b.id===p.building),floor=p=>floorName(p.floor,en)+(p.scenario&&!p.sample&&p.originalFloor==null&&p.floor!=null?t('（假设）',' (assumed)'):''),byId=id=>directory().find(p=>p.id===id),metres=p=>state.origin?distance(state.origin,bOf(p)):null;
document.title=t('Clue · 校园里的每一处','Clue · Find your place');
$('#app').innerHTML=`<header class="topbar"><a class="brand" href="#/find"><img src="assets/mark.svg" alt=""><span>Clue<span class="red-dot">.</span><small>THE CAMPUS CASEBOOK</small></span></a><nav aria-label="${t('主导航','Main navigation')}"><a data-nav="find" href="#/find">${t('线索板','The board')}</a><a data-nav="saved" href="#/saved">${t('我的收藏','Saved clues')}</a><a data-nav="about" href="#/about">${t('原型说明','Prototype notes')}</a></nav><div class="header-actions"><button id="scopeButton" class="mode-chip">${icon('info')}<span id="modeLabel">${t('设计演示','DESIGN DEMO')}</span></button><a class="language" href="${en?'zh.html':'en.html'}">${en?'中文':'EN'} ↗</a></div></header><div class="campus-strip"><span>UNIVERSITY OF BIRMINGHAM</span><span>EDGBASTON / FIELD NOTES № 01</span><span class="strip-date">${t('每个小地点，都值得被找到。','Every little place is worth finding.')}</span></div><main id="main"><div id="boardPage"><section class="hero"><div class="hero-copy"><p class="eyebrow"><span class="tiny-cross">✳</span> A LITTLE CURIOSITY GOES A LONG WAY</p><h1>${t('循着线索，<br><em>找到去处。</em>','Follow the clue.<br><em>Find your place.</em>')}</h1><p class="hero-intro">${t('那间教室在哪层？最近的厕所在哪儿？<br>翻开校园的线索，一次找到一个小地点。','The room, the right floor, the nearest loo.<br>Unfold the campus, one little place at a time.')}</p></div><div class="hero-note pinned"><span class="note-number">01</span><p class="handwritten">${t('今天，要找哪里？','What are we looking for?')}</p><span class="note-label">ROOMS · FLOORS · LITTLE NECESSITIES</span><div class="note-rule"></div><span class="note-foot">${t('从大地图，到小地点。','From the big map to the little details.')}</span></div><div class="hero-stamp" aria-hidden="true">CAMPUS<br><b>EXPLORER</b><br>EST. 2026</div></section><div class="case-workspace"><aside class="case-file paper" aria-label="${t('地点搜索与档案','Place search and case file')}"><div class="folder-label">${t('地点档案','THE CASE FILE')}</div><div id="searchPane"><div class="file-title"><span class="eyebrow">${t('从一条线索开始','START WITH A CLUE')}</span><span class="file-star">✳</span></div><form id="searchForm" class="search-box" role="search"><label class="sr-only" for="search">${t('搜索教室、房间号码或建筑','Search rooms, room codes or buildings')}</label>${icon('search')}<input id="search" type="search" autocomplete="off" placeholder="${t('教室号、建筑、厕所…','Room number, building or toilet…')}"><button type="submit" aria-label="${t('搜索','Search')}">${icon('arrow')}</button></form><div class="categories" aria-label="${t('地点类型','Place type')}"><button data-category="all">${t('全部地点','All places')}</button><button data-category="room">${icon('room')}${t('找教室','Rooms')}</button><button data-category="toilet">${icon('toilet')}${t('找厕所','Toilets')}</button></div><div id="filters" class="filters" hidden><label><input id="accessible" type="checkbox">${t('无障碍设施','Adapted facilities')}</label><label><input id="neutral" type="checkbox">${t('性别中立','Gender-neutral')}</label></div><div class="origin-row"><span>${icon('locate')}<span id="originLabel"></span></span><button id="changeOrigin" class="text-button">${t('更换','Change')}</button></div><div class="list-heading"><h2 id="listTitle"></h2><span id="resultCount"></span></div><div id="results" class="results"></div><p id="resultNote" class="small directory-note"></p></div><div id="detailPane" hidden></div><div id="guidePane" hidden></div></aside><section class="evidence-board" aria-label="${t('校园线索地图','Campus clue map')}"><div class="board-topline"><span><span class="red-pin"></span>${t('校园线索地图','THE CAMPUS BOARD')}</span><div class="map-tabs"><button id="outdoorTab" class="active">${t('校园地图','Campus')}</button><button id="indoorTab">${t('推荐','Recommend')}</button></div><span class="map-demo-tag" id="mapModeTag">${t('情境演示','SCENARIO')}</span></div><div id="outdoorMap" class="map-stage"><div class="map-paper"><svg id="campusMap" viewBox="786 47 946 1037" role="group" aria-label="${t('可拖动缩放的学校地图','Pannable and zoomable campus map')}"><defs><clipPath id="campusArtworkCrop"><rect x="786" y="47" width="946" height="1037"/></clipPath></defs><image href="assets/campus-map.webp" x="0" y="0" width="1786" height="1263" clip-path="url(#campusArtworkCrop)"/><g id="mapConnection"></g><g id="markers"></g><g id="facilityBadges"></g><g id="originMarker"></g></svg><div id="mapPopup" class="map-popup" role="dialog" aria-modal="false" aria-labelledby="mapPopupTitle" hidden></div><div class="fac-legend" id="facLegend" aria-label="${t('地图图例','Map key')}"></div><div class="map-compass" aria-hidden="true">N<br>↑</div><div class="map-controls"><button id="zoomIn" aria-label="${t('放大地图','Zoom in')}">＋</button><button id="zoomOut" aria-label="${t('缩小地图','Zoom out')}">−</button><button id="resetMap" aria-label="${t('重置地图','Reset map')}">⌖</button></div><div id="mapHint" class="map-hint" hidden></div></div><div class="map-memo paper"><span class="memo-pin"></span><span class="memo-heading">${t('线索备忘','FIELD NOTE')}</span><p id="mapMemo">${t('点击图钉，<br>展开那栋楼的故事。','Pick a pin.<br>Open a little possibility.')}</p><span class="memo-arrow" aria-hidden="true">↗</span></div><div class="board-thread" aria-hidden="true"></div><div class="map-credit">${t('提供的 Edgbaston Campus Map · 图钉对应建筑','Supplied Edgbaston Campus Map · pins represent buildings')}</div></div><div id="indoorMap" class="indoor-stage" hidden></div><div class="board-bottom"><div class="board-legend"><span class="legend-dot"></span>${t('建筑','Building')}<span class="legend-dot blue"></span>${t('演示起点','Scenario origin')}<span class="legend-thread"></span><span id="threadLegend">${t('线索关联（非真实路线）','Clue connection (not a real route)')}</span></div><button id="pickOrigin" class="text-button">${icon('pin')}${t('地图选起点','Set a map origin')}</button></div><div class="board-caption"><span class="caption-no">FIG. 01</span><p>${t('把“到了这栋楼”，变成“找到了这个地方”。','Turn “I found the building” into “I found the place.”')}</p><button id="exampleRoom" class="round-button" aria-label="${t('打开 148 室档案','Open the Room 148 case file')}">${icon('arrow')}</button></div></section></div></div><section id="aboutPage" class="about-page" hidden></section></main><footer><span>Clue<span class="red-dot">.</span> ${t('留一点好奇，少一点绕路。','A little curiosity. A little less wandering.')}</span><button id="footerScope" class="text-button">${t('真实能力与设计假设','Reality & design assumptions')}</button><span>AN UNOFFICIAL STUDENT DESIGN PROTOTYPE</span></footer><button id="mobileMapToggle" class="mobile-map-toggle">${icon('pin')}${t('打开地图','Open map')}</button><div id="toast" class="toast" role="status" hidden></div><aside id="arrivalPrompt" class="arrival-prompt paper" aria-live="polite" hidden></aside><dialog id="scopeDialog" aria-labelledby="scopeTitle"><button class="dialog-close" data-close="scopeDialog" aria-label="${t('关闭','Close')}">${icon('close')}</button><p class="eyebrow">BEFORE WE OPEN THE CASE</p><h2 id="scopeTitle">${t('先说清楚，<em>再一起想象。</em>','A little clarity.<br><em>Then a little imagination.</em>')}</h2><p class="dialog-intro">${t('这是以用户体验为重点的交互设计原型。可以在假设技术完善的前提下，体验完整的找路流程。','This interactive prototype focuses on the user experience. Explore the full journey on the assumption that the supporting technology exists.')}</p><div class="scope-grid"><article><span>01 / REAL</span><h3>${t('当前真实实现','What actually works')}</h3><p>${t('搜索与筛选、学校地图、收藏、页面跳转、前端交互，以及链接的少量公开地点资料。','Search, filters, the campus map, bookmarks, page transitions, frontend interactions and a small sourced directory.')}</p></article><article><span>02 / ASSUMED</span><h3>${t('为了设计而假设','What the concept assumes')}</h3><p>${t('完整的房间与楼层数据库、室内定位、可通行路线、设施开放状态与及时的位置事件。','A complete room/floor database, indoor positioning, accessible paths, facility status and timely location events.')}</p></article><article><span>03 / SIMULATED</span><h3>${t('演示，不是真实导航','A demo, not live navigation')}</h3><p>${t('部分楼层、开放状态、热度榜、预计用时、红线路径和室内图为情境数据。地图建筑上的咖啡厅、打印、自习、电梯图标及示例厕所均为模拟数据。没有真实定位、后台服务或消息发送，请勿据此实际找路。','Some floors, availability, popularity rankings, times, red paths and indoor plans are fictional scenarios. The café, printing, study and lift icons on buildings, and sample toilets, are simulated data. No live location, backend or message delivery; do not use them for real navigation.')}</p></article></div><div class="mode-choice"><label><input type="radio" name="mode" value="concept" checked><span><strong>${t('体验完整设计','Explore the full concept')}</strong><small>${t('默认 · 假设后端完善，持续显示演示标识','Default · assumed backend, persistent demo label')}</small></span></label><label><input type="radio" name="mode" value="evidence"><span><strong>${t('只查看已有资料','Inspect sourced information')}</strong><small>${t('不补充假设楼层，不显示演示路线','No invented floors or scenario routes')}</small></span></label></div><button id="acceptScope" class="primary full">${t('应用显示模式','Apply view mode')}${icon('arrow')}</button></dialog><dialog id="originDialog" aria-labelledby="originTitle"><button class="dialog-close" data-close="originDialog" aria-label="${t('关闭','Close')}">${icon('close')}</button><p class="eyebrow">SET THE SCENE</p><h2 id="originTitle">${t('选择出发点','Choose your starting point')}</h2><p>${t('选择地图上的建筑、车站或校门。不会读取设备位置。','Choose a building, station or gate. Device location is not read.')}</p><label class="field">${t('参考地点','Reference location')}<select id="originSelect"><option value="green">Green Heart</option>${originPoints.map(b=>`<option value="${b.id}">${esc(name(b))}</option>`).join('')}</select></label><button id="setOrigin" class="primary full">${t('从这里开始','Start from here')}${icon('arrow')}</button></dialog><dialog id="feedbackDialog" aria-labelledby="feedbackTitle"></dialog>`;
const allowed=p=>!state.stepFree||(demo()&&accessMatch(p,state.origin));
const matched=p=>allowed(p)&&(!state.accessible||p.accessible===true);
const mapRow=(id)=>originPoints.find(p=>p.id===id);
const routePoint=o=>o&&(Number.isFinite(o.x)?o:{...o,...geoToMap(o)});
const demoRoute=p=>demo()&&p&&allowed(p)?walkingRoute(routePoint(state.origin),bOf(p),state.stepFree):null;
function updateMapRoute(){
 const p=state.guide||state.selected;
 const path=demoRoute(p);
 const b=p&&bOf(p);
 $('#mapConnection').innerHTML=path?.points.length>1&&(!!state.guide&&state.stage<2||!state.guide)?`<polyline class="clue-path" points="${path.points.map(o=>o.x+','+o.y).join(' ')}"/><circle class="destination-ring" cx="${b.x}" cy="${b.y}" r="19"/>`:'';
}
function accessSummary(p){
 const yes=demo()&&state.stepFree&&accessMatch(p,state.origin);
 return `<div class="access-summary"><span>${yes?t('台阶：演示路线不经过台阶','Steps: none in the demo route'):t('有无台阶：待核实','Steps: unverified')}</span><span>${yes?(p.floor==='G'?t('电梯：演示中同层，无需搭乘','Lift: not needed on this demo level'):t('电梯：演示中可达目标楼层','Lift: serves the target floor in this demo')):t('电梯能否到目标层：待核实','Lift to destination floor: unverified')}</span>${yes?`<small>${t('演示筛选 · 实地通行待核实','Demo filter · real accessibility unverified')}</small>`:''}</div>`;
}
function routeOptions(p){
 if(!demo()||!state.origin)return accessSummary(p);
 const blocked=!allowed(p);
 return `<div class="detail-route-origin"><span>${t('出发点','Start')}: <strong>${esc(name(state.origin))}</strong></span><button type="button" id="changeDetailOrigin" class="text-button">${t('更换起点','Change start')}</button></div>
 <fieldset class="detail-route-options" aria-describedby="detailRouteStatus">
  <legend>${t('路线选项','Route options')}</legend>
  <label><input type="radio" name="detailRoute" value="standard" ${state.stepFree?'':'checked'}>${t('普通路线','Standard route')}</label>
  <label><input type="radio" name="detailRoute" value="step-free" ${state.stepFree?'checked':''}>${t('无台阶路线（演示）','Step-free route (demo)')}</label>
 </fieldset>
 <div id="detailRouteStatus">${blocked?`<p class="route-unavailable">${t('这组起点和目的地暂无无台阶演示路线。可更换起点或目的地，或切回普通路线。','No step-free demo route for this start and destination. Change the start or destination, or switch to the standard route.')}</p>`:''}${accessSummary(p)}</div>`;
}
function startJourney(p){
 if(!state.origin){state.pendingPlace=p.id;openOrigin();return;}
 if(!allowed(p)){toast(t('此起点没有符合条件的演示无台阶路线。','No matching step-free demo route from this origin.'));return;}
 state.guide=p;state.stage=initialGuideStage(state.origin,p,demo());state.startStage=state.stage;
 state.muted=false;state.recovery=false;state.pendingPlace=null;proactive?.reset();
 location.hash='/guide/'+p.id;render();switchMap(demo()?state.stage>=3:state.stage>0);setSheet(1);requestAnimationFrame(()=>focusDestination(bOf(p)));
}
function openOrigin(){
 if(state.pick)setMapOriginPicking(false);
 $('#originSelect').value=originPoints.some(o=>o.id===state.origin?.id)?state.origin.id:'';
 $('#originStepFree').checked=state.stepFree;
 $('#originDialog').showModal();
}
function chooseOrigin(origin){
 if(!origin)return;
 state.origin=origin;state.pick=false;try{localStorage.setItem(originKey,JSON.stringify(origin));}catch{}
 if(state.guide){
  const p=state.guide;
  if(!allowed(p)){clearProgress();stopTimers();$('#arrivalPrompt').hidden=true;state.guide=null;state.selected=null;state.view='find';location.hash='/find';render();switchMap(false);return;}
  state.stage=initialGuideStage(state.origin,p,demo());state.startStage=state.stage;
  toast(t('起点已更换为 ','Start changed to ')+name(origin)+t('，路线已重新规划。','. Directions restart from there.'));
 }
 const pending=state.pendingPlace;state.pendingPlace=null;
 if(pending){const p=byId(pending);if(p&&allowed(p)){openPlace(p.id);return;}toast(t('此起点没有符合条件的演示无台阶路线。','No matching step-free demo route from this origin.'));}
 render();if(state.guide)switchMap(demo()?state.stage>=3:state.stage>0);
 const target=state.guide||state.selected;if(target)requestAnimationFrame(()=>focusDestination(bOf(target)));
}
function nearestToilet(){
 if(!state.origin){openOrigin();return;}
 const needsAccess=state.accessible||state.stepFree;
 const eligible=directory().filter(matched);
 const nearest=needsAccess&&!demo()?null:closestToilet(eligible,routePoint(state.origin),{stepFree:needsAccess,adapted:needsAccess});
 if(!nearest){toast(t('当前范围没有符合条件的厕所。请检查起点与筛选条件。','No matching toilet in this directory. Check your origin and filters.'));return;}
 if(needsAccess){state.stepFree=true;state.accessible=true;}
 openPlace(nearest.id);
}
const sitePhoto=({id,name:label,zh})=>{
 const photos=buildingPhotos[id];
 if(!photos)return `<figure class="building-photo"><div class="photo-missing">${icon('building')}<div><strong>${esc(en?label:zh)}</strong><small>${t('待补实拍入口照片','Entrance photo pending')}</small></div></div><figcaption><a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(label+' University of Birmingham')}" target="_blank" rel="noopener noreferrer">${t('在 Google Maps 查看建筑 ↗','View building in Google Maps ↗')}</a></figcaption></figure>`;
 const first=photos[0],alt=(en?label:zh)+' · '+(en?first.en:first.zh);
 return `<figure class="building-photo photo-gallery" data-building-photos="${esc(id)}"><div class="photo-stage" aria-busy="true"><img src="assets/buildings/${esc(first.filename)}" alt="${esc(alt)}" decoding="async"><p class="photo-status" role="status" hidden></p></div><figcaption><span class="photo-label">${t('建筑实景','Building photograph')}</span><span class="photo-caption" aria-live="polite">${esc(en?first.en:first.zh)}</span>${photos.length>1?`<div class="photo-angles" role="group" aria-label="${t('照片角度','Photo views')}">${photos.map((p,i)=>`<button type="button" data-photo-view="${i}" aria-label="${esc(en?p.en:p.zh)}" aria-pressed="${i===0}">${t('角度','View')} ${i+1}</button>`).join('')}</div>`:''}</figcaption></figure>`;
};
function setupBuildingPhotos(root){
 for(const gallery of root.querySelectorAll('[data-building-photos]')){
  const building=mapRow(gallery.dataset.buildingPhotos),photos=buildingPhotos[building.id];
  const image=gallery.querySelector('img'),stage=gallery.querySelector('.photo-stage'),status=gallery.querySelector('.photo-status');
  const ready=()=>{stage.setAttribute('aria-busy','false');status.hidden=true;};
  const failed=()=>{stage.setAttribute('aria-busy','false');status.hidden=false;status.textContent=t('照片暂不可用。','Photograph unavailable.');};
  image.addEventListener('load',ready);image.addEventListener('error',failed);
  if(image.complete){if(image.naturalWidth)ready();else failed();}
  gallery.querySelectorAll('[data-photo-view]').forEach(button=>button.onclick=()=>{
   const photo=photos[Number(button.dataset.photoView)];
   if(button.getAttribute('aria-pressed')==='true')return;
   gallery.querySelectorAll('[data-photo-view]').forEach(other=>other.setAttribute('aria-pressed',String(other===button)));
   gallery.querySelector('.photo-caption').textContent=en?photo.en:photo.zh;
   image.alt=name(building)+' · '+(en?photo.en:photo.zh);
   stage.setAttribute('aria-busy','true');status.hidden=true;image.src='assets/buildings/'+photo.filename;
  });
 }
}
function syncControls(){
 const route=$('.route-origin-row');
 if(route){
  route.classList.toggle('start-needed',!state.origin);
  const rec=state.recommended&&!document.body.classList.contains('map-overview');
  $('#outdoorTab').classList.toggle('active',!rec);$('#indoorTab').classList.toggle('active',rec);
  $('#outdoorTab').setAttribute('aria-pressed',String(!rec));$('#indoorTab').setAttribute('aria-pressed',String(rec));
  document.body.classList.toggle('rec-mode',rec);
  const folded=Boolean(state.stepCollapsed)&&!state.pick;
  route.classList.toggle('is-collapsed',folded);
  $('#routeStepToggle').setAttribute('aria-expanded',String(!folded));
  $('#routeStepToggle').setAttribute('aria-label',folded?t('展开步骤','Expand step'):t('收起步骤','Collapse step'));
  $('#boardPage').classList.toggle('start-needed',!state.origin&&state.view==='find'&&!state.selected&&!state.guide);
  const chosen=state.guide||state.selected;
  $('#routeStartStep').textContent=chosen?(state.guide?t('第 3 步 · 跟着线索走：','Step 3 · Follow the clues: '):t('第 3 步 · 确认目的地：','Step 3 · Check your destination: '))+name(chosen):state.origin?t('第 2 步 · 选目的地','Step 2 · Choose a destination'):t('第 1 步 · 先选出发点','Step 1 · Choose your starting point');
  $('#routeStepNumber').textContent=chosen?'03':state.origin?'02':'01';
  $('#routeOriginButton').textContent=t('从名单选','Choose from list');
  $('#routeMapOriginButton').textContent=state.pick?t('取消选点','Cancel map selection'):state.origin?t('在地图上更换','Change on map'):t('在地图上选起点','Choose start on map');
  $('#routeMapOriginButton').setAttribute('aria-pressed',String(state.pick));
  $('#routeDestinationTools').hidden=!state.origin;
  $('#nearestAdapted').checked=state.accessible||state.stepFree;
  $('#nearestAdapted').disabled=state.stepFree;
  $('#routeOriginStatus').textContent=state.pick?t('现在点地图上的建筑、车站或校门，设为出发点。','Tap a building, station or gate to set it as your start.'):state.origin?t('起点：','Start: ')+name(state.origin):t('点地图上你所在的建筑、车站或校门。','Tap your building, station or gate on the map.');
  $('#routeDestinationHint').textContent=t('点地图上的建筑选地点，或直接找最近的厕所。','Tap a building to pick a place, or find the nearest toilet.');
 }
 const nav=$('[data-nav="find"]');
 if(nav){const rec=state.recommended&&!document.body.classList.contains('map-overview');
  nav.classList.toggle('nav-rec',rec);
  nav.innerHTML=`<span class="nav-icon-wrap"><svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${rec?'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>':'<path d="M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>'}</svg><i class="nav-swap-badge" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 5.5h9l-2.5-2.5M13 10.5H4l2.5 2.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></i></span><span>${rec?t('推荐','Recommend'):t('地图','Map')}</span><small class="nav-swap" aria-hidden="true">⇄ ${rec?t('地图','Map'):t('推荐','Recommend')}</small>`;
  nav.setAttribute('aria-label',rec?t('推荐（点击切换到地图）','Recommend (tap to switch to map)'):t('地图（点击切换到推荐）','Map (tap to switch to recommendations)'));}
}
function setMapOriginPicking(active){
 state.pick=active;
 if(active)$('#exploreMap').click();
 renderMap();
 syncControls();
}
function goOverview(){
 resetExplorer();$('#exploreMap').click();syncControls();
}
function showQuickFeedback(place){
 feedbackCenter.open({place:place.id,compose:true});
}
function toast(s){$('#toast').textContent=s;$('#toast').hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').hidden=true,5000);}

function loadProgress(){try{return readDraft(localStorage.getItem(progressKey),demoDirectory.map(p=>p.id));}catch{return null;}}
function saveProgress(){const draft=trailDraft(state);if(draft)try{localStorage.setItem(progressKey,JSON.stringify(draft));}catch{} }
function clearProgress(){try{localStorage.removeItem(progressKey);}catch{} }
function applyProgress(draft){state.mode=draft.mode;state.stage=draft.stage;state.stepFree=!!draft.stepFree;state.reminders=!!draft.reminders;state.muted=!!draft.muted;state.recovery=!!draft.recovery;if(draft.origin)state.origin=draft.origin;state.startStage=initialGuideStage(state.origin,byId(draft.placeId),demo());state.selected=byId(draft.placeId);state.guide=state.selected;}
function refreshReview(){const draft=loadProgress(),p=draft&&demoDirectory.find(p=>p.id===draft.placeId);refreshExperience({en,draft:p?{...draft,name:p.name,zh:p.zh}:null,place:state.selected,guide:state.guide,stage:state.stage});voiceGuide.sync(state.guide&&demo()?{p:state.guide,b:bOf(state.guide),stage:state.stage,en,origin:state.origin||scenarioOrigin,floor:floor(state.guide),stepFree:state.stepFree,recovery:!!state.recovery,reminders:state.reminders,muted:state.muted,estimate:distanceText(state.guide)}:null);if(state.guide){let status=$('#autosaveStatus');if(!status){status=document.createElement('small');status.id='autosaveStatus';status.className='autosave-status';$('#guidePane .detail-toolbar').after(status);}status.textContent=loadProgress()?t('✓ 进度已保存于此浏览器','✓ Progress saved in this browser'):t('本浏览器无法保存进度','Progress storage unavailable in this browser');}}
function refreshGuideOnly(){renderGuide();saveProgress();refreshReview();updateMapRoute();const inside=demo()?state.stage>=3:state.stage>0,wasInside=!$('#indoorMap').hidden;if(inside!==wasInside)switchMap(inside);else if(inside)renderIndoor();refreshExplorer({en,view:state.view,place:state.selected,guide:state.guide,stage:state.stage,period:state.period,popular:false,query:state.query,category:state.category});$('.ribbon-path strong').textContent=journeySteps[state.stage][en?1:0];focusGuide();}

function persistSaved(){guest.saved=[...saved];const stored=saveGuest(browserStorage,guest);if(!stored)toast(t('收藏仅保留于当前页面。','Bookmarks will last for this page only.'));return stored;}
function removeSaved(id){const position=saved.indexOf(id);if(position<0)return;saved=saved.filter(value=>value!==id);const stored=persistSaved();render();const next=$('[data-remove-saved]')||$('#listTitle');if(next){if(next.id==='listTitle')next.tabIndex=-1;next.focus({preventScroll:true});}toast(stored?t('已删除收藏。','Saved clue removed.'):t('已从当前页面删除；浏览器无法保存此更改。','Removed for this page; browser storage is unavailable.'));clearTimeout(toast.timer);const undo=document.createElement('button');undo.className='undo-save';undo.textContent=t('撤销','Undo');undo.onclick=()=>{if(!saved.includes(id))saved.splice(Math.min(position,saved.length),0,id);const restored=persistSaved();render();toast(restored?t('已恢复收藏。','Saved clue restored.'):t('已在当前页面恢复。','Restored for this page.'));$('[data-remove-saved="'+id+'"]')?.focus({preventScroll:true});};$('#toast').append(undo);toast.timer=setTimeout(()=>{$('#toast').hidden=true;},12000);}
function list(){return state.view==='saved'?findPlaces(directory(),originPoints,{saved}):findPlaces(directory().filter(matched),originPoints,state);}
function distanceText(p){const d=metres(p);return d===null?'':demo()?t('约 ','~')+walkMinutes(d,p.floor)+t(' 分钟',' min'):t('约 ','~')+Math.round(d/10)*10+' m';}
const label=p=>p.scenario?t('情境楼层','SCENARIO FLOOR'):p.source?t('有公开来源','SOURCE LINKED'):t('待核实','UNCONFIRMED');
function renderList(){const popular=state.recommended&&isPopularContext(state),result=popular?popularPlaces(directory().filter(matched),state.period):list();$('#listTitle').textContent=popular?t('热门线索 · Top 10','Trending clues · Top 10'):state.view==='saved'?t('收好的线索','Clues worth keeping'):state.query.trim()?t('匹配的地点线索','Matching place clues'):state.category==='toilet'?t('附近的厕所','Toilets nearby'):state.category==='room'?t('教室线索','Room clues'):t('地点目录','Place directory');$('#resultCount').textContent=popular?String(result.length)+' '+t('条线索','CLUES'):String(result.length).padStart(2,'0');$('#resultNote').textContent=popular?(state.period==='30'?t('近30天','Last 30 days'):t('近7天','Last 7 days'))+' · '+t('情境热度榜，非真实同学的查询统计；不收集搜索记录。','Illustrative ranking, not actual student search statistics. Queries are not collected.'):state.view==='saved'?t('收藏保存在此浏览器，无需登录。','Saved in this browser. No sign-in needed.'):demo()?t('情境目录 · 用时与状态用于设计演示。','Scenario directory · times and status illustrate the design.'):t('试用目录；距离为到建筑的近似直线距离。','Pilot directory; approximate straight-line distances to buildings.');$('#results').innerHTML=result.length?result.map((p,i)=>(state.view==='saved'?'<div class="saved-clue-row">':'')+'<button class="clue-card" data-place="'+p.id+'"><span class="clue-index">'+String(p.rank||i+1).padStart(2,'0')+'</span><span class="clue-copy"><small>'+esc(p.building+' / '+name(bOf(p)))+'</small><strong>'+esc(name(p))+'</strong><span class="card-meta"><span>'+esc(floor(p))+'</span><span>'+esc(distanceText(p))+(demo()?' · '+t('演示','demo'):'')+'</span></span>'+(popular?'<span class="heat-count">'+icon('search')+p.lookupCount+' '+t('次寻找 · 演示','lookups · demo')+'</span>':'')+'</span><span class="card-icon">'+icon(p.type)+'</span></button>'+(state.view==='saved'?'<button class="remove-saved" data-remove-saved="'+p.id+'" aria-label="'+esc(t('删除收藏：','Remove saved clue: ')+name(p))+'">'+icon('close')+'<span>'+t('删除','Delete')+'</span></button></div>':'')).join(''):'<div class="empty"><span class="handwritten">'+t('线索暂未出现…','No clues here. Yet.')+'</span><p>'+t('换个关键词，或回到全部热门线索。','Try another keyword or return to the full collection.')+'</p><button id="clearSearch" class="outline">'+t('回到热门线索','Back to trending clues')+'</button></div>';$('#results').querySelectorAll('[data-place]').forEach(el=>el.onclick=()=>openPlace(el.dataset.place));$('#results').querySelectorAll('[data-remove-saved]').forEach(el=>el.onclick=()=>removeSaved(el.dataset.removeSaved));$('#clearSearch')?.addEventListener('click',resetExplorer);}
function render(){const p=state.selected,g=state.guide;$('#boardPage').classList.toggle('has-case',!!p||!!g);$('#searchPane').hidden=!!p||!!g;$('#detailPane').hidden=!p||!!g;$('#guidePane').hidden=!g;$('#filters').hidden=state.category!=='toilet';$('#originLabel').textContent=(state.origin?name(state.origin):t('未设置起点','No origin'))+(demo()?t(' · 演示起点',' · scenario origin'):t(' · 参考点',' · reference'));$('#modeLabel').textContent=demo()?t('设计演示','DESIGN DEMO'):t('资料查看','SOURCE VIEW');$('#mapModeTag').textContent=demo()?t('情境演示','SCENARIO'):t('建筑点位','BUILDING POINTS');$('#threadLegend').textContent=demo()?t('线索关联／演示路线','Clue connection / scenario path'):t('仅显示建筑位置','Building positions only');document.querySelectorAll('[data-category]').forEach(el=>{const active=el.dataset.category===state.category;el.classList.toggle('active',active);el.setAttribute('aria-pressed',active);});document.querySelectorAll('[data-nav]').forEach(a=>a.setAttribute('aria-current',a.dataset.nav===state.view?'page':'false'));if(!p&&!g)renderList();if(p&&!g)renderDetail();if(g)renderGuide();if(state.building&&!p&&!g)renderBuildingPreview();renderMap();decorateScene({view:state.view,place:state.guide||state.selected,stage:state.guide?(demo()?Math.max(0,Math.min(2,state.stage-1)):state.stage):-1,saved,places:directory(),buildings:originPoints,mode:state.mode,en,onExplore:()=>{state.query='';state.category='all';state.accessible=false;state.neutral=false;state.selected=null;state.view='find';$('#search').value='';$('#accessible').checked=false;$('#neutral').checked=false;location.hash='/find';render();},onSave:id=>{if(!saved.includes(id))saved.push(id);persistSaved();render();}});if(demo()&&state.guide){$('.ribbon-path strong').textContent=journeySteps[state.stage][en?1:0];$('.ribbon-stamp').textContent=state.stage===4?t('最后核对','FINAL CHECK'):t('线索追踪中','FOLLOWING CLUES');}refreshExplorer({en,view:state.view,place:state.selected,guide:state.guide,stage:state.stage,period:state.period,popular:state.recommended&&isPopularContext(state),query:state.query,category:state.category});saveProgress();refreshReview();syncControls();}
function saveButton(p){return `<button id="savePlace" class="save-button ${saved.includes(p.id)?'saved':''}" aria-pressed="${saved.includes(p.id)}" aria-label="${saved.includes(p.id)?t('取消收藏','Unsave place'):t('收藏地点','Save place')}">${icon('bookmark')}${saved.includes(p.id)?t('已收藏','Saved'):t('收藏','Save')}</button>`;}
function sourceInfo(p){if(p.sample)return '<p class="sample-place-note">'+esc(p.note[en?1:0])+'</p>';const original=places.find(x=>x.id===p.id)||p;return `<details class="source-details"><summary>${t('查看真实资料与演示假设','Real sources & scenario assumptions')}</summary><p>${demo()?t('当前为设计演示。部分楼层、设施状态、路径与耗时采用假设数据，不用于真实找路。','This is a design demonstration. Some floors, availability, paths and times are assumed, not real navigation.'):t('当前为资料查看模式，不补充未知楼层。','Source view does not fill in unknown floors.')}</p><p>${t('原始目录楼层：','Original directory floor: ')}${esc(floorName(original.floor,en))}</p>${original.source?`<a href="${sources[original.source].url}" target="_blank" rel="noopener">${sources[original.source].name} ↗</a><p>${t('查阅日期','Consulted')} ${checked} · ${t('公开来源不等于现场复核。','A public source is not a field check.')}</p>`:`<p>${t('原始房间标签来自前期原型，尚需核验。','The original room label comes from the previous prototype and needs verification.')}</p>`}</details>`;}
function renderDetail(){
 const p=state.selected,b=bOf(p);
 $('#detailPane').innerHTML=`<div class="detail-toolbar"><button id="backToList" class="text-button">← ${t('返回线索','Back to clues')}</button>${saveButton(p)}</div><h2 class="place-title">${esc(name(p))}</h2><p class="building-line">${esc(b.id+' · '+name(b))} · ${esc(floor(p))}</p>${routeOptions(p)}<button id="startGuide" class="primary full" ${!state.origin||allowed(p)?'':'disabled aria-describedby="detailRouteStatus"'}>${state.origin?t('开始导航','Start directions'):t('先选起点','Choose starting point')} ${icon('arrow')}</button><div id="buildingPreview"></div>${demo()?`<details class="route-extra"><summary>${t('提醒与演示设置','Prompt and demo settings')}</summary><label><input id="reminderChoice" type="checkbox" ${state.reminders?'checked':''}> ${t('到楼提醒（演示）','Approach prompt (demo)')}</label></details>`:''}${sourceInfo(p)}`;
 $('#backToList').onclick=()=>{const building=state.building;state.selected=null;if(building&&state.origin){showBuilding(building);return;}resetExplorer();};
 $('#savePlace').onclick=()=>{if(saved.includes(p.id)){removeSaved(p.id);return;}saved.push(p.id);persistSaved();render();};
 $('#reminderChoice')?.addEventListener('change',e=>state.reminders=e.target.checked);
 $('#startGuide').onclick=()=>startJourney(p);
 $('#changeDetailOrigin')?.addEventListener('click',openOrigin);
 $('#detailPane').querySelectorAll('input[name="detailRoute"]').forEach(input=>{
  input.onchange=()=>{
   state.stepFree=input.value==='step-free';
   render();
   $('#detailPane input[name="detailRoute"]:checked')?.focus({preventScroll:true});
  };
 });
 if(demo())fillBuildingPreview(b,p);
}
function fillBuildingPreview(building,p=null){
 const host=$(p?'#buildingPreview':'#buildingListPreview');
 if(!host)return;
 const records=directory().filter(place=>place.building===building.id&&matched(place));
 if(!records.length){host.textContent=t('这个建筑暂时没有符合筛选条件的地点。','No directory places in this building match the filters.');return;}
 host.innerHTML=`<div class="route-building-places">${records.map(r=>`<button type="button" data-building-place="${esc(r.id)}" ${p?.id===r.id?'aria-current="true"':''}><strong>${esc(name(r))}</strong><small>${r.type==='toilet'?t('厕所','Toilet'):t('教室','Room')} · ${esc(floor(r))}</small></button>`).join('')}</div>`;
 host.querySelectorAll('[data-building-place]').forEach(button=>button.onclick=()=>openPlace(button.dataset.buildingPlace,'map'));
}
function renderBuildingPreview(){
 const building=mapRow(state.building);
 if(!building)return;
 const list=$('#results');
 $('#listTitle').textContent=name(building);
 $('#resultCount').textContent='';
 $('#resultNote').textContent='';
 list.innerHTML=`<div class="detail-toolbar"><button id="backBuilding" class="text-button">← ${t('返回线索','Back to clues')}</button><button id="useBuildingOrigin" class="text-button">${t('设为起点','Use as start')}</button></div>${buildingPhotos[building.id]?sitePhoto(building):''}<div id="buildingListPreview"></div>`;
 setupBuildingPhotos(list);
 $('#backBuilding').onclick=goOverview;
 $('#useBuildingOrigin').onclick=()=>{chooseOrigin(building);goOverview();};
 fillBuildingPreview(building);
}
function stopTimers(){clearTimeout(state.timer);clearTimeout(state.snooze);state.timer=null;state.snooze=null;}
function queuePrompt(ms){clearTimeout(state.timer);state.timer=setTimeout(()=>{if(state.guide&&state.stage===1&&!state.muted&&demo()&&!proactive?.active())showPrompt();},ms);}
function showPrompt(){if(!state.guide||state.muted)return;const p=state.guide;$('#arrivalPrompt').hidden=false;$('#arrivalPrompt').innerHTML=`<div class="prompt-mark">${icon('bell')}</div><div><p class="eyebrow">${t('新线索 · 模拟位置事件','NEW CLUE · SIMULATED LOCATION EVENT')}</p><h2>${t('快到这栋楼了。','The building is just ahead.')}</h2><p>${esc(name(bOf(p)))} · ${t('接下来找','Next, find')} ${esc(floor(p))}</p><p class="small">${t('这是一条主动提醒的情境演示，没有读取真实位置。','A proactive prompt scenario; no real device location was read.')}</p><div class="prompt-actions"><button id="promptGo" class="primary">${t('已核对入口，展开楼层线索','Entrance checked. Open floor clue')}</button><button id="promptSnooze" class="text-button">${t('稍后 5 分钟','Snooze 5 min')}</button><button id="promptMute" class="text-button">${t('本次静音','Mute this case')}</button></div></div>`;$('#promptGo').onclick=()=>{stopTimers();state.stage=2;$('#arrivalPrompt').hidden=true;refreshGuideOnly();};$('#promptSnooze').onclick=()=>{$('#arrivalPrompt').hidden=true;state.snooze=setTimeout(()=>{if(state.guide&&state.stage===1&&!state.muted)showPrompt();},300000);toast(t('本次演示提醒已稍后处理，可随时继续。','Prompt snoozed. Continue whenever ready.'));};$('#promptMute').onclick=()=>{state.muted=true;stopTimers();$('#arrivalPrompt').hidden=true;refreshGuideOnly();};}
function renderSourceGuide(){const p=state.guide,b=bOf(p);$('#guidePane').innerHTML=`<div class="detail-toolbar"><button id="endGuide" class="text-button">← ${t('返回线索','Back to clues')}</button></div><h2 class="place-title">${esc(name(p))}</h2><p class="building-line">${esc(name(b))} · ${esc(floor(p))}</p><div class="stepper">${[t('到建筑','Building'),t('找楼层','Floor'),t('到地点','Place')].map((s,i)=>`<span class="${state.stage===i?'current':state.stage>i?'done':''}"><b>${state.stage>i?'✓':'0'+(i+1)}</b>${s}</span>`).join('')}</div><div class="route-instruction"><p class="eyebrow">${demo()?t('情境导航','SCENARIO GUIDANCE'):t('资料引导','SOURCE GUIDANCE')} / 0${state.stage+1}</p><h3>${state.stage===0?t('先循着线索，找到这栋楼。','First clue: the right building.'):state.stage===1?t('下一条线索，在这一层。','Next clue: the right floor.'):t('最后，核对这块门牌。','Last clue: the right door.')}</h3>${state.stage===0?`${buildingPhotos[b.id]?sitePhoto(b):''}<div class="route-ticket"><span>${icon('pin')}${esc(state.origin?name(state.origin):'Green Heart')}</span><span class="ticket-thread">↓</span><strong>${esc(b.id+' · '+name(b))}</strong><small>${demo()?esc(distanceText(p))+' · '+t('演示预计','scenario estimate'):t('参照校园地图查找建筑','Locate the building on the campus map')}</small></div><p>${demo()?t('红线展示假设导航服务返回的示例连接。到楼时，系统会将重点切换到楼层与房间。','The red thread represents an assumed navigation service’s example path. On approach, the focus shifts to the floor and room.'):t('仅显示近似建筑点位，不生成未经核验的路线。','Approximate building points only; no unverified path is generated.')}</p><button id="enterBuilding" class="primary full">${t('进入建筑','Enter the building')}${demo()?t('（演示）',' (demo)'):''}${icon('arrow')}</button>${demo()?`<div class="guide-controls"><button id="replayPrompt" class="text-button">${icon('bell')}${t('播放到楼提醒','Play approach prompt')}</button><button id="muteGuide" class="text-button">${state.muted?t('恢复提醒','Resume prompts'):t('暂停提醒','Pause prompts')}</button></div>`:''}`:state.stage===1?`<div class="floor-ticket compact"><span>${t('目标楼层','DESTINATION FLOOR')}</span><strong>${esc(floor(p))}</strong><small>${esc(label(p))}</small></div><p>${demo()?t('楼层图将电梯、楼梯和目的地点放在一起。选择通行偏好，路线随之调整。','The floor sketch connects the lift, stairs and destination. Choose an access preference to adapt the concept path.'):t('请按有来源的楼层信息与现场标识查找；未知楼层需现场确认。','Use the sourced floor and on-site signs; confirm unknown floors locally.')}</p>${demo()?`<label class="step-free-choice"><input id="stepFree" type="checkbox" ${state.stepFree?'checked':''}>${t('优先电梯与无台阶路径（演示）','Prefer lift and step-free path (demo)')}</label>`:''}<button id="atFloor" class="primary full">${t('到达楼层，继续找地点','At the floor. Find the place')}${icon('arrow')}</button>`:`<div class="found-ticket">${icon(p.type)}<span>${esc(floor(p))}</span><strong>${esc(name(p))}</strong><small>${t('建筑 → 楼层 → 地点','BUILDING → FLOOR → PLACE')}</small></div><p>${demo()?t('用房间号和门牌作最后一次确认。校园地图里的一个点，现在有了具体的去处。','Check the room code and door sign one last time. A point on the campus map becomes a place to arrive at.'):esc(p.note[en?1:0])}</p><button id="finishGuide" class="primary full">${icon('check')}${t('找到了，结案。','Found it. Case closed.')}</button><button id="leaveFeedback" class="text-button feedback-link">${t('留下一条反馈线索','Leave a feedback clue')}</button>`}</div>`;
 setupBuildingPhotos($('#guidePane'));
 $('#endGuide').onclick=endGuide;$('#enterBuilding')?.addEventListener('click',()=>{stopTimers();state.stage=1;$('#arrivalPrompt').hidden=true;render();switchMap(true);});$('#atFloor')?.addEventListener('click',()=>{state.stage=2;render();switchMap(true);});$('#stepFree')?.addEventListener('change',e=>{state.stepFree=e.target.checked;renderIndoor();});$('#finishGuide')?.addEventListener('click',()=>{const p=state.guide;clearProgress();stopTimers();state.guide=null;state.selected=p;$('#arrivalPrompt').hidden=true;location.hash='/place/'+p.id;render();switchMap(false);toast(t('地点已找到。保留一点好奇，留给下一次探索。','Case closed. Keep a little curiosity for the next one.'));});$('#leaveFeedback')?.addEventListener('click',()=>feedbackCenter.open());$('#replayPrompt')?.addEventListener('click',()=>{state.muted=false;showPrompt();});$('#muteGuide')?.addEventListener('click',()=>{state.muted=!state.muted;stopTimers();$('#arrivalPrompt').hidden=true;if(!state.muted)queuePrompt(8000);renderGuide();});}

function renderGuide(){
 if(!demo()){renderSourceGuide();return;}
 const p=state.guide,b=bOf(p),origin=state.origin||scenarioOrigin;
 const routeMap=state.stage===0?locateRouteMap({route:demoRoute(p),origin,destination:b,en,stepFree:state.stepFree}):'';
 $('#guidePane').innerHTML=journeyMarkup({p,b,stage:state.stage,en,origin,floor:floor(p),stepFree:state.stepFree,recovery:state.recovery,reminders:state.reminders,muted:state.muted,estimate:distanceText(p),startStage:state.startStage,outdoorMap:true,routeMap,buildingPhoto:sitePhoto(b),accessText:accessSummary(p)});
 const floorExplorer=$('#guideFloorExplorer');
 if(floorExplorer)mountFloorExplorer({container:floorExplorer,p,en,stepFree:state.stepFree,records:directory().filter(place=>place.building===p.building)});
 setupBuildingPhotos($('#guidePane'));
 const go=stage=>{stopTimers();state.stage=stage;state.recovery=false;$('#arrivalPrompt').hidden=true;refreshGuideOnly();if(stage===1&&state.reminders&&!state.muted)queuePrompt(8000);};
 const bind=(id,fn)=>$('#'+id)?.addEventListener('click',fn);
 bind('endGuide',endGuide);bind('confirmOrigin',()=>go(journeyNext(state.stage,'located')));bind('enterBuilding',()=>go(journeyNext(state.stage,'entered')));bind('atFloor',()=>go(journeyNext(state.stage,'floorReached')));bind('atDoor',()=>go(journeyNext(state.stage,'atDoor')));bind('previousClue',()=>state.stage===state.startStage?endGuide():go(Math.max(state.startStage,state.stage-1)));
 // Start point stays changeable at every stage of the guidance (it restarts the trail from the new start).
 if(!$('#guideOriginRow')){const row=document.createElement('div');row.id='guideOriginRow';row.className='detail-route-origin guide-origin-row';row.innerHTML=`<span>${t('出发点','Start')}: <strong>${esc(name(origin))}</strong></span><button type="button" id="changeGuideOrigin" class="text-button">${t('更换起点','Change start')}</button>`;const steps=$('#guidePane .journey-progress');if(steps)steps.before(row);else $('#guidePane').prepend(row);}
 bind('changeGuideOrigin',openOrigin);
 bind('changeJourneyOrigin',openOrigin);bind('locateScenario',()=>{if(!state.origin){openOrigin();return;}render();toast(t('模拟定位完成，请核对地图上的起点。没有读取真实 GPS。','Simulated fix ready. Check the origin pin. No real GPS was read.'));});
 bind('journeyReminder',e=>{state.reminders=e.target.checked;saveProgress();});
 bind('showIndoorClue',()=>{switchMap(true);setSheet(0);if(innerWidth>800)$('#indoorMap').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'});});
 bind('notFound',()=>{state.recovery=true;refreshGuideOnly();});bind('retryIndoor',()=>go(journeyNext(state.stage,'retry')));bind('recheckFloor',()=>go(2));bind('leaveFeedback',()=>feedbackCenter.open());
 bind('otherToilets',()=>{resetExplorer();state.category='toilet';render();toast(t('已显示其他厕所线索；可按所需设施筛选。','Other toilet clues shown; filter by the facilities needed.'));});
 bind('replayPrompt',()=>{state.muted=false;showPrompt();});bind('muteGuide',()=>{state.muted=!state.muted;stopTimers();$('#arrivalPrompt').hidden=true;if(!state.muted&&state.reminders)queuePrompt(8000);refreshGuideOnly();});
 bind('finishGuide',()=>{clearProgress();stopTimers();state.guide=null;state.selected=p;state.recovery=false;$('#arrivalPrompt').hidden=true;location.hash='/place/'+p.id;render();switchMap(false);showCaseClosed({place:p,building:name(b),en,saved:saved.includes(p.id),onSave:()=>{if(!saved.includes(p.id))saved.push(p.id);persistSaved();render();},onExplore:goOverview,onFeedback:()=>showQuickFeedback(p)});});
}

function endGuide(){saveProgress();stopTimers();state.guide=null;$('#arrivalPrompt').hidden=true;location.hash='/place/'+state.selected.id;render();switchMap(false);}
function resetExplorer(){stopTimers();state.guide=null;state.selected=null;state.query='';state.category='all';state.accessible=false;state.neutral=false;state.building=null;state.recommended=true;state.view='find';$('#search').value='';$('#accessible').checked=false;$('#neutral').checked=false;$('#arrivalPrompt').hidden=true;location.hash='/find';render();switchMap(false);showExplorerList();setSheet(1);$('.case-file').scrollTop=0;}
function revealResults(){if(!matchMedia('(min-width:801px)').matches)return;requestAnimationFrame(()=>{const first=$('#results')?.firstElementChild;first?.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});});}
function focusDestination(building){
 const pts=[building,state.origin].filter(p=>p&&Number.isFinite(p.x));
 if(!pts.length){tweenMap(svg,[786,47,946,1037],next=>{box=next;setBox();});return;}
 const r=svg.getBoundingClientRect(),a=r.width>0?r.height/r.width:1,xs=pts.map(p=>p.x),ys=pts.map(p=>p.y),pad=150;
 let w=Math.max(Math.max(...xs)-Math.min(...xs)+pad*2,420),h=Math.max(Math.max(...ys)-Math.min(...ys)+pad*2,420*a);
 if(h/w>a)w=h/a;else h=w*a;
 w=Math.min(w,946);h=Math.min(h,1037);
 const cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
 const lift=matchMedia('(max-width:800px)').matches?0.3:0.5; // phones: keep the pair above the bottom sheet
 const x=Math.max(786,Math.min(786+946-w,cx-w/2)),y=Math.max(47,Math.min(47+1037-h,cy-h*lift));
 tweenMap(svg,[x,y,w,h],next=>{box=next;setBox();});
}
function openPlace(id,source='list'){
 const p=byId(id);if(!p)return;
 if(!state.origin){state.pendingPlace=id;openOrigin();return;}
 if(!matched(p)){toast(t('此地点不符合当前通行筛选。','This place does not match the current access filters.'));return;}
 state.building=p.building;
 traceSelection({place:p,building:bOf(p),en,source});stopTimers();state.guide=null;state.selected=p;
 $('#arrivalPrompt').hidden=true;$('#boardPage').classList.remove('mobile-map-open');mobileMapLabel(false);
 location.hash='/place/'+id;render();switchMap(false);setSheet(2);$('.case-file').scrollTop=0;
 requestAnimationFrame(()=>focusDestination(bOf(p)));
}
function showBuilding(id){
 const point=mapRow(id);if(!point)return;
 if(state.guide&&!state.pick){toast(t('导航进行中：要换起点，请点“更换起点”。','Directions are running. To use a different start, tap “Change start”.'));return;}
 if(!state.origin||state.pick||point.kind==='landmark'){chooseOrigin(point);if(!state.selected&&!state.guide)goOverview();return;}
 state.view='find';state.selected=null;state.building=id;
 state.query='';state.recommended=false;$('#search').value='';
 location.hash='/find';render();switchMap(false);setSheet(2);$('.case-file').scrollTop=0;
}
const svg=$('#campusMap');let box=[786,47,946,1037],drag=null,moved=false,pinch=null,pointers=new Map();
const mapLoading=document.createElement('div');
mapLoading.className='route-map-loading';mapLoading.role='status';mapLoading.hidden=true;
mapLoading.textContent=t('正在展开校园地图…','Opening the campus map…');
$('.map-paper').append(mapLoading);
const artwork=new Image();
const loadingDelay=setTimeout(()=>{mapLoading.hidden=false;},180);
artwork.onload=()=>{clearTimeout(loadingDelay);mapLoading.hidden=true;};
artwork.onerror=()=>{clearTimeout(loadingDelay);mapLoading.hidden=false;mapLoading.textContent=t('地图底图暂不可用，仍可从名单选择地点。','Map artwork unavailable. You can still choose a place from the list.');};
artwork.src='assets/campus-map.webp';
function setBox(){box[0]=Math.max(786,Math.min(1732-box[2],box[0]));box[1]=Math.max(47,Math.min(1084-box[3],box[1]));svg.setAttribute('viewBox',box.join(' '));placePopup();}
function zoom(f){stopMapTween(svg);const width=Math.max(220,Math.min(946,box[2]*f)),height=width*1037/946;box=[box[0]+(box[2]-width)/2,box[1]+(box[3]-height)/2,width,height];setBox();}
$('#zoomIn').onclick=()=>zoom(.8);$('#zoomOut').onclick=()=>zoom(1.25);$('#resetMap').onclick=()=>{stopMapTween(svg);box=[786,47,946,1037];setBox();};svg.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.12:.89);},{passive:false});svg.onpointerdown=e=>{if(e.button!==0)return;stopMapTween(svg);svg.dataset.pressedBuilding=e.target.closest?.('[data-building]')?.dataset.building||'';pointers.set(e.pointerId,[e.clientX,e.clientY]);svg.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];moved=false;};svg.onpointermove=e=>{if(!pointers.has(e.pointerId))return;const old=pointers.get(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);if(Math.hypot(e.clientX-old[0],e.clientY-old[1])>2)moved=true;if(pointers.size===2){const a=[...pointers.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(pinch)zoom(pinch/d);pinch=d;drag=null;}else if(drag){const r=svg.getBoundingClientRect(),scale=Math.max(box[2]/r.width,box[3]/r.height);box[0]-=(e.clientX-drag[0])*scale;box[1]-=(e.clientY-drag[1])*scale;drag=[e.clientX,e.clientY];setBox();}};svg.onpointerup=e=>{pointers.delete(e.pointerId);drag=null;pinch=null;if(moved)return;const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const p=pt.matrixTransform(svg.getScreenCTM().inverse());const pin=svg.dataset.pressedBuilding;svg.dataset.pressedBuilding='';if(pin){tapBuilding(pin);return;}if(!state.pick)closePopup();if(state.pick){const geo=mapToGeo(p);if(!inCampus(geo)){toast(t('请在主校园区域内选择参考点。','Choose a point within the main campus.'));return;}if(state.stepFree){toast(t('无台阶演示需要使用已收录的起点。','Choose a named starting point for the step-free demo.'));return;}chooseOrigin({id:'map-reference',...geo,x:p.x,y:p.y,name:'Map reference',zh:'地图参考点'});return;}};svg.onpointercancel=e=>{pointers.delete(e.pointerId);drag=null;pinch=null;};
function renderMap(){
 const active=state.selected?.building||state.building;
 if(!$('#markers').children.length){
  $('#markers').innerHTML=originPoints.map(b=>`<g class="map-pin route-pin ${b.kind==='landmark'?'route-landmark':''}" transform="translate(${b.x} ${b.y})" data-building="${esc(b.id)}" tabindex="0" role="button" aria-label="${esc(name(b))}"><title>${esc(name(b))}</title><circle class="route-pin-target" r="15"/><circle class="route-pin-dot" r="${b.kind==='landmark'?8:5}"/><text x="11" y="-8">${esc(name(b))}</text></g>`).join('');
  $('#markers').querySelectorAll('[data-building]').forEach(pin=>pin.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tapBuilding(pin.dataset.building);}});
 }
 $('#markers').querySelectorAll('[data-building]').forEach(pin=>{pin.classList.toggle('selected',pin.dataset.building===active);pin.classList.toggle('is-origin',pin.dataset.building===state.origin?.id);});
 renderFacilityBadges();
 const p=routePoint(state.origin);
 $('#originMarker').innerHTML=p?`<g transform="translate(${p.x} ${p.y})"><circle class="origin-halo" r="14"/><circle class="origin-dot" r="6"/></g>`:'';
 updateMapRoute();
 $('#mapHint').hidden=!state.pick;
 $('#mapHint').textContent=t('点击命名点位作为出发点。','Tap a named pin to set your starting point.');
 if(!$('#indoorMap').hidden)renderIndoor();
}
// Facility icons on key buildings: visible before tapping. Ordinary rooms get no icon.
// In the full concept the café/printing/study/lift entries are simulated data (facilities.mjs).
const facBadge=(type,x,y,r=5.6)=>`<g class="fac-badge" transform="translate(${x} ${y}) scale(${r/9})" style="color:${facilityTypes[type].color}"><circle r="9" fill="${facilityTypes[type].color}"/>${facilityGlyph[type]}</g>`;
function renderFacilityBadges(){
 const list=directory();
 $('#facilityBadges').innerHTML=buildings.map(b=>{const fac=facilitiesIn(list,b.id);if(!fac.length)return '';const step=12.5,x0=-(fac.length-1)*step/2;
  return `<g class="fac-badges" data-building="${esc(b.id)}" transform="translate(${b.x} ${b.y+13})"><title>${esc(name(b)+': '+fac.map(type=>en?facilityTypes[type].en:facilityTypes[type].zh).join(', '))}</title>${fac.map((type,i)=>facBadge(type,x0+i*step,0)).join('')}</g>`;}).join('');
 const shown=facilityOrder.filter(type=>list.some(p=>p.type===type));
 $('#facLegend').innerHTML=shown.map(type=>`<span><svg viewBox="-10 -10 20 20" aria-hidden="true"><circle r="9" fill="${facilityTypes[type].color}"/><g style="color:${facilityTypes[type].color}">${facilityGlyph[type]}</g></svg>${en?facilityTypes[type].en:facilityTypes[type].zh}</span>`).join('');
}
/* ---------- building popup: photo (if any) + facilities + 3D floor layers ---------- */
let popupBuilding=null,popupSheet=null,popupStep=null;
function tapBuilding(id){
 const point=mapRow(id);if(!point)return;
 // Origin-setting flows keep their existing behaviour.
 if(state.pick||!state.origin||point.kind==='landmark'){closePopup();showBuilding(id);return;}
 openPopup(id);
}
function openPopup(id){
 const b=mapRow(id),records=directory().filter(p=>p.building===id),fac=facilitiesIn(records,id),photos=buildingPhotos[id];
 const label=type=>en?facilityTypes[type].en:facilityTypes[type].zh;
 const chip=type=>`<span class="pop-fac"><svg viewBox="-10 -10 20 20" aria-hidden="true"><circle r="9" fill="${facilityTypes[type].color}"/><g style="color:${facilityTypes[type].color}">${facilityGlyph[type]}</g></svg>${label(type)}</span>`;
 const pop=$('#mapPopup');popupBuilding=id;
 pop.innerHTML=`<div class="pop-head"><div><small>${esc(b.id)}</small><h3 id="mapPopupTitle">${esc(name(b))}</h3></div><button type="button" class="pop-close" aria-label="${t('关闭','Close')}">${icon('close')}</button></div>
  <div class="pop-scroll">${photos?`<figure class="pop-photo"><img src="assets/buildings/${esc(photos[0].filename)}" alt="${esc(name(b)+' · '+(en?photos[0].en:photos[0].zh))}" decoding="async"><figcaption>${t('建筑实景','Building photograph')} · ${esc(en?photos[0].en:photos[0].zh)}</figcaption></figure>`:''}
  ${fac.length?`<div class="pop-facs">${fac.map(chip).join('')}</div>`:''}
  ${demo()?`<div class="pop-floors"><p class="pop-label">${t('楼层 3D','Floors · 3D')}</p><div class="pop-floor-explorer"></div></div>`:''}
  ${floorDirectory(id,records)}
  ${demo()&&fac.some(type=>type!=='toilet')||records.some(p=>p.sample&&p.type==='toilet')?`<p class="pop-sim">${t('模拟数据 · 设施位置与楼层为演示','Simulated data · facility locations and floors are illustrative')}</p>`:''}</div>
  <div class="pop-actions"><button type="button" class="primary" data-pop-open>${t('查看楼内地点','See places inside')}${icon('arrow')}</button></div>`;
 const box3d=pop.querySelector('.pop-floor-explorer');
 if(box3d){
  mountFloorExplorer({container:box3d,p:{building:id,floor:null,type:'room',name:''},en,stepFree:state.stepFree,records});
  const stack=box3d.querySelector('.floor-stack');if(stack)stack.style.setProperty('--n',stack.children.length);
  // Mark each floor plate with the facilities on that floor (ordinary rooms stay unmarked).
  box3d.querySelectorAll('.floor-plate[data-floor]').forEach(plate=>{
   const here=facilityOrder.filter(type=>records.some(p=>p.type===type&&p.floor===plate.dataset.floor));
   if(here.length)plate.insertAdjacentHTML('beforeend',`<span class="plate-facs">${here.map(type=>`<svg viewBox="-10 -10 20 20" aria-label="${esc(label(type))}"><circle r="9" fill="${facilityTypes[type].color}"/><g style="color:${facilityTypes[type].color}">${facilityGlyph[type]}</g></svg>`).join('')}</span>`);
  });
 }
 pop.querySelector('.pop-close').onclick=closePopup;
 pop.querySelectorAll('[data-pop-place]').forEach(btn=>btn.onclick=()=>{closePopup();openPlace(btn.dataset.popPlace,'map');});
 pop.querySelectorAll('[data-pop-floor]').forEach(btn=>btn.onclick=()=>{const sel=pop.querySelector('#floorSelect');if(!sel)return;sel.value=btn.dataset.popFloor;sel.dispatchEvent(new Event('change'));});
 pop.querySelector('[data-pop-open]').onclick=()=>{closePopup();showBuilding(id);};
 pop.querySelector('.pop-photo img')?.addEventListener('load',placePopup);
 // Phones: lower the sheet to its handle while the window is open, and put it back on close.
 if(matchMedia('(max-width:800px)').matches&&popupSheet===null&&sheetLevel()>=0){popupSheet=sheetLevel();setSheet(-1);}
 // Phones, choosing a destination: fold the step card so the photo and 3D layers show in full; unfold on close.
 if(matchMedia('(max-width:800px)').matches&&!state.guide&&popupStep===null){popupStep=Boolean(state.stepCollapsed);if(!popupStep){state.stepCollapsed=true;syncControls();}}
 pop.hidden=false;document.body.classList.add('pop-open');
 $('#markers').querySelectorAll('[data-building]').forEach(pin=>pin.classList.toggle('popup-open',pin.dataset.building===id));
 placePopup();
}
// Every floor at a glance: facilities + named rooms, one tap to start directions.
function floorDirectory(id,records){
 const levels=levelsFor(id,records).filter(f=>records.some(p=>p.floor===f));
 const loose=records.filter(p=>!p.floor);
 if(!levels.length&&!loose.length)return '';
 const label=type=>en?facilityTypes[type].en:facilityTypes[type].zh;
 const item=p=>{const fac=facilityTypes[p.type];return `<li><button type="button" data-pop-place="${esc(p.id)}">${fac?`<svg viewBox="-10 -10 20 20" aria-hidden="true"><circle r="9" fill="${fac.color}"/><g style="color:${fac.color}">${facilityGlyph[p.type]}</g></svg>`:'<i class="pop-room-dot" aria-hidden="true"></i>'}<span>${esc(name(p))}</span>${p.sample?`<em>${t('模拟','sim.')}</em>`:''}</button></li>`;};
 const order=p=>p.type==='room'?0:1+facilityOrder.indexOf(p.type);
 const rows=levels.slice().reverse().map(f=>`<div class="pop-level"><button type="button" class="pop-level-tag" data-pop-floor="${esc(f)}" aria-label="${esc(t('查看楼层','View floor')+' '+f)}">${esc(f)}</button><ul>${records.filter(p=>p.floor===f).sort((a,b)=>order(a)-order(b)).map(item).join('')}</ul></div>`).join('');
 return `<div class="pop-directory"><p class="pop-label">${t('各层有什么','What’s on each floor')}</p>${rows}${loose.length?`<div class="pop-level"><span class="pop-level-tag">?</span><ul>${loose.map(item).join('')}</ul></div>`:''}</div>`;
}
function closePopup(){const pop=$('#mapPopup');if(!pop||pop.hidden)return;pop.hidden=true;document.body.classList.remove('pop-open');popupBuilding=null;if(popupSheet!==null&&sheetLevel()<0)setSheet(popupSheet);popupSheet=null;if(popupStep===false){state.stepCollapsed=false;syncControls();}popupStep=null;$('#markers').querySelectorAll('.popup-open').forEach(pin=>pin.classList.remove('popup-open'));}
function placePopup(){
 const pop=$('#mapPopup');if(!pop||pop.hidden||!popupBuilding)return;
 const b=mapRow(popupBuilding),paper=$('.map-paper').getBoundingClientRect(),m=svg.getScreenCTM();if(!m)return;
 const pt=svg.createSVGPoint();pt.x=b.x;pt.y=b.y;const s=pt.matrixTransform(m),x=s.x-paper.left,y=s.y-paper.top;
 if(matchMedia('(max-width:800px)').matches){ // docked sheet on phones, kept below the floating search card
  const tb=document.body.classList.contains('step-in-sheet')?null:$('.explorer-toolbar')?.getBoundingClientRect(),cover=tb&&tb.bottom>paper.top?tb.bottom:paper.top;
  const col=$('.clue-extension-column'),sheetTop=sheetLevel()<0?innerHeight-62-44:(col?col.getBoundingClientRect().top:paper.bottom),floor=Math.min(paper.bottom,sheetTop);
  pop.style.left='';pop.style.top='';pop.style.bottom=Math.max(6,paper.bottom-floor+6)+'px';pop.style.maxHeight=Math.max(220,floor-cover-14)+'px';return;}
 const w=pop.offsetWidth,h=pop.offsetHeight,gap=18,clampX=v=>Math.max(8,Math.min(paper.width-w-8,v)),clampY=v=>Math.max(8,Math.min(paper.height-h-8,v));
 let top,left;
 if(y-h-gap>=8){top=y-h-gap;left=clampX(x-w/2);}                       // above the pin
 else if(y+gap+h<=paper.height-8){top=y+gap;left=clampX(x-w/2);}       // below the pin
 else{top=clampY(y-h/2);left=x+gap+w<=paper.width-8?x+gap:Math.max(8,x-gap-w);} // beside the pin
 pop.style.left=left+'px';pop.style.top=top+'px';
 pop.classList.toggle('pin-off',x<0||y<0||x>paper.width||y>paper.height);
}
addEventListener('resize',placePopup);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closePopup();});
function renderIndoorBase(){const p=state.guide||state.selected;if(!p){$('#indoorMap').innerHTML=`<div class="indoor-empty"><span class="handwritten">${t('先找到一条线索。','Start with a little clue.')}</span><p>${t('选择教室或厕所，展开它的楼层档案。','Select a room or toilet to open its floor file.')}</p><button id="indoorExample" class="outline">${t('打开教室 404','Open Room 404')}${icon('arrow')}</button></div>`;$('#indoorExample').onclick=()=>openPlace('library404');return;}if(!demo()){$('#indoorMap').innerHTML=`<div class="indoor-empty"><p class="eyebrow">SOURCE VIEW</p><h3>${esc(floor(p))}</h3><p>${t('资料查看模式不显示假设室内图。','Source view does not display an assumed indoor plan.')}</p>${sourceInfo(p)}</div>`;return;}const viaLift=state.stepFree;$('#indoorMap').innerHTML=`<div class="indoor-label"><span>${esc(bOf(p).name)}</span><strong>${esc(floor(p))}</strong><small>${t('示意楼层图 · 非真实建筑平面图','ILLUSTRATIVE FLOOR PLAN · NOT AN ACTUAL BUILDING PLAN')}</small></div><svg class="floor-sketch" viewBox="0 0 660 380" role="img" aria-label="${esc(t('演示室内图：入口、电梯、楼梯及目标地点','Scenario indoor sketch: entrance, lift, stairs and destination'))}"><defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v8" stroke="#b7b19d" stroke-width="1"/></pattern></defs><path class="floor-shell" d="M70 75H590V315H70Z"/><path class="room-shape" d="M70 75H200V175H70ZM220 75H365V175H220ZM385 75H590V175H385ZM70 225H200V315H70ZM220 225H365V315H220ZM385 225H590V315H385Z"/><path class="indoor-path" d="${viaLift?'M130 275V205H445V125':'M290 275V205H445V125'}"/><rect class="target-room" x="385" y="75" width="205" height="100"/><text x="489" y="113" class="room-target-text" text-anchor="middle">${esc(p.type==='room'?p.name.split('·').at(-1).trim():t('厕所','TOILET'))}</text><text x="489" y="143" text-anchor="middle">${t('目标地点','DESTINATION')}</text><text x="130" y="265" text-anchor="middle">${t('电梯','LIFT')}</text><text x="290" y="265" text-anchor="middle">${t('楼梯','STAIRS')}</text><text x="130" y="125" text-anchor="middle">${t('示例房间','ROOM A')}</text><text x="290" y="125" text-anchor="middle">${t('示例房间','ROOM B')}</text><text x="489" y="275" text-anchor="middle">${t('示例房间','ROOM C')}</text><text x="400" y="198" class="indoor-sign-label">${t('转角指示牌 →','Direction sign →')}</text><text x="${viaLift?130:290}" y="302" text-anchor="middle" class="indoor-current-label">${t('本层参考位置','Floor reference point')}</text><circle class="indoor-start" cx="${viaLift?130:290}" cy="275" r="7"/><circle class="indoor-destination" cx="445" cy="125" r="7"/></svg><div class="indoor-caption"><span class="red-pin"></span><span>${viaLift?t('演示路径经过电梯','Scenario path uses the lift'):t('演示路径经过楼梯','Scenario path uses the stairs')} · ${t('用于讨论导航界面，不用于实际找路','For testing the interface, not finding a real room')}</span></div>`;}
function renderIndoor(){renderIndoorBase();enhanceIndoor({p:state.guide||state.selected,en,demo:demo(),stepFree:state.stepFree});}
function switchMap(inside){$('.case-workspace').classList.toggle('inside-view',inside);$('#outdoorMap').hidden=false;$('#indoorMap').hidden=!inside;if(inside)renderIndoor();animateMapStage(inside);}
// Board tabs: Campus map (map overview, sheet down) / Recommend (sheet up with recommended clues).
$('#outdoorTab').onclick=()=>{closePopup();switchMap(false);if(!state.guide&&!document.body.classList.contains('map-overview'))$('#exploreMap').click();syncControls();};$('#indoorTab').onclick=()=>{closePopup();switchMap(false);$('#exploreList').click();setSheet(2);syncControls();};$('#pickOrigin').onclick=()=>{state.pick=!state.pick;switchMap(false);renderMap();};$('#exampleRoom').onclick=()=>openPlace('library148');$('#search').oninput=e=>{state.building=null;state.query=e.target.value;render();if(state.query.trim()){setSheet(2);revealResults();}};$('#searchForm').onsubmit=e=>{e.preventDefault();state.building=null;state.query=$('#search').value;render();setSheet(2);};document.querySelectorAll('[data-category]').forEach(b=>b.onclick=()=>{state.building=null;state.category=b.dataset.category;if(state.category!=='toilet'){state.accessible=false;state.neutral=false;$('#accessible').checked=false;$('#neutral').checked=false;}render();});$('#accessible').onchange=e=>{state.accessible=e.target.checked;render();};$('#neutral').onchange=e=>{state.neutral=e.target.checked;render();};$('#changeOrigin').onclick=openOrigin;$('#setOrigin').onclick=()=>{const point=mapRow($('#originSelect').value);if(!point){$('#originSelect').reportValidity();return;}state.stepFree=$('#originStepFree').checked;$('#originDialog').close();chooseOrigin(point);};
const scopeDialog=$('#scopeDialog');
const scopeClose=scopeDialog.querySelector('[data-close]');
const scopeAccept=$('#acceptScope');
const scopeTitle=$('#scopeTitle');
let openingScope=false;

function openScope(){
 scopeDialog.querySelector(`input[name="mode"][value="${state.mode}"]`).checked=true;
 scopeDialog.showModal();
 if(openingScope)scopeTitle.focus();
}
function openOpeningScope(){
 openingScope=true;
 scopeClose.hidden=true;
 const mapHome=state.view==='find'&&!state.selected&&!state.guide;
 scopeAccept.innerHTML=(mapHome?t('继续进入地图','Continue to map'):t('继续','Continue'))+icon('arrow');
 openScope();
}
scopeTitle.tabIndex=-1;
scopeDialog.addEventListener('cancel',event=>{if(openingScope)event.preventDefault();});
$('#scopeButton').onclick=openScope;
$('#footerScope').onclick=openScope;
document.querySelectorAll('[data-close]').forEach(button=>button.onclick=()=>$('#'+button.dataset.close).close());
scopeAccept.onclick=()=>{
 const mode=scopeDialog.querySelector('input[name="mode"]:checked').value;
 const fromOpening=openingScope;
 const keepIndoor=fromOpening&&state.guide&&!$('#indoorMap').hidden;
 if(mode==='evidence'){state.stepFree=false;state.accessible=false;}
 if(mode!==state.mode){
  stopTimers();state.guide=null;$('#arrivalPrompt').hidden=true;
  if(state.selected)location.hash='/place/'+state.selected.id;
 }
 state.mode=mode;
 try{
  sessionStorage.setItem('clue:mode',mode);
 }catch{}
 if(state.selected)state.selected=byId(state.selected.id);
 scopeDialog.close();
 openingScope=false;
 scopeClose.hidden=false;
 scopeAccept.innerHTML=t('应用显示模式','Apply view mode')+icon('arrow');
 render();
 if(state.view==='about'){renderAbout();render();}
 switchMap(Boolean(keepIndoor&&state.guide));
 if(fromOpening&&state.view==='find'&&!state.selected&&!state.guide)$('#routeMapOriginButton').focus({preventScroll:true});
};
function mobileMapLabel(open){$('#mobileMapToggle').innerHTML=icon(open?'close':'pin')+(open?t('返回档案','Back to file'):t('打开地图','Open map'));}$('#mobileMapToggle').onclick=()=>{const open=$('#boardPage').classList.toggle('mobile-map-open');mobileMapLabel(open);};
function renderAbout(){$('#aboutPage').innerHTML=`<div class="about-heading"><p class="eyebrow">THE DESIGN BEHIND THE CASE</p><h1>${t('一份设计提案。<br><em>一张更好用的线索板。</em>','A design proposal.<br><em>A better trail to follow.</em>')}</h1><p>${t('Clue 关注校园里的小地点查找：从建筑，到楼层，再到真正要去的地方。探案感服务于探索与记忆，不增加完成任务的难度。','Clue focuses on the small places within campus: building, floor and the actual destination. Its detective-board character supports curiosity and recall without adding puzzles to essential tasks.')}</p></div><div class="about-grid"><article class="paper"><span>01 / EXPERIENCE</span><h2>${t('体验完整流程','Explore a complete journey')}</h2><p>${t('默认以完善后端为设计前提：搜索、附近设施、楼层图、通行偏好与主动提醒可以连贯体验；它们是可测试的前端情境。','The concept assumes a complete backend, connecting search, nearby facilities, floor sketches, access preferences and proactive prompts into a testable frontend scenario.')}</p></article><article class="paper"><span>02 / REALITY</span><h2>${t('真实能力集中说明','Keep the real scope clear')}</h2><p>${t('真实实现包括前端搜索、地图、筛选、收藏和页面状态。没有连接室内定位、完整房间库、可通行路径、实时开放状态或消息服务。','The frontend implements search, map interaction, filtering, bookmarks and page states. No indoor-positioning, complete directory, routing, live availability or messaging service is connected.')}</p><button class="text-button" id="aboutScope">${t('打开能力与假设说明','Open reality & assumptions')} ↗</button></article><article class="paper"><span>03 / CONTROL</span><h2>${t('让主动性有分寸','A timely clue, with control')}</h2><p>${t('选择地点后可授权体验到楼提醒。模拟事件触发下一步建议，使用者可以暂缓、暂停或静音。没有后台追踪；演示不申请真实 GPS 权限。','Opt into an approach prompt when selecting a place. A simulated event suggests the next step; snooze, pause or mute it. No background tracking or real GPS permission is requested.')}</p></article><article class="paper"><span>04 / EVIDENCE</span><h2>${t('设计假设与用户证据分开','Separate assumptions from evidence')}</h2><p>${t('视觉方向与“假设后端完善”的方式来自项目需求，不是用户研究结论。仍需问卷、访谈、现场观察和任务测试来检验清晰度、效率、可接受性与无障碍体验。','The visual direction and assumed-backend approach are design choices, not user-study findings. Questionnaires, interviews, field observation and task tests are still needed to evaluate clarity, effort, acceptance and accessibility.')}</p></article></div><h2>${t('公开资料与地图来源','Public directory & map sources')}</h2><div class="source-list">${Object.values(sources).map(s=>`<a href="${s.url}" target="_blank" rel="noopener">${esc(s.name)} ↗</a>`).join('')}</div><p class="small">${t('公开资料查阅于','Sources consulted')} ${checked} · ${t('地图图像继承提供的校园地图。演示层不改写原始资料。','Map artwork comes from the supplied campus map. Scenario data does not overwrite the original directory.')}</p><p class="small">${t('收藏与可恢复的查找草稿保存在此浏览器（最长七天，可清除）；反馈和演示回信保存在此浏览器；没有真实消息收发。没有上传个人课表、位置或密钥。','Bookmarks and resumable trail drafts stay in this browser (up to seven days, with Clear); feedback and simulated replies stay in this browser, with no real message delivery. No personal timetable, location or secrets are uploaded.')}</p>`;$('#aboutScope').onclick=openScope;decorateAbout(en,finishOpeningReplay);}
function route(){const parts=location.hash.replace(/^#\/?/,'').split('/'),page=parts[0]==='profile'?'saved':parts[0]||'find';if(page!=='guide'&&state.guide){stopTimers();state.guide=null;$('#arrivalPrompt').hidden=true;}if(['place','guide'].includes(page)&&byId(parts[1])){state.selected=byId(parts[1]);if(page==='guide'&&!state.guide){const prior=loadProgress();if((!state.origin||!allowed(state.selected))&&prior?.placeId!==parts[1]){state.pendingPlace=state.selected.id;location.hash='/place/'+parts[1];openOrigin();}else{state.guide=state.selected;state.stage=initialGuideStage(state.origin,state.guide,demo());state.startStage=state.stage;if(prior?.placeId===parts[1])applyProgress(prior);}}}else{state.selected=null;if(page==='saved'&&state.view!=='saved'){state.building=null;state.query='';state.category='all';state.accessible=false;state.neutral=false;$('#search').value='';$('#accessible').checked=false;$('#neutral').checked=false;}state.view=['saved','about'].includes(page)?page:'find';}$('#boardPage').hidden=false;if(!notesDialog.open)$('#aboutPage').hidden=true;$('#mobileMapToggle').hidden=false;if(page==='about'&&!notesDialog.open)notesButton.click();render();if(state.guide){switchMap(demo()?state.stage>=3:state.stage>0);requestAnimationFrame(()=>{$('.case-file').scrollTop=0;});}window.scrollTo({top:0,behavior:'instant'});}
const voiceGuide=setupNarration({en});
const originSelect=$('#originSelect');
originSelect.innerHTML=`<option value="">${t('选择校园地点','Choose a campus point')}</option>`+originPoints.map(point=>`<option value="${esc(point.id)}">${esc(name(point))}${point.kind==='landmark'?'':' · '+esc(point.id)}</option>`).join('');
originSelect.required=true;
originSelect.after(Object.assign(document.createElement('label'),{className:'route-check',innerHTML:`<input type="checkbox" id="originStepFree"> ${t('只显示演示无台阶路线','Only step-free demo routes')}`}));
$('#originDialog').addEventListener('close',()=>{state.pendingPlace=null;});
const notesDialog=document.createElement('dialog');
notesDialog.id='notesDialog';
notesDialog.setAttribute('aria-label',t('原型说明','Prototype notes'));
notesDialog.innerHTML=`<button id="closeNotes" class="dialog-close" aria-label="${t('关闭','Close')}">×</button>`;
document.body.append(notesDialog);
notesDialog.append($('#aboutPage'));
$('#closeNotes').onclick=()=>notesDialog.close();
function finishOpeningReplay(){
 notesDialog.close();
 if(state.view==='about'){
  history.replaceState(null,'','#/find');
  route();
 }
 openOpeningScope();
}
const notesButton=document.createElement('button');
notesButton.className='mode-chip';
notesButton.textContent=t('原型说明','Prototype notes');
notesButton.onclick=()=>{renderAbout();$('#aboutPage').hidden=false;notesDialog.showModal();};
$('#scopeButton').before(notesButton);
$('[data-nav="about"]').remove();
$('[data-nav="saved"]').textContent=t('收藏地点','Saved places');
$('#scopeTitle').textContent=t('设计演示与真实范围','Design demo and real-world scope');
$('.dialog-intro').textContent=t('先选起点，再选教室或厕所。若在同一栋楼，直接从楼层开始。','Choose a start, then a room or toilet. If both are in the same building, guidance begins at Floor.');
const scopeText=document.querySelectorAll('.scope-grid article p');
scopeText[0].textContent=t('可使用地图选点、地点搜索及筛选。收藏自动保存至本浏览器的访客账户，无需登录。','Choose map points, search and filter places. Bookmarks are saved to this browser’s guest account automatically.');
scopeText[1].textContent=t('按示意步道图计算最短路径。无台阶模式仅在指定演示数据上筛选。','The shortest path is computed within an illustrative walking network. Step-free filtering applies to a limited demo catalogue.');
scopeText[2].textContent=t('没有实时定位或已核验的导航。起点、路线、楼层平面图和通行提示均为示意。地图建筑上的咖啡厅、打印、自习、电梯图标及标为“示例”的厕所均为模拟数据。真实入口照片会在获授权后补充。','No live positioning or verified navigation. Your start, routes, floor plans and access cues are illustrative. The café, printing, study and lift icons on buildings, and sample toilets, are simulated data. Entrance photos require approved source images.');

const feedbackCenter=setupFeedback({en,getContext:()=>state.guide?.id||state.selected?.id||null,placeName:id=>{const p=byId(id);return p?name(p):id;},toast});
setupExplorer({en,onPeriod:value=>{state.period=value;render();},onReset:resetExplorer});
setupExperience({en,onResume:()=>{const draft=loadProgress();if(!draft)return;applyProgress(draft);location.hash='/guide/'+draft.placeId;route();switchMap(demo()?state.stage>=3:state.stage>0);setSheet(2);},onDiscard:()=>{clearProgress();refreshReview();toast(t('已清除本地进度','Local progress cleared'));},onFeedback:()=>feedbackCenter.open()});
$('.explorer-toolbar').insertAdjacentHTML('afterbegin',`<div class="route-origin-row"><div class="route-step-heading"><span id="routeStepNumber" aria-hidden="true">01</span><strong id="routeStartStep"></strong><button id="routeStepToggle" class="route-step-toggle" type="button" aria-expanded="true" aria-label="${t('收起步骤','Collapse step')}"></button></div><span id="routeOriginStatus" role="status"></span><div class="route-origin-actions"><button id="routeMapOriginButton" class="primary" aria-controls="campusMap" aria-pressed="false">${t('在地图上选起点','Choose start on map')}</button><button id="routeOriginButton" class="outline">${t('从名单选','Choose from list')}</button></div><div id="routeDestinationTools" hidden><span id="routeDestinationHint"></span><button id="nearestToilet" class="outline">${t('最近厕所','Nearest toilet')}</button><label class="route-check"><input type="checkbox" id="nearestAdapted"> ${t('只找无障碍厕所','Adapted toilets only')}</label></div></div>`);
$('#routeOriginButton').onclick=openOrigin;
$('#routeStepToggle').onclick=()=>{state.stepCollapsed=!state.stepCollapsed;syncControls();};if(matchMedia('(max-width:800px)').matches&&state.origin){state.stepCollapsed=true;syncControls();}initMobileClear({t});
$('#routeMapOriginButton').onclick=()=>setMapOriginPicking(!state.pick);
$('#pickOrigin').onclick=()=>setMapOriginPicking(!state.pick);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&state.pick)setMapOriginPicking(false);});
$('#nearestToilet').onclick=nearestToilet;
$('#nearestAdapted').onchange=e=>{state.accessible=e.target.checked;$('#accessible').checked=state.accessible;render();};
$('#exploreMap').addEventListener('click',()=>{state.recommended=false;syncControls();});
$('#exploreList').addEventListener('click',()=>{state.recommended=true;syncControls();});
$('[data-nav="find"]').onclick=e=>{e.preventDefault();
 const onBoard=state.view==='find'&&!state.selected&&!state.guide&&!$('#boardPage')?.classList.contains('has-case');
 if(onBoard){(state.recommended&&!document.body.classList.contains('map-overview')?$('#outdoorTab'):$('#indoorTab')).click();return;}
 location.hash='/find';goOverview();};
$('#sheetHandle').addEventListener('click',syncControls);
syncControls();

window.addEventListener('pagehide',saveProgress);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveProgress();});
window.addEventListener('hashchange',route);window.addEventListener('pagehide',stopTimers);route();
if(!state.selected&&!state.guide&&state.view==='find'){
 $('#exploreMap').click();
 syncControls();
 // Opening plays on the first visit only; afterwards the map comes first.
 let seenOpening=false;try{seenOpening=localStorage.getItem('clue:opening-seen')==='1';localStorage.setItem('clue:opening-seen','1');}catch{}
 if(seenOpening)showScopeNote();else playEntrance({en,onFinish:showScopeNote});
}
// Proactive clues for demonstrations: simulated position, real location when on campus.
proactive=setupProactive({en,esc,icon,toast,
 getGuide:()=>demo()?state.guide:null,getStage:()=>state.stage,isMuted:()=>state.muted,
 route:p=>demoRoute(p),building:p=>bOf(p),place:id=>byId(id),placeName:p=>name(p),floorLabel:p=>floor(p),
 photo:id=>buildingPhotos[id]?.[0],
 svg:()=>$('#campusMap'),prompt:$('#arrivalPrompt'),
 startGuide:p=>{if(!allowed(p))return;state.selected=p;startJourney(p);},
 setStage:stage=>{stopTimers();state.stage=stage;state.recovery=false;refreshGuideOnly();},
 rerouteFrom:point=>chooseOrigin(point),
 lowerSheet:()=>{if(!matchMedia('(max-width:800px)').matches)return;if(simSheet===null)simSheet=sheetLevel();setSheet(-1);},
 ensureOrigin:()=>{if(!state.origin){state.origin=originPoints.find(o=>o.id==='green')||null;syncControls();}}, // demo only, not remembered
 restoreSheet:()=>{if(simSheet===null)return;const v=simSheet;simSheet=null;setSheet(v<0?1:v);}});
let simSheet=null;
// The main-page banner was removed to keep the page light; this information lives in the DESIGN DEMO dialog.
function showScopeNote(){
 return;
 try{if(sessionStorage.getItem('clue:scope-note')==='closed')return;}catch{}
 if($('#scopeNote'))return;
 const note=document.createElement('div');note.id='scopeNote';note.className='scope-note';note.setAttribute('role','note');
 note.innerHTML=`<span>${t('设计演示：起点、路线和楼层图都是示意。','Design demo: your start, routes and floor plans are illustrative.')}</span><button type="button" class="text-button" id="scopeNoteMore">${t('哪些是真实的？','What is real?')}</button><button type="button" class="scope-note-close" aria-label="${t('关闭提示','Dismiss note')}">×</button>`;
 $('.explorer-toolbar').append(note);
 $('#scopeNoteMore').onclick=openScope;
 note.querySelector('.scope-note-close').onclick=()=>{note.remove();try{sessionStorage.setItem('clue:scope-note','closed');}catch{}};
}
