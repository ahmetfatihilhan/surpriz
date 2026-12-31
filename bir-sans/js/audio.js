/* Music clock and small percussive sounds.
   The file starts at bar 29 of the song and every cut lands on a bar line (3/4, 128.14 bpm):
   the story starts at bar 81, the star lights at bar 89, and the hold waits in a loop over bars 95-110. "evet" goes to bar 31:
   the glasses touch on bar 40, the cameras flash inside the quiet bars 41-44 and the popcorn erupts at 45, when the band comes back. */
(function(){
'use strict';
const BAR=60/128.14*3,FIRST=29,at=b=>(b-FIRST)*BAR;
const SONG={src:'music.mp3',gain:.6,intro:81,yes:31,loop:[95,111]};
let ctx=null,master,an,fx,lp,mg,bytes=null,buf=null,src=null,t0=0,o0=0,want=null,muted=false,white=null,conv,lvl=0,beat=0,wave,vt0=0,vo0=at(SONG.intro),windG,windF;
const now=()=>ctx?ctx.currentTime:performance.now()/1000;
try{fetch(SONG.src).then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(b&&b.byteLength>5000){bytes=b;decode()}}).catch(()=>{})}catch(e){}
function decode(){if(!ctx||!bytes||buf)return;const b=bytes;bytes=null;const ok=d=>{buf=d;if(want!=null){const w=want;want=null;play(w+(now()-vt0),.5)}};try{const p=ctx.decodeAudioData(b,ok,()=>{});if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function prepare(){if(ctx)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  try{ctx=new C()}catch(e){ctx=null;return}
  master=ctx.createGain();master.gain.value=muted?0:1;const lim=ctx.createDynamicsCompressor();lim.threshold.value=-3;lim.ratio.value=12;lim.attack.value=.002;lim.release.value=.12;an=ctx.createAnalyser();an.fftSize=1024;wave=new Uint8Array(an.fftSize);
  mg=ctx.createGain();mg.gain.value=SONG.gain;lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=20000;lp.Q.value=.4;mg.connect(lp);lp.connect(an);lp.connect(master);
  fx=ctx.createGain();fx.gain.value=.8;fx.connect(master);master.connect(lim);lim.connect(ctx.destination);
  const n=ctx.sampleRate*2|0;white=ctx.createBuffer(1,n,ctx.sampleRate);{const d=white.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}
  const rn=ctx.sampleRate*1.9|0,rb=ctx.createBuffer(2,rn,ctx.sampleRate);for(let c=0;c<2;c++){const d=rb.getChannelData(c);for(let i=0;i<rn;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/rn,3.2)}conv=ctx.createConvolver();conv.buffer=rb;const wet=ctx.createGain();wet.gain.value=.35;conv.connect(wet);wet.connect(fx);
  const w=ctx.createBufferSource();w.buffer=white;w.loop=true;windF=ctx.createBiquadFilter();windF.type='bandpass';windF.frequency.value=420;windF.Q.value=.7;windG=ctx.createGain();windG.gain.value=0;w.connect(windF);windF.connect(windG);windG.connect(fx);w.start();
  decode()}
function unlock(){prepare();if(ctx&&ctx.state!=='running'&&ctx.resume)ctx.resume().catch(()=>{})}
/* start the song at `off` seconds into the file, at clock time `when` */
function play(off,fade,when){let t=when||now()+.02;if(off<0){t-=off;off=0}vt0=t;vo0=off;if(!ctx||!buf){want=off;return}want=null;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf;s.loop=true;s.loopStart=at(SONG.loop[0]);s.loopEnd=at(SONG.loop[1]);s.connect(g);g.connect(mg);
  let o=off;if(o>=s.loopEnd)o=s.loopStart+(o-s.loopStart)%(s.loopEnd-s.loopStart);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(1,t+(fade||.03));s.start(t,o);if(src)end(src,t,.06);src={s,g};t0=t;o0=o}
function end(q,t,f){try{q.g.gain.cancelScheduledValues(t);q.g.gain.setValueAtTime(1,t);q.g.gain.linearRampToValueAtTime(.0001,t+f);q.s.stop(t+f+.05)}catch(e){}}
/* position in the file right now; keeps counting even without sound so the picture stays in time */
function pos(t){t=t==null?now():t;let o=vo0+(t-vt0);const a=at(SONG.loop[0]),b=at(SONG.loop[1]);if(o>b)o=a+(o-a)%(b-a);return o}
function nextBar(lead){const p=pos(),left=BAR-((p%BAR)+BAR)%BAR;return left<lead?left+BAR:left}
function stop(f){want=null;if(src&&ctx)end(src,now(),f||.3);src=null}
function muffle(on,t){if(!ctx)return;const c=ctx.currentTime;lp.frequency.cancelScheduledValues(c);lp.frequency.setTargetAtTime(on?260:20000,c,on?.07:(t||.35))}
function noise(t,dur,f0,f1,q,g,type,rev){if(!ctx||muted)return;const n=ctx.createBufferSource();n.buffer=white;const f=ctx.createBiquadFilter();f.type=type||'bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);const e=ctx.createGain();e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(g,t+Math.min(.004,dur*.1));e.gain.exponentialRampToValueAtTime(.0001,t+dur);n.connect(f);f.connect(e);e.connect(fx);if(rev)e.connect(conv);n.start(t,Math.random()*1.5);n.stop(t+dur+.02)}
function thump(t,f0,f1,dur,g){if(!ctx||muted)return;const o=ctx.createOscillator(),e=ctx.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur*.7);e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(g,t+.003);e.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(e);e.connect(fx);o.start(t);o.stop(t+dur+.02)}
const S={
  pop(g=.5){const t=now()+Math.random()*.012,f=700+Math.random()*900;noise(t,.045,f*2.4,f,1.6,g*.9);thump(t,f*.55,f*.22,.05,g*.35)},
  land(g=.5){const t=now();thump(t,110,42,.26,g);noise(t,.16,2600,900,.7,g*.35,'bandpass',true)},
  lid(){const t=now();thump(t,240,90,.12,.3);noise(t,.22,900,5200,.8,.22,'bandpass',true)},
  tear(){const t=now();for(let i=0;i<9;i++)noise(t+i*.024+Math.random()*.008,.04,3200+i*320,2100+i*260,1.1,.20+i*.018)},
  flip(){const t=now();noise(t,.26,700,2600,.9,.16)},
  click(){const t=now();thump(t,170,70,.07,.5);noise(t,.03,2400,1500,2,.25)},
  spark(g=.3){const t=now();noise(t,.5,1400,320,.6,g*.5,'lowpass',true);thump(t,75,34,.5,g*.8);for(let i=0;i<9;i++)noise(t+.25+Math.random()*.8,.02,5200+Math.random()*3000,4200,3,g*.10)},
  ting(v=1){if(!ctx||muted)return;const t=now();[[2349.3,.050,1.9],[3523.9,.030,1.5],[6480,.014,.8],[9350,.007,.45]].forEach(([f,g,d])=>{const o=ctx.createOscillator(),e=ctx.createGain();o.frequency.value=f;e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(g*v,t+.002);e.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(e);e.connect(fx);e.connect(conv);o.start(t);o.stop(t+d+.05)});noise(t,.02,6200,5000,2,.08*v)},
  glass(){if(!ctx||muted)return;const t=now();[[1174.7,.014],[1760,.009],[2349.3,.006]].forEach(([f,g],i)=>{const o=ctx.createOscillator(),e=ctx.createGain();o.frequency.value=f;e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(g,t+.7+i*.25);e.gain.exponentialRampToValueAtTime(.0001,t+2.6);o.connect(e);e.connect(fx);e.connect(conv);o.start(t);o.stop(t+2.7)})},
  shimmer(d){if(!ctx||muted)return;const t=now();for(let i=0;i<22;i++)noise(t+Math.pow(Math.random(),1.5)*d,.03+Math.random()*.05,6800+Math.random()*4200,5600,6,.018+Math.random()*.030,'bandpass',true)},
  shutter(){const t=now();noise(t,.018,3800,2600,1.6,.34);noise(t+.055,.026,2400,1700,1.4,.26);thump(t+.05,190,90,.04,.12)},
  ice(){const t=now();for(let i=0;i<14;i++)noise(t+Math.random()*.35,.018+Math.random()*.03,5200+Math.random()*5200,4200,5,.10+Math.random()*.10,'bandpass',true);noise(t,.7,900,240,.5,.16,'lowpass',true)},
  gust(){const t=now();noise(t,1.1,380,1500,.6,.10,'bandpass',true)},
  rewind(d){if(!ctx)return;const t=now();if(buf&&src){const p=pos(),sr=buf.sampleRate,len=Math.floor(Math.min(p,5)*sr),rb=ctx.createBuffer(buf.numberOfChannels,Math.max(len,1),sr),st=Math.floor(p*sr)-len;for(let c=0;c<buf.numberOfChannels;c++){const a=buf.getChannelData(c),b=rb.getChannelData(c);for(let i=0;i<len;i++)b[i]=a[st+len-1-i]}
      stop(.05);const s=ctx.createBufferSource();s.buffer=rb;s.playbackRate.value=len/sr/d;const g=ctx.createGain();g.gain.value=.7;g.gain.setTargetAtTime(0,t+d-.2,.06);s.connect(g);g.connect(mg);s.start(t);s.stop(t+d+.2)}noise(t,d,400,3600,2,.10)}
};
function wind(v){if(windG)windG.gain.setTargetAtTime(v*.05,ctx.currentTime,.3)}
function sample(){if(!an)return 0;an.getByteTimeDomainData(wave);let s=0;for(let i=0;i<wave.length;i+=4){const v=(wave[i]-128)/128;s+=v*v}lvl+=(Math.min(Math.sqrt(s/(wave.length/4))*3.13/SONG.gain,1)-lvl)*.25;return lvl}
window.SOUND={BAR,at,SONG,prepare,unlock,play,pos,nextBar,stop,muffle,fx:S,wind,sample,now,
  mute(m){muted=m;if(ctx)master.gain.setTargetAtTime(m?0:1,ctx.currentTime,.1)},pause(b){if(ctx)(b?ctx.suspend():ctx.resume()).catch(()=>{})},get ready(){return!!buf}};
})();
