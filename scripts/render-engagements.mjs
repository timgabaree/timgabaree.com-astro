// Original architectural illustrations for the leadership pages.
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
import {mkdir} from 'node:fs/promises';
import roles from '../src/data/engagements.json' with {type:'json'};
const output = new URL('../public/media/engagements/',import.meta.url);
await mkdir(output,{recursive:true});
const palettes=[
 ['#172e55','#436593','#b0c8e6','#ffe7bc'],
 ['#123847','#357379','#a3cbc3','#ffdfaa'],
 ['#2b3156','#696ea0','#c4c8e1','#ffcd9e']
];
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
for(const [i,role] of roles.entries()){
 const [ink,mid,light,sun]=palettes[i%3];
 const tower=(x,y,w,h,style)=>{
  const left=x-w*.55,right=x+w*.45;
  const d=w*.21,rows=Math.ceil(h/22);
  return `<g>
  <path fill="${ink}" d="M${x} ${y}l${w*.45} ${d}v${h}H${x}Z"/>
  <path fill="${mid}" d="M${x} ${y}l${-w*.55} ${d}v${h}H${x}Z"/>
  <g stroke="${light}" stroke-width="3" opacity=".8">${style===0?repeat(10,k=>`<path d="M${x-w*.055*k} ${y+d*k/10}v${h}"/>`):repeat(rows,k=>`<path d="M${left} ${y+d+12+k*22}l${w*.55} ${-d}l${w*.45} ${d}"/>`)}</g>
  <path stroke="${sun}" stroke-width="4" d="M${x} ${y}V800"/>
  ${style===2?`<path d="M${right-16} ${y+d+10}v700" stroke="${mid}" stroke-width="10"/>`:''}</g>`;
 };
 const buildings=[
 [[145,320,290],[335,93,300],[570,277,250],[1060,390,350]],
 [[70,320,330],[675,246,320],[944,64,290],[1140,188,270]],
 [[80,200,230],[340,85,300],[875,330,350],[1130,190,270]],
 [[170,270,400],[519,143,330],[980,345,550]],
 [[80,110,330],[345,235,280],[990,265,490]],
 [[190,345,340],[510,220,360],[830,70,295],[1100,225,320]],
 [[159,140,300],[335,290,300],[1045,175,350]],
 [[90,245,350],[707,156,340],[967,255,280],[1120,101,200]],
 [[170,220,340],[420,108,230],[800,305,330],[1120,198,365]]
 ][i];
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="720" viewBox="0 0 1200 720">
 <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${light}"/><stop offset="1" stop-color="#f7f4ed"/></linearGradient></defs>
 <rect width="1200" height="720" fill="url(#sky)"/>
 <circle cx="${[856,348,688,831,667,308,687,380,720][i]}" cy="213" r="115" fill="${sun}"/>
 <g fill="${mid}" opacity=".26">${repeat(28,k=>`<rect x="${k*46}" y="${365+105*Math.sin(k*13+i)}" width="51" height="490"/>`)}</g>
 ${buildings.map(([x,y,w],k)=>tower(x,y,w,750-y,(i+k)%3)).join('')}
 <g transform="${i%2?'translate(1200 0) scale(-1 1)':''}">
 <path d="M-50 480L1250 638V740H-50Z" fill="${ink}"/>
 <path d="M-50 480L1250 638" stroke="${sun}" stroke-width="9"/>
 <path d="M-50 512L1250 646M-50 546L1250 654M-50 593L1250 662M-50 664L1250 679" fill="none" stroke="${mid}" stroke-width="5"/>
 </g></svg>`;
 await sharp(Buffer.from(svg)).webp({quality:90}).toFile(fileURLToPath(new URL(role.slug+'-1200x720.webp',output)));
}
