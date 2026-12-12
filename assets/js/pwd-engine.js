(function(r,f){var a=f();if(typeof module==="object"&&module.exports)module.exports=a;if(typeof window!=="undefined")window.PwdEngine=a;if(r&&typeof r==="object")r.PwdEngine=a;})(typeof globalThis!=="undefined"?globalThis:this,function(){"use strict";
// Top 510+ leaked passwords, weak words, months, and names (excludes correct, horse, battery, staple).
var WEAK_WORDS_STR="123456 password 12345678 qwerty 123456789 12345 1234 111111 1234567 dragon 123123 baseball abc123 football monkey letmein 696969 shadow master 666666 qwertyuiop 123321 mustang 1234567890 michael 654321 superman 1qaz2wsx 7777777 121212 000000 qazwsx 123qwe killer trustno1 jordan jennifer zxcvbnm asdfgh hunter buster soccer harley batman andrew tigger sunshine iloveyou 2000 charlie robert thomas hockey ranger daniel starwars klaster 112233 george computer michelle jessica pepper 1111 zxcvbn 555555 11111111 131313 freedom 777777 pass passw0rd admin welcome root toor guest user test demo default changeme login access secret system server oracle cisco hunter2 cookie chocolate butter cheese coffee pizza angel flower lovely happy smile forever always friends family love heart baby sweet honey sugar diamond silver golden platinum matrix hacker cyber security shield vault crypto bitcoin google apple amazon microsoft windows linux ubuntu android iphone samsung facebook instagram twitter youtube netflix spotify discord roblox minecraft fortnite pokemon naruto spiderman ironman avengers joker phoenix thunder storm knight wizard warrior legend ninja samurai viking spartan titan alpha omega delta sigma tiger lion eagle falcon wolf bear shark cobra viper panther jaguar cheetah camaro ferrari porsche corvette yamaha honda toyota nissan subaru ford chevy dodge mercedes audi tesla space rocket galaxy planet cosmos apollo saturn jupiter mars venus mercury moon star comet aurora ocean river mountain forest desert island valley canyon meadow breeze rain snow ice fire flame blaze spark ember ash smoke cloud sky horizon sunset sunrise dawn dusk midnight night day light dark black white red blue green yellow orange purple pink violet indigo crimson emerald amber ruby jade pearl opal onyx gold bronze steel iron copper chrome cobalt slate stone rock sand dust wind earth water air spirit soul mind dream hope faith grace peace truth honor glory victory power force energy magic wonder miracle destiny fortune lucky luck chance chaos order balance harmony zen karma nova zenith apex peak summit crest crown king queen prince duke lord lady bishop rook pawn ace jack casino poker vegas royal imperial noble chief boss captain major general admiral colonel sergeant marshal sheriff scout archer pilot driver player gamer coder maker creator artist writer singer doctor nurse teacher student lawyer judge banker chef baker farmer friend brother sister mother father mom dad son daughter uncle aunt cousin wife husband devil ghost zombie vampire witch giant fairy mermaid unicorn summer winter spring autumn holiday rainbow special service company network whatever ginger banana chicken dolphin elephant turtle penguin panda koala bunny puppy kitty kitten blossom daisy rose lily jasmine cherry strawberry mango coconut peanut walnut muffin cupcake donut brownie pancake caramel vanilla cinnamon mocha espresso latte tequila vodka whiskey beer wine january february march april may june july august september october november december jan feb mar apr jun jul aug sep sept oct nov dec monday tuesday wednesday thursday friday saturday sunday james john william richard joseph charles matthew anthony mark steven paul joshua kenneth kevin brian edward ronald timothy jason jeffrey ryan jacob gary nicholas eric jonathan stephen larry justin scott brandon benjamin samuel gregory frank alex patrick dennis jerry tyler aaron jose henry adam douglas nathan peter zachary kyle walter harold jeremy ethan carl keith roger gerald christian terry sean austin arthur lawrence jesse dylan bryan joe billy bruce albert willie gabriel logan alan juan wayne roy ralph randy eugene vincent russell elijah louis bobby philip johnny mary patricia linda elizabeth barbara susan sarah karen lisa nancy betty margaret sandra ashley kimberly emily donna carol amanda melissa deborah stephanie rebecca sharon laura cynthia kathleen amy angela shirley anna brenda pamela emma nicole helen samantha katherine christine debra rachel carolyn janet catherine maria heather diane ruth julie olivia joyce virginia victoria kelly lauren christina joan evelyn judith qwerty123 abcdef password1 password123 admin123 welcome1 letmein1 iloveyou1 sunshine1 asdfasdf zxcvzxcv qweasd 1q2w3e4r 1q2w3e4r5t 1qazxsw2 zaq12wsx a1b2c3d4 qwerty123456 p@ssw0rd passw0rd1";
var WEAK_RANK=Object.create(null);(function(){var l=WEAK_WORDS_STR.split(" ");for(var i=0;i<l.length;i++){var w=l[i].toLowerCase();if(w&&!WEAK_RANK[w])WEAK_RANK[w]=i+1;}})();
// Built-in 420+ curated EFF-style Diceware passphrase wordlist
var DICEWARE_WORDS="acorn actor adobe adult agent alarm album alert algae alias alley alloy almond amber ample anchor angel ankle anvil aphid apple apron aqua arena argon armor aroma arrow asset atlas attic audio audit aura auto awake award axial axis bacon badge bagel baker banjo barge basil basin basket batch baton beach beacon beam bean beard beast beech bench berry bevel bezel bicep bike birch bird bison blade blame bland blank blast blaze bleak blend bless blimp blind blink bliss blitz block blond bloom blown bluff blunt blush board boast boat bobcat boiler bolt bonus boost booth bough bound boxer brace braid brain brake brand brass brave bravo bread break breed breeze brick bride brief brisk broad broil broke brook broom broth brown brush brute buddy buggy build bulb bulge bulk bullet bumpy bunch bunny buoy cabin cable cache cactus caddy cadet cagey cairn cake calm camel cameo canal candy cane canoe canon canyon caper carat cargo carol carry carve cask catch cater cause cedar cello chaff chain chair chalk champ chant chaos chard charm chart chase chasm cheap cheat check cheek cheer chess chest chick chief child chili chill chime chimp chirp chisel choice choir choke chord chore chosen chuck chunk churn cider cigar cinch circa citrus civic civil claim clamp clang clank clash clasp class clean clear cleat cleft clerk click cliff climb cling clink cloak clock clone close cloth cloud clove clown club cluck clump clung coach coast cobra cocoa coil coin colon comet comic comma conch condo conic coral cord cork corn couch count coupe court cover covet coyote cozy craft cramp crane crank crash crate crave crawl craze crazy creak cream credo creek creep crest crew crib crisp croak crock crony crook crop cross crowd crown crude cruel crumb crump crush crust crypt cubic cuff cumin cupid curio curly curry curse curve cycle cynic daily dairy daisy dance dandy dart dash data date daunt daze deal dean debit debut decal decay decor decoy defer deity delay delta delve demon denim dense depot depth derby desk deter detox diary dicey digit dimple diner dingy diode disco ditch ditty diver dizzy dodge dogma dolly donor donut doubt dough dowel dozen draft drain drake drama drape drawl dread dream dress drift drill drink drive droll drone drool droop drove druid drum dryer ducky duet duke dune dusk dusty dutch duvet dwarf dwell eager eagle early earth easel ebony edict edify eerie egret eight eject elate elbow elder elect elegy elfin elite elope elude ember emcee emery empty enact endow enjoy ensue enter entry envoy epoch epoxy equal equip erase erect erode error erupt essay ether ethic ethos evade event every evict evoke exact exalt excel exert exile".split(" ");
var LEET={"@":["a"],"4":["a"],"8":["b"],"3":["e"],"6":["g"],"1":["i","l"],"!":["i"],"0":["o"],"5":["s"],"$":["s"],"7":["t"],"2":["z"]};
var KB_ROWS=[["1!","2@","3#","4$","5%","6^","7&","8*","9(","0)","-_","=+"],["qQ","wW","eE","rR","tT","yY","uU","iI","oO","pP","[{","]}","\\|"],["aA","sS","dD","fF","gG","hH","jJ","kK","lL",";:","'\""],["zZ","xX","cC","vV","bB","nN","mM",",<",".>","/?"]];
var NP_ROWS=[["7","8","9"],["4","5","6"],["1","2","3"],["0","."]];
var QWERTY_POS=Object.create(null),NUMPAD_POS=Object.create(null);
(function(){var r,c,p,k;for(r=0;r<KB_ROWS.length;r++)for(c=0;c<KB_ROWS[r].length;c++){p=KB_ROWS[r][c];for(k=0;k<p.length;k++)QWERTY_POS[p[k]]={r:r,c:c+r*0.5,s:k===1};}for(r=0;r<NP_ROWS.length;r++)for(c=0;c<NP_ROWS[r].length;c++)NUMPAD_POS[NP_ROWS[r][c]]={r:r,c:c,s:false};})();

function isAdj(m,a,b){if(a.toLowerCase()===b.toLowerCase())return false;var pa=m[a],pb=m[b];return!!(pa&&pb&&Math.abs(pa.r-pb.r)<=1&&Math.abs(pa.c-pb.c)<=1.5);}
function unleet(t){var o=[""],sc=0;for(var i=0;i<t.length;i++){var ch=t[i],lw=ch.toLowerCase(),mp=LEET[ch]||LEET[lw];if(mp){sc++;var nx=[];for(var j=0;j<o.length;j++){for(var m=0;m<mp.length;m++)nx.push(o[j]+mp[m]);if(o.length*(mp.length+1)<=16)nx.push(o[j]+lw);}o=nx.slice(0,16);}else{for(var k=0;k<o.length;k++)o[k]+=lw;}}return{cands:o,sc:sc};}
function upperVar(s){var u=0,l=0;for(var i=0;i<s.length;i++){var c=s[i];if(c>="A"&&c<="Z")u++;else if(c>="a"&&c<="z")l++;}if(!u)return 1;if(!l||(u===1&&s[0]>="A"&&s[0]<="Z"))return 2;return Math.min(64,Math.pow(2,Math.min(u,l)));}
function revStr(s){var o="";for(var i=s.length-1;i>=0;i--)o+=s[i];return o;}
function isWordLike(s){return s.length>=4&&s.length<=14&&/^[a-z]+$/.test(s)&&/[aeiouy]/.test(s)&&!/[bcdfghjklmnpqrstvwxz]{5,}/.test(s);}

function findDict(pw){
  var out=[],n=pw.length,mx=Math.min(n,24);
  for(var i=0;i<n;i++){
    for(var len=3;len<=mx&&i+len<=n;len++){
      var sub=pw.slice(i,i+len),lw=sub.toLowerCase(),uv=upperVar(sub);
      if(WEAK_RANK[lw])out.push({pattern:"dictionary",i:i,j:i+len-1,token:sub,matchedWord:lw,guesses:Math.max(2,WEAK_RANK[lw]*uv)});
      var rv=revStr(lw);
      if(rv!==lw&&WEAK_RANK[rv])out.push({pattern:"dictionary",i:i,j:i+len-1,token:sub,matchedWord:rv,reversed:true,guesses:Math.max(4,WEAK_RANK[rv]*uv*2)});
      var un=unleet(sub);
      if(un.sc>0){
        for(var c=0;c<un.cands.length;c++){
          var cd=un.cands[c];
          if(cd!==lw&&WEAK_RANK[cd]){out.push({pattern:"dictionary",i:i,j:i+len-1,token:sub,matchedWord:cd,l33t:true,guesses:Math.max(4,WEAK_RANK[cd]*uv*Math.max(2,Math.pow(2,un.sc)))});break;}
        }
      }
      if(!WEAK_RANK[lw]&&isWordLike(lw))out.push({pattern:"word",i:i,j:i+len-1,token:sub,matchedWord:lw,guesses:7776*(uv>1?2:1)});
    }
  }
  return out;
}

function findSpatialMap(pw,pm,name){
  var out=[],n=pw.length,i=0;
  while(i<n-2){
    if(!pm[pw[i]]){i++;continue;}
    var j=i+1,turns=0,sh=pm[pw[i]].s?1:0,prev=null,dist=Object.create(null);dist[pw[i].toLowerCase()]=true;
    while(j<n&&pm[pw[j]]&&isAdj(pm,pw[j-1],pw[j])){
      var pa=pm[pw[j-1]],pb=pm[pw[j]],dir=(pb.r-pa.r)+","+(pb.c-pa.c);
      if(prev!==null&&dir!==prev)turns++;
      prev=dir;if(pb.s)sh++;dist[pw[j].toLowerCase()]=true;j++;
    }
    var len=j-i;
    if(len>=4&&Object.keys(dist).length>=3){
      out.push({pattern:"keyboard",layout:name,i:i,j:j-1,token:pw.slice(i,j),guesses:Math.round((name==="numpad"?12:48)*Math.pow(2.4,turns)*Math.max(1,len-2)*(sh>0?2:1))});
      i=j;
    }else i++;
  }
  return out;
}

function findSeq(pw){
  var out=[],n=pw.length,i=0;
  while(i<n-2){
    var d=pw.charCodeAt(i+1)-pw.charCodeAt(i);
    if(Math.abs(d)===1&&/^[A-Za-z0-9]{2}$/.test(pw.slice(i,i+2))){
      var j=i+2;while(j<n&&pw.charCodeAt(j)-pw.charCodeAt(j-1)===d&&/[A-Za-z0-9]/.test(pw[j]))j++;
      if(j-i>=3){var sub=pw.slice(i,j);out.push({pattern:"sequence",i:i,j:j-1,token:sub,guesses:(/^\d+$/.test(sub)?20:52)*(j-i)});i=j;continue;}
    }
    i++;
  }
  return out;
}

function findRep(pw){
  var out=[],n=pw.length,i=0;
  while(i<n){
    var m=/^(.+?)\1+/.exec(pw.slice(i));
    if(m&&m[0].length>=3){
      var full=m[0],u=m[1],rp=Math.round(full.length/u.length);
      var up=u.length===1?(/\d/.test(u)?10:/[a-z]/i.test(u)?26:33):Math.pow(20,Math.min(u.length,4));
      out.push({pattern:"repeat",i:i,j:i+full.length-1,token:full,guesses:Math.max(10,up*rp)});
      i+=full.length;
    }else i++;
  }
  return out;
}

function findDates(pw){
  var out=[],m,rY=/(?:19[5-9]\d|20[0-3]\d)/g;
  while((m=rY.exec(pw))!==null)out.push({pattern:"date",i:m.index,j:m.index+m[0].length-1,token:m[0],guesses:90});
  var rD=/(?:(?:0?[1-9]|1[0-2])[-/.]?(?:0?[1-9]|[12]\d|3[01])[-/.]?(?:19[5-9]\d|20[0-3]\d|\d{2})|(?:19[5-9]\d|20[0-3]\d)[-/.]?(?:0?[1-9]|1[0-2])[-/.]?(?:0?[1-9]|[12]\d|3[01]))/g;
  while((m=rD.exec(pw))!==null)if(m[0].length>=6)out.push({pattern:"date",i:m.index,j:m.index+m[0].length-1,token:m[0],guesses:m[0].length>=8?31390:12775});
  return out;
}

function bfGuesses(seg){
  if(seg.length===1&&/[-_. ]/.test(seg))return 6;
  var c=(/[a-z]/.test(seg)?26:0)+(/[A-Z]/.test(seg)?26:0)+(/\d/.test(seg)?10:0)+(/[^A-Za-z0-9\s]/.test(seg)?33:0)+(/\s/.test(seg)?1:0)+(/[^\x00-\x7f]/.test(seg)?96:0);
  return Math.max(c||26,Math.pow(c||26,seg.length));
}

function optimizeDP(pw,all){
  var n=pw.length;if(!n)return{guesses:1,sequence:[]};
  var byEnd=new Array(n),i;for(i=0;i<n;i++)byEnd[i]=[];
  for(i=0;i<all.length;i++)if(all[i].j>=0&&all[i].j<n)byEnd[all[i].j].push(all[i]);
  var bg=new Array(n),bm=new Array(n);
  for(i=0;i<n;i++){
    bg[i]=Infinity;bm[i]=null;var ls=byEnd[i];
    for(var k=0;k<ls.length;k++){var cd=ls[k],g=(cd.i>0?bg[cd.i-1]:1)*Math.max(1,cd.guesses);if(g<bg[i]){bg[i]=g;bm[i]=cd;}}
    for(var s=0;s<=i;s++){var seg=pw.slice(s,i+1),g2=(s>0?bg[s-1]:1)*bfGuesses(seg);if(g2<bg[i]){bg[i]=g2;bm[i]={pattern:"bruteforce",i:s,j:i,token:seg,guesses:bfGuesses(seg)};}}
  }
  var seq=[],idx=n-1;while(idx>=0&&bm[idx]){seq.unshift(bm[idx]);idx=bm[idx].i-1;}
  var f=1;for(i=2;i<=Math.min(seq.length,5);i++)f*=i;
  return{guesses:Math.max(1,bg[n-1]*f),sequence:seq};
}

function formatDuration(s){
  if(!isFinite(s)||s>3.15576e12)return"Centuries";
  if(s<1)return"< 1s";if(s<60)return Math.round(s)+"s";
  var m=s/60;if(m<60)return Math.round(m)+(Math.round(m)===1?" min":" mins");
  var h=m/60;if(h<24)return Math.round(h)+(Math.round(h)===1?" hour":" hours");
  var d=h/24;if(d<30.5)return Math.round(d)+(Math.round(d)===1?" day":" days");
  var mo=d/30.4375;if(mo<12)return Math.round(mo)+(Math.round(mo)===1?" month":" months");
  var y=d/365.25;return y<100?Math.round(y)+(Math.round(y)===1?" year":" years"):"Centuries";
}

var TIERS=[
  {id:"rtx5090",label:"1 GPU (RTX 5090)",mult:1},
  {id:"cluster100",label:"100 GPUs (Cluster)",mult:100},
  {id:"botnet10k",label:"10k GPUs (Cloud)",mult:10000},
  {id:"nation",label:"Nation-State (100k+)",mult:100000}
];
var ALGORITHMS=[
  {id:"md5_sha1",label:"MD5 / SHA-1 (Fast Unsalted)",baseRate:5e10,scaleWithGpu:true},
  {id:"sha512",label:"SHA-512 (Crypt / Fast)",baseRate:3e9,scaleWithGpu:true},
  {id:"pbkdf2",label:"PBKDF2-SHA256 (600k)",baseRate:1.5e6,scaleWithGpu:true},
  {id:"bcrypt",label:"bcrypt (Cost 10)",baseRate:2.5e5,scaleWithGpu:true},
  {id:"scrypt",label:"scrypt (N=16384)",baseRate:4e4,scaleWithGpu:true},
  {id:"argon2id",label:"Argon2id (t=3, 64MB)",baseRate:2e3,scaleWithGpu:true},
  {id:"online",label:"Online (100 req/hr)",baseRate:100/3600,scaleWithGpu:false}
];

function buildMatrix(guesses){
  var avg=Math.max(1,guesses*0.5);
  return ALGORITHMS.map(function(alg){
    return{id:alg.id,label:alg.label,cells:TIERS.map(function(t){var r=alg.scaleWithGpu?alg.baseRate*t.mult:alg.baseRate,sec=avg/r;return{tierId:t.id,tierLabel:t.label,ratePerSec:r,seconds:sec,display:formatDuration(sec)};})};
  });
}

function calculateArgon2id(guesses,t,m,p){
  var it=Math.max(1,Math.min(20,Number(t)||3)),mm=Math.max(8,Math.min(4096,Number(m)||64)),ln=Math.max(1,Math.min(16,Number(p)||1));
  var r1=Math.max(0.5,2000*(64/mm)*(3/it)/Math.sqrt(ln)),avg=Math.max(1,guesses*0.5);
  return{params:{t:it,m:mm,p:ln},rate1Gpu:Math.round(r1*100)/100,maxParallelPerGpu:Math.max(1,Math.floor(32768/mm)),tiers:TIERS.map(function(tr){var r=r1*tr.mult,sec=avg/r;return{tierId:tr.id,tierLabel:tr.label,ratePerSec:Math.round(r*100)/100,seconds:sec,display:formatDuration(sec)};})};
}

function evalNist(pw,hasWeak){
  var len=pw.length,ctrl=/[\x00-\x1f\x7f]/.test(pw),uni=/[^\x00-\x7f]/.test(pw);
  var minP=len>=8,recP=len>=15,longP=len>0&&!ctrl,noW=len>=8&&!hasWeak;
  return{
    compliant:minP&&longP&&noW,recommended:minP&&recP&&longP&&noW,
    checks:[
      {id:"min_length",label:"Minimum 8 characters (NIST 800-63B)",pass:minP,detail:minP?len+" characters meets the 8-character floor.":"Too short ("+len+"/8 characters minimum)."},
      {id:"recommended_length",label:"15+ characters recommended for memorized secrets",pass:recP,detail:recP?"Exceeds the 15-character passphrase target.":"Add "+(15-len)+" more characters for higher resilience."},
      {id:"long_unicode",label:"Supports 64+ length & full ASCII/Unicode",pass:longP,detail:uni?"Unicode characters detected and scored accurately.":(len>=64?"64+ character length supported without truncation.":"Full ASCII and Unicode character sets supported.")},
      {id:"no_common_pattern",label:"Rejects common, leaked, or predictable patterns",pass:noW,detail:noW?"No top leaked password or simple keyboard pattern detected.":"Contains a common leaked word, keyboard walk, or predictable pattern."}
    ]
  };
}

function analyze(password){
  var pw=typeof password==="string"?password:"",len=pw.length;
  var lC=(pw.match(/[a-z]/g)||[]).length,uC=(pw.match(/[A-Z]/g)||[]).length,dC=(pw.match(/\d/g)||[]).length,sC=(pw.match(/[^A-Za-z0-9\s]/g)||[]).length,spC=(pw.match(/\s/g)||[]).length,unC=(pw.match(/[^\x00-\x7f]/g)||[]).length;
  var pool=(lC?26:0)+(uC?26:0)+(dC?10:0)+(sC?33:0)+(spC?1:0)+(unC?96:0);
  var theo=len>0&&pool>0?Math.round(len*Math.log2(pool)*10)/10:0;
  if(!len)return{length:0,score:0,verdict:"Empty",guesses:0,poolSize:0,theoreticalEntropy:0,effectiveEntropy:0,charBreakdown:{lower:0,upper:0,digits:0,symbols:0,spaces:0,unicode:0},patterns:[],sequence:[],warnings:[],suggestions:["Enter a password or passphrase to measure real attack resistance locally."],crackTimeDisplay:"< 1s",crackTimes:{onlineThrottled:"< 1s",offlineSlow:"< 1s",offlineFast:"< 1s"},matrix:buildMatrix(1),nist:evalNist("",true)};

  var sp=findSpatialMap(pw,QWERTY_POS,"qwerty").concat(findSpatialMap(pw,NUMPAD_POS,"numpad")),dt=findDates(pw);
  var dp=optimizeDP(pw,findDict(pw).concat(sp,findSeq(pw),findRep(pw),dt)),guesses=dp.guesses;
  var eff=Math.round(Math.max(0,Math.log2(Math.max(1,guesses)))*10)/10;
  var score=guesses>=1e14?4:guesses>=1e10?3:guesses>=1e7?2:guesses>=1e4?1:0;
  var verdict=["Very Weak","Weak","Fair","Strong","Very Strong"][score];

  var ps=Object.create(null),hD=false,hL=false,hR=false,hK=false,hS=false,hRp=false,hDt=false;
  dp.sequence.forEach(function(m){
    if(m.pattern==="dictionary"){hD=true;ps.dictionary=true;if(m.l33t){hL=true;ps.l33t=true;}if(m.reversed){hR=true;ps.reversed=true;}}
    else if(m.pattern==="word")ps["passphrase-word"]=true;
    else if(m.pattern==="keyboard"){hK=true;ps.keyboard=true;}
    else if(m.pattern==="sequence"){hS=true;ps.sequence=true;}
    else if(m.pattern==="repeat"){hRp=true;ps.repeat=true;}
    else if(m.pattern==="date"){hDt=true;ps.date=true;}
  });
  sp.forEach(function(m){if(m.token.length>=4){hK=true;ps.keyboard=true;}});
  dt.forEach(function(){hDt=true;ps.date=true;});

  var warnings=[],suggestions=[];
  if(hD&&hL)warnings.push("Uses a commonly leaked word disguised with predictable l33t substitutions (@ for a, 0 for o, 3 for e, $ for s, 1 for i/l).");
  else if(hD&&hR)warnings.push("Contains a reversed common password or dictionary word that automated crackers test automatically.");
  else if(hD)warnings.push("Contains a top leaked password, common name, or predictable dictionary word.");
  if(hK)warnings.push("Includes a spatial QWERTY or numpad keyboard walk pattern that cracking tools enumerate early.");
  if(hDt)warnings.push("Includes a predictable calendar year or date pattern (1950 to 2035), reducing effective search space.");
  if(hS)warnings.push("Contains a sequential character run (such as 1234 or abcd).");
  if(hRp)warnings.push("Contains repeated characters or duplicated segments that add very little real entropy.");

  if(score<=2){
    if(len<12)suggestions.push("Increase length to 15+ characters or 4+ unrelated random words.");
    if(hD||hK)suggestions.push("Replace predictable words and keyboard rows with randomly generated words or symbols.");
    if(hDt||hS)suggestions.push("Remove years, dates, and sequential numbers at the end.");
  }else if(score===3)suggestions.push("Good resistance; adding one extra random word or symbol pushes crack time into centuries across all GPU tiers.");

  var hasWeak=score<=1||hD||hK||hS||hRp,avgG=Math.max(1,guesses*0.5);
  var ct={onlineThrottled:formatDuration(avgG/(100/3600)),offlineSlow:formatDuration(avgG/1e4),offlineFast:formatDuration(avgG/5e10)};
  return{length:len,score:score,verdict:verdict,guesses:Math.round(guesses),poolSize:pool,theoreticalEntropy:theo,effectiveEntropy:eff,charBreakdown:{lower:lC,upper:uC,digits:dC,symbols:sC,spaces:spC,unicode:unC},patterns:Object.keys(ps),sequence:dp.sequence,warnings:warnings,suggestions:suggestions,crackTimeDisplay:ct.offlineSlow,crackTimes:ct,matrix:buildMatrix(guesses),nist:evalNist(pw,hasWeak)};
}

function getCryptoObj(){
  if(typeof crypto!=="undefined"&&crypto.getRandomValues)return crypto;
  if(typeof globalThis!=="undefined"&&globalThis.crypto&&globalThis.crypto.getRandomValues)return globalThis.crypto;
  if(typeof require==="function"){try{var nc=require("crypto");if(nc.webcrypto&&nc.webcrypto.getRandomValues)return nc.webcrypto;}catch(_){}}
  throw new Error("Secure Web Crypto API (crypto.getRandomValues) is unavailable.");
}
function randInt(mx){var c=getCryptoObj(),b=new Uint32Array(1),lim=Math.floor(0x100000000/mx)*mx;while(true){c.getRandomValues(b);if(b[0]<lim)return b[0]%mx;}}
function shuf(a){for(var i=a.length-1;i>0;i--){var j=randInt(i+1),t=a[i];a[i]=a[j];a[j]=t;}return a;}

function generatePassword(o){
  o=o||{};var len=Math.max(8,Math.min(64,Number(o.length)||16)),ex=Boolean(o.excludeAmbiguous);
  var lo="abcdefghijklmnopqrstuvwxyz",up="ABCDEFGHIJKLMNOPQRSTUVWXYZ",dg="0123456789",sy="!@#$%^&*()-_=+[]{}:;,.?/";
  if(ex){lo=lo.replace(/[lo]/g,"");up=up.replace(/[IO]/g,"");dg=dg.replace(/[01]/g,"");sy=sy.replace(/[|]/g,"");}
  var pools=[];if(o.lower!==false)pools.push(lo);if(o.upper!==false)pools.push(up);if(o.digits!==false)pools.push(dg);if(o.symbols!==false)pools.push(sy);
  if(!pools.length)pools.push(lo,up,dg);
  var comb=pools.join(""),ch=[];
  for(var i=0;i<pools.length&&ch.length<len;i++)ch.push(pools[i][randInt(pools[i].length)]);
  while(ch.length<len)ch.push(comb[randInt(comb.length)]);
  return shuf(ch).join("");
}

function generatePassphrase(o){
  o=o||{};var cnt=Math.max(3,Math.min(10,Number(o.words)||4)),sep=typeof o.separator==="string"?o.separator:"-",cap=o.capitalize!==false,res=[];
  for(var i=0;i<cnt;i++){var w=DICEWARE_WORDS[randInt(DICEWARE_WORDS.length)];res.push(cap?w.charAt(0).toUpperCase()+w.slice(1):w);}
  if(o.addNumber){var idx=randInt(res.length);res[idx]=res[idx]+String(10+randInt(90));}
  return res.join(sep);
}

function generatePin(o){
  o=o||{};var len=Math.max(4,Math.min(12,Number(o.length)||6)),anti=o.antiSequential!==false;
  for(var a=0;a<25;a++){
    var out="";for(var i=0;i<len;i++)out+=String(randInt(10));
    if(!anti)return out;
    var bad=false;for(var j=0;j<out.length-2;j++){var x=+out[j],y=+out[j+1],z=+out[j+2];if((x===y&&y===z)||(y-x===1&&z-y===1)||(x-y===1&&y-z===1)){bad=true;break;}}
    if(!bad)return out;
  }
  return out;
}

function sha1Hex(text){
  var inp=typeof text==="string"?text:"";
  if(typeof TextEncoder!=="undefined"){
    var c=getCryptoObj();
    if(c&&c.subtle&&c.subtle.digest){
      return c.subtle.digest("SHA-1",new TextEncoder().encode(inp)).then(function(buf){
        var v=new Uint8Array(buf),hx="";for(var i=0;i<v.length;i++)hx+=("0"+v[i].toString(16)).slice(-2);return hx.toUpperCase();
      });
    }
  }
  if(typeof require==="function")return Promise.resolve(require("crypto").createHash("sha1").update(inp,"utf8").digest("hex").toUpperCase());
  return Promise.reject(new Error("Web Crypto subtle.digest is unavailable."));
}

function inspectHibpPrefixLocal(pw){return sha1Hex(pw).then(function(h){return{prefix:h.slice(0,5),suffixPreview:h.slice(5,9)+"..."+h.slice(-4),hashLength:h.length};});}

function checkHibpPwned(pw,onNet){
  if(!pw)return Promise.resolve({pwned:false,count:0,prefix:"",hashMasked:""});
  return sha1Hex(pw).then(function(h){
    var pre=h.slice(0,5),suf=h.slice(5);if(typeof onNet==="function")onNet(pre);
    return fetch("https://api.pwnedpasswords.com/range/"+pre,{method:"GET"})
      .then(function(res){if(!res.ok)throw new Error("HIBP HTTP "+res.status);return res.text();})
      .then(function(b){
        var ls=b.split(/\r?\n/),cnt=0;
        for(var i=0;i<ls.length;i++){var p=ls[i].split(":");if(p[0]&&p[0].trim().toUpperCase()===suf){cnt=parseInt(p[1],10)||1;break;}}
        return{pwned:cnt>0,count:cnt,prefix:pre,hashMasked:pre+"..."+suf.slice(-4)};
      });
  });
}

return{version:"1.0.0",analyze:analyze,formatDuration:formatDuration,calculateArgon2id:calculateArgon2id,generatePassword:generatePassword,generatePassphrase:generatePassphrase,generatePin:generatePin,sha1Hex:sha1Hex,inspectHibpPrefixLocal:inspectHibpPrefixLocal,checkHibpPwned:checkHibpPwned,TIERS:TIERS,ALGORITHMS:ALGORITHMS,DICEWARE_COUNT:DICEWARE_WORDS.length,WEAK_DICT_COUNT:Object.keys(WEAK_RANK).length};
});
