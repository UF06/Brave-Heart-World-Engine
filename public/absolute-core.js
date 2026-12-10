// V23 environmental styles and camera paths. All architecture and light volumes are illustrative.
import {builder} from './spatial-core.js';
import {cameraJourney} from './architect-core.js';
export const environments={
 finance:{name:'Exchange vault',tone:[.12,.32,1],density:.38,shape:'orbit',roughness:.28},
 education:{name:'Archive colonnade',tone:[.23,.46,.9],density:.24,shape:'arcade',roughness:.66},
 innovation:{name:'Discovery chamber',tone:[.12,.46,1],density:.49,shape:'constellation',roughness:.35},
 sports:{name:'Achievement arena',tone:[.2,.35,.85],density:.24,shape:'arena',roughness:.46},
 history:{name:'Chronicle passage',tone:[.25,.38,.79],density:.32,shape:'corridor',roughness:.72},
 culture:{name:'Heritage atrium',tone:[.35,.45,.8],density:.27,shape:'gallery',roughness:.76},
 tourism:{name:'Discovery islands',tone:[.18,.46,.95],density:.38,shape:'islands',roughness:.58},
 infrastructure:{name:'Network sphere',tone:[.08,.36,.98],density:.34,shape:'network',roughness:.3},
 agriculture:{name:'Terrace basin',tone:[.24,.42,.82],density:.28,shape:'terrace',roughness:.83},
 healthcare:{name:'Research lattice',tone:[.3,.55,1],density:.22,shape:'lattice',roughness:.49},
 resources:{name:'Resource strata',tone:[.14,.38,.92],density:.41,shape:'strata',roughness:.8},
 rank:{name:'Meridian skyline',tone:[.1,.36,1],density:.34,shape:'skyline',roughness:.32},
 people:{name:'Hall of records',tone:[.27,.43,.93],density:.26,shape:'hall',roughness:.63},
 weather:{name:'Atmospheric laboratory',tone:[.37,.58,1],density:.42,shape:'atmosphere',roughness:.42},
 profile:{name:'National intelligence vault',tone:[.12,.35,.88],density:.29,shape:'vault',roughness:.5}
};
const palette=['#08152d','#183c80','#3477d8'];
export function environmentGeometry(domain,scene){const e=environments[domain],b=builder();if(!e)return scene;const [dark,mid,light]=palette;
 // Decorative architecture is deliberately disconnected from numerical data and never creates selectable records.
 const col=(x,z,h=.55)=>{b.box(x,-.78,z,.055,h,.055,mid);b.box(x,-.79,z,.14,.045,.14,dark);b.box(x,-.78+h,z,.10,.025,.10,light);};
 switch(e.shape){
 case 'orbit': for(let i=0;i<3;i++)b.ring(1.13+i*.15,-.3+i*.18,i===1?light:mid);break;
 case 'arcade': for(let i=0;i<6;i++){const z=-.95+i*.38;col(-1.18,z,.69);col(1.18,z,.69);b.box(0,-.075,z,2.42,.04,.045,dark);}break;
 case 'constellation': for(let i=0;i<12;i++){const a=i*Math.PI/6;b.gem(1.25*Math.cos(a),.46*Math.sin(3*a),1.25*Math.sin(a),.026,mid,.25);}break;
 case 'arena': for(let i=0;i<4;i++)b.ring(1.12+i*.09,-.73+i*.055,mid);break;
 case 'corridor': for(let i=0;i<5;i++){const z=-1+i*.5;col(-1.18,z,1.02);col(1.18,z,1.02);b.box(0,.24,z,2.4,.035,.06,mid);}break;
 case 'gallery': for(const x of [-1.18,1.18])for(let i=0;i<4;i++){const z=-.85+i*.55;col(x,z,.85);}break;
 case 'islands': for(const x of [-1.06,1.06])for(const z of [-.75,.75]){b.box(x,-.79,z,.22,.07,.29,dark);b.gem(x,-.63,z,.065,mid,.12);}break;
 case 'network': for(let i=0;i<3;i++)b.ring(1.12+i*.1,-.64+i*.045,mid);break;
 case 'terrace': for(let i=0;i<4;i++){const z=-1+i*.66;b.box(0,-.85+i*.04,z,2.4,.035,.2,dark);b.line([-1.2,-.79+i*.04,z],[1.2,-.79+i*.04,z],mid);}break;
 case 'lattice': for(let i=0;i<5;i++){const x=-1.1+i*.55;b.line([x,-.62,-1.05],[x,.36,-1.05],mid);b.line([x,.36,-1.05],[x,.36,1.05],mid);}break;
 case 'strata': for(let i=0;i<5;i++)b.ring(1.14,-.86+i*.07,i%2?mid:dark);break;
 case 'skyline': for(const x of [-1.17,1.17]){b.box(x,-.77,0,.05,.06,2.04,mid);for(const z of [-.98,.98])col(x,z,.25);}break;
 case 'hall': for(let i=0;i<8;i++){const a=i*Math.PI/4;col(1.23*Math.cos(a),1.23*Math.sin(a),.85);}break;
 case 'atmosphere': for(let i=0;i<3;i++){b.ring(1.1+i*.11,.36+i*.12,mid);}break;
 case 'vault': for(const x of [-1.12,1.12])for(const z of [-.9,.9])col(x,z,.85);break;
 }
 return {...scene,triangles:[...scene.triangles,...b.triangles],lines:[...scene.lines,...b.lines]};}
export function cinematicPath(from,to,t){t=Math.max(0,Math.min(1,t)); // single continuous path, gentle dolly-out before approach
 const c=cameraJourney(from,to,t),s=Math.sin(Math.PI*t)**2;
 c.zoom*=1-.17*s; c.pitch+=.08*s;return c;
}
export function renderScale(w,h,quality='auto'){return Math.min(1,Math.max(.3,Math.sqrt((quality==='high'?450000:quality==='low'?100000:230000)/Math.max(1,w*h))));}
export function surfaceMaterial(normal,em=0,depth=0,roughness=.5){const key=Math.abs(normal[0]*.36+normal[1]*.84+normal[2]*.4),rim=Math.abs(normal[0]*.84-normal[2]*.54),spec=Math.pow(key,8+20*(1-roughness))*(1-roughness)*.24;return Math.min(1.25,Math.max(.15,(.24+.65*key+.2*rim+spec+em*.22)*Math.max(.65,Math.min(1.07,1+depth*.12))));}
export function pulseOpacity(time,index=0){return .3+.5*(.5+.5*Math.sin(time*.0018-index*.45));}
