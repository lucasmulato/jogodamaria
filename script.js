const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const STORE='mariDevInvite_v2';
const defaults={name:'',plan:'',activity:'',birthday:'',period:'',item:null,freeDate:'',freeTime:'',difficulty:'normal',stars:0};
let data={...defaults},step=0,audioOn=false,audioCtx=null,toastTimer;
try{data={...defaults,...JSON.parse(localStorage.getItem(STORE)||'{}')}}catch(e){}
const steps=[
 {tag:'01. PLAYER ID',title:'PLAYER 01',q:'Digite seu nome para iniciar a aventura.',type:'name'},
 {tag:'02. PRIMEIRA ESCOLHA',title:'COMO VAI SER?',q:'Escolha o primeiro caminho da sua jornada.',type:'plan',key:'plan',opts:['Ficar em casa 🏠','Dar uma volta 🌆','Fazer algo aleatório ✨']},
 {tag:'03. MISSÃO SECRETA',title:'ENCONTRE 3 CORAÇÕES',q:'Eles estão escondidos na cena. Mova a luz e revele os corações secretos.',type:'hunt'},
 {tag:'04. SUA IDEIA',title:'O QUE VAMOS FAZER?',q:'Escolha o que parece mais divertido.',type:'activity',key:'activity',opts:['🍔 Comer alguma coisa','🎬 Assistir a um filme','👟 Passear por aí']},
 {tag:'05. DESAFIO CÓSMICO',title:'ORGANIZE AS ESTRELAS',q:'Arraste cada estrela brilhante até o ponto correspondente para montar a constelação.',type:'stars'},
 {tag:'06. ARQUIVO PESSOAL',title:'QUANDO VOCÊ NASCEU?',q:'Escolha sua data no calendário.',type:'birthday'},
 {tag:'07. MAPA ASTRAL',title:'SEU SIGNO É...',q:'As estrelas revelaram seu signo.',type:'zodiac'},
 {tag:'08. ESCOLHA DE ATMOSFERA',title:'DIA OU NOITE?',q:'Escolha um cenário. Cada opção desbloqueia uma pequena experiência diferente.',type:'daynight',key:'period',opts:['☀️ DIA','🌙 NOITE']},
 {tag:'09. RECOMPENSA',title:'PEGUE O ITEM!',q:'O baú está trancado. Continue tocando nele até abrir. O prêmio muda a cada nova partida.',type:'chest'},
 {tag:'10. AGENDAMENTO',title:'QUANDO VOCÊ TÁ LIVRE?',q:'Escolha o dia e o horário que funcionam melhor para você.',type:'datetime'}
];
function persist(){localStorage.setItem(STORE,JSON.stringify(data))}
function notify(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),1900)}
function beep(freq=600,dur=.08,type='sine'){if(!audioOn)return;try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();let o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.value=.045;o.connect(g);g.connect(audioCtx.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+dur);o.stop(audioCtx.currentTime+dur)}catch(e){}}
$('#soundToggle').onclick=()=>{audioOn=!audioOn;$('#soundToggle').textContent=audioOn?'♫ ON':'♫';beep(700,.12)};
document.addEventListener('pointermove',e=>{$('#cursorGlow').style.left=e.clientX+'px';$('#cursorGlow').style.top=e.clientY+'px'});
function start(){step=0;data.item=null;persist();$('#home').classList.add('hidden');$('#journey').classList.remove('hidden');render();window.scrollTo(0,0)}
$('#beginBtn').onclick=start;
function render(){
 const s=steps[step];$('#stepEyebrow').textContent='✦ '+s.tag+' ✦';$('#stepTitle').textContent=s.title;$('#stepQuestion').textContent=s.q;
 $('#stepCounter').textContent=`FASE ${String(step+1).padStart(2,'0')} / 10`;$('#progressText').textContent=Math.round((step+1)*10)+'%';$('#progressBar').style.width=(step+1)*10+'%';
 $('#backBtn').style.visibility=step===0?'hidden':'visible';$('#nextBtn').textContent=step===9?'ESCOLHER DIFICULDADE →':'CONTINUAR →';
 const c=$('#stepContent');c.innerHTML='';
 switch(s.type){
  case'name':c.innerHTML=`<div>🕷️</div><input id="playerName" class="text-input" maxlength="24" placeholder="SEU NOME..." value="${esc(data.name)}" autocomplete="given-name"><small class="calendar-note">PLAYER IDENTIFICADO: AGUARDANDO NOME</small>`;break;
  case'plan':choices(c,s);break;
  case'hunt':renderHunt(c);break;
  case'activity':choices(c,s);break;
  case'stars':renderStars(c);break;
  case'birthday':c.innerHTML=`<div class="birthday-wrap"><div style="font-size:38px">📅</div><input id="birthday" class="date-input" type="date" value="${data.birthday}" max="${new Date().toISOString().slice(0,10)}"><span class="calendar-note">SELECIONE DIA / MÊS / ANO</span></div>`;break;
  case'zodiac':{let z=data.birthday?zodiac(data.birthday):null;c.innerHTML=`<div class="zodiac-card"><div class="zodiac-symbol">${z?.symbol||'✧'}</div><div class="zodiac-name">${z?.name||'DATA NÃO DEFINIDA'}</div><p class="calendar-note">${z?`NASCIDO SOB A CONSTELAÇÃO DE ${z.name.toUpperCase()}`:'Volte e escolha sua data de nascimento.'}</p></div>`;break}
  case'daynight':renderDayNight(c);break;
  case'chest':renderChest(c);break;
  case'datetime':c.innerHTML=`<div class="birthday-wrap"><label>DATA<br><input id="freeDate" class="date-input" type="date" value="${data.freeDate}"></label><label>HORÁRIO<br><input id="freeTime" class="time-input" type="time" value="${data.freeTime||'19:30'}"></label></div>`;break;
 }
}
function choices(c,s){c.innerHTML=`<div class="choice-list">${s.opts.map(o=>`<button class="choice ${data[s.key]===o?'selected':''}" data-value="${o}">${o}</button>`).join('')}</div>`;c.querySelectorAll('[data-value]').forEach(b=>b.onclick=()=>{data[s.key]=b.dataset.value;c.querySelectorAll('.choice').forEach(x=>x.classList.toggle('selected',x===b));persist();beep(560,.07)})}
function renderHunt(c){
 let positions=[[13,26],[44,60],[78,30],[26,74],[64,18],[87,75]];
 c.innerHTML=`<div class="hunt-scene" id="huntScene"><span class="moon">☾</span><span class="bush" style="left:5%">🌿</span><span class="bush" style="left:42%">🌳</span><span class="bush" style="right:4%">🌿</span>${positions.map((p,i)=>`<button class="hidden-heart ${i<3?'':'decoy'}" data-heart="${i}" style="left:${p[0]}%;top:${p[1]}%" aria-label="Objeto escondido">${i<3?'♥':'✦'}</button>`).join('')}</div><div class="hunt-hint" id="huntHint">CORAÇÕES ENCONTRADOS: <b>0 / 3</b> · MOVA A LANTERNA PELA CENA</div>`;
 const scene=$('#huntScene');let found=0;
 const reveal=(e)=>{let r=scene.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;scene.style.setProperty('--mx',x+'%');scene.style.setProperty('--my',y+'%');scene.querySelectorAll('.hidden-heart:not(.collected)').forEach(h=>{let hx=parseFloat(h.style.left),hy=parseFloat(h.style.top);if(Math.hypot((hx-x)*r.width/100,(hy-y)*r.height/100)<11)h.classList.add('revealed')})};
 scene.addEventListener('pointermove',reveal);scene.addEventListener('pointerdown',e=>{reveal(e);let h=e.target.closest('.hidden-heart:not(.collected)');if(h&&h.classList.contains('revealed')){if(h.classList.contains('decoy')){h.classList.add('collected');notify('Era uma estrela falsa! Continue procurando.');beep(180,.1,'square');return}h.classList.add('collected');found++;$('#huntHint').innerHTML=`CORAÇÕES ENCONTRADOS: <b>${found} / 3</b> · ${found===3?'MISSÃO COMPLETA! ♥':'CONTINUE EXPLORANDO'}`;beep(760,.12);if(found===3){scene.style.filter='brightness(1.7)';notify('Todos os corações foram encontrados!')}}});
}
function renderStars(c){
 const targets=[[22,24],[50,68],[78,27]],starStarts=[[15,75],[51,15],[85,78]];
 c.innerHTML=`<div class="constellation" id="constellation"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="22,24 50,68 78,27" fill="none" stroke="#ff5ca8" stroke-width=".7" stroke-dasharray="2 2" opacity=".6"/></svg>${targets.map(p=>`<span class="star-slot" style="left:${p[0]}%;top:${p[1]}%">·</span>`).join('')}${starStarts.map((p,i)=>`<span class="star-piece" style="left:${p[0]}%;top:${p[1]}%">✦</span>`).join('')}</div><div class="star-progress" id="starProgress">0 / 3 ESTRELAS POSICIONADAS</div>`;
 const board=$('#constellation'),pieces=$$('.star-piece'),done=new Set();pieces.forEach((el,i)=>{el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);el.classList.add('dragging');const move=ev=>{let r=board.getBoundingClientRect();el.style.left=((ev.clientX-r.left)/r.width*100)+'%';el.style.top=((ev.clientY-r.top)/r.height*100)+'%'};const up=ev=>{el.classList.remove('dragging');el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);let r=board.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width*100,y=(ev.clientY-r.top)/r.height*100,t=targets[i];if(Math.hypot(x-t[0],y-t[1])<10){el.style.left=t[0]+'%';el.style.top=t[1]+'%';el.style.color='#fff';el.style.textShadow='0 0 18px white,0 0 28px #ff168d';done.add(i);$('#starProgress').textContent=`${done.size} / 3 ESTRELAS POSICIONADAS`;beep(700+i*100,.1);if(done.size===3){data.stars=done.size;persist();notify('Constelação formada! ✦')}}else{beep(190,.07,'square')}};el.addEventListener('pointermove',move);el.addEventListener('pointerup',up)})});
}
function zodiac(date){let d=new Date(date+'T12:00:00'),day=d.getDate(),m=d.getMonth()+1;let ranges=[['Capricórnio',20,'♑'],['Aquário',19,'♒'],['Peixes',20,'♓'],['Áries',20,'♈'],['Touro',20,'♉'],['Gêmeos',20,'♊'],['Câncer',22,'♋'],['Leão',22,'♌'],['Virgem',22,'♍'],['Libra',22,'♎'],['Escorpião',21,'♏'],['Sagitário',21,'♐'],['Capricórnio',31,'♑']];let r=day>ranges[m-1][1]?ranges[m]:ranges[m-1];return{name:r[0],symbol:r[2]}}
function renderDayNight(c){let isNight=data.period?.includes('NOITE');c.innerHTML=`<div class="choice-list"><button class="choice ${!isNight?'selected':''}" data-period="☀️ DIA">☀️ DIA</button><button class="choice ${isNight?'selected':''}" data-period="🌙 NOITE">🌙 NOITE</button></div><div id="dayNightScene" class="day-night-scene ${isNight?'night':''}"><div class="scene-stars">✦　✧　✦　✧　✦</div><div class="sky-orb">${isNight?'🌙':'☀️'}</div><div class="scene-ground"></div><div class="scene-figure">${isNight?'🦇':'🦋'}</div></div><p id="atmosphereText" class="calendar-note">${isNight?'A noite desperta mistérios. Siga as luzes no céu.':'O dia traz energia e uma surpresa colorida.'}</p>`;
 c.querySelectorAll('[data-period]').forEach(b=>b.onclick=()=>{data.period=b.dataset.period;let n=data.period.includes('NOITE');c.querySelectorAll('[data-period]').forEach(x=>x.classList.toggle('selected',x===b));$('#dayNightScene').classList.toggle('night',n);$('#dayNightScene .sky-orb').textContent=n?'🌙':'☀️';$('#dayNightScene .scene-figure').textContent=n?'🦇':'🦋';$('#atmosphereText').textContent=n?'A noite desperta mistérios. Siga as luzes no céu.':'O dia traz energia e uma surpresa colorida.';if(n){for(let i=0;i<12;i++)setTimeout(()=>spawnSpark($('#dayNightScene')),i*70)}else{for(let i=0;i<12;i++)setTimeout(()=>spawnSpark($('#dayNightScene'),'✿'),i*70)}persist();beep(n?330:880,.15)})}
function spawnSpark(parent,char='✦'){if(!parent)return;let el=document.createElement('span');el.textContent=char;el.style.cssText=`position:absolute;left:${Math.random()*90+5}%;top:${Math.random()*70+5}%;color:#ffd4e7;text-shadow:0 0 12px #ff168d;pointer-events:none;animation:sparkle 1.2s forwards`;parent.append(el);setTimeout(()=>el.remove(),1300)}
const loot=[['AMULETO DO CORAÇÃO','♥','Uma vida extra para o desafio final.'],['BOTAS DE PIXEL','👢','Um salto mais poderoso no desafio.'],['ESTRELA VERMELHA','🌟','Um brilho que revela o caminho.'],['POÇÃO GLITCH','🧪','Uma energia misteriosa para a missão.']];
function randomLoot(){let prev=localStorage.getItem('mariLastLoot'),pool=loot.map((_,i)=>i).filter(i=>String(i)!==prev);let n=pool[Math.floor(Math.random()*pool.length)];localStorage.setItem('mariLastLoot',String(n));return n}
function renderChest(c){let item=data.item;c.innerHTML=item?`<div class="item-reveal">${loot[item][1]} ${loot[item][0]}</div><p class="item-desc">${loot[item][2]}</p><div class="chest-button">🎁</div><small class="calendar-note">ITEM DESBLOQUEADO PARA ESTA PARTIDA</small>`:`<button class="chest-button" id="chestButton">🎁</button><div class="chest-meter" id="chestMeter">${[1,2,3,4,5].map(()=>'<i></i>').join('')}</div><small class="calendar-note" id="chestHint">TOQUE NO BAÚ 5 VEZES PARA ABRIR</small>`;if(!item){let taps=0;$('#chestButton').onclick=()=>{taps++;$('#chestMeter').children[taps-1].classList.add('on');$('#chestButton').animate([{transform:'translateX(-5px) rotate(-5deg)'},{transform:'translateX(5px) rotate(5deg)'},{transform:'scale(1.05)'}],{duration:180});beep(200+taps*70,.08,'square');if(taps<5)$('#chestHint').textContent=['','EI! MAIS UMA VEZ!','O BAÚ ESTÁ QUASE ABRINDO!','TEM ALGUMA COISA AÍ DENTRO...','ÚLTIMO TOQUE!'][taps];else{data.item=randomLoot();persist();render();for(let i=0;i<24;i++)setTimeout(()=>spawnSpark(c,'✦'),i*30);beep(980,.3)}}}}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function validate(){
 let s=steps[step];
 if(s.type==='name'){data.name=$('#playerName').value.trim();if(!data.name){notify('Digite seu nome primeiro!');return false}}
 if(s.type==='hunt'&&$('#huntHint b')?.textContent!=='3 / 3'){notify('Ainda faltam corações escondidos!');return false}
 if(s.type==='stars'&&$('#starProgress')?.textContent!=='3 / 3 ESTRELAS POSICIONADAS'){notify('A constelação ainda não está completa!');return false}
 if(s.type==='birthday'){data.birthday=$('#birthday').value;if(!data.birthday){notify('Escolha sua data no calendário.');return false}}
 if(s.type==='daynight'&&!data.period){notify('Escolha dia ou noite!');return false}
 if(s.type==='chest'&&!data.item){notify('O baú ainda está fechado!');return false}
 if(s.type==='datetime'){data.freeDate=$('#freeDate').value;data.freeTime=$('#freeTime').value;if(!data.freeDate||!data.freeTime){notify('Escolha a data e o horário.');return false}}
 if(s.key&&!data[s.key]){notify('Escolha uma opção para continuar.');return false}
 persist();return true;
}
$('#nextBtn').onclick=()=>{if(!validate())return;if(step<9){step++;render();window.scrollTo({top:0,behavior:'smooth'})}else{$('#journey').classList.add('hidden');$('#difficulty').classList.remove('hidden');window.scrollTo(0,0)}};
$('#backBtn').onclick=()=>{if(step>0){step--;render()}};
$$('.difficulty-card').forEach(b=>b.onclick=()=>{$$('.difficulty-card').forEach(x=>x.classList.toggle('active',x===b));data.difficulty=b.dataset.level;persist();beep(500,.07)});
$('#launchGame').onclick=()=>{$('#difficulty').classList.add('hidden');$('#final').classList.remove('hidden');startGame();window.scrollTo(0,0)};

// Game canvas: player, patrolling enemies, moving hazards, difficulty, touch and keyboard.
const canvas=$('#gameCanvas'),ctx=canvas.getContext('2d');let player,enemies,hazards,particles,frame,lives,score,seconds,running,timerId,rafId,levelCfg,victoryStats=null,emailInFlight=false;
const configs={easy:{lives:5,speed:2.1,spawn:115,limit:65},normal:{lives:3,speed:3.1,spawn:88,limit:50},hard:{lives:2,speed:4.2,spawn:67,limit:40}};
function startGame(){levelCfg=configs[data.difficulty]||configs.normal;player={x:35,y:258,w:25,h:38,vy:0,ground:true,inv:0};enemies=[];hazards=[];particles=[];frame=0;lives=levelCfg.lives;score=0;seconds=levelCfg.limit;running=true;updateHud();clearInterval(timerId);cancelAnimationFrame(rafId);timerId=setInterval(()=>{if(!running)return;seconds--;updateHud();if(seconds<=0)finish(false)},1000);gameLoop()}
function updateHud(){$('#lives').textContent=lives;$('#score').textContent=score;$('#timer').textContent='00:'+String(Math.max(0,seconds)).padStart(2,'0')}
function jump(){if(running&&player.ground){player.vy=-13.5;player.ground=false;beep(480,.08)}}
function move(dir){if(running)player.x=Math.max(8,Math.min(700,player.x+dir*22))}
function rectHit(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function burst(x,y,color='#ff68b2'){for(let i=0;i<12;i++)particles.push({x,y,vx:(Math.random()-.5)*5,vy:(Math.random()-.5)*5,life:25,color})}
function gameLoop(){if(!running)return;frame++;ctx.clearRect(0,0,760,340);let g=ctx.createLinearGradient(0,0,0,340);g.addColorStop(0,'#0b0920');g.addColorStop(.7,'#240b27');g.addColorStop(1,'#09030c');ctx.fillStyle=g;ctx.fillRect(0,0,760,340);
 // parallax stars and distant skyline
 for(let i=0;i<65;i++){let x=(i*137-frame*(i%3+1)*.25+900)%760,y=(i*67)%250;ctx.fillStyle=i%4?'#b33c83':'#ffe0f0';ctx.globalAlpha=.35+(i%5)*.12;ctx.fillRect(x,y,2,2)}ctx.globalAlpha=1;
 for(let i=0;i<7;i++){ctx.fillStyle='#210b26';ctx.fillRect(i*125,220-(i%3)*22,70,60+(i%3)*22)}
 // ground
 ctx.fillStyle='#50133e';ctx.fillRect(0,298,760,42);ctx.fillStyle='#ff4fa3';ctx.fillRect(0,297,760,2);for(let x=0;x<760;x+=30){ctx.fillStyle='#9d2c70';ctx.fillRect(x,310,14,3)}
 // portal
 ctx.save();ctx.shadowColor='#ff168d';ctx.shadowBlur=24;ctx.strokeStyle='#ff70b7';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(718,258,23,37,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#ff6ab1';ctx.font='24px sans-serif';ctx.fillText('♥',705,266);ctx.restore();
 if(frame%levelCfg.spawn===0){let type=Math.random();enemies.push(type<.5?{x:770,y:263,w:28,h:35,vx:-(levelCfg.speed+Math.random()),kind:'imp'}:{x:770,y:255,w:31,h:43,vx:-(levelCfg.speed*.8),kind:'ghost'})}
 if(frame%Math.max(45,levelCfg.spawn-20)===0)hazards.push({x:770,y:282,w:27,h:16,vx:-levelCfg.speed*1.2});
 player.vy+=.62;player.y+=player.vy;if(player.y+player.h>=298){player.y=298-player.h;player.vy=0;player.ground=true}if(player.inv>0)player.inv--;
 // player pixel sprite
 if(player.inv%6<3){ctx.fillStyle='#fa4b9b';ctx.fillRect(player.x+5,player.y,16,13);ctx.fillStyle='#160616';ctx.fillRect(player.x+7,player.y+7,5,4);ctx.fillRect(player.x+16,player.y+7,5,4);ctx.fillStyle='#ffbadb';ctx.fillRect(player.x+6,player.y+14,15,14);ctx.fillStyle='#a81762';ctx.fillRect(player.x+4,player.y+27,8,11);ctx.fillRect(player.x+16,player.y+27,8,11);ctx.fillStyle='#fff';ctx.fillRect(player.x+7,player.y+8,5,2);ctx.fillRect(player.x+16,player.y+8,5,2)}
 enemies.forEach(e=>{e.x+=e.vx;ctx.save();ctx.shadowColor=e.kind==='imp'?'#ff3159':'#b56aff';ctx.shadowBlur=12;if(e.kind==='imp'){ctx.fillStyle='#a81d58';ctx.fillRect(e.x+5,e.y+7,19,25);ctx.fillStyle='#ff3159';ctx.fillRect(e.x+1,e.y,9,11);ctx.fillRect(e.x+20,e.y,9,11);ctx.fillStyle='#fff';ctx.fillRect(e.x+8,e.y+14,5,4);ctx.fillRect(e.x+19,e.y+14,5,4)}else{ctx.fillStyle='#b65bba';ctx.beginPath();ctx.arc(e.x+15,e.y+17,15,Math.PI,0);ctx.lineTo(e.x+30,e.y+38);ctx.lineTo(e.x+21,e.y+31);ctx.lineTo(e.x+14,e.y+38);ctx.lineTo(e.x+7,e.y+31);ctx.lineTo(e.x,e.y+38);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(e.x+8,e.y+15,5,5);ctx.fillRect(e.x+19,e.y+15,5,5)}ctx.restore();if(rectHit(player,e)&&player.inv===0){player.inv=70;lives--;burst(player.x,player.y);updateHud();beep(140,.16,'sawtooth');if(lives<=0){finish(false);return}}});
 enemies=enemies.filter(e=>e.x>-50);
 hazards.forEach(h=>{h.x+=h.vx;ctx.fillStyle='#ff3159';ctx.shadowColor='#ff3159';ctx.shadowBlur=9;ctx.fillRect(h.x,h.y,h.w,h.h);ctx.shadowBlur=0;ctx.fillStyle='#ffc1d9';ctx.fillRect(h.x+5,h.y+4,5,4);if(rectHit(player,h)&&player.inv===0){player.inv=70;lives--;burst(player.x,player.y,'#ff3159');updateHud();if(lives<=0){finish(false);return}}});hazards=hazards.filter(h=>h.x>-40);
 particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.life--;ctx.globalAlpha=Math.max(0,p.life/25);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,4,4)});ctx.globalAlpha=1;particles=particles.filter(p=>p.life>0);
 if(frame%45===0){score++;updateHud()}if(player.x>680){finish(true);return}rafId=requestAnimationFrame(gameLoop)}
function finish(won){if(!running)return;if(won)victoryStats={lives,seconds};running=false;clearInterval(timerId);cancelAnimationFrame(rafId);$('#resultOverlay').classList.remove('hidden','lose');if(!won)$('#resultOverlay').classList.add('lose');$('#resultIcon').textContent=won?'♥':'☠';$('#resultKicker').textContent=won?'✦ MISSÃO CONCLUÍDA ✦':'✦ GAME OVER ✦';$('#resultTitle').textContent=won?'VOCÊ CONSEGUIU!':'ELE NÃO CHEGOU DESTA VEZ...';$('#resultText').innerHTML=won?`O portal foi alcançado, ${esc(data.name||'PLAYER')}!<br>Agora é hora de combinar os detalhes e sair para viver essa aventura.`:'Os guardiões venceram essa rodada. Suas escolhas continuam salvas. Respire fundo e tente outra vez!';$('#resultExtra').innerHTML=won?`<div class="result-icon" style="font-size:28px">✧ ${score} PONTOS ✧</div><small>${data.freeDate?new Date(data.freeDate+'T12:00:00').toLocaleDateString('pt-BR'):''} ${data.freeTime||''}</small>`:'';$('#resultAction').textContent=won?'VER MINHAS ESCOLHAS':'TENTAR NOVAMENTE';$('#resultAction').onclick=()=>{if(won){$('#resultOverlay').classList.add('hidden');showSummary()}else{$('#resultOverlay').classList.add('hidden');startGame()}};beep(won?950:110,.3,won?'sine':'sawtooth')}
const FORMSUBMIT_ENDPOINT = "https://formsubmit.co/ajax/d5efb6c6f5b01386108e9892c206a9f3";
const EMAIL_KEY='mariDevEmail_';
function buildSummary(){
 const z=data.birthday?zodiac(data.birthday):null;
 const now=new Date();
 return {nome:data.name||'PLAYER',signo:z?z.name:'—',clima:data.plan||'—',atividade:data.activity||'—',diaNoite:data.period||'—',item:data.item!==null?loot[data.item][0]:'—',data:data.freeDate||'—',hora:data.freeTime||'—',dificuldade:data.difficulty||'normal',vidasRestantes:victoryStats?victoryStats.lives:'—',tempoRestante:victoryStats?victoryStats.seconds:'—',estrelas:data.stars||0,timestamp:now.toISOString(),timestampLocal:now.toLocaleString('pt-BR')};
}
function summaryHash(s){
 const base=JSON.stringify([s.nome,s.signo,s.clima,s.atividade,s.diaNoite,s.item,s.data,s.hora,s.dificuldade,s.estrelas]);
 let h=5381;for(let i=0;i<base.length;i++)h=((h<<5)+h+base.charCodeAt(i))|0;
 return (h>>>0).toString(36);
}
function summaryText(s){
 return `JOGADOR: ${s.nome}\nSIGNO: ${s.signo}\nCLIMA: ${s.clima}\nATIVIDADE: ${s.atividade}\nDIA/NOITE: ${s.diaNoite}\nITEM: ${s.item}\nDISPONIBILIDADE: ${s.data} às ${s.hora}\nDIFICULDADE: ${s.dificuldade}\nVIDAS RESTANTES: ${s.vidasRestantes}\nTEMPO RESTANTE: ${s.tempoRestante}\nESTRELAS: ${s.estrelas}/3\nDATA/HORA: ${s.timestampLocal}`;
}
function copyAnswers(text,btn){
 const done=()=>{btn.textContent='copiado ✓'};
 const fallback=()=>{let ta=document.createElement('textarea');ta.value=text;ta.style.cssText='position:fixed;left:-9999px';document.body.append(ta);ta.select();try{document.execCommand('copy');done()}catch(e){btn.textContent='selecione e copie'}ta.remove()};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(done).catch(fallback);
 else fallback();
}
function sendSummary(s){
 const key=EMAIL_KEY+summaryHash(s);
 try{if(localStorage.getItem(key))return}catch(e){}
 if(emailInFlight)return;emailInFlight=true;
 const status=$('#emailStatus'),copyBtn=$('#copyAnswers');
 const payload={...s,_subject:`Mari Dev.exe — respostas de ${s.nome}`,_template:'table'};
 Promise.resolve().then(()=>fetch(FORMSUBMIT_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload)}))
 .then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);try{localStorage.setItem(key,new Date().toISOString())}catch(e){}if(status){status.textContent='Respostas enviadas ✉';status.hidden=false}})
 .catch(()=>{if(status)status.hidden=true;if(copyBtn){copyBtn.hidden=false;copyBtn.onclick=()=>copyAnswers(summaryText(s),copyBtn)}})
 .finally(()=>{emailInFlight=false});
}
function showSummary(){ $('#resultOverlay').classList.remove('hidden','lose');$('#resultIcon').textContent='💌';$('#resultKicker').textContent='✦ TUDO CONTINUA SALVO ✦';$('#resultTitle').textContent='MISSÃO FINALIZADA';$('#resultText').innerHTML=`PLAYER: <b>${esc(data.name)}</b><br>PLANO: ${esc(data.plan)}<br>IDEIA: ${esc(data.activity)}<br>ATMOSFERA: ${esc(data.period)}<br>ITEM: ${data.item!==null?loot[data.item][0]:'—'}<br>DISPONIBILIDADE: ${data.freeDate?new Date(data.freeDate+'T12:00:00').toLocaleDateString('pt-BR')+' às '+data.freeTime:'—'}`;$('#resultExtra').innerHTML='<p>Seu progresso está guardado. O desafio final pode ser jogado novamente sempre que quiser.</p><small id="emailStatus" class="calendar-note" hidden></small><button id="copyAnswers" class="secondary-button" style="margin-top:10px;font-size:11px" hidden>copiar respostas</button>';$('#resultAction').textContent='REJOGAR DESAFIO';$('#resultAction').onclick=()=>{$('#resultOverlay').classList.add('hidden');$('#final').classList.remove('hidden');startGame()};sendSummary(buildSummary())}
$('#jumpBtn').onpointerdown=e=>{e.preventDefault();jump()};$('#leftBtn').onpointerdown=e=>{e.preventDefault();move(-1)};$('#rightBtn').onpointerdown=e=>{e.preventDefault();move(1)};
document.addEventListener('keydown',e=>{if(['ArrowUp',' ','w','W'].includes(e.key)){e.preventDefault();jump()}if(e.key==='ArrowLeft'||e.key==='a')move(-1);if(e.key==='ArrowRight'||e.key==='d')move(1)});
canvas.addEventListener('pointerdown',jump);
