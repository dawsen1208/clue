// Phones: keep the map clear. The step card, search and filters live in the bottom sheet,
// the header actions fold into one menu, and the map key shrinks to icons until tapped.
const mq=matchMedia('(max-width:800px)');
const $=s=>document.querySelector(s);
export function initMobileClear({t}){
 const tb=$('.explorer-toolbar'),home=tb?.parentNode,col=$('.clue-extension-column'),handle=$('#sheetHandle');
 if(!tb||!col||!handle)return;
 const place=()=>{
  if(mq.matches){if(tb.previousElementSibling!==handle)handle.after(tb);}
  else if(tb.parentNode!==home)home.prepend(tb);
  document.body.classList.toggle('step-in-sheet',mq.matches);
 };
 const map=$('#campusMap');
 place();mq.addEventListener('change',place);
 // phones: pin the map to the top of the screen so the sheet covers empty paper, not campus
 const align=()=>map?.setAttribute('preserveAspectRatio',mq.matches?'xMidYMin meet':'xMidYMid meet');align();mq.addEventListener('change',align);
 const sync=()=>document.documentElement.style.setProperty('--sheet-real',col.getBoundingClientRect().height+'px');
 new ResizeObserver(sync).observe(col);sync();
 // header actions -> one menu button
 const actions=$('.header-actions');
 if(actions&&!$('#headerMore')){
  const more=document.createElement('button');more.id='headerMore';more.className='header-more';more.type='button';
  more.setAttribute('aria-expanded','false');more.setAttribute('aria-label',t('更多：原型说明、设计演示、语言','More: prototype notes, design demo, language'));
  more.innerHTML='<span aria-hidden="true">⋯</span>';
  actions.prepend(more);
  // Proactive demo lives in the header too (the floating bell is gone)
  const pro=document.createElement('button');pro.type='button';pro.id='headerProactive';pro.className='mode-chip header-proactive';
  pro.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg><span>${t('主动提醒演示','Proactive demo')}</span>`;
  pro.onclick=()=>$('#simToggle')?.click();
  const scope=$('#scopeButton');scope?scope.before(pro):actions.append(pro);
  const close=()=>{document.body.classList.remove('header-menu');more.setAttribute('aria-expanded','false');};
  more.onclick=e=>{e.stopPropagation();const open=!document.body.classList.contains('header-menu');document.body.classList.toggle('header-menu',open);more.setAttribute('aria-expanded',String(open));};
  actions.addEventListener('click',e=>{if(e.target.closest('button,a')!==more)close();});
  document.addEventListener('click',e=>{if(!e.target.closest('.header-actions'))close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
 }
 // map key: icons only until tapped
 const key=$('#facLegend');
 if(key){
  key.setAttribute('role','button');key.tabIndex=0;key.setAttribute('aria-expanded','false');
  const toggle=()=>{const open=!key.classList.contains('open');key.classList.toggle('open',open);key.setAttribute('aria-expanded',String(open));};
  key.onclick=toggle;key.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}};
 }
}
