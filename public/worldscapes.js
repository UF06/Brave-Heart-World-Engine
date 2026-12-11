// Perspective-projected 3D data geometry. Coordinates are visual encodings, never physical locations.
export function drawWorldscape({ctx,world,W,H,cent,t,reduced,countries,row,selected,compare,globalData,year,hit,zoom,yaw,pitch,fmt}){
 const {x,y,r}=cent, a=['#80ceff','#b6a4ff','#c5dfff','#b3e7ff','#ff9a88','#8cc9ff'][world];
 const angle=yaw*.65, tilt=.50+Math.max(-.28,Math.min(.28,pitch*.25)), ca=Math.cos(angle),sa=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt);
 const project=([u,v,w])=>{const rx=u*ca-w*sa,rz=u*sa+w*ca,ry=v*ct-rz*st,depth=v*st+rz*ct,k=3.7/(3.7-depth);return {x:x+rx*r*k,y:y-ry*r*k,d:depth,k};};
 const text=(s,xx,yy,size=11,color='#a0b2c2')=>{ctx.fillStyle=color;ctx.font=`${size}px system-ui`;ctx.textAlign='center';ctx.fillText(s,xx,yy);};
 const line=(p,q,color,width=1)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();};
 const dot=(p,rr,color,stroke)=>{ctx.beginPath();ctx.arc(p.x,p.y,rr,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}};
 const value=c=>globalData?.values.get(c.code)?.value??(!globalData&&world===2?row(c.code)?.[3]:!globalData&&world===3?row(c.code)?.[2]:null);
 const records=countries.filter(c=>c.code&&Number.isFinite(value(c))).sort((a,b)=>value(b)-value(a));const max=Math.max(1,...records.map(value));const active=c=>c.code===selected||c.code===compare;
 ctx.save();
 if(world===2){
  const n=9, step=.165, data=records.slice(0,81);if(!data.some(c=>c.code===selected)){const c=records.find(c=>c.code===selected);if(c)data[data.length-1]=c;}
  const base=-.38;for(let i=0;i<=n;i++){const q=(i-n/2)*step,s=n*step/2;line(project([q,base,-s]),project([q,base,s]),'#81b4ff33');line(project([-s,base,q]),project([s,base,q]),'#81b4ff33');}
  const faces=[],tops=[];for(const [i,c] of data.entries()){const u=(i%n-4)*step,w=(Math.floor(i/n)-4)*step,h=.06+Math.sqrt(Math.max(0,value(c))/max)*1.02,s=step*.34;const pts=[[u-s,base,w-s],[u+s,base,w-s],[u+s,base,w+s],[u-s,base,w+s],[u-s,base+h,w-s],[u+s,base+h,w-s],[u+s,base+h,w+s],[u-s,base+h,w+s]].map(project);const colors=active(c)?['#477ab4','#8abaff','#a6d4ff','#6597c8','#ffffff']:['#102d4b','#215784','#3d7ab2','#234b76','#75abd9'];for(const [j,idx] of [[0,[0,1,5,4]],[1,[1,2,6,5]],[2,[2,3,7,6]],[3,[3,0,4,7]],[4,[4,5,6,7]]]){const v=idx.map(k=>pts[k]);faces.push({v,fill:colors[j],d:v.reduce((a,p)=>a+p.d,0)/4});}tops.push({c,p:project([u,base+h,w])});}
  faces.sort((a,b)=>a.d-b.d).forEach(({v,fill})=>{ctx.beginPath();v.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle='#aad5ff27';ctx.stroke();});tops.forEach(({c,p})=>{hit.push({x:p.x,y:p.y,c});if(active(c)){dot(p,4,'#fff');text(c.name,p.x,p.y-14,11,'#fff');}});
  text('ECONOMIC METROPOLIS',x,y-r*.99,13,a);text(globalData?'WORLD BANK / PUBLISHED VALUES':'GAPMINDER / GDP PER CAPITA / '+year,x,y+r*.82,10);text('Rotatable 3D columns · square-root value scale',x,y+r*.91,10);
 }else if(world===3){
  const groups=[...new Set(records.map(c=>c.continent))],root=project([0,-.62,0]),branches=[],nodes=[];line(root,project([0,.16,0]),a,3);dot(root,5,a);groups.forEach((g,i)=>{const th=i*2*Math.PI/groups.length,gx=Math.cos(th)*.36,gz=Math.sin(th)*.36,stem=[gx,.02,gz],sp=project(stem);line(root,sp,a+'88',2);nodes.push({p:sp,label:g});const list=records.filter(c=>c.continent===g);list.forEach((c,j)=>{const theta=th+(j/(Math.max(1,list.length-1))-.5)*.88,rad=.56+.28*(j%3)/2;const p=project([Math.cos(theta)*rad,.16+Math.sqrt(Math.max(0,value(c))/max)*.55,Math.sin(theta)*rad]);branches.push({p,sp,c});});});branches.sort((a,b)=>a.p.d-b.p.d).forEach(({p,sp,c})=>{line(sp,p,a+'42');dot(p,active(c)?7:2+3*Math.sqrt(Math.max(0,value(c))/max)*p.k,active(c)?'#fff':a+'b8');hit.push({x:p.x,y:p.y,c});if(active(c))text(c.name,p.x,p.y-12,11,'#fff');});nodes.forEach(({p,label})=>{dot(p,4,a);text(label,p.x,p.y-9,9,a);});text('LIVING DATA CANOPY',x,y-r*.99,13,a);text(globalData?'WORLD BANK / PUBLISHED INDICATOR':'GAPMINDER / LIFE EXPECTANCY / '+year,x,y+r*.82,10);text('3D grouping by continent · not ecological relationships',x,y+r*.91,10);
 }else if(world===5){
  for(let l=1;l<=4;l++){let prev=null;for(let j=0;j<=80;j++){const th=j/80*2*Math.PI,rr=.92*l/4,p=project([Math.cos(th)*rr,-.24,Math.sin(th)*rr]);if(prev)line(prev,p,a+'35');prev=p;}}
  const list=records.sort((a,b)=>a.name.localeCompare(b.name)),center=project([0,-.24,0]);const pts=list.map((c,i)=>{const th=2*Math.PI*i/list.length,rad=.92*Math.min(1,Math.max(0,value(c)/100));return {c,p:project([Math.cos(th)*rad,-.24,Math.sin(th)*rad])};});pts.sort((a,b)=>a.p.d-b.p.d).forEach(({c,p})=>{line(center,p,a+'28');dot(p,active(c)?6:2.5*p.k,active(c)?'#fff':a+'c0');hit.push({x:p.x,y:p.y,c});if(active(c))text(c.name,p.x,p.y-11,11,'#fff');});if(!list.length){text('AWAITING PUBLISHED DATA',x,y-15,14,a);text('Load worldwide layer to populate this spectrum.',x,y+9,11);}
  text('CONNECTIVITY SPECTRUM',x,y-r*.99,13,a);text('Radius = published percentage · no routes inferred',x,y+r*.82,10);if(list.length)text('0% at center / 100% at rim',x,y+r*.91,10);
 }
 ctx.restore();
}
