import React from 'react';

export const unit = (value: number) => Math.min(1, Math.max(0, value));
export const smooth = (value: number) => {
  const x = unit(value);
  return x*x*(3-2*x);
};
export const mix = (a: number, b: number, p: number) => a+(b-a)*p;
export const ramp = (t: number, start: number, duration: number) => smooth((t-start)/duration);
export const kick = (t: number, start: number, duration=0.34) => {
  const x = unit((t-start)/duration);
  return Math.sin(Math.PI*x)*(1-x);
};

type Palette = {ink:string; accent:string; base:string; line:string};
type Point = [number, number, number];
const points: Point[] = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
const faces = [[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];

export function WireCube({x,y,scale,angle,split=0,color}:{
  x:number;y:number;scale:number;angle:number;split?:number;color:string;
}) {
  const a=angle, b=-0.41+Math.sin(angle*0.7)*0.22;
  const projected=points.map(([x,y,z]):Point=>{
    const xx=x*Math.cos(a)+z*Math.sin(a);
    const zz=-x*Math.sin(a)+z*Math.cos(a);
    const yy=y*Math.cos(b)-zz*Math.sin(b);
    const depth=y*Math.sin(b)+zz*Math.cos(b);
    return [xx*4/(5-depth), yy*4/(5-depth), depth];
  });
  const visible=faces.map((indices,i)=>{
    const corners=indices.map(k=>projected[k]);
    const depth=corners.reduce((sum,point)=>sum+point[2],0)/4;
    const dx=corners.reduce((sum,point)=>sum+point[0],0)/4;
    const dy=corners.reduce((sum,point)=>sum+point[1],0)/4;
    return {i,depth,poly:corners.map(([a,b])=>
      `${(a+split*dx*0.64)*scale},${(b+split*dy*0.64)*scale}`).join(' ')};
  }).sort((one,two)=>one.depth-two.depth);
  return <g transform={`translate(${x} ${y})`}>
    {visible.map(({i,depth,poly})=><polygon key={i} points={poly} fill={color}
      fillOpacity={unit(0.10+(depth+1.1)*0.25)} stroke={color} strokeOpacity={0.52+0.33*unit(depth+0.4)}
      strokeWidth={2.3} strokeLinejoin="round"/>)}
  </g>;
}

export function Arc({color, p, t}: {color:string;p:number;t:number}) {
  return <svg width="630" height="310" viewBox="0 0 630 310" aria-hidden>
    <g transform={`rotate(${-9+t*8} 315 155)`} fill="none" stroke={color}>
      <ellipse cx="315" cy="155" rx="300" ry="109" strokeWidth="1.3" opacity=".25"/>
      <ellipse cx="315" cy="155" rx="284" ry="136" strokeWidth="2.5" opacity=".55"
        pathLength="100" strokeDasharray="15 85" strokeDashoffset={-p*85}/>
      <ellipse cx="315" cy="155" rx="253" ry="95" strokeWidth="1" opacity=".3"
        strokeDasharray="3 9" strokeDashoffset={-p*120}/>
    </g>
  </svg>;
}

export function CodeToTimeline({t,p,conversion,ink,accent}:{
  t:number;p:number;conversion:number;ink:string;accent:string;
}) {
  const play=30+504*ramp(p,0.28,0.72);
  return <svg width="584" height="330" viewBox="0 0 584 330" aria-hidden>
    <path d="M48 86Q292 -35 536 86M48 262Q292 379 536 262" stroke={accent} opacity=".22" fill="none"/>
    <g opacity={0.24+conversion*0.73}>
      <rect x="24" y="45" width="536" height="223" rx="18" fill={accent} fillOpacity=".09"
        stroke={accent} strokeOpacity=".47" strokeWidth="1.6"/>
      <path d="M26 82h532M26 218h532" stroke={accent} strokeOpacity=".33"/>
      <path d="M37 102v102m16-102v102" stroke={accent} strokeOpacity=".25"/>
      {Array.from({length:26},(_,i)=><path key={i} d={`M${35+i*20} 64v${i%4===0?12:5}`} stroke={ink} opacity=".42"/>)}
    </g>
    {Array.from({length:11},(_,i)=>{
      const channel=i%3, column=Math.floor(i/3);
      const phase=ramp(conversion,i*0.027,0.61);
      const fromX=84+(i%2)*36;
      const fromY=36+i*23;
      const toX=68+column*117+(channel===1?9:0);
      const toY=102+channel*39;
      const width=(63+(i*47)%236)*(1-phase)+(103-column*4)*phase;
      const visible=ramp(t,i*0.041,0.19);
      return <g key={i} transform={`translate(${mix(fromX,toX,phase)} ${mix(fromY,toY,phase)})`}
        opacity={visible*(i%4===0?0.91:0.76)}>
        <rect width={width*visible} height={mix(6,26,phase)} rx={mix(2,6,phase)} fill={i%4===0?ink:accent}
          fillOpacity={mix(0.80,0.33+(i%3)*0.19,phase)}/>
        <path d={`M7 ${11+phase*2}h${Math.max(3,width*0.64)}`} stroke={ink} strokeWidth="1.2" opacity={phase*0.77}/>
      </g>;
    })}
    <g opacity={conversion}>
      <path d={`M${play} 69v192`} stroke="#e8fbff" strokeWidth="2.4"/>
      <path d={`M${play-8} 61h16l-8 14Z`} fill="#e8fbff"/>
      <circle cx={play} cy="262" r={4+3*kick(t,1.23)} fill={accent}/>
    </g>
    <g opacity={(1-conversion)*ramp(t,0,0.20)} stroke={accent} strokeWidth="2.4" fill="none" strokeLinecap="round">
      <path d="m66 51-22 23 22 23m423-46 22 23-22 23"/>
      <path d="M51 115v118m453-118v118" strokeDasharray="4 9" opacity=".32"/>
    </g>
  </svg>;
}

export function ActionFigure({kind,p,t,palette}:{kind:string;p:number;t:number;palette:Palette}) {
  const {accent,ink}=palette;
  const tick=0.5+0.5*Math.sin(p*6.28);
  const transparent={fill:'none',stroke:accent,strokeWidth:3.2};
  return <svg width="604" height="405" viewBox="0 0 604 405" aria-hidden>
    <ellipse cx="302" cy="202" rx="267" ry="166" fill="none" stroke={accent} opacity=".16"/>
    <path d={`M32 202h540m-270-167v334`} stroke={accent} strokeWidth="1" strokeDasharray="5 11" opacity=".24"/>
    {kind==='cut' && <>
      {[-1,1].map((side,i)=>{
        const part=side*(2+102*ramp(p,0.29,0.65));
        return <g key={side} transform={`translate(${part} ${side*25*ramp(p,0.4,0.6)}) rotate(${side*12*ramp(p,0.44,0.45)} 302 200)`}>
          <rect x={i?306:119} y="142" width="179" height="130" rx="12" {...transparent} fill={accent} fillOpacity=".12"/>
          {Array.from({length:6},(_,j)=><rect key={j} x={(i?314:127)+j*27} y="242" width="13" height="13" rx="3" fill={accent}/>)}
          <path d={i?'M364 177l54 30-54 30Z':'M155 185h85m-85 21h57'} stroke={ink} fill="none" strokeWidth="6" strokeLinecap="round"/>
        </g>;
      })}
      <path d={`M302 ${72+187*ramp(p,0.06,0.52)}v110`} stroke={ink} strokeWidth={5+5*kick(p,0.28,0.5)} opacity={1-ramp(p,0.66,0.34)}/>
      <circle cx="302" cy="204" r={15+115*ramp(p,0.32,0.68)} fill="none" stroke={accent} strokeWidth="3" opacity={1-ramp(p,0.37,0.63)}/>
    </>}
    {kind==='motion' && <>
      <path d="M78 314C206 350 267 66 525 100" {...transparent} strokeDasharray="5 12" opacity=".58"/>
      {Array.from({length:6},(_,i)=>{
        const s=unit(p*1.12-i*0.08);
        const q=1-s;
        const x=q*q*q*78+3*q*q*s*206+3*q*s*s*267+s*s*s*525;
        const y=q*q*q*314+3*q*q*s*350+3*q*s*s*66+s*s*s*100;
        return <rect key={i} x={x-21} y={y-21} width="42" height="42" rx="12"
          fill={i===0?ink:accent} opacity={(1-i*0.13)*unit(p*13-i*0.65)}
          transform={`rotate(${-105*s} ${x} ${y})`}/>;
      })}
      <path d="M510 79l29 21-33 17" {...transparent}/>
    </>}
    {kind==='caption' && <g transform={`translate(0 ${12*Math.sin(p*6.28)})`}>
      <path d="M109 91h386v194H287l-52 45v-45H109Z" {...transparent} fill={accent} fillOpacity=".12" strokeLinejoin="round"/>
      {[0,1,2].map((i)=><rect key={i} x={149+i*17} y={137+i*43} height="16" rx="8"
        width={(273-i*27)*ramp(p,i*0.16,0.33)} fill={i===1?accent:ink}/>)}
      <path d={`M${164+290*ramp(p,0.16,0.83)} 122v132`} stroke={accent} strokeWidth="4" opacity=".84"/>
    </g>}
    {kind==='sound' && <>
      {Array.from({length:3},(_,i)=><circle key={i} cx="302" cy="202" r={64+i*31+47*p} fill="none" stroke={accent}
        strokeWidth={i===0?2:1.2} opacity={(0.48-i*0.10)*(0.8-0.4*p)}/>)}
      {Array.from({length:29},(_,i)=>{
        const power=Math.sin(Math.PI*i/28)**0.44;
        const h=18+power*(39+117*Math.abs(Math.sin(t*9+i*0.69))*ramp(p,0,0.24));
        return <rect key={i} x={54+i*17} y={202-h/2} width={i%6===0?11:7} height={h} rx="4"
          fill={i%6===0?ink:accent} opacity={0.42+power*0.50}/>;
      })}
    </>}
    {kind==='graphics' && <>
      <ellipse cx="302" cy="245" rx="217" ry="77" {...transparent} strokeDasharray="6 13" opacity=".38"
        transform={`rotate(${-16+17*p} 302 245)`}/>
      <WireCube x={302} y={196-18*tick} scale={66+14*tick} angle={-0.8+p*3.4} split={0.64*ramp(p,0.57,0.39)} color={accent}/>
      {Array.from({length:9},(_,i)=>{
        const phase=i*0.698+p*1.6;
        return <circle key={i} cx={302+Math.cos(phase)*(109+100*p)} cy={202+Math.sin(phase)*(49+54*p)}
          r={i%3===0?5:2.5} fill={ink} opacity={ramp(p,0.33,0.57)*0.85}/>;
      })}
    </>}
    {kind==='plan' && <>
      <path d="M140 67h257l61 61v195H140Z" {...transparent} fill={accent} fillOpacity=".12"/>
      <path d="M397 67v61h61" {...transparent}/>
      {[0,1,2,3].map((i)=><g key={i} opacity={ramp(p,i*0.14,0.24)}>
        <path d={`M196 ${147+i*42}h${(211-i*26)*ramp(p,i*0.14,0.28)}`} stroke={ink} strokeWidth="9" strokeLinecap="round"/>
        <rect x="170" y={140+i*42} width="12" height="12" rx="3" fill={accent}/>
      </g>)}
      <path d={`M130 ${321-221*p}h347`} stroke={accent} opacity=".59" strokeWidth="2.5"/>
    </>}
    {kind==='render' && <>
      <rect x="83" y="75" width="438" height="243" rx="24" {...transparent} fill={accent} fillOpacity=".12"/>
      <path d="M270 129l84 53-84 53Z" fill={ink} opacity={ramp(p,0.15,0.35)}/>
      <path d="M124 274h356" stroke={accent} strokeWidth="11" strokeLinecap="round" opacity=".21"/>
      <path d={`M124 274h${356*p}`} stroke={accent} strokeWidth="11" strokeLinecap="round"/>
      <circle cx={124+356*p} cy="274" r="9" fill={ink}/>
    </>}
    {kind==='check' && <>
      {[0,1,2].map((i)=><circle key={i} cx="302" cy="202" r={77+i*31+28*p} {...transparent}
        opacity={(0.76-i*0.21)*(1-p*0.4)} pathLength="100" strokeDasharray="63 37" strokeDashoffset={-p*106-i*21}/>)}
      <path d="m229 200 49 49 94-105" fill="none" stroke={ink} strokeWidth="18" strokeLinecap="round"
        strokeLinejoin="round" pathLength="100" strokeDasharray={`${100*ramp(p,0.06,0.57)} 100`}/>
    </>}
  </svg>;
}
