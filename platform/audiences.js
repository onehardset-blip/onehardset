/* Audience pages (preview): the same home sections, with their own order and words. Phone layout only for now. */
(function(){
const ORDER0=PHONE_ORDER.slice(), STORY0=Object.assign({},STORY), NX0=Object.assign({},NX);
const chOrder0=chOrder, sections0=sections, qWall0=qWall, sAsks0=sAsks;
/* coach section: the text explains the screen. The three boxes are the three cases the phone plays, in order */
/* when the finger stops on the suggestion or the history: lift it out of the phone, centred on the screen and easy to read, then drop it back */
/* room under the history so it never hides behind the "next exercise" bar, for the finger and for the visitor */
window.coachPad=w=>{if(w.document.getElementById("cz-pad"))return;const d=w.document,m=d.querySelector(".pg.on .more2"),nav=d.querySelector(".pl-nav");if(!m||!nav)return;
 /* the history ends above the fixed bar AND above the coach orb that sits on its left, so the + is never pressed next to it */
 const end=d.documentElement.scrollHeight-(m.getBoundingClientRect().bottom+w.scrollY),need=Math.max(0,Math.round(w.innerHeight-nav.getBoundingClientRect().top+70-end));
 d.head.insertAdjacentHTML("beforeend",'<style id="cz-pad">.pg .more2{margin-bottom:'+need+'px!important}</style>')};
/* one smooth, quick scroll inside the phone, the same on every browser */
window.coachScroll=(w,to,ms)=>new Promise(done=>{const y0=w.scrollY,t0=w.performance.now(),step=now=>{const x=Math.min(1,Math.max(0,(now-t0)/ms)),e=x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;w.scrollTo({top:y0+(to-y0)*e,behavior:"instant"});x<1?w.requestAnimationFrame(step):done()};w.requestAnimationFrame(step)});
window.coachZoom=async function(el,fr,t,off){const sl=ms=>new Promise(r=>setTimeout(r,ms)),fw=fr.contentWindow,vw=document.documentElement.clientWidth,r=el.getBoundingClientRect(),f=fr.getBoundingClientRect(),q=t.getBoundingClientRect(),s=f.width/fr.offsetWidth;
 const x=f.left+(q.left+q.width/2)*s,y=f.top+(q.top+q.height/2)*s,w0=q.width*s,W=Math.max(220,Math.min(vw-28,w0*1.45)),k=W/q.width,H=q.height*k;if(y<24||y>innerHeight-24)return;/* the phone is not on screen (page refreshed further down): show nothing */
 /* an exact copy: every element keeps the styles it has inside the phone, then the whole box is scaled up.
    Same font, same line breaks, same colours */
 const c=document.importNode(t,true),from_=[t,...t.querySelectorAll("*")],to_=[c,...c.querySelectorAll("*")];
 from_.forEach((e,i)=>{const cs=fw.getComputedStyle(e);let css="";for(const p of cs)css+=p+":"+cs.getPropertyValue(p)+";";const n=to_[i];n.removeAttribute("class");n.removeAttribute("id");n.setAttribute("style",css+"animation:none;transition:none"+(/auto|scroll/.test(cs.overflowX+cs.overflowY)?";overflow:hidden":""))});
 c.style.margin="0";c.style.width=q.width+"px";c.style.height=q.height+"px";c.style.boxShadow="none";c.style.transformOrigin="0 0";c.style.position="absolute";c.style.left="0";c.style.top="0";c.style.right="auto";c.style.transform="scale("+k+")";
 let solid=fw.getComputedStyle(fw.document.body).backgroundColor;for(let p=t.parentElement;p&&p!==fw.document.body;p=p.parentElement){const bg=fw.getComputedStyle(p).backgroundColor;if(/^rgb\(/.test(bg)){solid=bg;break}}
 const b=document.createElement("div");b.className="cz";b.style.cssText="width:"+W+"px;height:"+H+"px;background:"+solid+";border-radius:"+(parseFloat(fw.getComputedStyle(t).borderTopLeftRadius)||14)*k+"px";b.appendChild(c);
 document.body.appendChild(b);
 const L=vw>=900?r.left+r.width/2-W/2:(vw-W)/2,T=Math.max(76,Math.min(innerHeight-H-16,y-H/2));/* part of the page itself (not fixed to the screen): the browser scrolls it with everything else, so it cannot lag or shake */
 b.style.position="absolute";b.style.left="0px";b.style.top="0px";{const o=b.getBoundingClientRect();b.style.left=(L-o.left)+"px";b.style.top=(T-o.top)+"px"}
 const from="translate("+(x-(L+W/2))+"px,"+(y-(T+H/2))+"px) scale("+w0/W+")";t.style.opacity=".15";
 const go=(a,c,ms)=>b.animate([a,c],{duration:ms,easing:"cubic-bezier(.3,.7,.2,1)",fill:"forwards"}).finished.catch(()=>{});
 await go({transform:from},{transform:"none"},450);
 /* the same white pulsing frame the phone puts around what it points at */
 {const dk="0 20px 50px rgba(0,0,0,.65)",no="0 0 0 0 rgba(255,255,255,0),"+dk,on="0 0 0 2px #fff,0 0 14px 3px rgba(255,255,255,.45),"+dk;b.animate([{boxShadow:no,offset:0},{boxShadow:on,offset:.1},{boxShadow:on,offset:.9},{boxShadow:no,offset:1}],{duration:3400})}
 /* the way back looks up where the box and its source are now, so it lands on the right place after any scroll */
 /* the box follows its source every frame: if the page above changes height (images, fonts) or the phone moves, the box moves with it and never drifts */{const t0=Date.now();let gone=0;while(Date.now()-t0<3400&&!off()&&el.isConnected){await new Promise(r=>requestAnimationFrame(r));if(!t.isConnected||!fr.isConnected)break;const f1=fr.getBoundingClientRect(),q1=t.getBoundingClientRect(),s1=f1.width/fr.offsetWidth,y1=f1.top+(q1.top+q1.height/2)*s1;if(vw>=900)continue;/* laptop: the box stays on the page next to the phone and scrolls away with it, it never chases the screen */if(y1<-30||y1>innerHeight+30){gone=1;break}const T1=Math.max(76,Math.min(innerHeight-H-16,y1-H/2)),o1=b.getBoundingClientRect();b.style.top=(parseFloat(b.style.top)+T1-o1.top)+"px";b.style.left=(parseFloat(b.style.left)+L-o1.left)+"px"}if(gone){b.remove();t.style.opacity="";return}}
 const back=()=>{const bb=b.getBoundingClientRect(),bx=bb.left+bb.width/2,by=bb.top+bb.height/2,f2=fr.getBoundingClientRect(),q2=t.getBoundingClientRect(),s2=f2.width/fr.offsetWidth;return"translate("+(f2.left+(q2.left+q2.width/2)*s2-bx)+"px,"+(f2.top+(q2.top+q2.height/2)*s2-by)+"px) scale("+q2.width*s2/W+")"};
 t.style.transition="opacity .38s ease";t.style.opacity="";await go({transform:"none",opacity:1},{transform:back(),opacity:0},380);b.remove();t.style.transition=""};
{let src=coachHand.toString();const mark="const ms=sel===NAME?2200:3600;";if(src.includes(mark)){
  /* the option name and video are only a quick glance: the suggestion and the table are the point */
  src=src.replace(mark,'if(sel===NOTE||sel===HIST+" .fld"){await window.coachZoom(el,fr,t,off);continue}const ms=sel===NAME?650:3600;');const sub=(a,b)=>{if(src.includes(a))src=src.replace(a,()=>b)};
  sub("x.getClientRects().length);","x.getClientRects().length);window.coachPad(w);");
  sub('w.scrollTo({top:to,behavior:"smooth"});await sl(fast?320:800)','/* the finger heads for its target while the page scrolls to it, it never waits at the old spot */{const d0=to-w.scrollY,q0=t.getBoundingClientRect(),f0=fr.getBoundingClientRect(),s0=f0.width/fr.offsetWidth,p0=n.getBoundingClientRect(),px0=q0.left+q0.width/2,py0=act==="read"?Math.min(q0.bottom-d0+30,w.innerHeight-110):q0.top-d0+q0.height/2;i.__pre=1;move("translate("+Math.round(f0.left+px0*s0+2-(p0.left+i.offsetLeft+i.offsetWidth/2))+"px,"+Math.round(f0.top+py0*s0+11-(p0.top+i.offsetTop+i.offsetHeight/2))+"px) scale(1)",450)}await window.coachScroll(w,to,450)');
  sub("fast?350:800","(i.__pre?(i.__pre=0,70):fast?350:500)");
  sub("await softSwap(w,t)}else t.click();await move(to+\" scale(1)\",200);","await softSwap(w,t)}else t.click();await move(to+\" scale(1)\",130);if(sel===SW)await sl(100);");
  sub('HIST+" .fld"].includes(COACH[k%COACH.length][1])?30:400','HIST+" .fld",SW,HIST+" summary"].includes(COACH[k%COACH.length][1])?30:400');
  sub("if(sel===SW){await sl(180);","if(sel===SW){await sl(60);");sub('w.scrollTo({top:to2,behavior:"smooth"});',"window.coachScroll(w,to2,450);");sub(",850);continue}",",450);continue}");src=src.split('[NOTE,NAME,HIST+" .toggle-ico",HIST+" .fld"]').join('[NOTE,NAME,SW,HIST+" summary",HIST+" .toggle-ico",HIST+" .fld"]');
  /* switching option: stay where the video and the buttons are both in view, press, then go down to the suggestion */
  for(let i=COACH.length-1;i>=0;i--){if(COACH[i][1]===NAME)COACH.splice(i,1);else if(COACH[i][1]===SW)COACH[i]=["tap",SW,COACH[i][2],560];else if(COACH[i][0]==="shut")COACH[i]=["tap",HIST+" .toggle-ico",0,300]}
  (0,eval)("window.coachHand="+src)}
 document.head.insertAdjacentHTML("beforeend","<style>.ch[data-k=coach] .iph .tr4-hint:not(.lft) b{right:-20px!important}@media screen{html body .ch.ch.ch[data-k=ghoul]{border-radius:34px 34px 0 0!important;box-shadow:0 -1px 0 0 rgba(255,255,255,.16),0 -18px 34px -16px rgba(0,0,0,.65)!important}html body .ch.ch.ch:not([data-k=hook]):not([data-k=coach]){min-height:calc(100svh - 22px)!important;align-items:center}html body .ch.ch.ch:not([data-k=hook]):not([data-k=coach]):not([data-k=problem]):not([data-k=pricing]) .ch-in{padding-block:24px 20px!important}html body .ch.ch.ch[data-k=problem] .ch-in{padding-block:28px 22px!important}html body .ch.ch.ch[data-k=problem] .pv-fl .iph{max-width:min(300px,calc((100svh - 420px)*.4613))!important}html body .ch.ch.ch[data-k=coach]{padding-top:10px!important;padding-bottom:8px!important}html body .ch.ch.ch[data-k=coach] .c4-ph .iph{height:clamp(380px,calc(100svh - 410px),512px)!important}}@media screen{.gh-stage{position:relative;display:grid;justify-items:center;padding:10px 0}.ch[data-k=ghoul] .gq-k,.ch[data-k=ghoul] .gq-n{display:none!important}html body .ch.ch.ch.ch[data-k=ghoul][data-k=ghoul]{padding-bottom:0!important}html body .ch.ch.ch.ch[data-k=ghoul][data-k=ghoul] .ch-in{padding-block:12px 6px!important}.ch[data-k=ghoul] .gq{gap:6px!important}.ch[data-k=ghoul] .gq-i{line-height:1.5!important}html body .ch.ch.ch.ch[data-k=ghoul][data-k=ghoul] .ch-in{padding-top:8px!important}.gh-stage{padding:2px 0!important}.gh-ph{position:relative;z-index:3;display:grid;place-items:center;pointer-events:none;will-change:transform}.gh-ph .iph{height:clamp(300px,calc(100svh - 416px),512px)!important;transition:filter .8s ease}.gh-stage.done .gh-ph .iph{filter:brightness(.45) saturate(.8)}.gh-zm{position:absolute;z-index:4;width:373px;height:430px;border-radius:20px;overflow:hidden;opacity:0;pointer-events:none;transform-origin:50% 50%;box-shadow:0 20px 50px rgba(0,0,0,.6)}.gh-zm iframe{position:absolute;left:-10px;top:-102px;width:393px;height:620px;border:0;background:transparent}.gh-ph .tr4-hint{display:none!important}.p3x{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0;direction:rtl}.p3x>div{display:grid;gap:3px;text-align:center;padding:10px 6px;border:1px solid rgba(255,255,255,.13);border-radius:14px;background:rgba(14,10,10,.3)}.p3x b{font-size:12px;font-weight:700;color:#fff}.p3x span{font-size:10.5px;line-height:1.5;color:rgba(255,255,255,.6)}html body .ch.ch[data-k=three][data-k] h2.big4{font-size:min(29px,6.6vw)!important}html body section.ch.ch.ch.ch[data-k=three][data-k][data-k]:not([data-k=hook]):not([data-k=coach]){min-height:calc(100svh - 22px)!important;align-items:flex-start!important}html body #main .ch.ch.ch.ch[data-k=three][data-k]>.ch-in{padding-top:60px!important}html body section.ch.ch.ch.ch[data-k=problem][data-k][data-k]:not([data-k=hook]):not([data-k=coach]){align-items:flex-start!important}html body section.ch.ch.ch.ch[data-k=problem][data-k][data-k]:not([data-k=hook]):not([data-k=coach])>.ch-in{padding-top:26px!important}html body .ch.ch.ch[data-k=problem][data-k] .pv-c>ul.pv-n{margin-top:0!important;gap:4px!important}html body section.ch.ch.ch.ch.ch[data-k=ghoul][data-k]{min-height:calc(100svh - 22px)!important}html body section.ch.ch.ch.ch.ch[data-k=coach][data-k]{min-height:calc(100svh - 22px)!important;align-items:flex-start!important}html body section.ch.ch.ch.ch.ch[data-k=asks][data-k]{min-height:calc(100svh - 22px)!important;display:flex!important;flex-direction:column;justify-content:flex-start;padding:40px 0 24px!important}html body section.ch.ch.ch.ch.ch[data-k=asks][data-k] .sm{gap:12px;margin-top:20px}html body section.ch.ch.ch.ch.ch[data-k=asks][data-k] .sm-b{min-height:92px}html body section.ch.ch.ch.ch[data-k=measure][data-k]{margin-top:-14px!important;border-radius:24px 24px 0 0!important;box-shadow:0 -16px 32px -20px rgba(0,0,0,.6)!important;position:relative!important;z-index:2}html body section.ch.ch.ch.ch[data-k=problem][data-k][data-k]:not([data-k=hook]):not([data-k=coach]){min-height:calc(100svh - 22px)!important}.ch[data-k=ghoul] .gq-eb{color:var(--red)!important;font-size:11.5px!important;font-weight:600!important}.ch[data-k=ghoul] .gq-i{margin-top:8px!important;margin-bottom:18px!important}.ch[data-k=ghoul] .gq-g{gap:0!important;padding:0 4px!important;border:1px solid rgba(255,255,255,.13);border-bottom:0;border-radius:15px 15px 0 0;background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.025));box-shadow:inset 0 -1px 0 rgba(255,255,255,.12)}.ch[data-k=ghoul] .gq-g button{position:relative;height:32px;padding:0 4px!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;transform:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;font-size:12.5px!important;color:rgba(255,255,255,.5)!important;transition:color .25s!important}.ch[data-k=ghoul] .gq-g button::after{content:'';position:absolute;left:26%;right:26%;bottom:-1px;height:2px;border-radius:2px;background:var(--red);box-shadow:0 0 10px 1px rgba(var(--rgb),.7);transform:scaleX(0);transition:transform .3s}.ch[data-k=ghoul] .gq-g button[aria-selected=true]{color:#fff!important}.ch[data-k=ghoul] .gq-g button[aria-selected=true]::after{transform:scaleX(1)}.ch[data-k=ghoul] .gq-t{margin-top:-6px;gap:6px!important;flex-wrap:wrap;justify-content:center;padding:8px 8px 10px!important;border:1px solid rgba(255,255,255,.13);border-top:0;border-radius:0 0 15px 15px;background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.025))}.ch[data-k=ghoul] .gq-t::before{content:'جرّب بنفسك.. اضغط على أي سؤال';order:-1;width:100%;text-align:center;font-size:10.5px;color:rgba(255,255,255,.45);margin-bottom:3px}html[lang^=en] .ch[data-k=ghoul] .gq-t::before{content:'Try it yourself.. tap any question'}.ch[data-k=ghoul] .gq-t button{display:flex;align-items:center;padding:4px 10px!important;border:1px solid rgba(var(--rgb),.45)!important;border-radius:99px!important;background:none!important;box-shadow:none!important;font-size:11px!important;font-weight:600;color:rgba(255,255,255,.7)!important;white-space:nowrap;transition:.25s}.ch[data-k=ghoul] .gq-t button::before{display:none}.ch[data-k=ghoul] .gq-t button[aria-pressed=true]{color:#fff!important;border-color:var(--red)!important;background:rgba(var(--rgb),.2)!important;box-shadow:0 0 10px rgba(var(--rgb),.35)!important}.gh-stage .gq-app{display:none!important}.gh-fg{position:absolute;left:0;top:0;width:34px;height:34px;color:#f6b042;z-index:6;pointer-events:none;opacity:0;filter:drop-shadow(0 2px 5px rgba(0,0,0,.7))}.gh-fg svg{width:100%;height:100%}.gh-rg{position:absolute;width:56px;height:56px;border-radius:50%;border:2px solid #fff;z-index:5;pointer-events:none;opacity:0}.gh-lb{position:absolute;z-index:6;padding:6px 11px;border-radius:99px;background:#fff;color:#111;font-size:12.5px;font-weight:700;white-space:nowrap;pointer-events:none;opacity:0;box-shadow:0 6px 18px rgba(0,0,0,.5)}}.cz{position:fixed;z-index:8000;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,.65);pointer-events:none}html body #main .big4.c4-long{font-size:clamp(30px,8.6vw,56px)!important;line-height:1.35!important}.cz.tb .tbl-w{overflow:visible}.cz.tb .tbl{width:100%;min-width:0;table-layout:auto}.cz.tb .tbl th,.cz.tb .tbl td{padding:7px 5px}</style>")}
/* once the visitor takes over the coach phone, its set rows, rest timer, units and pin work like the app */
setInterval(()=>{document.querySelectorAll('.ch[data-k=coach] .iph.used iframe').forEach(fr=>{try{const w=fr.contentWindow;if(!w||!w.document.body||w.__live)return;w.__live=1;
 w.__FRAME="log";
 /* what is tried in the preview phone stays in the preview: never written over the visitor's own saved data */
 w.save=()=>{};
 /* pinning is blocked in every preview frame: lift the block just for that press */
 w.addEventListener("click",e=>{if(!e.target.closest||!e.target.closest("[data-pin],[data-unpin]"))return;const f=w.__FRAME;w.__FRAME="";setTimeout(()=>w.__FRAME=f,0)},true)}catch(e){}})},300);
const sCoach0=sCoach;window.sCoach=function(){const h=sCoach0();if(!isAr())return h;
 const S3=[["أول مرة","ما قد لعبت التمرين؟ يقول لك كيف تختار وزنك."],["كمّلت عدّاتك","وصلت أعلى المطلوب؟ يزيد وزنك الجلسة الجاية."],["ما كمّلتها","نقصت عدّاتك؟ ينزّل الوزن عشان ترجع تبني صح."]];
 return h.replace(/(<p class="lead4 c4-l"[^>]*>)[\s\S]*?<\/p>/,(m,p)=>p+"الغول ما ينسى: يشوف آخر جلسة لك ويقول لك بالضبط كم تشيل وكم عدّة تجيب. كل اللي عليك تسجّل وزنك وعدّاتك وشدّتك.</p>")
  .replace(/<p class="c4-tag"[^>]*>[\s\S]*?<\/p>/,"")
  .replace(/(<h2 class="big4)("[^>]*>)[\s\S]*?<\/h2>/,(m,a,p)=>a+p+words("مع الغول تتمرن بخطة مدروسة<br>!على !سجلك، !مو !بالإحساس.")+"</h2>")
  .replace(/<ol class="c4-s">[\s\S]*?<\/ol>/,'<ol class="c4-s">'+S3.map((x,i)=>'<li data-a="up"><span class="num">0'+(i+1)+"</span><div><b>"+x[0]+"</b><small>"+x[1]+"</small></div></li>").join("")+"</ol>")};
const P='<small class="hk-pl">Plus</small>';
const TAIL=["try","why","pricing","proof","faq","store","asks","start"];
const AUD={
 beginner:{card:"توّي أبدأ.. وما أعرف وش أسوي.",name:"المبتدئ",
  h:["أول يوم بالنادي..","وما تدري من وين تبدأ؟"],
  hooks:[["تلف بين الأجهزة..","ما تدري إيش تتمرن؟","تدخل وتمرين اليوم مكتوب لك، بالمجموعات والعدّات."],
   ["خايف تسويها غلط..","وتتأذى؟","كل تمرين بفيديو يوريك الحركة قبل ما تشيل."],
   ["تستحي تسأل..","أو تنتظر المدرب؟","جوالك بيدك وتمرينك فيه، وما تحتاج تنتظر أحد."]],
  three:["الجهاز مشغول، أو التمرين ما ناسبك؟<br>!عندك !غيره.","لكل تمرين 3 خيارات بفيديو مشروح، وثبّت اللي يريّحك.",["Hack Squat","Machine Squat","Front Squat"]],
  order:["plan","library","problem","feel","coach","ghoul","fuel","recipes"],
  story:{plan:["أسبوعك الأول","تدخل النادي..<br>!وأنت !عارف !وش !تلعب."],
   fuel:["أكلك · اختياري بالبداية","ابدأ بتمرينك..<br>!والأكل !خطوة !خطوة.","ما يلزم تحسب أكلك من أول يوم. ولما تبغى، سعراتك محسوبة لك."],
   recipes:["كتب الوصفات · تنباع لحالها","كل صح..<br>!من !غير !ما !تحسبها."],
   start:[null,null,"أول شهر أوزانك تتحرك. التزم عليها، وجسمك يلحقها. أول 14 يوم علينا."]}},
 stalled:{card:"أتمرن من سنين.. وجسمي هو هو.",name:"الواقف مكانه",
  h:["3 سنين بالنادي..","وجسمك هو هو؟"],
  hooks:[["مو قلة تعب..","ماشي بدون خطة.","خطة 10 أسابيع، وكل جلسة تبني على اللي قبلها."],
   ["أكلك بتطبيق ووزنك بالملاحظات..","وين الخلل؟","تمرينك وأكلك وخطواتك والكارديو ووزنك في مكان واحد."],
   ["ترفع على حماسك..","وكتفك يشتكي؟","اقتراح وزن من سجلك: متى تزيد ومتى تثبّت. "+P]],
  order:["feel","problem","ghoul","measure","plan","coach","fuel","recipes","library"],
  story:{coach:["ضمن باقة Plus","تزيد ولا<br>!تثبّت؟","سؤال كل جلسة. المدرب يرجع لسجلك: خلصتها وباقي فيك حيل؟ يزيدك. تعثرت؟ ينزّلك."],
   recipes:["كتب الوصفات · تنباع لحالها","تمرينك ماشي..<br>!وأكلك !هو !الناقص."]}},
 pro:{card:"ألعب من سنين.. وكل تفصيلة تفرق.",name:"المحترف",
  h:["مدربك يشوف صورك..","بس ما يشوف تمرينك."],
  hooks:[["لحالك أو مع مدرب..","كل شي مكتوب؟","وزنك وعدّاتك وجهدك بكل مجموعة، وأكلك وخطواتك والكارديو."],
   ["4 تطبيقات..","عشان جسم واحد؟","تمرينك وأكلك وخطواتك والكارديو ووزنك، كلها بمكان واحد."],
   ["وين أنت واقف؟","اسأل الغول.","يقرا سجلك ويقولك وش التمارين اللي ما تتحرك. "+P]],
  order:["ghoul","feel","coach","problem","fuel","measure","plan","library","recipes"],
  story:{problem:["سجلّك","كل مجموعة..<br>!بوزنها !وجهدها."],
   fuel:["ماكروزك","بروتين وكارب ودهون..<br>!بالجرام.","سجّل أكلك وشوف كم باقي لك اليوم، ومويتك، ووزنك بمتوسط الأسبوع."],
   recipes:["كتب الوصفات · تنباع لحالها","ماكروز كل وجبة..<br>!معروف."],
   start:[null,null,"لحالك أو مع مدربك، كل تفصيلة قدامك. أول 14 يوم علينا."]}},
 women:{card:"أبي أنحف وأشد.. وأخاف يعرض خصري.",name:"البنات",
  h:["خايفة تمرين غلط..","يعرّض خصرك؟"],
  hooks:[["فستانك ما عاد يدخل؟","وترجعين بحماس؟","هالمرة ارجعي بخطة، مو بالحماس لحاله."],
   ["ساعة كارديو..","وتطلعين؟","المقاومة هي اللي ترسم، وكل حركة بفيديو."],
   ["ما تدرين..","بأي وزن تلعبين؟","الغول يقرا أسابيعك اللي فاتت ويقترح وزنك، وإذا ثقل يخففه. "+P]],
  three:["ما ارتحتي للجهاز؟<br>!عندك !غيره.","لكل تمرين 3 خيارات بالفيديو، وثبّتي اللي يريّحك.",["Smith Machine Lunge","Barbell Lunge","DB Step Up"]],
  order:["plan","library","problem","feel","coach","ghoul","fuel","recipes"],
  story:{plan:["أسبوعك الأول","ادخلي النادي..<br>!وأنتِ !عارفة !وش !تلعبين."],
   problem:["لحالك","ما تروحين إلا..<br>!إذا !راحت !صاحبتك؟","ادخلي لحالك وأنتِ عارفة وش تلعبين بالملي، ووزنك وعدّاتك تسجلينها بضغطة."],
   feel:[null,"كم رفعتي<br>!المرة !اللي !فاتت؟"],
   fuel:["أكلك","اليوم ما عجبك جسمك..<br>!وبكرة !ما !تاكلين؟","الجوع مو خطة. سعراتك محسوبة لهدفك، ووزنك بمتوسط الأسبوع."],
   recipes:["كتب الوصفات · تنباع لحالها","دايت..<br>!تقدرين !تكملينه."],
   start:[null,null,"ادخلي لحالك وأنتِ عارفة وش تلعبين. أول 14 يوم علينا."]}},
 older:{coach:"<span class='ld'>قل له إن ركبتك أو ظهرك يتعبك، وما ينساها:</span><span class='tri'><span>وش يضايقك</span><span>وش أجهزتك</span><span>كم تشيل</span></span><span class='nd'>وإذا فيه ألم يقول لك راجع مختص.<br>هو مدرب، مو دكتور.</span>",card:"أنا كبير في السن.. وأخاف أجيب العيد.",name:"كبار السن",
  h:["خايف تأذي ركبتك..","فتدفع للمدرب مبلغ وقدره؟"],
  hooks:[["كل تمرين قدامك..","بالفيديو.","شوف الحركة قبل تسويها، وإذا ما ارتحت لها بدّلها. من 99 ريال بالشهر."],
   ["مو كل كارديو..","يناسبك.","خطة الكارديو والخطوات تراعي عمرك ووزنك وطولك."],
   ["قال الدكتور قوّ رجولك..","بس ما قال لك كيف؟","خطة مكتوبة لك، ولكل تمرين 3 خيارات."]],
  three:["ما ارتاحت ركبتك؟<br>!عندك !غيره.","لكل تمرين 3 خيارات بالفيديو، وثبّت اللي يريّحك.",["Leg Press","Belt Squat","High-Bar Back Squat"]],
  order:["library","plan","feel","coach","ghoul","fuel","recipes"],
  story:{plan:["خطتك","خطوة..<br>!بخطوة.","استشر دكتورك قبل تبدأ."],
   library:[null,"شوف الحركة..<br>!قبل !ما !تسويها.","فيديو لكل تمرين يوريك التكنيك. ولو ما ارتحت لحركة، عندك غيرها."],
   recipes:["كتب الوصفات · تنباع لحالها","أكل مرتّب..<br>!بدون !حيرة."]}}};
let cur=null;
const esc2=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");

window.qWall=function(){const h=qWall0();if(!cur)return h;const a=AUD[cur],t=document.createElement("template");t.innerHTML=h;
 const h1=t.content.querySelector("h1.hk-h");h1.innerHTML=esc2(a.h[0])+"<br><em>"+esc2(a.h[1])+"</em>";
 t.content.querySelectorAll(".hk-i").forEach((x,i)=>{const k=a.hooks[i];x.querySelector(".hk-q").innerHTML=esc2(k[0])+" <em>"+esc2(k[1])+"</em>";x.querySelector(".hk-a").innerHTML=k[2]});
 const p=t.content.querySelector(".ohs-p");if(a.coach&&p)p.innerHTML=a.coach;
 return t.innerHTML};

const PICK={
 beginner:["توّك تبدأ؟","أول يوم بالنادي..<br>وما تدري وش تسوي؟","ابدأ من هنا"],
 stalled:["تتمرن من سنين؟","تعبت..<br>وجسمك للحين هو هو؟","اعرف وين الخلل"],
 pro:["متقدم أو تنزل بطولات؟","تفصيلة وحدة ضايعة..<br>تفرق معك؟","شوف أدواتك"],
 women:["للبنات","تبين تنحفين وتشدّين..<br>بدون ما يعرض خصرك؟","صفحتك هنا"],
 older:["فوق الخمسين؟","ركبك وظهرك<br>صاروا يشتكون؟","ابدأ بهدوء"]};
/* five sentences in the visitor's own words, all on screen at once; each one is the button to its page */
const SAY={beginner:["أنا مبتدئ","توّي أبدأ، وما أدري وش أسوي"],
 stalled:["لي من سنة لـ3 سنين بالنادي","وجسمي ثابت، ما يتغيّر"],
 pro:["أتمرّن من 8 سنين وفوق","أو أنزل بطولات، وكل تفصيلة عندي تفرق"],
 women:["للبنات: أخاف خصري يعرض","من تمرين غلط، وأبغى أنحف وأتشدّد"],
 older:["أنا كبير في السن","رايح النادي عشان ركبي وظهري، وأخاف أجيب العيد"]};
function picker(){return'<div class="sm">'+Object.keys(AUD).map(k=>'<button type="button" class="sm-b" data-aud="'+k+'"><span><b>'+SAY[k][0]+'</b><em>'+SAY[k][1]+'</em></span><i aria-hidden="true">‹</i></button>').join("")+'</div>'}
window.sAsks=function(){
 return sAsks0().replace(/<div class="oh2">[\s\S]*<\/div><\/div><\/section>/,'<div class="oh2"><h2 class="oh2-h">أنت<em>أي واحد فيهم؟</em></h2><p class="pk-sub">اضغط على اللي يشبهك وشوف ليش تحتاج هالمنصة.</p>'+picker()+'</div></div></section>')};

/* each phone shows the app's own workout screen, built with the app's classes; nothing inside it can be pressed */
const SCR={"Hack Squat":{day:"سفلي 1",i:3,of:5,work:"3 × 4, 6, 8",rpe:"~9",rest:"3–5 دقيقة",wu:"2–4"},
 "Leg Press":{day:"سفلي 2",i:2,of:6,work:"3 × 8",rpe:"~8-9",rest:"1–2 دقيقة",wu:"2–4"},
 "Smith Machine Lunge":{day:"أرجل 2",i:3,of:6,work:"2 × 8",rpe:"~9-10",rest:"3–4 دقيقة",wu:"2–3"}};
function three(){const a=(AUD[cur]||AUD.beginner).three;let V={},I={},TH=u=>"";try{V=VIDEOS}catch(e){}try{I=IC}catch(e){}try{TH=VTH}catch(e){}
 let sv="";try{sv=(iph("today").match(/<svg[\s\S]*?<\/svg>/)||[""])[0]}catch(e){}
 const d=SCR[a[2][0]],LB=["الأساسي","الخيار الأول","الخيار الثاني"];let ar=true;try{ar=isAr()}catch(e){}
 const ph=(n,i)=>{const x=DATA.N.find(y=>y[0]===n)||[n,n],u=V[n]||"";
  const px=(k,v)=>'<div><small>'+k+'</small><b class="num" dir="auto">'+v+'</b></div>';
  const scr='<div class="sc-sb" dir="ltr"><span>9:41</span><i></i><b>'+sv+'</b></div><div class="pl-top"><span class="ibtn back">'+(I.back||"")+'</span><div class="pl-t"><b>'+d.day+'</b><span class="num">الأسبوع 1 · المرحلة 1 · البناء</span></div><span class="pl-clock num">0:1'+(4+i*2)+'</span></div>'+
   '<div class="pl-seg">'+Array.from({length:d.of+1},(_,k)=>'<i class="'+(k===d.i?"cur":k<d.i?"done":"")+'"></i>').join("")+'</div>'+
   '<div class="xh"><video data-src="'+u+'" poster="'+(u?TH(u):"")+'" muted loop playsinline preload="none" data-auto="1"></video><span class="no num" dir="ltr">'+d.i+' / '+d.of+'</span><span class="vid">'+(I.play||"")+'شاهد الشرح</span></div>'+
   '<div class="xt"><h2>'+x[1]+'</h2><div class="en">'+x[0]+'</div></div>'+
   '<div class="px">'+px("مجموعات العمل",d.work)+px("RPE",d.rpe)+px("راحة",d.rest)+px("إحماء",d.wu)+'</div>'+
   '<div class="swaps">'+LB.map((l,k)=>'<span class="swap" aria-pressed="'+(k===i)+'">'+l+'</span>').join("")+'</div>'+
   '<div class="pin-r"><span class="btn btn-r sm">ثبّت هذا التمرين لي</span><small class="mute">يصير هو الافتراضي في الأسابيع الجاية</small></div>'+
   '<div class="pl-nav"><span class="btn btn-o">'+(I.back||"")+'</span><span class="btn btn-r">التمرين التالي '+(I.arr||"")+'</span></div><span class="p3-orb"><span class="cx-orb"><i></i><i></i><i></i></span></span><div class="sc-home"></div>';
  return'<figure class="p3 p3-'+i+'" data-q="'+i+'"><div class="p3-ph"><div class="p3-f" inert><div class="sc" dir="rtl">'+scr+'</div></div></div><figcaption><b>'+(ar?LB:["Main","Option 1","Option 2"])[i]+'</b></figcaption></figure>'};
 /* laptop only (hidden on phones): the workout numbers, the three option buttons, the background */
 
 const st=(k,v,s)=>'<div><small>'+k+'</small><b class="num" dir="ltr">'+v+'</b><em>'+s+'</em></div>';
 const extra='<div class="p3st">'+st(ar?"كم عدّة تلعب":"Reps",d.work.split("×")[1].trim().replace(/, /g," · "),ar?"لكل مجموعة":"per set")+st(ar?"كم شدّة التمرين":"Effort",d.rpe,ar?"RPE من 10":"RPE out of 10")+st(ar?"كم ترتاح":"Rest",d.rest.replace(" دقيقة",""),ar?"دقايق":"minutes")+'</div>'+
  '<div class="p3op" role="group">'+(ar?LB:["Main","Option 1","Option 2"]).map((l,k)=>'<button type="button" data-p3="'+k+'" aria-pressed="'+(k===0)+'">'+l+'</button>').join("")+'</div>';
 let seed=7,balls="";const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647;
 for(let i=0;i<34;i++){const big=i%6===0,sz=big?11+Math.round(rnd()*5):3+Math.round(rnd()*4);
  balls+='<s style="left:'+(2+(i*29.7)%96).toFixed(1)+'%;top:'+(12+rnd()*84).toFixed(1)+'%;width:'+sz+'px;height:'+sz+'px;opacity:'+(big?.95:.5+rnd()*.4).toFixed(2)+';animation-duration:'+(5+rnd()*6).toFixed(1)+'s;animation-delay:-'+(rnd()*9).toFixed(1)+'s"></s>'}
 let dots="";try{dots=agentDots()}catch(e){}
 const orbit='<div class="c4-orbit" aria-hidden="true"><i class="r1"></i><i class="r2"></i><i class="r3"></i></div>';
 return'<section class="ch dk" data-k="three" data-tr="up"><div class="p3bl" aria-hidden="true">'+balls+'</div><div class="ag4-pt" aria-hidden="true">'+dots+'</div><div class="ch-in"><div class="oh2"><p class="p3k">'+(ar?"وأنت تتمرن":"While you train")+'</p><h2 class="big4">'+words(ar||cur?a[0]:"Machine taken, or not your exercise?<br>You have another.")+'</h2><p class="lead4">'+(ar||cur?a[1]:"3 options for every exercise, each with a coach video. Keep the one that suits you.")+'</p>'+extra+'</div><div class="p3w">'+a[2].map(ph).join("")+orbit+'</div>'+(cur?"":'<div class="p3x"><div><b>بدّل بضغطة</b><span>جهازك مشغول؟</span></div><div><b>فيديو لكل خيار</b><span>شوف الحركة أول</span></div><div><b>ثبّت اللي يريّحك</b><span>يصير الافتراضي</span></div></div>')+'</div></section>'}
const fit1=f=>{if(f.clientWidth&&f.firstElementChild)f.firstElementChild.style.transform="scale("+f.clientWidth/393+")"};
const RO=window.ResizeObserver?new ResizeObserver(l=>l.forEach(x=>fit1(x.target))):null;
function fitPhones(){try{p3put()}catch(e){}document.querySelectorAll(".p3-f").forEach(f=>{fit1(f);if(RO)RO.observe(f);const v=f.querySelector("video");if(v){v.muted=true;v.play().catch(()=>{})}})}
addEventListener("resize",fitPhones);
/* the page sometimes redraws after the first fit, which would leave a screen at full size */
setInterval(()=>{if(document.querySelector('.p3-f>.sc:not([style*="scale"])'))fitPhones()},400);

/* the phone in front changes by itself until the visitor presses an option */
let P3=0,P3stop=0;
function p3put(){document.querySelectorAll('.ch[data-k="three"]').forEach(s=>{s.querySelectorAll(".p3w>.p3").forEach((f,i)=>f.setAttribute("data-q",(i-P3+3)%3));s.querySelectorAll("[data-p3]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.p3===P3))})}
document.addEventListener("click",e=>{const b=e.target.closest("[data-p3]");if(b){P3=+b.dataset.p3;P3stop=1;p3put()}});
setInterval(()=>{const s=document.querySelector('.ch[data-k="three"]');if(!s||document.hidden)return;
 if(!P3stop&&!matchMedia("(prefers-reduced-motion:reduce)").matches){const r=s.getBoundingClientRect();if(r.top<innerHeight*.6&&r.bottom>innerHeight*.4)P3=(P3+1)%3}
 p3put()},3600);
window.sections=function(){const i=PHONE_ORDER.indexOf("three");if(i<0)return sections0();
 PHONE_ORDER.splice(i,1);const h=sections0();PHONE_ORDER.splice(i,0,"three");
 let j=0;for(let n=0;n<i;n++)j=h.indexOf("</section>",j)+10;return h.slice(0,j)+three()+h.slice(j)};
window.chOrder=function(L){return chOrder0(L).map(x=>x||["three","الخيارات"])};

/* every question the coach asks gets one more answer: something else, typed by the visitor */
try{GQ.forEach(c=>{if(c.ask)c.ask.forEach(q=>{if(!q[1].some(o=>o.other))q[1].push(Object.assign(["غير ذلك، أكتبها بنفسي","Something else, I will type it"],{other:1}))})})}catch(e){}
/* Al-Ghoul intro (phones only): the real app in a phone, a finger presses the real red orb, the real chat opens,
   then the phone zooms toward the chat. The chat is the app's own one; it mirrors the conversation that plays in the hidden demo chat. */
{const g0=window.sGhoul;
 window.sGhoul=function(){let h=g0();if(false||h.indexOf('<div class="gq-app">')<0)return h;
  const ph=iph("today").replace('class="iph','class="iph gh xp').replace(/<img[^>]*iph-img[^>]*>/,m=>m);
  return h.replace('<div class="gq-app">','<div class="gh-stage"><div class="gh-ph">'+ph+'</div><div class="gq-app">').replace('<div class="gq-k">','</div><div class="gq-k">').replace('<div class="gq">','<div class="gq" data-on="1">')};
 const gi0=window.ghInit;
 window.ghInit=function(){gi0.apply(this,arguments);document.querySelectorAll(".gh-stage:not([data-on])").forEach(ghStage)};
 function ghStage(stage){stage.dataset.on="1";
  const ph=stage.querySelector(".gh-ph"),el=ph.querySelector(".iph"),inn=el.querySelector(".iph-in"),sec=stage.closest(".gq"),sl=ms=>new Promise(r=>setTimeout(r,ms)),ar=isAr();
  const fit=()=>{try{iphFit(el)}catch(e){}};fit();if(window.ResizeObserver)new ResizeObserver(fit).observe(el);
  const fr=document.createElement("iframe");fr.setAttribute("scrolling","no");fr.title="ONEHARDSET";fr.tabIndex=-1;fr.setAttribute("aria-hidden","true");let up=0,loaded=0;const show=()=>{if(!up){up=1;fr.classList.add("on")}};fr.__ready=()=>setTimeout(show,250);fr.onload=()=>setTimeout(show,700);inn.appendChild(fr);
  const fg=document.createElement("div");fg.className="gh-fg";fg.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11.5V4.8a1.6 1.6 0 0 1 3.2 0V10l5.2 1.1a2 2 0 0 1 1.5 2.3l-.9 5.1a3 3 0 0 1-3 2.5h-3.4a3 3 0 0 1-2.4-1.2l-3.5-4.7a1.6 1.6 0 0 1 2.4-2.1z"/></svg>';
  const rg=document.createElement("div");rg.className="gh-rg";
  const lb=document.createElement("div");lb.className="gh-lb";lb.textContent=ar?"هذا هو الغول":"This is Al-Ghoul";
  const fr2=document.createElement("iframe");fr2.setAttribute("scrolling","no");fr2.title="ONEHARDSET";fr2.tabIndex=-1;fr2.setAttribute("aria-hidden","true");const zi=document.createElement("div");zi.className="gh-zm";zi.append(fr2);
  ph.append(rg,lb,fg,zi);
  const W=(f=fr)=>{try{const w=f.contentWindow;return w&&w.cxToggle&&w.document.getElementById("cx-f")&&w.eval("CX")?w:null}catch(e){return null}};
  const box=sec.querySelector(".gq-c"),typed=sec.querySelector(".gq-in span");let open=0;
  const sync=()=>{if(!open)return;[fr,fr2].forEach(f=>syncOne(f))};
  const fix=w=>{const D=w.document;if(!D.getElementById("gz-css")){const st=D.createElement("style");st.id="gz-css";st.textContent="#cx-p .cx-f2{border-color:rgba(220,47,54,.385)!important;box-shadow:0 0 0 3px rgba(220,47,54,.099)!important}#cx-p .cx-f2 button:disabled{opacity:1!important}#cx-p #cx-in:disabled{opacity:1;-webkit-text-fill-color:var(--cxi)}";D.head.appendChild(st)}const ip=D.getElementById("cx-in"),ph=ar?"اكتب رسالتك…":"Type a message…";if(ip&&ip.placeholder!==ph)ip.placeholder=ph};
  const syncOne=f=>{const w=W(f);if(!w)return;fix(w);const D=w.document,CX=w.eval("CX"),ms=[],opts=[];let busy=false;
   [...box.children].forEach(n=>{if(n.classList.contains("gq-tp")){busy=true;return}if(n.classList.contains("gq-m"))ms.push({r:n.classList.contains("u")?"u":"a",t:n.textContent});else if(n.classList.contains("gq-end"))ms.push({r:"a",t:n.textContent});else if(n.classList.contains("gq-o"))n.querySelectorAll("button").forEach(x=>opts.push(x.textContent))});
   const tx=typed.textContent,k=JSON.stringify([ms,busy,opts]);
   if(k!==f.__sig){f.__sig=k;CX.msgs.length=0;ms.forEach(m=>CX.msgs.push(m));CX.busy=busy;w.cxView();
    if(opts.length){const m=D.querySelector(".cx-m");if(m){m.insertAdjacentHTML("beforeend",'<div class="cx-chips">'+opts.map(o=>'<button type="button" tabindex="-1">'+o.replace(/</g,"&lt;")+"</button>").join("")+"</div>");m.scrollTop=m.scrollHeight}}}
   const ip=D.getElementById("cx-in");if(ip&&ip.value!==tx)ip.value=tx};
  new MutationObserver(sync).observe(sec.querySelector(".gq-app"),{childList:true,subtree:true,characterData:true});
    let run=0,playing=0,started=0;
  /* the big chat window is a crop of the second phone screen: keep it on the panel's real box, which can
     still be opening (slow phones) or move later, otherwise its edges get cut off */
  let at=null;const crop=()=>{if(!at)return 0;const w=W(fr2),p=w&&w.document.getElementById("cx-p"),q=p&&p.getBoundingClientRect();if(!q||!q.width||!q.height)return 0;
   Object.assign(zi.style,{width:q.width+"px",height:q.height+"px",left:(at.x-q.width/2)+"px",top:(at.y-q.height/2)+"px"});fr2.style.left=-q.left+"px";fr2.style.top=-q.top+"px";return 1};
  const reset=()=>{at=null;run++;open=0;fr.__sig=fr2.__sig="";stage.classList.remove("done");[fg,lb,rg,zi].forEach(x=>{x.getAnimations().forEach(a=>a.cancel());x.style.opacity=0});[fr,fr2].forEach(f=>{const w=W(f);if(w){try{w.cxToggle(false);w.eval("CX").msgs.length=0}catch(e){}}})};
  const play=async my=>{const ok=()=>my===run&&stage.isConnected,w=W();if(!w)return;const D=w.document;fr2.style.height=fr.offsetHeight+"px";
   await sl(600);if(!ok())return;
   const orb=D.getElementById("cx-f"),fb=fr.getBoundingClientRect(),pb=ph.getBoundingClientRect(),k=fb.width/fr.offsetWidth,o=orb.getBoundingClientRect();
   const x=fb.left-pb.left+(o.left+o.width/2)*k,y=fb.top-pb.top+(o.top+o.height/2)*k,r=o.width*k/2;
   lb.style.left=(x+r+8)+"px";lb.style.top=(y-14)+"px";lb.animate([{opacity:0,transform:"translateX(-6px)"},{opacity:1,transform:"none"}],{duration:380,fill:"forwards"});
   orb.animate([{transform:"scale(1)"},{transform:"scale(1.16)"},{transform:"scale(1)"}],{duration:900,iterations:2});
   await sl(800);if(!ok())return;
   const sx=Math.min(pb.width-34,x+110),sy=y+80;fg.style.left=(x-12)+"px";fg.style.top=(y-4)+"px";
   await fg.animate([{opacity:0,transform:"translate("+(sx-x)+"px,"+(sy-y)+"px)"},{opacity:1,transform:"translate(0,0)"}],{duration:650,easing:"cubic-bezier(.3,.7,.2,1)",fill:"forwards"}).finished.catch(()=>{});if(!ok())return;
   await fg.animate([{transform:"translate(0,0) scale(1)"},{transform:"translate(0,3px) scale(.9)"},{transform:"translate(0,0) scale(1)"}],{duration:260,fill:"forwards"}).finished.catch(()=>{});
   rg.style.left=x+"px";rg.style.top=y+"px";rg.animate([{opacity:.9,transform:"translate(-50%,-50%) scale(.3)"},{opacity:0,transform:"translate(-50%,-50%) scale(2.4)"}],{duration:620,fill:"forwards"});
   lb.animate([{opacity:1},{opacity:0}],{duration:300,fill:"forwards"});fg.animate([{opacity:1},{opacity:0}],{duration:300,fill:"forwards"});
   w.cxToggle(true);const w2=W(fr2);if(w2)w2.cxToggle(true);open=1;fr.__sig=fr2.__sig="";sync();
   if(!started){started=1;try{gqPlay(sec)}catch(e){}}
   await sl(1100);if(!ok())return;
   const pn=D.getElementById("cx-p").getBoundingClientRect(),fb2=fr.getBoundingClientRect(),pb2=ph.getBoundingClientRect(),cy=fb2.top-pb2.top+(pn.top+pn.height/2)*k,cx=fb2.left-pb2.left+(pn.left+pn.width/2)*k,k0=k,k1=Math.min(.92,(innerWidth-30)/pn.width,(stage.getBoundingClientRect().height-4)/pn.height);
   at={x:cx,y:cy};if(!crop()){zi.style.width=pn.width+"px";zi.style.height=pn.height+"px";fr2.style.left=-pn.left+"px";fr2.style.top=-pn.top+"px";zi.style.left=(cx-pn.width/2)+"px";zi.style.top=(cy-pn.height/2)+"px"}
   stage.classList.add("done");
   zi.animate([{opacity:0,transform:"translate(0,0) scale("+k0+")"},{opacity:1,transform:"translate(0,0) scale("+k0+")",offset:.12},{opacity:1,transform:"translate(0,-30px) scale("+k1+")"}],{duration:850,easing:"cubic-bezier(.3,.7,.2,1)",fill:"forwards"})};
  if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  const iv=setInterval(()=>{if(!stage.isConnected){clearInterval(iv);return}const b=stage.getBoundingClientRect(),vh=innerHeight;
   if(!loaded&&b.top<vh*1.6&&b.bottom>-vh*.6){loaded=1;fr.src=iphSrc("today");fr2.src=iphSrc("today")}
   const vis=Math.min(b.bottom,vh)-Math.max(b.top,0),on=vis>b.height*.5;if(stage.classList.contains("done"))crop();
   if(on){if(!stage.classList.contains("done")&&!playing&&up&&W()&&W(fr2)){playing=1;reset();const my=run;play(my).finally(()=>{playing=0})}}
   else if(stage.classList.contains("done")&&(b.bottom<-250||b.top>vh+250))reset()},350)}
}
function apply(k){cur=k;const a=AUD[k];
 /* home: the picker, the three phones, the logging section, then the coach; the audience pages keep their own order */
 const order=a?["hook"].concat(a.three?["three"]:[],a.order,TAIL):["hook","three","problem","coach"].concat(ORDER0.filter(x=>!["hook","asks","coach","problem","feel"].includes(x)));
 PHONE_ORDER.splice(0,PHONE_ORDER.length,...order);
 Object.keys(STORY).forEach(x=>delete STORY[x]);Object.assign(STORY,STORY0);
 if(a)for(const x in a.story){const b=STORY0[x]||[null,null,null,null],n=a.story[x];
  STORY[x]=[n[0]?[n[0],n[0]]:b[0],n[1]?[n[1],n[1]]:b[1],n[2]?[n[2],n[2]]:(n[1]?null:b[2]),n[1]||n[2]?null:b[3]]}
 delete STORY.coach;/* the coach section keeps its own "remembers every rep" heading on phones too */
 Object.keys(NX).forEach(x=>delete NX[x]);if(!a){for(const x in NX0)if(x!=="measure")NX[x]=NX0[x];NX.measure=NX0.problem;delete NX.ghoul;delete NX.problem;delete NX.coach}
 document.body.classList.toggle("aud-on",!!a);
 document.body.dataset.audk=cur||"";render();fitPhones();requestAnimationFrame(fitPhones);setTimeout(fitPhones,600);scrollTo(0,0);
 let bk=document.getElementById("aud-bk");
 if(!bk){bk=document.createElement("button");bk.id="aud-bk";bk.type="button";bk.onclick=()=>apply(null);document.body.appendChild(bk)}
 bk.hidden=!a;if(a)bk.textContent="‹ الرئيسية"}
window.ohsAud=apply;
document.head.insertAdjacentHTML("beforeend","<style>html body[data-audk=older] #main .ch[data-k=hook] .ohm .hook-tag.glass,html body[data-audk=older] #main .ch[data-k=hook] .hook-tag.glass{display:none!important}html body[data-audk] #main .ch[data-k=hook] .ohm .ohs-p .ld{display:block!important;color:#fff}html body[data-audk=older] #main .ch[data-k=hook] .ohm .ohs-p .tri{display:flex!important;justify-content:flex-start;margin:7px 0!important}html body[data-audk=older] #main .ch[data-k=hook] .ohm .ohs-p .nd{display:block!important}</style>");
document.addEventListener("click",e=>{const b=e.target.closest("[data-aud]");if(b){e.preventDefault();apply(b.dataset.aud)}});

const st=document.createElement("style");st.textContent=`
#aud-bk{position:fixed;left:12px;white-space:nowrap;top:66px;transition:opacity .2s;z-index:9000;border:1px solid rgba(255,255,255,.22);background:rgba(14,10,10,.82);color:#fff;border-radius:99px;padding:8px 14px;font:600 12px/1 inherit;font-family:inherit;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
#aud-bk[hidden]{display:none}
html body .ch[data-k="asks"] [data-a],html body .ch[data-k="three"] *{opacity:1;transform:none}
html body .ch[data-k="asks"] [data-a]{opacity:1!important;transform:none!important}
html body #main .ch.ch[data-k="asks"]>.ch-in{padding-top:24px!important;padding-bottom:20px!important;justify-content:flex-start!important}
html body:not(.aud-on) #main .ch.ch[data-k="asks"],html body #main .ch.ch[data-k="three"]{padding-top:0!important}
html body:not(.aud-on) #main .ch.ch[data-k="asks"]>.ch-in{padding-top:18px!important}
html body #main .ch.ch[data-k="three"]>.ch-in{padding-top:22px!important;justify-content:flex-start!important;min-height:0!important}
html body:not(.aud-on) #main .ch.ch[data-k="asks"],html body #main .ch.ch[data-k="three"]{background:rgb(11,10,10)!important;border-top:0!important}
html body:not(.aud-on) #main .ch[data-k="asks"] u:first-of-type,html body #main .ch[data-k="three"] u:first-of-type{display:none!important}
html body #main .ch[data-k="hook"] .hook-sh{background-image:linear-gradient(rgba(11,10,10,0) calc(100% - 190px),rgb(11,10,10) calc(100% - 4px)),linear-gradient(rgba(11,10,10,.55) 0,rgba(11,10,10,.28) 30%,rgba(11,10,10,.14) 56%,rgba(24,10,12,.42) 70%,rgba(38,12,15,.8) 85%,rgb(46,14,17) 100%)!important}
.pk-sub{margin:6px 0 0;font-size:14px;opacity:.85}
.sm{display:grid;gap:10px;margin-top:16px}
.ch[data-k=asks] .oh2,.ch[data-k=asks] .oh2 .oh2-h,.ch[data-k=asks] .pk-sub{text-align:center}
.sm-b{display:flex;align-items:center;gap:12px;width:100%;min-height:78px;padding:12px 16px;border-radius:20px;border:1.5px solid rgba(220,47,54,.55);background:linear-gradient(270deg,rgba(220,47,54,.24),rgba(220,47,54,.05) 70%),#151011;color:#fff;font-family:inherit;text-align:start;cursor:pointer;transition:transform .15s,background-color .2s,border-color .2s}
.sm-b:hover{border-color:#dc2f36}.sm-b:active{transform:scale(.97);border-color:#dc2f36;background:#3a1215}
.sm-b span{flex:1;display:grid;gap:1px}
.sm-b em{font-style:normal;font-size:13.5px;color:rgba(255,255,255,.7);line-height:1.6}
.sm-b b{font-size:18px;font-weight:700;line-height:1.55}
.sm-b i{flex:0 0 40px;height:40px;border-radius:50%;background:#dc2f36;display:grid;place-items:center;font-style:normal;font-size:24px;line-height:1;padding-bottom:4px;box-sizing:border-box}
@media(prefers-reduced-motion:reduce){.sm-b{transition:none}}
html body .ch[data-k="three"] .oh2{text-align:center}
.p3k,.p3st,.p3op,.p3bl,.p3w>.c4-orbit,.ch[data-k="three"]>.ag4-pt{display:none}
/* phones: the section fits one screen, and the three phones take turns on their own */
@media (max-width:899px){
html body #main .ch.ch.ch[data-k="three"]{--pw:clamp(125px,calc((100vh - 380px) * .461),56vw);--pw:clamp(125px,calc((100svh - 380px) * .461),56vw);min-height:100vh!important;min-height:100svh!important;height:auto!important;overflow:hidden!important}
html body #main section.ch.ch.ch.ch.ch.ch[data-k="three"]>.ch-in{padding-top:78px!important;padding-bottom:72px!important;min-height:0!important}
html body #main .ch.ch.ch[data-k="three"] .p3w{display:grid!important;grid-template-columns:var(--pw);justify-content:center;margin:12px 0 0!important;gap:0!important;perspective:1000px}
html body #main .ch.ch.ch[data-k="three"] .p3w>.p3.p3{grid-area:1/1!important;width:var(--pw)!important;margin:0!important;gap:6px!important;transform-origin:50% 45%;transition:transform 1s cubic-bezier(.65,0,.25,1),filter 1s,z-index 0s linear .35s}
html body #main .ch.ch.ch[data-k="three"] .p3w>.p3.p3 .p3-ph{filter:none!important}
html body #main .ch.ch.ch[data-k="three"] .p3w>.p3.p3[data-q="0"]{transform:none!important;z-index:3}
html body #main .ch.ch.ch[data-k="three"] .p3w>.p3.p3[data-q="1"]{transform:translateX(62%) translateZ(-160px) rotateY(-30deg)!important;z-index:2;filter:brightness(.6)}
html body #main .ch.ch.ch[data-k="three"] .p3w>.p3.p3[data-q="2"]{transform:translateX(-62%) translateZ(-160px) rotateY(30deg)!important;z-index:1;filter:brightness(.45)}
html body #main .ch.ch.ch[data-k="three"] .p3w>.p3.p3 .p3-f{box-shadow:0 0 0 1.5px #5a5560,0 14px 30px rgba(0,0,0,.55)!important}
html body #main .ch.ch.ch[data-k="three"] .p3w>.p3.p3[data-q="0"] .p3-f{box-shadow:0 0 0 1.5px #77717f,0 0 30px rgba(220,47,54,.4)!important}
html body #main .ch.ch.ch[data-k="three"] .p3w>.p3.p3:not([data-q="0"]) figcaption{opacity:0}
html body #main .ch.ch.ch[data-k="three"] .p3x{margin-top:10px!important;margin-bottom:0!important}
}
@media (prefers-reduced-motion:reduce){html body #main .ch.ch.ch[data-k="three"] .p3w>.p3.p3{transition:none}}
/* the option words sit in the middle of their pills */
html body .p3 .p3-f .sc .swaps .swap{display:flex!important;align-items:center;justify-content:center;text-align:center;line-height:1!important;padding-block:2px 0!important}
.p3w{display:flex;justify-content:center;align-items:center;margin:20px -12px 0;direction:rtl}
.p3{margin:0;width:39%;display:grid;gap:10px;text-align:center}
html body .p3.p3-0{width:56%;order:2;z-index:2;margin-inline:-17%}
.p3.p3-1{order:1}.p3.p3-2{order:3}
.p3-1 .p3-ph,.p3-2 .p3-ph{filter:brightness(.7)}
.p3-ph{position:relative;container-type:inline-size}
.p3-ph::before,.p3-ph::after{content:"";position:absolute;width:3px;border-radius:2px;background:#4a454f}
.p3-ph::before{left:-2.5px;top:18%;height:19%;background:linear-gradient(#4a454f 0 22%,transparent 22% 34%,#4a454f 34% 64%,transparent 64% 70%,#4a454f 70%)}
.p3-ph::after{right:-2.5px;top:27%;height:13%}
.p3-f{position:relative;box-sizing:content-box;aspect-ratio:393/852;container-type:inline-size;margin:0;border:3px solid #050505;box-shadow:0 0 0 1.5px #5a5560,0 18px 40px rgba(0,0,0,.55);border-radius:34px;border-radius:15.5cqw;background:#0f0c0c;overflow:hidden;pointer-events:none;user-select:none}
.p3-ph .p3-f{margin:1.5px}
.p3-0 .p3-f{box-shadow:0 0 0 1.5px #77717f,0 24px 60px rgba(220,47,54,.4)}
html body .p3-f .sc{position:absolute;top:0;left:0;width:393px;height:852px;box-sizing:border-box;transform-origin:0 0;padding:0 20px;display:flex;flex-direction:column;gap:9px;text-align:start;direction:rtl}
.sc-sb{position:relative;display:flex;justify-content:space-between;align-items:center;height:54px;font:600 17px/1 -apple-system,system-ui,sans-serif;padding:0 14px 0 8px}
.sc-sb i{position:absolute;left:50%;top:11px;width:124px;height:36px;margin-left:-62px;border-radius:99px;background:#000}.sc-sb b svg{display:block;width:72px;height:15px}
.sc .pl-nav{position:static;margin-top:auto!important;padding:0;background:none;display:flex;gap:10px}
.sc .pl-nav .btn{display:flex;align-items:center;justify-content:center;height:46px;border-radius:999px;font-size:15px;font-weight:700}
.sc .pl-nav .btn-r{flex:1}.sc .pl-nav .btn-o{flex:0 0 58px;border:1px solid var(--line-2)}.sc .pl-nav svg{width:18px;height:18px;transform:scaleX(-1)}
.sc-home{width:140px;height:5px;border-radius:99px;background:#fff;opacity:.85;align-self:center;margin-bottom:8px!important}
.sc .pl-top{display:flex;align-items:center;gap:12px}.sc .pl-t{flex:1}.sc .pl-seg{display:flex}
.sc .ibtn.back svg{transform:scaleX(-1);width:18px;height:18px}
html body .p3-f .sc>*{flex:none;margin-block:0;min-width:0}
html body .p3-f .sc .xh{aspect-ratio:5/4;width:100%;flex:none}
.sc .xt h2{font-size:24px!important;line-height:1.3!important}
.sc .px{grid-template-columns:1fr 1fr}.sc .px>div{text-align:center;padding:7px}.sc .px>div:nth-child(3){border-inline-start:0}.sc .px>div:nth-child(n+3){border-top:1px solid var(--line)}.sc .px b{text-align:center}
.sc .swaps{overflow:hidden}
.sc .pin-r .btn{display:inline-flex;align-items:center;height:42px;padding:0 18px;border-radius:999px;font-size:13.5px;font-weight:700}
.sc .pin-r small{font-size:11.5px;flex:1}
.p3 figcaption b{display:block;font-size:13px}
.p3-1 figcaption{text-align:right;padding-right:18px}.p3-2 figcaption{text-align:left;padding-left:18px}.p3 figcaption small{display:block;font-size:11px;opacity:.65;line-height:1.5;padding-inline:4px}
`;document.head.appendChild(st);
addEventListener("scroll",()=>{const b=document.getElementById("aud-bk");if(b){const off=scrollY>90;b.style.opacity=off?0:1;b.style.pointerEvents=off?"none":"auto"}},{passive:true});
apply(null);
})();
/* PC only: a projector beam of small red sparks from the Ghoul orb in the phone to the chat beside it,
   and the chat drifts gently left and right. Drawn only while the section is on screen. */
(function(){if(!window.matchMedia||!matchMedia("(min-width:900px)").matches)return;
 const NS="http://www.w3.org/2000/svg";let raf=0,on=0,ph,zm,sv,P=[];
 const build=()=>{const sec=document.querySelector('section[data-k=ghoul]');ph=sec&&sec.querySelector(".gh-ph");zm=sec&&sec.querySelector(".gh-zm");if(!ph||!zm)return 0;
  if(!sv||!sv.isConnected){sv=document.createElementNS(NS,"svg");sv.setAttribute("class","gh-beam");sv.setAttribute("aria-hidden","true");
   let h='<defs><linearGradient id=ghg x1=0 y1=0 x2=1 y2=0><stop offset=0 stop-color=#ff4b4e stop-opacity=.75 /><stop offset=.55 stop-color=#e5383b stop-opacity=.22 /><stop offset=1 stop-color=#e5383b stop-opacity=.06 /></linearGradient><filter id=ghb x=-20% y=-20% width=140% height=140%><feGaussianBlur stdDeviation=5 /></filter><radialGradient id=gho><stop offset=0 stop-color=#ff6b6e stop-opacity=.9 /><stop offset=1 stop-color=#e5383b stop-opacity=0 /></radialGradient></defs><polygon class=c1 filter=url(#ghb) fill=url(#ghg) opacity=.3 /><line class=e1 stroke=#ff5457 stroke-opacity=.35 stroke-dasharray=3,6 /><line class=e2 stroke=#ff5457 stroke-opacity=.35 stroke-dasharray=3,6 />';
   P=[];for(let i=0;i<34;i++){P.push([Math.random(),Math.random()*2-1,.6+Math.random()*1.6]);h+='<circle class=pt fill=#ff6265 />'}
   sv.innerHTML=h+'<circle class=or r=26 fill=url(#gho) />';ph.appendChild(sv)}return 1};
 const tick=()=>{if(!on)return;const now=performance.now()/1000,q=c=>sv.querySelector(c);
  zm.style.setProperty("margin-left",(9-9*Math.cos(now*Math.PI/3)).toFixed(1)+"px","important");
  const pb0=ph.getBoundingClientRect(),sb=sv.getBoundingClientRect(),Z=(pb0.width/ph.offsetWidth)||1,zb=zm.getBoundingClientRect(),fr=ph.querySelector(".iph-in iframe");let ox=ph.offsetWidth*.12,oy=ph.offsetHeight*.8;
  try{const o=fr&&fr.contentDocument&&fr.contentDocument.getElementById("cx-f");if(o){const r=o.getBoundingClientRect(),fb=fr.getBoundingClientRect(),k=fb.width/fr.offsetWidth;if(r.width){ox=(fb.left-sb.left+(r.left+r.width/2)*k)/Z;oy=(fb.top-sb.top+(r.top+r.height/2)*k)/Z}}}catch(e){}
  sv.style.opacity=parseFloat(getComputedStyle(zm).opacity)||0;
  const x2=(zb.left-sb.left)/Z+4,t2=(zb.top-sb.top)/Z+18,b2=(zb.bottom-sb.top)/Z-3,mid=(t2+b2)/2,half=(b2-t2)/2;
  q(".c1").setAttribute("points",ox+","+(oy-3)+" "+x2+","+t2+" "+x2+","+b2+" "+ox+","+(oy+3));
  [[".e1",t2],[".e2",b2]].forEach(([c,y])=>{const l=q(c);l.setAttribute("x1",ox);l.setAttribute("y1",oy);l.setAttribute("x2",x2);l.setAttribute("y2",y)});
  sv.querySelectorAll(".pt").forEach((c,j)=>{const p=P[j],t=(now*.35*(.7+p[2]*.3)+p[0])%1;c.setAttribute("cx",(ox+(x2-ox)*t).toFixed(1));c.setAttribute("cy",(oy+(mid+p[1]*half-oy)*t).toFixed(1));c.setAttribute("r",(p[2]*(.5+t)).toFixed(2));c.setAttribute("fill-opacity",(Math.sin(Math.PI*t)*.9).toFixed(2))});
  const oc=q(".or");oc.setAttribute("cx",ox);oc.setAttribute("cy",oy);oc.setAttribute("r",(24+4*Math.sin(now*3)).toFixed(1));
  raf=requestAnimationFrame(tick)};
 const start=()=>{const sec=document.querySelector('section[data-k=ghoul]');if(!sec||!build()){setTimeout(start,800);return}
  if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  new IntersectionObserver(es=>{const v=es[es.length-1].isIntersecting;if(v&&!on){on=1;build();raf=requestAnimationFrame(tick)}else if(!v&&on){on=0;cancelAnimationFrame(raf)}}).observe(sec)};
 if(document.readyState==="complete")start();else addEventListener("load",start)})();
/* "machine busy" phones: room under the bottom buttons like the real app (the video is a little shorter) */
document.head.insertAdjacentHTML("beforeend","<style>html body .ch[data-k=three] .p3 .sc>.xh{height:256px!important;min-height:0!important;aspect-ratio:auto!important}html body .ch[data-k=three] .p3 .sc>.pl-nav{margin-bottom:24px!important}html body .ch[data-k=three] .p3 .sc>.pin-r{padding-left:56px!important}html body .ch[data-k=three] .p3 .sc>.p3-orb{position:absolute;left:14px;bottom:92px;width:44px;height:44px;display:grid;place-items:center;z-index:5;pointer-events:none}html body .ch[data-k=three] .p3 .sc>.p3-orb .cx-orb{--s:44px;width:44px;height:44px;clip-path:circle(50%);box-shadow:inset -4px -6px 13px rgba(70,0,4,.55),inset 3px 3px 9px rgba(255,255,255,.45)}</style>");

/* speed: videos far down the page wait until you get near them (their poster shows meanwhile), and every looping
   video pauses while it is off screen, so the phone only decodes what you are looking at */
(function(){if(!window.IntersectionObserver)return;const seen=new WeakSet();
 const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;
  if(e.isIntersecting){if(v.dataset.src&&!v.getAttribute("src")){v.src=v.dataset.src;v.preload="metadata"}if(v.autoplay||v.dataset.auto){const p=v.play();if(p&&p.catch)p.catch(()=>{})}}
  else if((v.autoplay||v.dataset.auto)&&!v.paused)v.pause()}),{rootMargin:"300px 0px"});
 const scan=()=>document.querySelectorAll("video[autoplay],video[data-auto]").forEach(v=>{if(!seen.has(v)){seen.add(v);io.observe(v)}});
 scan();setInterval(scan,1200)})();

/* PC only, "track everything" page: a grey line under the heading, and richer summaries in the open topic
   (weight: week average and change; water: the glass in its own box plus a colour key; food: a bar per macro;
   InBody and cardio: the Ghoul's take), and the water and food week bars drawn as tall as the steps bars */
(function(){if(!window.matchMedia||!matchMedia("(min-width:900px)").matches)return;
 const ar=()=>document.documentElement.lang!=="en";
 const lead=()=>{const pg=document.querySelector('section[data-k=measure] .pg');if(!pg||pg.querySelector('.ms-lead'))return;const h=pg.querySelector('h2');if(!h)return;const p=document.createElement('p');p.className='ms-lead';p.textContent=ar()?'سجّل وزنك وخطواتك وأكلك ومويتك والكارديو والـInBody من مكان واحد، وشوف تقدّمك أسبوع بأسبوع.':'Log your weight, steps, food, water, cardio and InBody in one place, and watch your progress week by week.';h.after(p)};
 const rec=(t)=>{const r=document.createElement('div');r.className='rec';r.innerHTML='<i class="o"></i><div><b>'+(ar()?'رأي الغول':'Al-Ghoul says')+' <em>Plus</em></b><span>'+t+'</span></div>';return r};
 const enhance=()=>{const vz=document.querySelector('section[data-k=measure] .pg>.stage .vz');if(!vz)return;
  const w=vz.querySelector('.wt-h');if(w&&!w.querySelector('.wt-x')&&w.firstElementChild){const x=document.createElement('div');x.className='wt-x';x.innerHTML=ar()?'<span>متوسط هالأسبوع<b>78.3</b></span><span>من أول أسبوع<b class="dn">▼ 2.7</b></span>':'<span>This week\'s average<b>78.3</b></span><span>Since week 1<b class="dn">▼ 2.7</b></span>';w.firstElementChild.after(x)}
  const b7=vz.querySelector('.b7.w7');if(b7&&!b7.dataset.u&&b7.offsetHeight){b7.dataset.u=1;const H=104,f=H/b7.offsetHeight;if(f>1.01){b7.style.height=H+'px';b7.querySelectorAll('.bc i').forEach(i=>{const h=parseFloat(i.style.getPropertyValue('--h'));if(h)i.style.setProperty('--h',(h*f)+'px')});b7.querySelectorAll('.gl7').forEach(g=>{const b=parseFloat(g.style.bottom);if(b)g.style.bottom=(b*f)+'px'})}}
  if(vz.querySelector('.ib2')&&!vz.querySelector('.rec'))vz.appendChild(rec(ar()?'عضلك زاد 0.8 كجم ودهونك نزلت 1.5% من أول قياس. كمّل على نفس البروتين، وقِس مرة ثانية بعد شهر.':'Muscle up 0.8 kg and fat down 1.5% since your first scan. Keep the same protein and scan again in a month.'));
  if(vz.querySelector('.chx')&&!vz.querySelector('.rec'))vz.appendChild(rec(ar()?'باقي لك جلسة وحدة هالأسبوع. خلّها فئة 2 خفيفة 30 دقيقة عشان تريّح من جري اليوم.':'One session left this week. Make it an easy zone 2, 30 minutes, to recover from today\'s run.'));
  const ib=vz.querySelector('.ibd');if(ib&&!ib.dataset.u){ib.dataset.u=1;const s=ib.querySelectorAll('span.dn');if(s.length===2){s[0].innerHTML='<small>'+(ar()?'عضلك من أول قياس':'Muscle since first scan')+'</small><b>▲ 0.8 '+(ar()?'كجم':'kg')+'</b>';s[1].innerHTML='<small>'+(ar()?'دهونك من أول قياس':'Fat since first scan')+'</small><b>▼ 1.5%</b>';const sm=ib.querySelector(':scope>small');if(sm)sm.remove()}}
  if(vz.querySelector('.ib2')&&!vz.querySelector('.ibrow')){const lx=vz.querySelector('.lgx'),ib2=vz.querySelector('.ibd');if(lx&&ib2&&ib2.dataset.u){const r=document.createElement('div');r.className='ibrow';lx.before(r);const it=[lx.querySelector('.lgix'),...ib2.querySelectorAll('span.dn'),lx.querySelector('.wt-b')];it.forEach(e=>e&&r.appendChild(e))}}
  const rg=vz.querySelector('.lgx>.ringS');if(rg){const bx=document.createElement('div');bx.className='ringbox';rg.before(bx);bx.appendChild(rg);const lg=vz.querySelector('.lgx .lgix>.lgd');if(lg)bx.appendChild(lg)}
  const cp=vz.querySelector('.wtr>.cup');if(cp){const bx=document.createElement('div');bx.className='cupbox';cp.before(bx);bx.appendChild(cp)}
  const t=vz.querySelector('.wtr .wti');if(t&&!t.querySelector('.lgd')){const l=document.createElement('small');l.className='lgd';l.innerHTML='<u style="background:#e5484d"></u>'+(ar()?'أقل من 1.6 L':'Under 1.6 L')+' <u style="background:#ffb454"></u>1.6 L+ <u style="background:#58d68d"></u>3.2 L';t.appendChild(l)}
  vz.querySelectorAll('.mr li').forEach(li=>{if(li.querySelector('.pb'))return;const b=li.querySelector('b'),i=li.querySelector('i'),m=b&&(b.textContent||'').match(/(\d+)\s*\/\s*(\d+)/);if(!m||!i)return;const p=document.createElement('em');p.className='pb';p.innerHTML='<s style="width:'+Math.round(m[1]/m[2]*100)+'%;background:'+i.style.background+'"></s>';li.appendChild(p)})};
 const start=()=>{const st=document.querySelector('section[data-k=measure] .pg>.stage');if(!st){setTimeout(start,800);return}lead();enhance();new MutationObserver(enhance).observe(st,{childList:true,subtree:true})};
 if(document.readyState==="complete")start();else addEventListener("load",start)})();

/* PC only, 10-week program page: heading, note and "your week" on the right (only "your week" grows, downward),
   split buttons and the ten weeks on the left, nothing moves when the split changes */
(function(){if(!window.matchMedia||!matchMedia("(min-width:900px)").matches)return;
 const CSS=".pg{display:grid!important;width:1280px!important;max-width:none!important;direction:rtl;column-gap:40px!important;row-gap:14px!important;align-items:start!important;margin:0!important;padding:0!important}.pg>*{margin:0!important}.hd .eb{font-size:13.5px!important;font-weight:600!important;margin:0 0 10px!important}.hd h2{font-size:42px!important;font-weight:100!important;line-height:54.6px!important;margin:0 0 10px!important}.hd h2 b{display:block!important;font-weight:700!important;color:#dc2f36!important}.hd .sub{font-size:17px!important;line-height:29.75px!important;color:rgba(255,255,255,.7)!important;margin:0!important}.seg button{min-height:64px!important}.seg button b{font-size:18px!important}.seg button small{font-size:13px!important}.who{font-size:14px!important}.cardA{padding:18px!important}.th b{font-size:17px!important}.days .d{min-height:70px!important}.days .d b{font-size:15px!important}.det h4{font-size:19px!important}.det p{font-size:14px!important}.pg{grid-template-columns:1fr 1fr!important;grid-template-rows:auto auto 1fr!important;align-items:start!important;row-gap:16px!important}.pg>.hd{grid-column:1;grid-row:1}.pg>.who{grid-column:1;grid-row:2}.pg>.cardA:has(.days){grid-column:1;grid-row:3}.pg>.seg{grid-column:2;grid-row:1;align-self:end!important}.pg>.cardA:has(.wkA){grid-column:2;grid-row:3;align-self:stretch!important;display:flex!important;flex-direction:column!important}.pg>.cardA:has(.wkA)>.wkA{flex:1!important;align-items:flex-end!important;height:auto!important;min-height:0!important;margin-top:8px!important}.pg>.cardA:has(.wkA) .wkA i{zoom:2.2}";
 const put=()=>{const h=document.querySelector('section[data-k=plan] .ch-in>div'),r=h&&h.shadowRoot;if(!r){setTimeout(put,600);return}if(r.getElementById('pc-plan'))return;const s=document.createElement('style');s.id='pc-plan';s.textContent=CSS;r.appendChild(s)};
 if(document.readyState==="complete")put();else addEventListener("load",put)})();
/* laptop library page: give the 4th (locked) tile its own exercise, and play the three background exercises */
(function(){if(!matchMedia('(min-width:900px)').matches)return;
var t=setInterval(function(){var sec=document.querySelector('section.ch[data-k=library]');if(!sec)return;var tl=sec.querySelectorAll('.lb4-t .lt'),bg=sec.querySelectorAll('.lib-bg video');if(tl.length<5||!bg.length)return;clearInterval(t);
var a=tl[3].querySelector('video'),b=tl[4].querySelector('video');if(a&&b&&b.dataset.mjv){a.dataset.mjv=b.dataset.mjv;if(b.dataset.poster)a.dataset.poster=b.dataset.poster;a.removeAttribute('src');if(b.getAttribute('src')){a.src=b.getAttribute('src')}}
var on=function(v){if(!v.getAttribute('src')&&v.dataset.mjv)v.src=v.dataset.mjv;v.muted=true;var p=v.play();p&&p.catch(function(){})};
new IntersectionObserver(function(es){es.forEach(function(e){bg.forEach(function(v){e.isIntersecting?on(v):v.pause()})})},{rootMargin:'200px'}).observe(sec)},400)})();

/* laptop pricing page: the 30-day guarantee sits under the trial steps on the right */
(function(){if(!matchMedia('(min-width:900px)').matches)return;
const fix=()=>{const pr=document.querySelector('section[data-k=pricing] .sb-pane.on>.ch-in.pz');if(!pr)return;const og=pr.querySelector('.ohg'),tl=pr.querySelector('.pz-h>.pz-s');if(og&&tl&&og.previousElementSibling!==tl)tl.after(og)};
const go=()=>{const sec=document.querySelector('section[data-k=pricing]');if(!sec){setTimeout(go,800);return}fix();new MutationObserver(fix).observe(sec,{childList:true,subtree:true})};
if(document.readyState==="complete")go();else addEventListener("load",go)})();
/* laptop story page: redraw the club ribbon for a wide screen so its words are not stretched */
(function(){if(!matchMedia('(min-width:900px)').matches)return;
const fix=()=>{const svg=document.querySelector('section[data-k=why] .wyr svg');if(!svg||svg.dataset.wide)return;svg.dataset.wide='1';
 svg.setAttribute('viewBox','0 0 1400 140');svg.setAttribute('preserveAspectRatio','xMidYMid slice');
 const p1=svg.querySelector('#wyw1'),p2=svg.querySelector('#wyw2');
 if(p1)p1.setAttribute('d','M-40 60 C180 140 360 10 620 70 S1000 130 1180 50 S1360 20 1440 70');
 if(p2)p2.setAttribute('d','M-40 105 C200 30 420 125 660 80 S1060 20 1240 85 S1380 80 1440 70');
 svg.querySelectorAll('use').forEach(u=>{const w=+u.getAttribute('stroke-width');if(w)u.setAttribute('stroke-width',String(Math.round(w*1.15)))});
 svg.querySelectorAll('text').forEach(t=>{const f=+t.getAttribute('font-size');if(f)t.setAttribute('font-size',String(+(f*1.15).toFixed(1)));const dy=+t.getAttribute('dy');if(dy)t.setAttribute('dy',String(+(dy*1.15).toFixed(1)))});
 /* seamless loop: the words move exactly one phrase per cycle, so the restart is invisible */
 svg.querySelectorAll('textPath').forEach(tp=>{const an=tp.querySelector('animate'),txt=[...tp.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(''),i=txt.indexOf('✦');if(i<0||!an)return;const unit=txt.slice(0,i+2);const path=svg.querySelector(tp.getAttribute('href'));const L=path?path.getTotalLength():1500;
  tp.childNodes.forEach(n=>{if(n.nodeType===3)n.remove()});tp.insertBefore(document.createTextNode(unit),an);const u=tp.parentNode.getComputedTextLength()||200;
  tp.childNodes.forEach(n=>{if(n.nodeType===3)n.remove()});tp.insertBefore(document.createTextNode(unit.repeat(Math.ceil(L/u)+2)),an);
  const sec=parseFloat(an.getAttribute('dur'))||10;an.setAttribute('from',String(-u));an.setAttribute('to','0');an.setAttribute('dur',(sec*u/ (0.45*L)).toFixed(2)+'s')})};
const go=()=>{fix();const sec=document.querySelector('section[data-k=why]');if(!sec){setTimeout(go,800);return}new MutationObserver(fix).observe(sec,{childList:true,subtree:true})};
if(document.readyState==="complete")go();else addEventListener("load",go)})();

/* laptop story page: the mission card moves under the heading on the right */
(function(){if(!matchMedia('(min-width:900px)').matches)return;
const fix=()=>{const o=document.querySelector('section[data-k=why] .oh2');if(!o)return;const w=o.querySelector('.wyb');if(!w)return;const m=w.querySelector('.wys:nth-child(4)');if(m&&!m.classList.contains('wym')){m.classList.add('wym');w.after(m)}};
const go=()=>{const sec=document.querySelector('section[data-k=why]');if(!sec){setTimeout(go,800);return}fix();new MutationObserver(fix).observe(sec,{childList:true,subtree:true})};
if(document.readyState==="complete")go();else addEventListener("load",go)})();

/* laptop FAQ: same floating-dot background as the story page, and every answer shown */
(function(){if(!matchMedia('(min-width:900px)').matches)return;
const fix=()=>{const sec=document.querySelector('section[data-k=faq]');if(!sec)return;const amb=document.querySelector('section[data-k=why] .amb');if(amb&&!sec.querySelector(':scope>.amb'))sec.prepend(amb.cloneNode(true));sec.querySelectorAll('.fq-l>details').forEach(x=>{if(!x.open)x.open=true})};
const go=()=>{const sec=document.querySelector('section[data-k=faq]');if(!sec){setTimeout(go,800);return}fix();new MutationObserver(fix).observe(sec,{childList:true,subtree:true})};
if(document.readyState==="complete")go();else addEventListener("load",go)})();

/* laptop FAQ: the red frame moves through the questions in order; hovering a card holds it there */
(function(){if(!matchMedia('(min-width:900px)').matches)return;
const go=()=>{const sec=document.querySelector('section[data-k=faq]');if(!sec){setTimeout(go,800);return}
 let i=-1,hold=null,seen=false;const cards=()=>[...sec.querySelectorAll('.fq-l>details')];
 const set=k=>cards().forEach((c,j)=>c.classList.toggle('fq-on',j===k));
 sec.addEventListener('mouseover',e=>{const c=e.target.closest('.fq-l>details');if(!c)return;hold=cards().indexOf(c);set(hold)});
 sec.addEventListener('mouseout',e=>{const c=e.target.closest('.fq-l>details');if(!c||c.contains(e.relatedTarget))return;if(hold!=null){i=hold;hold=null}});
  setInterval(()=>{const r=sec.getBoundingClientRect();seen=r.top<innerHeight*.7&&r.bottom>innerHeight*.3;if(!seen||hold!=null||document.hidden)return;const n=cards().length;if(!n)return;i=(i+1)%n;set(i)},1800)};
if(document.readyState==="complete")go();else addEventListener("load",go)})();
/* laptop pages were designed for a 665px-tall content area (a 730px window). On shorter laptop windows
   (Windows scaling 125%/150%) each page's content is scaled down as one piece so nothing gets cut */
(function(){if(!matchMedia('(min-width:900px)').matches)return;
const KS=['problem','ghoul','measure','plan','library','recipes','recipes2','why','faq','store','start','pricing'];
const fit=()=>{const s=Math.min(1,(innerHeight-65)/665);document.documentElement.style.setProperty('--fit',s);
 KS.forEach(k=>{const sec=document.querySelector('section[data-k='+k+']');if(!sec)return;const inn=k==='pricing'?sec.querySelector('.sb-pane.on>.ch-in'):sec.querySelector(':scope>.ch-in');if(!inn)return;
  if(s>=.999){if(inn.dataset.fz){inn.style.removeProperty('zoom');inn.style.removeProperty('height');inn.style.removeProperty('grid-template-rows');delete inn.dataset.fz}return}
  inn.dataset.fz=1;inn.style.setProperty('zoom',s,'important');
  if(k==='pricing'){const a=(innerHeight-101)/s,b=(innerHeight-65)/s;inn.style.setProperty('height',(a+b)+'px','important');inn.style.setProperty('grid-template-rows',a+'px '+b+'px','important')}
  else{const pad=parseFloat(getComputedStyle(sec).paddingTop)+parseFloat(getComputedStyle(sec).paddingBottom);inn.style.setProperty('height',((sec.getBoundingClientRect().height-pad)/s)+'px','important')}})};
let t;const go=()=>{fit();addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(fit,150)});setTimeout(fit,1500);setTimeout(fit,4000)};
if(document.readyState==="complete")go();else addEventListener("load",go)})();
