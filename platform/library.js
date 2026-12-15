(function(){if(window.__lib2)return;window.__lib2=1;
const S='html body section.ch.ch.ch.ch[data-k=library][data-k]';
const css='@media(max-width:899px){'+
S+'{margin-top:-14px!important;border-radius:24px 24px 0 0!important;box-shadow:0 -1px 0 0 rgba(255,255,255,.14),0 -16px 32px -20px rgba(0,0,0,.6)!important;position:relative!important;z-index:2;padding:0!important;height:calc(100svh - 62px)!important;min-height:0!important;overflow:hidden!important;display:block!important}'+
S+' .ch-in{padding:20px 16px 0!important;gap:12px!important;min-height:0!important;height:100%!important;box-sizing:border-box!important;display:flex!important;flex-direction:column!important}'+
S+' .ch-in>*{flex:none}'+
S+' .ch-in>.lb4-t{flex:1 1 auto!important;min-height:0!important;grid-template-rows:1fr 1fr!important}'+
S+' .lb4-s{display:grid!important;grid-template-columns:repeat(4,1fr)!important;gap:6px!important}'+
S+' .lb4-s{align-items:start!important}'+
S+' .lb4-s>div{min-width:0!important;padding:4px 8px 4px 0!important;display:flex!important;flex-direction:column!important;justify-content:flex-start!important;align-self:start!important;height:auto!important}'+
S+' .lb4-s>div>.n{display:block!important;height:30px!important;line-height:30px!important;margin:0!important}'+
S+' .lb4-s>div>span:last-child{display:block!important;margin-top:4px!important;min-height:28px}'+
S+' .lb4-g span{cursor:pointer;transition:background .2s,border-color .2s,transform .15s}'+
S+' .lb4-g span:active{transform:scale(.96)}'+
S+' .lb4-g span.on{background:rgba(220,47,54,.22)!important;border-color:rgba(220,47,54,.9)!important;box-shadow:0 0 0 1px rgba(220,47,54,.4)}'+
S+' .lb4-t .lt{animation:lt-in .4s cubic-bezier(.2,.8,.2,1) both}@keyframes lt-in{from{opacity:0;transform:translateY(8px) scale(.97)}to{opacity:1;transform:none}}'+
S+' .lb4-s b.num{font-size:23px!important}'+
S+' .lb4-s span:last-child{font-size:10.5px!important;line-height:1.3!important}'+
S+' .lb4-g{display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:6px!important}'+
S+' .lb4-g span{padding:0 10px!important;height:40px!important;display:flex!important;align-items:center!important;justify-content:space-between!important;font-size:12.5px!important;min-width:0!important}'+
S+' .lb4-g b.num{font-size:17px!important}'+
S+' .lb4-t{grid-template-columns:repeat(2,1fr)!important;gap:8px!important}'+
S+' .lb4-t .lt:nth-child(n+5){display:none!important}'+
S+' .lb4-t .lt{aspect-ratio:auto!important;height:auto!important;min-height:0!important}'+
S+' .lb4-t .lb{padding:8px 10px!important;font-size:12px!important;line-height:1.2!important}'+
S+' .lb4-t .lb small{font-size:10px!important}'+
S+' .lb4-t .lb b{font-size:11px!important}'+
S+' .ctas{gap:0!important;margin-bottom:76px!important;justify-content:center!important}'+
S+' .lb4-m{display:none!important}'+
S+' .ctas{display:none!important}'+
S+' .ch-in>.lb4-g{margin-bottom:10px!important}'+
S+' .ch-in>.lb4-t{margin-top:12px!important;margin-bottom:84px!important;gap:12px!important}'+
S+' .ctas .pill{min-width:230px;justify-content:center;pointer-events:none!important;cursor:default!important}'+
S+' .lb4-t{overflow:hidden!important;grid-template-rows:minmax(0,1fr) minmax(0,1fr)!important}'+
S+' .lb4-t .lt{min-height:0!important;overflow:hidden!important}'+
S+' .lb4-t .lt video{height:100%!important;object-fit:cover}'+
'html body section.ch[data-k=library] .qw-nx{display:none!important}}';
const css2='@media(max-width:899px){'+S+' .lib-bg{display:none!important}'+S+' .lib1v{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 25%;opacity:.62;z-index:0;pointer-events:none}'+S+' .lib1s{position:absolute;inset:0;z-index:0;pointer-events:none;background:linear-gradient(180deg,rgba(11,10,10,.55) 0%,rgba(11,10,10,.15) 38%,rgba(11,10,10,.55) 100%)}'+S+' .ch-in{position:relative;z-index:1}}';
const css3='section.ch[data-k=fuel],section.ch[data-k=try]{display:none!important}';
const st=document.createElement('style');st.textContent=css+css2+css3;document.head.appendChild(st);

function bind(sec){const g=sec.querySelector('.lb4-g'),t=sec.querySelector('.lb4-t');if(!g||!t||g.dataset.bd)return;g.dataset.bd='1';
 let P;try{P=mjPool()}catch(e){return}
 const keys=Object.keys(MGN),ar=document.documentElement.lang!=='en';
 const nm=o=>(ar?o.ar:o.n).replace(/[&<>"]/g,'');
 const tile=(o,lk)=>'<div class="lt'+(lk?' lk':'')+'"><video muted loop playsinline autoplay preload="auto" src="'+VPV(o.u)+'" poster="'+VTH(o.u)+'"></video><div class="lb"><small>'+(lk?(ar?'مقفل · داخل المنصة':'LOCKED · INSIDE'):MGN[o.g][ar?1:0])+'</small>'+(lk?'<b>██████ ████</b>':nm(o))+'</div></div>';
 [...g.children].forEach((c,i)=>{c.onclick=()=>{
  [...g.children].forEach(x=>x.classList.remove('on'));c.classList.add('on');
  const k=keys[i],v=P.sub.filter(o=>o.g===k).slice(0,3),lk=P.sub.filter(o=>o.g!==k&&o.g===keys[(i+1)%keys.length])[0]||P.sub[0];
  t.innerHTML=v.map(o=>tile(o,0)).join('')+tile(lk,1);
  t.querySelectorAll('video').forEach(x=>{x.play().catch(()=>{})});
  const b=c.querySelector('b'),n=+b.textContent||0;let s=0;const st=performance.now();(function f(now){const p=Math.min(1,(now-st)/500);b.textContent=Math.round(n*p);if(p<1)requestAnimationFrame(f);else b.textContent=n})(st);
 }});
}
setInterval(()=>{const sec=document.querySelector('section.ch[data-k=library]');if(sec)bind(sec)},500);
setInterval(()=>{const sec=document.querySelector('section.ch[data-k=library]');if(!sec||sec.dataset.lv)return;sec.dataset.lv='1';const v=document.createElement('video');v.className='lib1v';v.src='vid/hero-mobile-m.mp4';v.muted=true;v.loop=true;v.playsInline=true;v.autoplay=true;v.setAttribute('muted','');const s=document.createElement('div');s.className='lib1s';sec.prepend(s);sec.prepend(v);v.play().catch(()=>{})},500);
})();
