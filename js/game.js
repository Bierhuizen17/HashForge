const T=[["GeForge GT 1030",10,"#9aa0ab"],["Radion RX 580",100,"#2dd4bf"],["Zotek GTX 1080",1e3,"#3b82f6"],["Asys ROG Strik 2080",1e4,"#8b5cf6"],["MSY Gaming 3070",1e5,"#ec4899"],["Gigabit Aorus 3090",1e6,"#ef4444"],["Palyt Phantom 4090",1e7,"#f7931a"],["Sapphyre Nitro+ 5090",1e8,"#facc15"]];
const gpu=i=>{const c=T[i][2],n=i<2?1:i<5?2:3,fw=92/n;let fans="";
 for(let k=0;k<n;k++){const cx=22+fw*k+fw/2,cy=32,r=Math.min(19,fw/2-2);
  fans+=`<circle cx="${cx}" cy="${cy}" r="${r+2}" fill="#07080b"/><g class="fan">${[0,60,120,180,240,300].map(a=>`<ellipse cx="${cx}" cy="${cy-r*.55}" rx="${r*.26}" ry="${r*.5}" fill="${c}" opacity=".9" transform="rotate(${a} ${cx} ${cy})"/>`).join("")}</g><circle cx="${cx}" cy="${cy}" r="3.5" fill="#07080b" stroke="${c}"/>`}
 return `<svg id="g${i}" class="gpu" viewBox="0 0 132 64"><rect x="0" y="2" width="8" height="58" rx="1" fill="#9aa0ab"/><rect x="6" y="5" width="122" height="52" rx="4" fill="#17261f"/><rect x="30" y="57" width="64" height="4" fill="#d4af37"/><rect x="100" y="1" width="20" height="6" rx="1" fill="#2a2d3a"/><rect x="14" y="5" width="106" height="54" rx="6" fill="#14151b" stroke="${c}" stroke-width="1.5"/><rect x="14" y="54" width="106" height="3" fill="${c}" opacity=".8"/>${fans}</svg>`};
const fresh=()=>({s:10,a:Array(8).fill(0),b:Array(8).fill(0),t:0,h:0,tot:0,ab:Array(8).fill(0),ach:{},clicks:0,cores:0,expertPoints:0,rackUpgrades:0,coolingUpgrades:0,firmwareUpgrades:0,poolUpgrades:0,powerUpgrades:0,cooling:0,temp:30,boostUntil:0,boostCharges:0,last:Date.now()});
const STORAGE_KEY="hashdim1";
const SAVE_VERSION=6;
const arrayOr=(value,length,validator)=>Array.from({length},(_,i)=>validator(value?.[i])?value[i]:0);
const finiteOr=(value,fallback=0)=>typeof value==="number"&&Number.isFinite(value)&&value>=0?value:fallback;
const integerOr=(value,fallback=0)=>Math.max(0,Math.floor(finiteOr(value,fallback)));
const OFFLINE_CAP_SECONDS=10800;
const OFFLINE_EFFICIENCY=.5;
const AUTOBUYER_INTERVAL_SECONDS=30;
const ACHIEVEMENT_BONUS=1.01;
const BIT_OUTPUT_SCALE=.1;
function normalizeSave(raw){
 const base=fresh();
 if(!raw||typeof raw!=="object"||Array.isArray(raw))return base;
 base.s=finiteOr(raw.s,base.s);
 base.a=arrayOr(raw.a,8,v=>typeof v==="number"&&Number.isFinite(v)&&v>=0);
 base.b=arrayOr(raw.b,8,v=>typeof v==="number"&&Number.isFinite(v)&&v>=0);
 base.t=integerOr(raw.t);
 base.h=integerOr(raw.h);
 base.tot=finiteOr(raw.tot);
 base.ab=arrayOr(raw.ab,8,v=>Number.isInteger(v)&&v>=0&&v<=2);
 base.clicks=integerOr(raw.clicks);
 base.cores=integerOr(raw.cores);
 base.expertPoints=integerOr(raw.expertPoints,integerOr(raw.rackPoints));
 base.rackUpgrades=integerOr(raw.rackUpgrades);
 base.coolingUpgrades=integerOr(raw.coolingUpgrades);
 base.firmwareUpgrades=integerOr(raw.firmwareUpgrades);
 base.poolUpgrades=integerOr(raw.poolUpgrades);
 base.powerUpgrades=integerOr(raw.powerUpgrades);
 base.cooling=integerOr(raw.cooling);
 base.temp=Math.min(150,Math.max(25,finiteOr(raw.temp,30)));
 base.boostUntil=finiteOr(raw.boostUntil);
 base.boostCharges=integerOr(raw.boostCharges);
 base.ach=raw.ach&&typeof raw.ach==="object"&&!Array.isArray(raw.ach)?Object.fromEntries(
  Object.entries(raw.ach).filter(([key,value])=>/^\d+$/.test(key)&&value===1)
 ):{};
 base.last=finiteOr(raw.last,Date.now());
 base.saveVersion=SAVE_VERSION;
 return base;
}
let g=fresh();
try{g=normalizeSave(JSON.parse(localStorage.getItem(STORAGE_KEY)||"null"))}catch(e){g=fresh()}
const $=id=>document.getElementById(id);
const f=x=>{if(!isFinite(x))return"∞";if(x===0)return"0";if(x<1000)return x.toFixed(x<10?2:0).replace(/\.00$/,"");const e=Math.floor(Math.log10(x));return(x/10**e).toFixed(2)+"e"+e};
const bitsFormatter=new Intl.NumberFormat("nl-NL",{maximumFractionDigits:2});
const formatBits=x=>!Number.isFinite(x)?"∞":x>=1e12?f(x):bitsFormatter.format(x);
const unl=()=>Math.min(8,4+g.h);
let nA=Object.keys(g.ach||{}).length;
const boostActive=()=>Date.now()<g.boostUntil;
const boostFactor=()=>boostActive()?1.5:1;
const expertProductionBonus=()=>1+g.rackUpgrades*.02+g.firmwareUpgrades*.01;
const mult=i=>2**Math.floor(g.b[i]/10)*2**g.h*ACHIEVEMENT_BONUS**nA*(1+g.cores*.25);
const rate=()=>1.05**g.t;
const cost=i=>T[i][1]*25**Math.floor(g.b[i]/10);
const powerCostFactor=()=>Math.max(.5,1-g.powerUpgrades*.02);
const tickCost=()=>5000*1.6**g.t*powerCostFactor();
const coolingCost=()=>1000*4**g.cooling;
const offlineEfficiency=()=>Math.min(1,OFFLINE_EFFICIENCY+g.poolUpgrades*.02);
const halvReq=()=>({i:unl()-1,n:20+Math.max(0,g.h-4)*15});
const prestigeCost=()=>1e15*(g.cores+1)**2;
const prestigeReward=()=>g.s>=prestigeCost()&&g.tot>=prestigeCost()?1:0;
const heatLoad=()=>g.a.reduce((load,count,i)=>load+count*mult(i),0)*rate();
const targetTemperature=()=>Math.min(150,Math.max(25,30+9*Math.log10(1+heatLoad())+g.t*.35-g.cooling*8-g.coolingUpgrades*2));
const thermalFactor=()=>Math.max(.25,1-Math.max(0,g.temp-70)*.015);
function updateTemperature(seconds){
 const target=targetTemperature();
 g.temp+=(target-g.temp)*(1-Math.exp(-seconds/45));
}

const offlineSeconds=Math.min(Math.max(0,(Date.now()-g.last)/1000),OFFLINE_CAP_SECONDS);
let offlineGain=0,offlineReport="";
if(offlineSeconds>=60){
 const offlineStart=g.s;
 const steps=Math.ceil(offlineSeconds/.05),stepDuration=offlineSeconds/steps;
 for(let i=0;i<steps;i++)step(stepDuration,offlineEfficiency());
 offlineGain=g.s-offlineStart;
 g.last=Date.now();
 offlineReport="Offlinebonus: +"+formatBits(offlineGain)+" Bits in "+Math.round(offlineSeconds/60)+" min ("+Math.round(offlineEfficiency()*100)+"%, maximaal 3 uur).";
}

function buy(i,ten){const n=ten?10-g.b[i]%10:1,c=cost(i)*n;if(i<unl()&&g.s>=c){g.s-=c;g.a[i]+=n;g.b[i]+=n}}
function maxAll(){
  while(g.s>=tickCost()&&g.t<200&&g.s>=tickCost()*1){g.s-=tickCost();g.t++}
  for(let i=unl()-1;i>=0;i--){let k=0;while(k++<500){const n=10-g.b[i]%10,c=cost(i);if(g.s>=c*n)buy(i,1);else if(g.s>=c)buy(i);else break}}
}
function halve(){const r=halvReq();if(g.a[r.i]>=r.n){g.h++;g.s=10;g.a.fill(0);g.b.fill(0);g.ab.fill(0);g.t=0}}

// UI opbouwen
$("tiers").innerHTML=T.map((t,i)=>`<div class="card row" id="r${i}">
<div class="gcell">${gpu(i)}<div><div class="tag">Tier ${i+1}</div><div class="name">${t[0]}</div><div class="mut" id="n${i}"></div><div class="pb"><i id="p${i}"></i></div><div class="mut" id="pt${i}" style="font-size:12px"></div></div></div>
<div class="mut" id="m${i}"></div>
<div class="btns"><button id="b1${i}"></button><button id="b10${i}"></button><button id="ab${i}"></button></div></div>`).join("");
T.forEach((t,i)=>{$("b1"+i).onclick=()=>buy(i);$("b10"+i).onclick=()=>buy(i,1);$("ab"+i).onclick=()=>abClick(i)});
$("tickbtn").onclick=()=>{if(g.s>=tickCost()){g.s-=tickCost();g.t++}};
$("coolbtn").onclick=()=>{const c=coolingCost();if(g.s>=c){g.s-=c;g.cooling++;g.temp=Math.max(25,g.temp-8)}};
$("halvbtn").onclick=halve;
$("maxbtn").onclick=maxAll;
$("savebtn").onclick=()=>{$("savebtn").textContent=save()?"Opgeslagen!":"Opslaan mislukt";setTimeout(()=>$("savebtn").textContent="Nu opslaan",1500)};
$("resetbtn").onclick=()=>{if(!$("resetbtn").dataset.sure){$("resetbtn").dataset.sure=1;$("resetbtn").textContent="Zeker? Klik nogmaals";setTimeout(()=>{delete $("resetbtn").dataset.sure;$("resetbtn").textContent="Hard reset"},3000)}else{g=fresh();nA=0;save();renderAch();draw();delete $("resetbtn").dataset.sure;$("resetbtn").textContent="Hard reset"}};
function showTab(name){
 ["game","upgrades","stats","achievements","settings"].forEach(tab=>{
  $(tab+"Tab").hidden=tab!==name;
  const buttonId=tab==="achievements"?"achTabBtn":tab+"TabBtn";
  $(buttonId).classList.toggle("active",tab===name);
 });
 if(name==="stats")drawStats();
}
$("gameTabBtn").onclick=()=>showTab("game");
$("upgradesTabBtn").onclick=()=>showTab("upgrades");
$("statsTabBtn").onclick=()=>showTab("stats");
$("achTabBtn").onclick=()=>showTab("achievements");
$("settingsTabBtn").onclick=()=>showTab("settings");

$("minebtn").onclick=()=>{
 g.clicks++;
 const ps=baseProduction();
 const streak=g.clicks%10===0?2:1;
 const yield=Math.max(.1,ps*.02)*streak*expertProductionBonus();
 g.s+=yield;
 g.tot+=yield;
 if(g.clicks%50===0)g.boostCharges++;
 const button=$("minebtn");
 button.classList.remove("clicked");
 void button.offsetWidth;
 button.classList.add("clicked");
 if(g.clicks%10===0)toast("Blokstreak ×2");
};
$("boostbtn").onclick=()=>{
 if(g.boostCharges>0&&!boostActive()){
  g.boostCharges--;
  g.boostUntil=Date.now()+30000;
 }
};
$("prestigebtn").onclick=()=>{
 const reward=prestigeReward();
 if(reward<1)return;
 g.s-=prestigeCost();
 g.cores+=reward;
 g.expertPoints+=reward;
 g.s=10;
 g.a=Array(8).fill(0);
 g.b=Array(8).fill(0);
 g.t=0;
 g.h=0;
 g.ab=Array(8).fill(0);
 g.boostUntil=0;
 g.boostCharges=0;
 g.temp=30;
 save();
 toast(reward+" serverkern"+(reward===1?"":"en")+" en Expert Mining-punt verkregen");
};
function buyExpertUpgrade(level,name,maxLevel=Infinity){
 if(g.expertPoints<1||g[level]>=maxLevel)return;
 g.expertPoints--;
 g[level]++;
 const saved=save();
 draw();
 toast(saved?name+" verbeterd":name+" verbeterd, maar opslaan is mislukt");
}
$("rackbtn").onclick=()=>buyExpertUpgrade("rackUpgrades","Serverrack");
$("coolingUpgradeBtn").onclick=()=>buyExpertUpgrade("coolingUpgrades","Koelinstallatie");
$("firmwareUpgradeBtn").onclick=()=>buyExpertUpgrade("firmwareUpgrades","Miningfirmware");
$("poolUpgradeBtn").onclick=()=>buyExpertUpgrade("poolUpgrades","Miningpool",25);
$("powerUpgradeBtn").onclick=()=>buyExpertUpgrade("powerUpgrades","Efficiënte voeding",25);
addEventListener("keydown",e=>{
 if(e.key==="m"||e.key==="M")maxAll();
 if(e.key==="h"||e.key==="H")halve();
 if(e.code==="Space"){e.prevent;$("minebtn").click()}
});

// Autobuyers
const abCost=i=>T[i][1]*1e6;
const autobuyerAtMilestone=i=>g.b[i]%10===9;
const abT=(el,i)=>{el.textContent=g.ab[i]?(g.ab[i]==1?(autobuyerAtMilestone(i)?"Auto: handmatig (9/10)":"Auto: AAN"):"Auto: UIT"):"Auto · "+f(abCost(i));el.disabled=!g.ab[i]&&g.s<abCost(i);el.title=g.ab[i]==1?"Koopt maximaal 1 GPU totaal per "+AUTOBUYER_INTERVAL_SECONDS+" seconden en pauzeert bij 9/10 in deze tier. Koop GPU 10 handmatig voor ×2 en om te hervatten.":g.ab[i]==2?"Autobuyer staat uit":""};
function abClick(i){if(!g.ab[i]){const c=abCost(i);if(g.s>=c){g.s-=c;g.ab[i]=1}}else g.ab[i]=g.ab[i]==1?2:1}
let ac=0;
function auto(){
  for(let i=unl()-1;i>=0;i--)if(g.ab[i]==1&&g.b[i]%10<9&&g.s>=cost(i)){buy(i);return}
}
// Achievements
const progressTo=(value,target)=>()=>Math.min(1,Math.max(0,value()/target));
const baseProduction=()=>g.a[0]*mult(0)*rate()*BIT_OUTPUT_SCALE*thermalFactor();
const currentProduction=()=>baseProduction()*expertProductionBonus();
const currentGpuCount=()=>g.a.reduce((total,count)=>total+count,0);
const ACH=[
["🔌","Eerste GPU","Koop je eerste GPU",()=>g.b[0]>=1,progressTo(()=>g.b[0],1)],
["✖️","Verdubbeld","Koop 10 van één tier",()=>g.b.some(x=>x>=10),progressTo(()=>Math.max(...g.b),10)],
["⚡","Overklokker","Koop een overklok-upgrade",()=>g.t>=1,progressTo(()=>g.t,1)],
["🔥","Turbo","Overklok 15 keer",()=>g.t>=15,progressTo(()=>g.t,15)],
["🪙","Eerste ₿","Verdien in totaal 1 ₿",()=>g.tot>=1e8,progressTo(()=>g.tot,1e8)],
["🧱","Vier tiers","Bezit 4 verschillende GPU-tiers",()=>g.b.filter(x=>x>0).length>=4,progressTo(()=>g.b.filter(x=>x>0).length,4)],
["✂️","Halving!","Voer je eerste halving uit",()=>g.h>=1,progressTo(()=>g.h,1)],
["🧰","Volledige rig","Speel alle 8 GPU’s vrij",()=>g.h>=4,progressTo(unl,8)],
["👑","Topkaart","Koop een Sapphyre Nitro+ 5090",()=>g.b[7]>=1,progressTo(()=>g.b[7],1)],
["🤖","Autopilot","Koop je eerste autobuyer",()=>g.ab.some(x=>x>0),progressTo(()=>g.ab.filter(x=>x>0).length,1)],
["🚀","Megahash","Bereik 1 miljoen Bits/s",()=>currentProduction()>=1e6,progressTo(currentProduction,1e6)],
["💰","Miljonair","Verdien in totaal 1.000.000 ₿",()=>g.tot>=1e14,progressTo(()=>g.tot,1e14)],
["🕶️","Satoshi","Mine alle 21 miljoen ₿",()=>g.tot>=2.1e15,progressTo(()=>g.tot,2.1e15)],
["🏭","Grote rig","Bezit in totaal 100 GPU’s",()=>currentGpuCount()>=100,progressTo(currentGpuCount,100)],
["🏗️","Gigantische rig","Bezit in totaal 1.000 GPU’s",()=>currentGpuCount()>=1000,progressTo(currentGpuCount,1000)],
["📈","Kilohash","Bereik 1.000 Bits/s",()=>currentProduction()>=1000,progressTo(currentProduction,1000)],
["🌋","Gigahash","Bereik 1 miljard Bits/s",()=>currentProduction()>=1e9,progressTo(currentProduction,1e9)],
["💎","Bitcoinbaron","Verdien in totaal 100 miljoen ₿",()=>g.tot>=1e16,progressTo(()=>g.tot,1e16)],
["❄️","Extreem gekoeld","Koop 5 overklok-upgrades",()=>g.t>=5,progressTo(()=>g.t,5)],
["🌡️","Zware overklok","Koop 50 overklok-upgrades",()=>g.t>=50,progressTo(()=>g.t,50)],
["🌱","Tweede halving","Voer 2 halvings uit",()=>g.h>=2,progressTo(()=>g.h,2)],
["🌳","Derde halving","Voer 3 halvings uit",()=>g.h>=3,progressTo(()=>g.h,3)],
["♾️","Altijd aan","Activeer alle acht GPU-autobuyers",()=>g.ab.filter(x=>x>0).length>=8,progressTo(()=>g.ab.filter(x=>x>0).length,8)],
["⛏️","Vaste handen","Klik 100 keer handmatig",()=>g.clicks>=100,progressTo(()=>g.clicks,100)],
["🔨","Bloksmid","Klik 1.000 keer handmatig",()=>g.clicks>=1000,progressTo(()=>g.clicks,1000)],
["⚡","Boostern","Activeer je eerste tijdelijke boost",()=>g.boostCharges<g.clicks&&g.boostUntil>0,()=>g.boostUntil>0?1:0],
["🔷","Serverbouwer","Voltooi je eerste serverexpansie",()=>g.cores>=1,progressTo(()=>g.cores,1)],
["🧲","Datacenter","Verwerf 10 serverkernen",()=>g.cores>=10,progressTo(()=>g.cores,10)],
["🌐","Terabit-netwerk","Bereik 1 biljoen Bits/s",()=>currentProduction()>=1e12,progressTo(currentProduction,1e12)],
["🛰️","Petahash-installatie","Bereik 1 biljard Bits/s",()=>currentProduction()>=1e15,progressTo(currentProduction,1e15)],
["🌌","Exahash","Bereik 1 triljoen Bits/s",()=>currentProduction()>=1e18,progressTo(currentProduction,1e18)],
["🏢","Datacenterbaas","Bezit 10.000 GPU’s tegelijk",()=>currentGpuCount()>=1e4,progressTo(currentGpuCount,1e4)],
["🏙️","Megacomplex","Bezit 100.000 GPU’s tegelijk",()=>currentGpuCount()>=1e5,progressTo(currentGpuCount,1e5)],
["🍃","Vijfde halving","Voer 5 halvings uit",()=>g.h>=5,progressTo(()=>g.h,5)],
["🔟","Tiende halving","Voer 10 halvings uit",()=>g.h>=10,progressTo(()=>g.h,10)],
["⚛️","Kerncentrale","Verwerf 25 serverkernen",()=>g.cores>=25,progressTo(()=>g.cores,25)],
["🧬","Kernfusie","Verwerf 100 serverkernen",()=>g.cores>=100,progressTo(()=>g.cores,100)],
["🖱️","Klikmarathon","Klik 10.000 keer handmatig",()=>g.clicks>=1e4,progressTo(()=>g.clicks,1e4)],
["🔥","Overkloklegende","Koop 100 overklok-upgrades",()=>g.t>=100,progressTo(()=>g.t,100)]];
let tt;function toast(m){const e=$("toast");e.textContent="🏆 Achievement: "+m;e.classList.add("show");clearTimeout(tt);tt=setTimeout(()=>e.classList.remove("show"),2500)}
function renderAch(){
 $("ach").innerHTML=ACH.map((a,i)=>{
  const unlocked=Boolean(g.ach[i]),progress=Math.round(a[4]()*100);
  return `<div class="bd${unlocked?" got":""}"><span>${unlocked?a[0]:"🔒"}</span><b>${a[1]}</b><small>${a[2]}</small><div class="ach-progress" role="progressbar" aria-label="${a[1]}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}"><i style="width:${progress}%"></i></div><small>${unlocked?"Behaald":progress+"% voltooid"}</small></div>`;
 }).join("");
 $("achn").textContent=nA+"/"+ACH.length+" · bonus ×"+(ACHIEVEMENT_BONUS**nA).toFixed(2);
 $("achTotalProgress").style.width=(nA/ACH.length*100)+"%";
 $("achTotalLabel").textContent=nA+" van "+ACH.length+" vrijgespeeld";
}
function checkAch(){let ch=0;ACH.forEach((a,i)=>{if(!g.ach[i]&&a[3]()){g.ach[i]=1;nA++;ch=1;toast(a[1])}});if(ch)renderAch()}
renderAch();
function step(d,efficiency=1){
  const r=rate();
  updateTemperature(d);
  const throttle=thermalFactor(),effectiveEfficiency=efficiency*throttle;
  for(let i=7;i>0;i--)g.a[i-1]+=g.a[i]*mult(i)*r*d*effectiveEfficiency;
  const p=g.a[0]*mult(0)*r*d*boostFactor()*BIT_OUTPUT_SCALE*effectiveEfficiency*expertProductionBonus();g.s+=p;g.tot+=p;
}
function tick(){
  const now=Date.now();let dt=Math.min((now-g.last)/1000,86400);g.last=now;
  if(dt<0)dt=0;
  const n=Math.min(Math.max(1,Math.ceil(dt/0.05)),2000),d=dt/n;
  for(let k=0;k<n;k++)step(d);ac+=dt;if(ac>=AUTOBUYER_INTERVAL_SECONDS){ac%=AUTOBUYER_INTERVAL_SECONDS;auto()}checkAch();
  draw();
}
function draw(){
  const r=rate(),ps=currentProduction();
  $("expertPointCount").textContent=g.expertPoints;
  $("sats").textContent=formatBits(g.s);
  $("btc").textContent=g.s/1e8<1000?(g.s/1e8).toFixed(8):f(g.s/1e8);
  $("ps").textContent=f(ps);
  $("offlineReport").textContent=offlineReport;
  $("offlineReport").hidden=!offlineReport;
  const heatRatio=Math.min(1,Math.max(0,(g.temp-25)/100));
  const heatColor=`rgb(${Math.round(255-30*heatRatio)}, ${Math.round(179-145*heatRatio)}, ${Math.round(71-36*heatRatio)})`;
  $("heattemp").textContent=g.temp.toFixed(1)+" °C";
  $("heatinfo").textContent="Miningbelasting "+f(heatLoad())+" · productie "+(thermalFactor()<1?"afgeknepen tot ×"+thermalFactor().toFixed(2):"niet afgeremd");
  $("heatTrack").setAttribute("aria-valuenow",Math.round(g.temp));
  $("heatbar").style.width=(g.temp/150*100)+"%";
  $("heatIcon").style.filter="hue-rotate("+(-25*heatRatio)+"deg) saturate("+(1+2*heatRatio)+")";
  $("heatIcon").setAttribute("aria-label","GPU-temperatuur "+g.temp.toFixed(1)+" graden Celsius");
  document.documentElement.style.setProperty("--heat-color",heatColor);
  $("coolbtn").textContent="Koeling · "+f(coolingCost())+" Bits (Lv "+g.cooling+")";
  $("coolbtn").disabled=g.s<coolingCost();
  const goal=2.1e15,pr=Math.min(1,g.tot/goal);
  $("prog").style.width=(pr*100)+"%";
  $("goal").textContent=pr>=1?"Alle 21 miljoen ₿ gemined! Jij bent Satoshi.":"Doel: 21 miljoen ₿ minen · "+(pr*100).toFixed(pr<.01?6:2)+"% · totaal "+f(g.tot)+" Bits";
  $("tickinfo").textContent="Snelheid ×"+r.toFixed(2)+" ("+g.t+" upgrades)";
  $("tickbtn").textContent="Kosten: "+f(tickCost());$("tickbtn").disabled=g.s<tickCost();
  const u=unl();
  T.forEach((t,i)=>{
    const row=$("r"+i),open=i<u;
    row.className="card row"+(open?"":" lock");
    $("g"+i).classList.toggle("on",open&&g.a[i]>0);$("g"+i).style.setProperty("--sp",(3/(1+Math.log10(1+g.a[i])))+"s");
    $("b1"+i).style.display=$("b10"+i).style.display=$("ab"+i).style.display=open?"":"none";
    if(!open){$("n"+i).textContent="Vergrendeld · speel een halving vrij";$("m"+i).textContent="";return}
    const prod=i<7?g.a[i+1]*mult(i+1)*r:0;
    $("n"+i).textContent=f(g.a[i])+" (gekocht "+g.b[i]+")"+(prod>0?" · +"+f(prod)+"/s":"");
    $("m"+i).textContent="Vermenigvuldiger ×"+f(mult(i));
    const k=g.b[i]%10;$("p"+i).style.width=(k*10)+"%";$("pt"+i).textContent=k+"/10 · nog "+(10-k)+" voor ×"+f(mult(i)*2);
    const c=cost(i),n=10-g.b[i]%10;
    $("b1"+i).textContent="Koop 1 · "+f(c);$("b1"+i).disabled=g.s<c;
    $("b10"+i).textContent="Tot 10 ("+n+") · "+f(c*n);$("b10"+i).disabled=g.s<c*n;abT($("ab"+i),i);
  });
  const q=halvReq(),can=g.a[q.i]>=q.n;
  $("halvinfo").textContent="Huidige bonus ×"+f(2**g.h)+" · "+g.h+" halvings. Vereist "+q.n+"× "+T[q.i][0]+" ("+f(g.a[q.i])+"). Reset Bits, GPU’s en autobuyers"+(g.h<4?", ontgrendelt "+T[u][0]:"")+" en verdubbelt alles.";
  $("halvbtn").textContent=can?"Halving uitvoeren (H)":"Nog niet genoeg";$("halvbtn").disabled=!can;

  const seconds=boostActive()?Math.max(0,Math.ceil((g.boostUntil-Date.now())/1000)):0;
  $("boostbtn").textContent=boostActive()?"Boost: "+seconds+"s":"Boost ×1.5 ("+g.boostCharges+")";
  $("boostbtn").disabled=boostActive()||g.boostCharges<1;
  const nextClickStreak=(g.clicks+1)%10===0?2:1;
  $("clickinfo").textContent="Klik ×"+f(Math.max(.1,ps*.02)*nextClickStreak)+" · Blokstreak: "+(g.clicks%10)+"/10 · "+g.clicks+" kliks";

  const expansionCost=prestigeCost(),reward=prestigeReward();
  $("prestigeinfo").textContent=g.cores+" serverkernen · elke kern geeft +25% op alle GPU-multipliers · vereist "+f(expansionCost)+" Bits beschikbaar én totaal gemined. De expansie reset je huidige rig en geeft 1 Expert Mining-punt.";
  $("prestigebtn").textContent=reward>0?"Serverexpansie starten · +25% permanent · +1 punt":"Vereist "+f(expansionCost)+" Bits";
  $("prestigebtn").disabled=reward<1;
  $("rackinfo").textContent="Niveau "+g.rackUpgrades+" · +"+(g.rackUpgrades*2)+"% Bits-opbrengst. Elke upgrade geeft +2% en kost 1 Expert Mining-punt.";
  $("rackbtn").textContent="Serverrack upgraden · 1 punt";
  $("rackbtn").disabled=g.expertPoints<1;
  $("coolingUpgradeInfo").textContent="Niveau "+g.coolingUpgrades+" · verlaagt de GPU-doeltemperatuur met "+(g.coolingUpgrades*2)+" °C. Elke upgrade verlaagt deze met 2 °C.";
  $("coolingUpgradeBtn").textContent="Koelinstallatie upgraden · 1 punt";
  $("coolingUpgradeBtn").disabled=g.expertPoints<1;
  $("firmwareUpgradeInfo").textContent="Niveau "+g.firmwareUpgrades+" · +"+g.firmwareUpgrades+"% Bits-opbrengst. Elke upgrade geeft +1%.";
  $("firmwareUpgradeBtn").textContent="Miningfirmware upgraden · 1 punt";
  $("firmwareUpgradeBtn").disabled=g.expertPoints<1;
  $("poolUpgradeInfo").textContent="Niveau "+g.poolUpgrades+" · offline-efficiëntie "+Math.round(offlineEfficiency()*100)+"%. Elke upgrade geeft +2 procentpunt, tot maximaal 100%.";
  $("poolUpgradeBtn").textContent=g.poolUpgrades>=25?"Miningpool maximaal":"Miningpool upgraden · 1 punt";
  $("poolUpgradeBtn").disabled=g.expertPoints<1||g.poolUpgrades>=25;
  $("powerUpgradeInfo").textContent="Niveau "+g.powerUpgrades+" · overklokken kost "+Math.round((1-powerCostFactor())*100)+"% minder. Elke upgrade geeft 2% korting, tot maximaal 50%.";
  $("powerUpgradeBtn").textContent=g.powerUpgrades>=25?"Voeding maximaal":"Efficiënte voeding upgraden · 1 punt";
  $("powerUpgradeBtn").disabled=g.expertPoints<1||g.powerUpgrades>=25;
  if(!$("statsTab").hidden)drawStats();
}
function drawStats(){
 const ps=currentProduction();
 const gpuCount=g.a.reduce((total,count)=>total+count,0);
 const offlineText=offlineGain?formatBits(offlineGain)+" Bits in "+Math.round(offlineSeconds/60)+" min ("+Math.round(offlineEfficiency()*100)+"%, max. 3 uur)":"Nog geen offline opbrengst";
 $("stats").innerHTML=[
  ["Huidige Bits",formatBits(g.s)],
  ["Productie",f(ps)+" Bits/s"],
  ["GPU-temperatuur",g.temp.toFixed(1)+" °C"],
  ["Koelniveau",g.cooling],
  ["Totaal gemined",f(g.tot)+" Bits"],
  ["Aantal GPU’s",f(gpuCount)],
  ["Halvings",g.h],
  ["Overklok-upgrades",g.t],
  ["Serverkernen",g.cores],
  ["Handmatige kliks",g.clicks],
  ["Achievements",nA+"/"+ACH.length],
  ["Offline voortgang",offlineText]
 ].map(([label,value])=>`<div class="stat"><span class="mut">${label}</span><b>${value}</b></div>`).join("");
}
function save(){
 try{
  g.last=Date.now();
  g.saveVersion=SAVE_VERSION;
  localStorage.setItem(STORAGE_KEY,JSON.stringify(g));
  return true;
 }catch(e){
  console.error("HashForge: opslaan mislukt.",e);
  return false;
 }
}

$("exportbtn").onclick=()=>{
 save();
 $("saveData").value=localStorage.getItem(STORAGE_KEY)||"";
 $("saveData").select();
 toast("Save geëxporteerd");
};
$("importbtn").onclick=()=>{
 try{
  const parsed=JSON.parse($("saveData").value);
  g=normalizeSave(parsed);
  nA=Object.keys(g.ach||{}).length;
  save();
  renderAch();
  draw();
  toast("Save geïmporteerd");
 }catch(e){
  toast("Ongeldige save");
 }
};
document.documentElement.dataset.theme="dark";

const bitsCanvas=document.createElement("canvas");
bitsCanvas.id="bits-background";
bitsCanvas.setAttribute("aria-hidden","true");
document.body.prepend(bitsCanvas);
const bitsContext=bitsCanvas.getContext("2d");
const backgroundLogo=new Image();
backgroundLogo.src="hashforge-logo.png";
const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)");
let bitsParticles=[],logoParticles=[],bitsWidth=0,bitsHeight=0,lastFrame=0,animationFrame=0;
function resizeBitsBackground(){
 const dpr=Math.min(devicePixelRatio||1,2);
 bitsWidth=innerWidth;
 bitsHeight=innerHeight;
 bitsCanvas.width=Math.round(bitsWidth*dpr);
 bitsCanvas.height=Math.round(bitsHeight*dpr);
 bitsContext.setTransform(dpr,0,0,dpr,0,0);
 const count=Math.max(20,Math.min(56,Math.round(bitsWidth*bitsHeight/20000)));
 bitsParticles=Array.from({length:count},()=>({
  x:Math.random()*bitsWidth,
  y:Math.random()*bitsHeight,
  size:12+Math.random()*13,
  speed:8+Math.random()*17,
  drift:(Math.random()-.5)*8,
  alpha:.22+Math.random()*.28,
  symbol:Math.random()<.65?"₿":"BITS"
 }));
 logoParticles=Array.from({length:3},()=>({
  x:Math.random()*bitsWidth,
  y:Math.random()*bitsHeight,
  size:92+Math.random()*54,
  speed:7+Math.random()*11,
  drift:12+Math.random()*22,
  phase:Math.random()*Math.PI*2,
  rotation:(Math.random()-.5)*.12,
  rotationSpeed:(Math.random()-.5)*.025,
  alpha:.12+Math.random()*.06
 }));
 drawBitsBackground();
}
function drawBitsBackground(delta=0){
 bitsContext.clearRect(0,0,bitsWidth,bitsHeight);
 for(const particle of bitsParticles){
  if(!reducedMotion.matches){
   particle.y-=particle.speed*delta;
   particle.x+=Math.sin(particle.y*.009)*particle.drift*delta;
   if(particle.y+particle.size<0){
    particle.y=bitsHeight+particle.size;
    particle.x=Math.random()*bitsWidth;
   }
  }
  bitsContext.globalAlpha=particle.alpha;
  bitsContext.fillStyle="#ffc166";
  bitsContext.shadowColor="rgba(255,159,28,.55)";
  bitsContext.shadowBlur=8;
  bitsContext.font=`600 ${particle.size}px system-ui, sans-serif`;
  bitsContext.textAlign="center";
  bitsContext.fillText(particle.symbol,particle.x,particle.y);
 }
 for(const logo of logoParticles){
  if(!reducedMotion.matches){
   logo.y-=logo.speed*delta;
   logo.x+=Math.sin(logo.y*.006+logo.phase)*logo.drift*delta;
   logo.rotation+=logo.rotationSpeed*delta;
   if(logo.y+logo.size/2<0){
    logo.y=bitsHeight+logo.size/2;
    logo.x=Math.random()*bitsWidth;
   }
  }
  if(backgroundLogo.complete&&backgroundLogo.naturalWidth){
   bitsContext.save();
   bitsContext.globalAlpha=logo.alpha;
   bitsContext.translate(logo.x,logo.y);
   bitsContext.rotate(logo.rotation);
   bitsContext.drawImage(backgroundLogo,-logo.size/2,-logo.size/2,logo.size,logo.size);
   bitsContext.restore();
  }
 }
 bitsContext.globalAlpha=1;
 bitsContext.shadowBlur=0;
}
backgroundLogo.addEventListener("load",()=>drawBitsBackground());
function animateBitsBackground(time){
 const delta=lastFrame?Math.min((time-lastFrame)/1000,.05):0;
 lastFrame=time;
 drawBitsBackground(delta);
 if(!reducedMotion.matches)animationFrame=requestAnimationFrame(animateBitsBackground);
 else animationFrame=0;
}
function startBitsBackground(){
 if(!animationFrame&&!reducedMotion.matches)animationFrame=requestAnimationFrame(animateBitsBackground);
}
addEventListener("resize",resizeBitsBackground);
reducedMotion.addEventListener("change",()=>{
 if(animationFrame)cancelAnimationFrame(animationFrame);
 animationFrame=0;
 lastFrame=0;
 if(reducedMotion.matches)drawBitsBackground();
 else startBitsBackground();
});
resizeBitsBackground();
startBitsBackground();

setInterval(tick,50);
setInterval(save,5000);
addEventListener("beforeunload",save);
tick();
