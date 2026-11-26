import React from 'react';
import {AbsoluteFill, Composition, interpolate, registerRoot, spring, staticFile, useCurrentFrame, useDelayRender, useVideoConfig} from 'remotion';
import cuts from '../transition-cues.json';
import {ActionFigure, Arc, CodeToTimeline, WireCube, kick, mix, ramp, smooth} from './MotionObjects';

type Cue = {text: string; start: number; end: number};
type Beat = {id: string; start: number; end: number; captions: Cue[]; words?: Cue[]};
type Edit = {fps: number; duration: number; beats: Beat[]};
type Theme = 'dark' | 'ice' | 'blue';

const font = 'Barlow Condensed, Impact, sans-serif';
const colors = {
  dark: {base: '#091625', ink: '#f4faff', accent: '#8edcff', line: '#8edcff'},
  ice: {base: '#e9f7fe', ink: '#09243c', accent: '#1266a5', line: '#196bb0'},
  blue: {base: '#8bd8fb', ink: '#09243c', accent: '#064f84', line: '#16659a'},
};
const themes: Record<string, Theme> = {
  hook:'blue', skill:'dark', convert:'dark', tools:'dark', noeditor:'ice', reference:'dark',
  transfer:'ice', workflow:'dark', proof:'blue', script:'ice', code:'dark', end:'dark',
};
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const at = (t: number, left: number, right: number) =>
  interpolate(t, [left, right], [0, 1], {extrapolateLeft:'clamp', extrapolateRight:'clamp'});

function Type({children, size, color, style}: {
  children: React.ReactNode; size: number; color: string; style?: React.CSSProperties;
}) {
  return <div style={{fontFamily:font, fontWeight:800, fontSize:size, lineHeight:0.86,
    letterSpacing:-0.017 * size, textTransform:'uppercase', textAlign:'center', color, ...style}}>{children}</div>;
}

function Enter({t, delay = 0, children, shift = 64, direction = 1}: {
  t:number; delay?:number; children:React.ReactNode; shift?:number; direction?:number;
}) {
  if (t<delay) return <div style={{visibility:'hidden'}}>{children}</div>;
  const f = Math.max(0, Math.round((t - delay) * 30));
  const motion = spring({fps:30, frame:f, config:{damping:16, mass:0.9, stiffness:210}});
  const reveal=ramp(t,delay,0.22);
  return <div style={{clipPath:reveal<1?`inset(-30px ${direction===1?(1-reveal)*103:-4}% -30px ${direction===-1?(1-reveal)*103:-4}%)`:undefined}}>
    <div style={{transform:`translate(${-(1-motion)*shift*direction}px,${(1-motion)*shift*0.6}px) skewX(${(1-motion)*-11*direction}deg)`}}>
      {children}
    </div>
  </div>;
}

function Play({color, size=80}: {color:string; size?:number}) {
  return <svg width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden>
    <rect x="3" y="3" width="90" height="90" rx="20" stroke={color} strokeWidth="3"/>
    <path d="M39 29 68 48 39 67Z" fill={color}/>
  </svg>;
}

function Grid({theme, t, tone}: {theme:Theme; t:number; tone:typeof colors.dark}) {
  const flash = Math.max(0, 1-t/0.23);
  return <>
    <AbsoluteFill style={{background:theme==='dark' ?
      `radial-gradient(ellipse at ${51 + Math.sin(t*0.55)*12}% 48%, #173752 0%, ${tone.base} 54%, #07101b 100%)` :
      `linear-gradient(151deg, ${theme==='blue'?'#bcecff':'#f5fcff'}, ${tone.base} 57%, ${theme==='blue'?'#68bfe8':'#d8ebf6'})`}}/>
    <AbsoluteFill style={{opacity:theme==='dark'?0.095:0.12, backgroundImage:
      `linear-gradient(${tone.line} 1px, transparent 1px),linear-gradient(90deg,${tone.line} 1px, transparent 1px)`,
      backgroundSize:'40px 40px', backgroundPosition:`${18 + t*6}px ${24 - t*4}px`,
      maskImage:'linear-gradient(transparent,black 26%,black 71%,transparent)'}}/>
    <svg width="720" height="1280" viewBox="0 0 720 1280" style={{position:'absolute', inset:0}} aria-hidden>
      <g fill="none" stroke={tone.line} opacity={0.33} strokeWidth="1.3">
        <path d="M45 171h35m-35 0v35m630-35h-35m35 0v35M45 985h35m-35 0v-35m630 35h-35m35 0v-35"/>
        <path d="M45 1005h630" strokeDasharray="1 9"/>
      </g>
      {Array.from({length:19},(_,i) => {
        const x=48+(i*137)%624;
        const y=204+(i*83)%720 + 13*Math.sin(t*0.7+i);
        return <circle key={i} cx={x} cy={y} r={i%5===0?2.4:1.1} fill={tone.accent}
          opacity={(i%4===0?0.29:0.12) * (0.65+0.35*Math.cos(t*1.2+i))}/>;
      })}
    </svg>
    {theme==='dark' && <AbsoluteFill style={{background:'#61b9ec', opacity:flash*0.1}}/>}
  </>;
}

function FrameStrip({t, p, dark}: {t:number;p:number;dark:boolean}) {
  const ink = dark?'#8edcff':'#175781';
  const head=19+p*522;
  return <svg width="560" height="213" viewBox="0 0 560 213" aria-hidden>
    <defs>
      <linearGradient id="stripFill" x2="0" y2="1">
        <stop stopColor={ink} stopOpacity=".21"/><stop offset="1" stopColor={ink} stopOpacity=".04"/>
      </linearGradient>
    </defs>
    <rect x="1" y="17" width="558" height="179" rx="17" fill="url(#stripFill)" stroke={ink} strokeOpacity=".42"/>
    {[0,1,2].map((i) => {
      const x=18+178*i;
      const focus=1-clamp(Math.abs(head-x-83)/115);
      return <g key={i} transform={`translate(${x},${39-17*focus}) scale(${1+0.055*focus})`}>
        <rect width="166" height="135" rx="8" fill={dark?'#0b2034':'#c6e9fb'} stroke={ink} strokeWidth={1+3*focus}
          strokeOpacity={0.35+0.62*focus}/>
        {i===0 && <path d="M46 45h72M37 64h90M54 83h56" fill="none" stroke={ink} strokeWidth="8" strokeLinecap="round"/>}
        {i===1 && <WireCube x={83} y={68} scale={25} angle={t*1.3} color={ink}/>}
        {i===2 && <path d="m67 43 41 24-41 24Z" fill={ink} transform={`translate(${10*Math.sin(t*2)} 0)`}/>}
      </g>;
    })}
    <g fill={ink} opacity=".6">{Array.from({length:24},(_,i)=><rect key={i} x={23+i*22} y="183" width="8" height="3" rx="1"/>)}</g>
    <path d={`M${head} 17v179`} stroke={ink} strokeWidth="3"/>
    <path d={`M${head-8} 6h16l-8 15Z`} fill={ink}/>
  </svg>;
}

type SceneProps = {id:string; t:number; p:number; span:number; cueTimes:number[];
  marks:Cue[]; tone:typeof colors.dark};

type Action = {label:string; kind:string; start:number};

function ActionSequence({actions,t,span,tone}:{
  actions:Action[]; t:number; span:number; tone:typeof colors.dark;
}) {
  const active=actions.reduce((index,action,i)=>t>=action.start?i:index,0);
  const action=actions[active];
  const end=actions[active+1]?.start??span;
  const step=clamp((t-action.start)/Math.max(0.32,end-action.start));
  const swap=ramp(t,action.start,0.19);
  const prev=actions[active-1];
  return <div style={{width:620,display:'grid',justifyItems:'center',gap:17}}>
    <div style={{width:604,height:405,position:'relative'}}>
      {prev && swap<1 && <div style={{position:'absolute',inset:0,opacity:1-swap,
        transform:`translateX(${-110*swap}px) scale(${1+0.20*swap})`}}>
        <ActionFigure kind={prev.kind} p={1} t={t} palette={tone}/>
      </div>}
      <div style={{position:'absolute',inset:0,opacity:0.52+0.48*swap,
        transform:`translateX(${88*(1-swap)}px) scale(${0.80+0.20*swap+0.10*kick(t,action.start)})`}}>
        <ActionFigure kind={action.kind} p={step} t={t} palette={tone}/>
      </div>
    </div>
    <Enter key={action.kind} t={t} delay={action.start} direction={active%2===0?1:-1}>
      <Type size={action.label.length>13?78:111} color={tone.ink}
        style={{transform:`scaleX(${1+0.15*kick(t,action.start,0.46)})`,whiteSpace:'nowrap'}}>{action.label}</Type>
    </Enter>
    <div style={{width:430,display:'flex',gap:12,marginTop:29}}>
      {actions.map((item,i)=><div key={item.kind} style={{flex:1,height:5,background:`${tone.accent}32`,borderRadius:5,overflow:'hidden'}}>
        <div style={{height:'100%',width:`${i<active?100:i===active?100*step:0}%`,background:tone.accent,borderRadius:5}}/>
      </div>)}
    </div>
  </div>;
}

function Scene({id,t,p,span,cueTimes,marks,tone}:SceneProps) {
  const {ink,accent,line} = tone;
  const stack:React.CSSProperties = {display:'flex',flexDirection:'column',alignItems:'center',gap:25};
  const word = (value:string, size:number, color=ink) => <Type size={size} color={color}>{value}</Type>;
  const mark = (text:string, fallback:number, lead=0.045) =>
    Math.max(0,(marks.find(cue=>cue.text===text)?.start??fallback)-lead);
  if (id==='hook') {
    const emphasis = mark('maluco',0.48,0.025);
    const hit=kick(t,emphasis,0.58);
    return <div style={{...stack,gap:16,position:'relative',transform:`rotate(${-7+7*p-7*hit}deg) translateY(${12-30*p}px)`}}>
      <div style={{position:'absolute',top:-44,left:-59,pointerEvents:'none',opacity:0.82}}><Arc color={accent} p={p} t={t}/></div>
      <div style={{position:'absolute',top:-147,left:-125,color:accent,opacity:0.28,fontFamily:font,fontSize:165,
        transform:`translateX(${160-381*p}px) scaleX(${1+0.8*hit})`,
        whiteSpace:'nowrap',fontWeight:800,WebkitTextStroke:`2px ${accent}`,WebkitTextFillColor:'transparent'}}>MALUCO! MALUCO!</div>
      <div style={{display:'flex',gap:32}}>
        <Enter t={t} delay={mark('ce',0.03,0.10)}>{word('CÊ',154)}</Enter>
        <Enter t={t} delay={mark('ta',0.28,0.03)} direction={-1}>{word('TÁ',154,accent)}</Enter>
      </div>
      <Enter t={t} delay={emphasis} shift={96}>
        <Type size={170} color={ink} style={{letterSpacing:-5,
          transform:`scaleX(${0.87+0.16*ramp(t,emphasis,0.56)+0.37*hit}) scaleY(${1+0.10*hit})`}}>MALUCO!</Type>
      </Enter>
      <div style={{width:522,height:9,background:`${accent}42`,overflow:'hidden'}}>
        <div style={{width:522,height:9,background:accent,transform:`translateX(${-522+522*ramp(t,emphasis,0.44)}px)`}}/>
      </div>
    </div>;
  }
  if (id==='skill') {
    const install=mark('instalar',1.35);
    const codex=mark('codex',1.8,0.14);
    const settle=ramp(t,install,0.46);
    return <div style={{...stack,gap:2,position:'relative'}}>
      <Enter t={t} delay={mark('skill',0.44,0.17)}>{word('UMA SKILL',108,accent)}</Enter>
      <svg width="560" height="311" viewBox="0 0 560 311" aria-hidden>
        <g fill="none" stroke={line} opacity=".75">
          <path d="M20 62h103l78 94h158l78 94h103M20 250h103l78-94h158l78-94h103" strokeWidth="1.6"/>
          <path d="M21 99h101l69 72h178l69 62h102M21 213h101l69-72h178l69-62h102" opacity=".36"/>
          <circle cx="280" cy="156" r={120+19*Math.sin(p*5)} strokeDasharray="4 12" transform={`rotate(${p*88} 280 156)`}/>
          <circle cx="280" cy="156" r={139-35*settle} opacity=".36"/>
        </g>
        {Array.from({length:14},(_,i)=>{
          const a=(i*2.4+p*0.54);
          const r=132+(i%3)*41-settle*(38+(i%4)*12);
          return <circle key={i} cx={280+Math.cos(a)*r} cy={156+Math.sin(a)*r*0.73}
            r={i%4===0?4.5:2.1} fill={accent} opacity={ramp(t,i*0.065,0.27)*0.86}/>;
        })}
        <WireCube x={280} y={156} scale={53+12*settle} split={1-settle} angle={p*3.1-1.72} color={accent}/>
      </svg>
      <Enter t={t} delay={codex} direction={-1}>
        <Type size={145} color={ink} style={{textShadow:'0 9px 35px #2c7493bf'}}>CODEX</Type>
      </Enter>
    </div>;
  }
  if (id==='convert') {
    const swap=mark('transforma',0.75,0.03);
    const conversion=ramp(t,swap,1.00);
    return <div style={{...stack,gap:0}}>
      <Enter t={t} delay={mark('codigo',1.2,0.32)}>
        <Type size={116} color={ink} style={{transform:`translateX(${-42+42*conversion}px)`}}>CÓDIGO</Type>
      </Enter>
      <div style={{transform:`perspective(900px) rotateX(${mix(18,0,conversion)}deg) rotateY(${mix(-15,7,conversion)}deg) scale(${0.93+0.13*p})`}}>
        <CodeToTimeline t={t} p={p} conversion={conversion} ink={ink} accent={accent}/>
      </div>
      <Enter t={t} delay={mark('edicao',1.55,0.10)} direction={-1}>{word('VIRA VÍDEO',112,accent)}</Enter>
    </div>;
  }
  if (id==='tools') {
    const actions=[
      {label:'Cortes',kind:'cut',start:mark('cortes',0)},
      {label:'Animações',kind:'motion',start:mark('animacoes',0.6)},
      {label:'Legendas',kind:'caption',start:mark('legendas',1.4)},
      {label:'Efeitos sonoros',kind:'sound',start:mark('efeitos',2.2)},
      {label:'Motion graphics',kind:'graphics',start:mark('motion',3.2)},
    ];
    return <ActionSequence actions={actions} t={t} span={span} tone={tone}/>;
  }
  if (id==='noeditor') {
    const slash=mark('sem',0.52);
    const stop=ramp(t,slash,0.35);
    return <div style={{...stack,gap:0}}>
      <Enter t={t} delay={Math.max(0,slash-0.23)}>{word('SEM ABRIR',111,ink)}</Enter>
      <svg width="586" height="317" viewBox="0 0 586 317" aria-hidden>
        <g transform={`translate(293 158) rotate(${-18+12*p+27*kick(t,slash,0.48)}) scale(${0.8+0.25*p})`}>
          <rect x="-167" y="-109" width="334" height="218" rx="28" fill="#176aa7" fillOpacity={0.14+0.26*stop}
            stroke={accent} strokeWidth="4"/>
          <path d="M-143-73h286m-286 146h286" stroke={accent} strokeWidth="3" opacity=".38"/>
          <path d="m-28-45 83 44-83 44Z" fill={accent} transform={`translate(${-52+99*p-30*stop},0)`}/>
        </g>
        <path d="M144 246 435 63" stroke="#f1fbff" strokeWidth="22" strokeLinecap="round"
          pathLength="100" strokeDasharray={`${100*stop} 100`}/>
        <path d="M144 246 435 63" stroke={accent} strokeWidth="10" strokeLinecap="round"
          pathLength="100" strokeDasharray={`${100*stop} 100`}/>
        {Array.from({length:8},(_,i)=><circle key={i} cx={296+(i%4-1.5)*111*stop} cy={161+(i<4?-1:1)*(32+i*8)*stop}
          r="3" fill={accent} opacity={stop*(1-ramp(p,0.68,0.32))}/>)}
      </svg>
      <Enter t={t} delay={mark('programa',0.92,0.22)} direction={-1}>{word('UM EDITOR',139,accent)}</Enter>
    </div>;
  }
  if (id==='reference') {
    const analyze=mark('analisar',1.8,0.16);
    const title=mark('referencia',2.4,0.20);
    const focus=ramp(t,analyze,0.78);
    return <div style={{...stack,gap:22,position:'relative'}}>
      <div style={{position:'absolute',top:10,left:0,opacity:0.88}}><Arc color={accent} p={p} t={t}/></div>
      <Enter t={t} delay={analyze}>{word('ANALISAR',115)}</Enter>
      <div style={{transform:`perspective(780px) rotateX(${mix(30,-5,focus)}deg) rotateY(${mix(23,-11,p)}deg)
        translateX(${mix(-29,10,p)}px) scale(${0.88+focus*0.17})`,margin:'19px 0'}}>
        <FrameStrip t={t} p={p} dark/>
      </div>
      <Enter t={t} delay={title} direction={-1}>{word('A REFERÊNCIA',101,accent)}</Enter>
    </div>;
  }
  if (id==='transfer') {
    const swap=mark('aplicar',1.75);
    const move=ramp(t,swap-0.23,1.22);
    return <div style={{...stack,gap:9}}>
      <Enter t={t} delay={mark('estilo',0.44,0.13)}>{word('LER O ESTILO',103)}</Enter>
      <svg width="608" height="336" viewBox="0 0 608 336" aria-hidden>
        {[0,1,2].map(i=><path key={i} d={`M49 ${176+i*22}C200 ${319-i*92}349 ${19+i*57}558 ${137+i*22}`}
          fill="none" stroke={accent} strokeWidth={i===1?4:1.4} strokeDasharray="9 9" strokeDashoffset={-t*26+i*12}
          opacity={0.28+i*0.17}/>)}
        {[149,450].map((x,i)=><g key={x} transform={`translate(${x} 165) rotate(${i?18:-18})`}>
          <ellipse rx="67" ry="115" fill={accent} fillOpacity={0.09+0.12*(i===0?1-move:move)}
            stroke={accent} strokeWidth="2"/>
          <ellipse rx="75" ry="123" fill="none" stroke={accent} strokeDasharray="4 8" opacity=".48"/>
        </g>)}
        <WireCube x={mix(145,456,move)} y={166-54*Math.sin(Math.PI*move)} scale={50+24*Math.sin(Math.PI*move)}
          split={Math.sin(Math.PI*move)*0.66} angle={t*1.45-0.51} color={accent}/>
      </svg>
      <Enter t={t} delay={swap} direction={-1}>{word('APLICAR A LINGUAGEM',73,accent)}</Enter>
    </div>;
  }
  if (id==='workflow') {
    const actions=[
      {label:'Planejar',kind:'plan',start:mark('planejar',0.4,0.23)},
      {label:'Animar',kind:'motion',start:mark('criar',1.55)},
      {label:'Renderizar',kind:'render',start:mark('renderizar',2.85)},
      {label:'Revisar',kind:'check',start:mark('revisar',4.00)},
    ];
    return <ActionSequence actions={actions} t={t} span={span} tone={tone}/>;
  }
  if (id==='proof') {
    const watch=mark('assistindo',1.56,0.17);
    const produced=mark('produzido',2.40,0.13);
    const turn=ramp(t,watch,0.85);
    return <div style={{...stack,gap:36,position:'relative'}}>
      <div style={{position:'absolute',top:100,left:-56,opacity:0.73,pointerEvents:'none'}}><Arc color={accent} p={p} t={t}/></div>
      <Enter t={t} delay={mark('esse',0.60,0.21)}>{word('ESSE VÍDEO',113)}</Enter>
      <div style={{width:232,height:324,position:'relative',perspective:'680px'}}>
        {[2,1,0].map(i=><div key={i} style={{position:'absolute',inset:0,overflow:'hidden',
          border:`3px solid ${i===0?'#0b2c47':accent}`,background:i===0?'#0b2036':'#91d9fb',
          borderRadius:25,display:'grid',placeItems:'center',
          transform:`translate(${i*(32+54*turn)}px,${i*(6-10*turn)}px) rotateY(${mix(-31,18,turn)-i*7}deg)
            rotateZ(${mix(-13,5,p)-i*(9-4*turn)}deg) scale(${0.84+0.25*turn-i*0.05})`,
          boxShadow:i===0?'12px 15px 0 #123b5b48':undefined}}>
          {i===0 && <div style={{display:'grid',gap:18,justifyItems:'center'}}>
            <Play color="#8edcff" size={67}/>
            <Type size={47} color="#dff7ff" style={{transform:`skewX(${8-19*p}deg)`}}>MALUCO!</Type>
            <div style={{width:134,height:4,background:'#8edcff43'}}><div
              style={{width:`${p*100}%`,height:4,background:'#8edcff'}}/></div>
          </div>}
        </div>)}
      </div>
      <Enter t={t} delay={produced} direction={-1}>{word('FOI FEITO POR ELA',77)}</Enter>
    </div>;
  }
  if (id==='script') {
    const written=mark('roteiro',0.65,0.16);
    const stroke=ramp(t,written,0.40);
    return <div style={{...stack,gap:15,transform:`rotate(${-4+4*p}deg)`}}>
      <Enter t={t}>{word('EU SÓ FORNECI',84)}</Enter>
      <Enter t={t} delay={written}>
        <Type size={143} color={accent}>O ROTEIRO</Type>
      </Enter>
      <svg width="504" height="42" viewBox="0 0 504 42" aria-hidden>
        <path d="M18 30Q240 4 487 19L416 31" fill="none" stroke={accent} strokeWidth="8" strokeLinecap="round"
          pathLength="100" strokeDasharray={`${100*stroke} 100`}/>
      </svg>
    </div>;
  }
  if (id==='code') {
    const hit=mark('codigo',1.55,0.10);
    const map=ramp(t,0.28,span*0.87);
    return <div style={{...stack,gap:0}}>
      <Enter t={t} delay={mark('feito',0.83,0.37)}>{word('FEITO POR',99)}</Enter>
      <div style={{position:'relative',height:304,transform:`perspective(800px) rotateX(${15-12*p}deg) scale(${1+0.1*p})`}}>
        <CodeToTimeline t={t} p={p} conversion={map} ink={ink} accent={accent}/>
      </div>
      <Enter t={t} delay={hit} direction={-1}>
        <Type size={153} color={accent} style={{textShadow:'0 0 32px #61cfff71',
          transform:`scaleX(${1+0.19*kick(t,hit,0.34)})`}}>CÓDIGO</Type>
      </Enter>
    </div>;
  }
  if (id==='end') {
    const reveal=mark('teste',cueTimes[1] ?? 0.8,0.15);
    const first=mark('meu',0.71,0.11);
    const firstTransition=ramp(t,first,0.22);
    const blast=kick(t,reveal,0.51);
    return <div style={{...stack,gap:16,position:'relative',transform:`translateY(${-24*p}px)`}}>
      <div style={{position:'absolute',top:-36,left:-100,pointerEvents:'none',
        opacity:0.27+0.63*ramp(t,reveal-0.21,0.26),transform:`scale(${0.9+0.25*p+0.62*blast})`}}>
        <Arc color={accent} p={p} t={t}/>
      </div>
      <div style={{position:'relative'}}>
        {firstTransition<1 && <div style={{position:'absolute',inset:0,opacity:1-firstTransition,
          transform:`translateY(${-30*firstTransition}px)`}}>
          <Enter t={t} delay={mark('apenas',0.34,0.08)}>{word('APENAS',100,accent)}</Enter>
        </div>}
        <Enter t={t} delay={first} direction={-1}>{word('MEU PRIMEIRO',100)}</Enter>
      </div>
      <Enter t={t} delay={Math.max(0.14,reveal)}>
        <Type size={190} color={accent} style={{textShadow:'0 0 36px #69cafa70',
          transform:`scaleX(${1+0.42*blast}) skewX(${-11*blast}deg)`}}>TESTE.</Type>
      </Enter>
      <svg width="540" height="68" viewBox="0 0 540 68" aria-hidden>
        <path d="M42 35h456" stroke={accent} strokeWidth="2" opacity=".43"/>
        <path d={`M42 35h${456*smooth(p)}`} stroke={accent} strokeWidth="6" strokeLinecap="round"/>
        <circle cx={42+456*smooth(p)} cy="35" r={6+13*blast} fill={ink}/>
        <circle cx={42+456*smooth(p)} cy="35" r={11+37*blast} stroke={accent} fill="none" opacity={0.58+0.37*blast}/>
      </svg>
    </div>;
  }
  return null;
}

type Transition = {style:string; before:number; after:number; direction:number};
type TimedBeat = {beat:Beat; start:number; transition?:Transition};
const transitions:Record<string,Transition> = cuts;

function Shot({shot,time,style}: {shot:TimedBeat; time:number; style?:React.CSSProperties}) {
  const {beat,start}=shot;
  const t=Math.max(0,time-start);
  const span=Math.max(0.4,beat.end-start);
  const p=clamp(t/span);
  const theme=themes[beat.id]??'dark';
  const parallax=['skill','convert','reference','proof'].includes(beat.id);
  const camera=parallax?
    `translate(${-17+31*p}px,${13-22*p}px) scale(${1+0.065*p})`:
    `translateY(${12-24*p}px) scale(${1+0.025*p})`;
  return <AbsoluteFill style={{overflow:'hidden',...style}}>
    <Grid theme={theme} t={t} tone={colors[theme]}/>
    <div style={{position:'absolute',inset:'167px 48px 225px',display:'flex',justifyContent:'center',
      alignItems:'center',transform:camera}}>
      <Scene id={beat.id} t={t} p={p} span={span}
        cueTimes={beat.captions.map(c=>c.start-start)}
        marks={(beat.words??[]).map(c=>({...c,start:c.start-start,end:c.end-start}))} tone={colors[theme]}/>
    </div>
  </AbsoluteFill>;
}

function Handoff({prior,next,time}: {prior:TimedBeat;next:TimedBeat;time:number}) {
  const transition=next.transition!;
  const p=ramp(time,next.start-transition.before,transition.before+transition.after);
  const d=transition.direction;
  if (transition.style==='push') {
    return <>
      <Shot shot={prior} time={time} style={{transform:`translateY(${d*-816*p}px) scale(${1+0.14*p})`}}/>
      <Shot shot={next} time={time} style={{transform:`translateY(${d*1280*(1-p)}px) scale(${1+0.13*(1-p)})`}}/>
      <div style={{position:'absolute',left:0,right:0,height:4,
        top:d===1?1280*(1-p):1280*p,background:'#a2e5ff',opacity:Math.sin(Math.PI*p)*0.68}}/>
    </>;
  }
  if (transition.style==='blade') {
    const edge=-30+160*p;
    const mask=d===1?`polygon(0 0,${edge+12}% 0,${edge-12}% 100%,0 100%)`:
      `polygon(${100-edge-12}% 0,100% 0,100% 100%,${100-edge+12}% 100%)`;
    return <>
      <Shot shot={prior} time={time} style={{transform:`translateX(${-59*p*d}px) scale(${1+0.09*p})`}}/>
      <Shot shot={next} time={time} style={{clipPath:mask}}/>
      <div style={{position:'absolute',top:-130,height:1540,width:13,left:`${d===1?edge:100-edge}%`,
        transform:`rotate(${d===1?8:-8}deg)`,background:'#bcefff',opacity:Math.sin(Math.PI*p)*0.88}}/>
    </>;
  }
  if (transition.style==='aperture') {
    return <>
      <Shot shot={prior} time={time} style={{transform:`scale(${1+0.23*p})`}}/>
      <Shot shot={next} time={time} style={{clipPath:`ellipse(${580*p}px ${1010*p}px at 50% 46%)`}}/>
      <div style={{position:'absolute',left:360,top:588,width:1160*p,height:2020*p,borderRadius:'50%',
        transform:'translate(-50%,-50%)',boxShadow:'inset 0 0 0 3px #c6f1ff',opacity:Math.sin(Math.PI*p)*0.58}}/>
    </>;
  }
  return <>
    <Shot shot={time<next.start?prior:next} time={time}/>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at center,#b2eaff 2%,transparent 68%)',
      opacity:Math.sin(Math.PI*p)**2*0.30}}/>
    <div style={{position:'absolute',width:510,height:680,borderRadius:'50%',left:105,top:290,
      boxShadow:'inset 0 0 0 3px #b5e7ff',opacity:Math.sin(Math.PI*p)*0.56,
      transform:`scale(${0.44+1.21*p})`}}/>
  </>;
}

const CodexVideo = ({beats}:Edit) => {
  const frame=useCurrentFrame();
  const {fps}=useVideoConfig();
  const {delayRender,continueRender,cancelRender}=useDelayRender();
  const [fontHandle]=React.useState(()=>delayRender('Carregando fontes locais'));
  React.useEffect(()=>{
    document.fonts.load('800 100px "Barlow Condensed"')
      .then(()=>continueRender(fontHandle))
      .catch(cancelRender);
  },[fontHandle,continueRender,cancelRender]);
  const time=frame/fps;
  const shots=beats.map((beat,i)=>({beat,start:i===0?0:Math.max(beats[i-1].end+0.025,beat.start-0.10),
    transition:transitions[beat.id]}));
  const index=shots.reduce((i,shot,j)=>time>=shot.start?j:i,0);
  const overlap=shots.findIndex((shot,i)=>i>0 && shot.transition &&
    time>=shot.start-shot.transition.before && time<shot.start+shot.transition.after);
  const final=beats[beats.length-1];
  const gain=at(time,final.end+0.15,final.end+0.63);
  return <AbsoluteFill style={{background:'#081320',overflow:'hidden'}}>
    <style>{`
      @font-face{font-family:Barlow Condensed;src:url('${staticFile('fonts/BarlowCondensed-ExtraBold.ttf')}') format('truetype');font-weight:800}
    `}</style>
    {overlap>0 ? <Handoff prior={shots[overlap-1]} next={shots[overlap]} time={time}/> :
      <Shot key={shots[index].beat.id} shot={shots[index]} time={time}/>}
    {gain>0 && <AbsoluteFill style={{background:'#081320',opacity:gain}}/>}
  </AbsoluteFill>;
};

const defaults:Edit={fps:30,duration:2,beats:[{id:'hook',start:0,end:1.5,captions:[]}]};
const Root=()=> <Composition id="CodexVideo" component={CodexVideo} width={720} height={1280} fps={30}
  durationInFrames={60} defaultProps={defaults}
  calculateMetadata={({props})=>({durationInFrames:Math.ceil(props.duration*30)})}/>;

registerRoot(Root);
