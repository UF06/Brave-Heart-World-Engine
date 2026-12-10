const TAU=2*Math.PI;
export function seeded(seed=2501){let x=seed>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
export function particles(count=1000,shape='sphere'){const random=seeded();return Array.from({length:count},(_,i)=>{const y=1-2*(i+.5)/count,a=i*Math.PI*(3-Math.sqrt(5)),r=Math.sqrt(1-y*y);let end=[r*Math.cos(a),y,r*Math.sin(a)];if(shape==='rings'&&i%3===0){const a=random()*TAU,r=1.2+random()*.65;end=[r*Math.cos(a),(random()-.5)*.035,r*Math.sin(a)];}if(shape==='stone'){const k=.76+.17*Math.sin(7*a+4*y)+.08*Math.cos(11*a-3*y);end=end.map((x,j)=>x*k*(j===1?1.2:1));}if(shape==='city'||shape==='tower'){const block=shape==='city'?i%9:4,side=i%5,u=random()-.5,v=random(),h=shape==='city'?.35+((block*7)%9)*.12:1.6;let bx=(block%3-1)*.67,bz=(Math.floor(block/3)-1)*.67;const a=.23;end=side===4?[bx+u*a,h-.55,bz+(random()-.5)*a]:[bx+(side<2?(side===0?-a/2:a/2):u*a),v*h-.55,bz+(side>=2?(side===2?-a/2:a/2):u*a)];}if(shape==='galaxy'){const arm=i%4,rad=.15+Math.sqrt(random())*1.2,ang=arm*TAU/4+rad*4+(random()-.5)*.45;end=[Math.cos(ang)*rad,(random()-.5)*.18,Math.sin(ang)*rad];}if(shape==='crystal'){const side=i%6,u=random()*2-1,v=random()*2-1;end=[u,v,side%2?1:-1];if(side>=2&&side<4)end=[end[2],u,v];else if(side>=4)end=[u,end[2],v];end=end.map(x=>x*.75);}const phi=random()*TAU,z=random()*2-1,rr=2+random()*2.3,s=Math.sqrt(1-z*z);return {start:[rr*s*Math.cos(phi),rr*z,rr*s*Math.sin(phi)],end,size:.6+random()*2.2,phase:random(),tone:random()};});}
export const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function position(p,t){const k=ease((t-p.phase*.22)/.78),a=(1-k)*1.7+p.phase*.6*(1-k),x=p.start[0]+(p.end[0]-p.start[0])*k,y=p.start[1]+(p.end[1]-p.start[1])*k,z=p.start[2]+(p.end[2]-p.start[2])*k;return [x*Math.cos(a)-z*Math.sin(a),y,x*Math.sin(a)+z*Math.cos(a)];}
export function project(p,yaw,pitch,w,h,center=.5){const [x,y,z]=p,xx=x*Math.cos(yaw)-z*Math.sin(yaw),zz=x*Math.sin(yaw)+z*Math.cos(yaw),yy=y*Math.cos(pitch)-zz*Math.sin(pitch),depth=zz*Math.cos(pitch)+y*Math.sin(pitch),perspective=4.5/Math.max(.55,4.5-depth),scale=Math.min(w,h)*.26;return {x:w*center+xx*scale*perspective,y:h*.46-yy*scale*perspective,depth,perspective};}

// Uniform surface-area sampling of the exact triangle data supplied by a scene.
// Normalize only the display scale: relative geometry and proportions are retained.
export function meshParticles(triangles,count=1000){
 const valid=[],lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];let total=0;
 for(const tri of (Array.isArray(triangles)?triangles:[]).slice(0,60000)){
  const p=tri.p||tri;if(!Array.isArray(p)||p.length!==3||!p.every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)))continue;
  const [a,b,c]=p,u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);const area=.5*Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]);if(!Number.isFinite(area)||area<=1e-15)continue;
  total+=area;valid.push({p,limit:total});for(const q of p)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],q[i]);hi[i]=Math.max(hi[i],q[i]);}
 }
 if(!valid.length||!Number.isFinite(total))return null;const center=lo.map((v,i)=>(v+hi[i])/2),scale=2/Math.max(...hi.map((v,i)=>v-lo[i]));if(!Number.isFinite(scale))return null;
 const random=seeded(2601),list=particles(count,'sphere');return list.map((p,i)=>{const pick=(i+random())/list.length*total;let a=0,b=valid.length-1;while(a<b){const m=(a+b)>>1;if(valid[m].limit<pick)a=m+1;else b=m;}const [x,y,z]=valid[a].p,s=Math.sqrt(random()),t=random(),weights=[1-s,s*(1-t),s*t];return {...p,end:x.map((v,j)=>(v*weights[0]+y[j]*weights[1]+z[j]*weights[2]-center[j])*scale)};});
}
export function indexedTriangles(mesh,stride=5){const {vertices,indices}=mesh;const out=[];for(let i=0;i+2<indices.length;i+=3){out.push([indices[i],indices[i+1],indices[i+2]].map(j=>Array.from(vertices.slice(j*stride,j*stride+3))));}return out;}
// Saturn's ring overlay is an illustrative annulus, not measured ring particles.
export function ringTriangles(inner=1.5,outer=1.66,segments=96){const out=[];for(let i=0;i<segments;i++){const a=i*TAU/segments,b=(i+1)*TAU/segments,p=(r,t)=>[r*Math.cos(t),0,r*Math.sin(t)];out.push([p(inner,a),p(outer,a),p(outer,b)],[p(inner,a),p(outer,b),p(inner,b)]);}return out;}
