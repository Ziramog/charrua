// Modelos ilustrativos en coordenadas relativas. No usar como planos de fabricación.
const pi=Math.PI, tau=2*pi, sin=Math.sin, cos=Math.cos, clamp=(a,l,h)=>Math.max(l,Math.min(h,a));
const red=1, steel=2, silver=3, iron=4, black=5, gold=6, dark=7, edge=8;
const paint=[
  [61,149,6,.39,.52], [176,20,24,.27,.4], [87,94,99,.37,.35], [161,169,171,.76,.39],
  [37,38,37,.24,.19],[18,19,18,.23,.30], [203,166,84,.68,.46], [48,54,57,.42,.3],[118,122,123,.47,.24],[38,111,4,.26,.38]
]
const materials=[];
function matcap(id){
  if(materials[id])return materials[id];
  const out=materials[id]=new Uint32Array(256*256),p=paint[id];
  const strip=(d,r)=>Math.exp(-d*d/r);
  for(let j=0;j<256;j++)for(let i=0;i<256;i++){
    let x=i/127.5-1,y=j/127.5-1,r=Math.hypot(x,y);
    if(r>1){x/=r;y/=r;}
    const z=Math.sqrt(Math.max(0,1-x*x-y*y)),rx=2*x*z,ry=2*y*z,rz=2*z*z-1;
    const key=Math.max(0,-.53*x+.79*y+.31*z),fill=Math.max(0,.89*x+.26*y+.36*z);
    const edgeLight=Math.pow(1-z,3);
    let light=.76+.23*y+.34*key+.21*fill+.07*z+.055*rx;
    let refl=.07*ry+.07*rz+.3*strip(ry-.68,.12)+.6*strip(ry+.72,.03)*(.48-.32*rx);
    refl+=(.26+.34*rx)*strip(ry-.88,.012)+.67*strip(ry-.41,.0007)*(.5+rx*.4);
    refl+=.65*strip(rx+.91,.012)*(.62+.3*ry)+.43*strip(rx-.94,.004)*(.7-.3*ry);
    refl+=1.08*edgeLight+.51*strip(rz+.53,.012)*(.7+.37*ry);
    const spec=1.28*strip(rx+.48,.14)*strip(ry-.77,.0018)*Math.max(0,rz*2)+
      1.15*strip(rx-.80,.001)*strip(ry-.32,.26)*Math.max(0,rz*2)+
      1.25*strip(rx+.77,.002)*strip(ry-.26,.40)*Math.max(0,rz*2)+.49*strip(ry-.93,.00075);
    if([silver,gold,edge,dark].includes(id)){light-=.19+.15*rx;}
    const lum=108*p[3]*refl+158*p[4]*spec;
    let a=clamp(p[0]*light+lum*.97,0,255)|0,b=clamp(p[1]*light+lum,0,255)|0,c=clamp(p[2]*light+lum*(1.03+.055*y),0,255)|0;
    out[j*256+i]=(255<<24)|(c<<16)|(b<<8)|a
  } return out
}
function mesh(){
  const v=[],f=[];
  function add(x,y,z,nx,ny,nz,oc=1){
    const l=1/(Math.hypot(nx,ny,nz)||1);v.push(x,y,z,nx*l,ny*l,nz*l,oc);return v.length/7-1
  }
  // Orientation is determined by the external normal. The renderer supports double-sided sheets.
  function tri(a,b,c,m){f.push(a,b,c,m)}
  function quad(a,b,c,d,m){tri(a,b,c,m);tri(a,c,d,m)}
  function turn(mat,path,n=64,x=0,y=0,phi=0){
    let last;
    for(let i=1;i<path.length;i++){
      const [r,z,ao=1]=path[i-1],[R,Z,ao2=1]=path[i],dz=Z-z,dr=R-r;
      const mt=path[i-1][3]??mat;
      if(!dz&&!dr) continue;
      for(let j=0;j<=n;j++){
        const a=tau*j/n+phi,u=cos(a),w=sin(a),normalAngle=n<12?a-(j===n?1:-1)*pi/n:a;
        if(n<12&&j===n)break;
        const s=cos(normalAngle),t=sin(normalAngle);
        const p=add(x+r*u,y+r*w,z,dz*s,dz*t,-dr,ao),q=add(x+R*u,y+R*w,Z,dz*s,dz*t,-dr,ao2);
        if(n>=12){
          if(j)quad(last[0],p,q,last[1],mt);last=[p,q];
        }else{
          const U=cos(a+tau/n),W=sin(a+tau/n);
          quad(p,add(x+r*U,y+r*W,z,dz*s,dz*t,-dr,ao),add(x+R*U,y+R*W,Z,dz*s,dz*t,-dr,ao2),q,mt)
        }
      }
    }
  }
  function cyl(m,r,z,h,b=.005,x=0,y=0,n=64,shade=1){
    b=Math.min(r*.4,b,h*.45);
    turn(m,[[0,z,shade],[r-b,z,shade],[r,z+b,shade],[r,z+h-b,shade],[r-b,z+h,shade],[0,z+h,shade]],n,x,y)
  }
  function bolt(x,y,z,r,m=silver,side=1,angle=0){
    let s=side;
    function disk(mt,rad,t,h,bev,n,shade){
      cyl(mt,rad,z+s*t-(s<0?h:0),h,bev,x,y,n,shade)
    }
    disk(black,r*1.33,-r*.04,r*.09,.001,20,.65);
    disk(m,r*1.21,r*.03,r*.19,r*.047,22,.88);
    const first=r*.2,ht=r*.67;
    const prof=[[0,0],[.86,0],[1,.085],[1,.55],[.85,ht/r],[0,ht/r]].map(([rad,zz])=>[rad*r,z+s*(first+zz*r)])
    turn(m,s>0?prof:prof.reverse(),6,x,y,angle)
  }
  function bolts(n,r,z,s,m,side=1,offset=.4){
    for(let k=0;k<n;k++){const a=tau*k/n+offset;bolt(r*cos(a),r*sin(a),z,s,m,side,a)}
  }
  function box(m,x,y,z,w,h,d,ang=0,bevel=.012,dim=1){
    // Rounded cross section, both ends sealed.
    let points=[],c=cos(ang),s=sin(ang);
    const b=Math.min(bevel,w/2,h/2);
    for(let k=0;k<4;k++){
      const sx=[1,-1,-1,1][k],sy=[1,1,-1,-1][k];
      for(let l=0;l<=3;l++){
        let a=(k+l/3)*pi/2,u=cos(a),v=sin(a),dx=(w/2-b)*sx+u*b,dy=(h/2-b)*sy+v*b;
        points.push([x+dx*c-dy*s,y+dx*s+dy*c,u*c-v*s,u*s+v*c]);
      }
    }
    let ca=add(x,y,z-d/2,0,0,-1,dim),cb=add(x,y,z+d/2,0,0,1,dim);
    const sides=points.map(([X,Y,n,m])=>[add(X,Y,z-d/2,n,m,0,dim),add(X,Y,z+d/2,n,m,0,dim),add(X,Y,z-d/2,0,0,-1,dim),add(X,Y,z+d/2,0,0,1,dim)]);
    sides.forEach((q,i)=>{const r=sides[(i+1)%sides.length];quad(q[0],r[0],r[1],q[1],m);tri(ca,r[2],q[2],m);tri(cb,q[3],r[3],m)})
  }
  // Coordenadas relativas. El plano XY coincide con la cara del disco.
  function transform(start, fn){
    for(let i=start;i<v.length;i+=7) for (let j=0;j<=3;j+=3){
      const p=fn(v[i+j],v[i+j+1],v[i+j+2],j===0);
      v[i+j]=p[0];v[i+j+1]=p[1];v[i+j+2]=p[2]
    }
  }
  function at(x,y,z,fn,axis=0){
    const start=v.length;fn();transform(start,(a,b,c,t)=>{
      const [u,w,h]=axis===1?[c,b,-a]:axis===2?[a,c,-b]:[a,b,c];
      return t?[x+u,y+w,z+h]:[u,w,h]
    })
  }
  // Corte de chapa a partir de un perfil real, con radios pequeños en los pliegues.
  function profile(points,z1,z2,mat,round=0){
    const xy=[];
    points.forEach(([x,y],i)=>{
      if(!round){xy.push([x,y]);return}
      function before(k){const [a,b]=points[(i+k+points.length)%points.length],q=Math.min(.45,round/Math.hypot(a-x,b-y));return [x+(a-x)*q,y+(b-y)*q]}
      const [x0,y0]=before(-1), [x1,y1]=before(1);
      for(let j=0;j<=3;j++){let t=j/3,h=1-t;xy.push([x0*h*h+2*x*t*h+x1*t*t,y0*h*h+2*y*t*h+y1*t*t])}
    })
    let area=0;xy.forEach(([x,y],i)=>{const [X,Y]=xy[(i+1)%xy.length];area+=x*Y-X*y});
    if(area<0)xy.reverse();
    const front=[],back=[];
    xy.forEach(([x,y],i)=>{
      const [X,Y]=xy[(i+1)%xy.length],nx=Y-y,ny=x-X;
      front.push(add(x,y,z2,0,0,1));back.push(add(x,y,z1,0,0,-1));
      quad(add(x,y,z1,nx,ny,0),add(X,Y,z1,nx,ny,0),add(X,Y,z2,nx,ny,0),add(x,y,z2,nx,ny,0),mat)
    });
    const idx=xy.map((_,i)=>i);
    const cross=(a,b,c)=>(xy[b][0]-xy[a][0])*(xy[c][1]-xy[a][1])-(xy[b][1]-xy[a][1])*(xy[c][0]-xy[a][0]);
    while(idx.length>=3){
      let found=false;
      for(let i=0,L=idx.length;i<L;i++){
        const a=idx[(i+L-1)%L],b=idx[i],c=idx[(i+1)%L];
        if(cross(a,b,c)<.000001||idx.some(p=>p!==a&&p!==b&&p!==c&&cross(a,b,p)>=0&&cross(b,c,p)>=0&&cross(c,a,p)>=0))continue;
        tri(front[a],front[b],front[c],mat);tri(back[c],back[b],back[a],mat);idx.splice(i,1);found=true;break
      }
      if(!found)break
    }
  }
  function disc(){
    const n=15;
    turn(red,[[9,-2.4],[108.5,-2.4],[109,-1.8],[109,1.8],[108.5,2.4],[52,2.4,1],[34,2.4,.95],[9,2.4,.92],[9,-2.4]],180);
    const hook=[[103,14],[119,6],[122,2],[122,-12],[131,-17],[132,-23],[127,-25],[115,-19],[113,-16],[113,-5],[104,-2]];
    for(let i=0;i<n;i++){
      let t=-tau*i/n-.039, u=cos(t), w=sin(t);
      profile(hook.map(([x,y])=>[x*u-y*w,x*w+y*u]),-2.42,2.42,red,2.35)
    }
    // Seis fijaciones en la misma circunferencia que la brida.
    for(let i=0;i<6;i++)cyl(black,2.7,-2.44,4.88,.2,23*cos(tau*i/6+.03),23*sin(tau*i/6+.03),16,.78)
  }
  function hub(){
    cyl(black,29.8,2.42,5.7,.82);
    cyl(iron,28.6,8,2,.36);
    turn(steel,[[0,9],[17,9,.68],[17,12],[15.3,13],[15,21],[14,23],[0,23]],52);
    cyl(edge,14.8,21,4,1.1);cyl(dark,11.5,24,21,.75);cyl(iron,10.9,44,1.6,.6);
    cyl(black,28.8,-9,6.6,.8);
    cyl(steel,15.4,-11,2,.45);cyl(black,12,-17,6,1.1)
    for(let side of [-1,1])bolts(6,23,side===1?10:-9,4.45,side===1?gold:steel,side,.03);
  }
  function arm(){
    profile([[-102,109],[-90,119],[-76,117],[11,25],[-2,8],[-20,11],[-104,93]],18,33,iron,4);
    profile([[-46,37],[-19,58],[0,57],[36,33],[34,21],[28,16],[2,36],[-9,36],[-32,18]],14,46,dark,3);
    profile([[-34,26],[-29,0],[-17,-8],[-7,-3],[6,10],[22,26],[-4,44]],23,34,iron,2.4)
    turn(steel,[[12,25],[16,25],[17,26],[17,33],[16,35],[12,35],[12,25]],52)
    cyl(black,12.2,35,8.1,.6);cyl(dark,10.8,43,3,.7)
    bolt(-10,55,27,5.8,silver);bolt(7,47,30,4.8,gold)
    at(-91,103,0,()=>{cyl(dark,13,-2,46,1);cyl(silver,5,-12,66,.6)})
    at(-22,29,36,()=>{cyl(steel,4,-7,20,.7);bolt(0,0,12,4,gold)})
  }
  function spring(){
    const n=366,M=10;let prev;
    for(let i=0;i<=n;i++){
      const p=i/n,a=p*tau*14.5,ix=cos(a),iy=sin(a),row=[];
      for(let j=0;j<M;j++){
        const b=tau*j/M,u=cos(b),w=sin(b),l=9.1+u*2.38;
        row.push(add(l*ix,l*iy,4.8*w/2+4+72*p,ix*u+iy*w*.082,iy*u-ix*w*.082,w,.72+.28*u))
      }
      if(prev)for(let j=0;j<M;j++){let k=(j+1)%M;quad(prev[j],prev[k],row[k],row[j],silver)}
      prev=row
    }
    for(let end=0;end<=1;end++){
      const z=end?82:-2;
      at(0,0,z,()=>turn(silver,[[4,-2],[7,-2],[8,-1],[8,1],[7,2],[4,2],[4,-2]],30),1)
    }

    transform(0,(x,y,z,t)=>[.717*x+.688*z-(t?77.5:0),.696*x-.88*z+(t?99:0),-y+(t?50:0)])
  }
  function mountBracket(){
    // Dos placas de montaje, caja de pivote, refuerzo y horquilla superior.
    box(dark,-71,171,18,175,9,94,.008,2);
    box(steel,-56,180,12,160,9,81,0,2);
    for(let z of [-12,42])box(steel,-56,128,z,80,78,6,0,3)
    box(iron,-112,128,14,33,77,59,0,2);
    box(black,-104,94,16,48,6,57,0,1);
    for(let y of [101,142]){
      cyl(steel,6,-21,73,1,-79,y,28);bolt(-79,y,45,8,silver);bolt(-79,y,-15,8,edge,-1);
      cyl(steel,4.9,51,9,.7,-79,y,20)
    }
    for(let z of [-16,45])cyl(black,4.5,z,1.4,.4,-33,130,24);
    at(-127,112,22,()=>{cyl(gold,4.6,-35,39,.3);cyl(gold,8,-36,6,.6,0,0,6);cyl(dark,9,-5,6,.6,0,0,6);for(let i=0;i<9;i++)cyl(silver,5,-20+i*1.52,.84,.28,0,0,18)},1)
    for(let [x,z] of [[-131,48],[-56,48],[8,45],[-131,-17],[-56,-16],[7,-16]]){
      at(x,184,z,()=>{cyl(silver,4,-25,29,.32);bolt(0,0,0,6.6,gold);bolt(0,0,-17.6,6.8,silver,-1)},2)
    }
    box(dark,-22,208,16,104,52,48,0,3);
    profile([[-110,184],[-39,230],[-30,184]],41,48,iron,2)
    box(steel,37,234,16,126,8,85,0,1.2);
    box(iron,67,241,7,153,8,96,0,2)
    box(steel,62,260,52,155,35,8,0,2.2)
    box(dark,62,260,-38,155,34,8,0,2.2)
    for(let x of [1,36]){
      at(x,246,10,()=>{cyl(edge,4.6,-35,40,.55);bolt(0,0,0,7,gold);bolt(0,0,-16,7,silver,-1)},2)
    }
  }
  return function(which){
    [disc,hub,arm,spring,mountBracket][which-1]();
    return {v:Float32Array.from(v),f:Uint32Array.from(f)}
  }
}

const views=[[.29,-.105],[.35,.1],[.58,.27],[-.48,.16],[.28,.14],[-.49,.31]];
const components=[null,...[1,2,3,4,5].map(k=>mesh()(k))];
const centers=[[0,70,0,218],[0,0,0,147],[0,0,13,47],[-33,55,22,97],[-55,65,48,58],[-8,182,8,193]]
function makeRenderer(){
  let zbuf,buf,pick,temp=new Float32Array(0),size=0;
  function render(id,N,yaw=views[id][0],pitch=views[id][1],spin=0,zoom=1){
    const [mx,my,mz,radius]=centers[id];
    if(size!==N){size=N;zbuf=new Float32Array(N*N);buf=new Uint32Array(N*N);pick=new Uint8Array(N*N)}
    zbuf.fill(-10);buf.fill(0);pick.fill(0);
    for(let part=id||1;part<=(id||5);part++){
    const {v,f}=components[part];
    if(temp.length<v.length)temp=new Float32Array(v.length);
    let a=part<=2?spin:0,c=cos(yaw),s=sin(yaw),m=cos(pitch),n=sin(pitch),u=cos(a),w=sin(a);
    let ox=c*u,oy=-c*w,oz=s,px=m*w+n*s*u,py=m*u-n*s*w,pz=-n*c,qx=n*w-m*s*u,qy=n*u+m*s*w,qz=m*c;
    const t=temp,scale=N*.48*zoom;
    for(let i=0;i<v.length;i+=7){
      // Primero girar disco y maza alrededor del eje del rodamiento (0,0).
      // Aplicar el centro del encuadre recién al pasar a la cámara.
      const x=(v[i]*u-v[i+1]*w-mx)/radius,y=(v[i]*w+v[i+1]*u-my)/radius,z=(v[i+2]-mz)/radius,nx=v[i+3],ny=v[i+4],nz=v[i+5];
      let d=-m*s*x+n*y+qz*z,p=scale/(1-d*.065);
      t[i]=N*.5+p*(c*x+s*z);
      t[i+1]=N*.5-p*(n*s*x+m*y+pz*z);
      t[i+2]=d;
      let side=(qx*nx+qy*ny+qz*nz)<0?-1:1;
      t[i+3]=127.5+side*127.38*(ox*nx+oy*ny+oz*nz);
      t[i+4]=127.5+side*127.38*(px*nx+py*ny+pz*nz);
      t[i+5]=v[i+6];
      if(part===1&&!id&&nz>0){
        const h=x,l=y+my/radius;
        t[i+5]*=1-.33*Math.exp(-((h+.009)**2+l*l)*30)-.16*Math.exp(-((h+l*.64)**2)*34)*Math.max(0,l*1.75);
      }
    }
    for(let i=0;i<f.length;i+=4){
      let A=f[i]*7,B=f[i+1]*7,C=f[i+2]*7;
      let ax=t[A],ay=t[A+1],bx=t[B],by=t[B+1],cx=t[C],cy=t[C+1];
      let det=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
      if(Math.abs(det)<.0001)continue
      const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(N-1,Math.floor(Math.max(ay,by,cy)));
      if(y0>y1)continue;
      const du=(cy-ay)/det,dv=(ay-by)/det,dx=(ax-cx)/det,dy=(bx-ax)/det;
      const za=t[A+2],zu=t[B+2]-za,zv=t[C+2]-za;
      const nx=t[A+3],ny=t[A+4],xu=t[B+3]-nx,xv=t[C+3]-nx,yu=t[B+4]-ny,yv=t[C+4]-ny;
      const base=t[A+5],sun=t[B+5]-base,shade=t[C+5]-base;
      const cmap=materials[f[i+3]]||matcap(f[i+3]);
      if(ay>by){let k=ax;ax=bx;bx=k;k=ay;ay=by;by=k}
      if(by>cy){let k=bx;bx=cx;cx=k;k=by;by=cy;cy=k}
      if(ay>by){let k=ax;ax=bx;bx=k;k=ay;ay=by;by=k}
      const ac=(cx-ax)/(cy-ay||1),ab=(bx-ax)/(by-ay||1),bc=(cx-bx)/(cy-by||1);
      for(let y=y0;y<=y1;y++){
        const l=ax+(y-ay)*ac,r=y<by?ax+(y-ay)*ab:bx+(y-by)*bc;
        let x=Math.max(0,Math.ceil(Math.min(l,r)-.0001)),end=Math.min(N-1,Math.floor(Math.max(l,r)+.0001));
        let u=(x-t[A])*du+(y-t[A+1])*dx,w=(x-t[A])*dv+(y-t[A+1])*dy;
        for(let k=y*N+x;x<=end;x++,k++,u+=du,w+=dv){
          const z=za+zu*u+zv*w;
          if(z<=zbuf[k])continue;
          zbuf[k]=z;
          let color=cmap[((nx+xu*u+xv*w+.5)|0)+(((ny+yu*u+yv*w+.5)|0)<<8)];
          let b=base+sun*u+shade*w;
          if(f[i+3]===1||f[i+3]===2||f[i+3]===4||f[i+3]===0){
            const X=(x-N*.5)/scale,Y=(y-N*.5)/scale;
            b*=1.024-Y*.115-X*.10-.023*X*X+.024*X*Y;
          }
          if(f[i+3]===2||f[i+3]===7){ b*=1.04+0.22*(x/N-.5)-.28*(y/N-.5); } if(b!==1)color=0xff000000|(Math.min(255,(color&255)*b)|0)|((Math.min(255,((color>>8)&255)*b)|0)<<8)|((Math.min(255,((color>>16)&255)*b)|0)<<16);
          buf[k]=color;pick[k]=part
        }
      }
    }

    }
    return new Uint8ClampedArray(buf.buffer)
  }
  render.pick=(x,y)=>pick?pick[Math.floor(y*size)*size+Math.floor(x*size)]||0:0;
  return render
}

const pieces=[
  ['Conjunto','Barre-rastrojos','Arrastrá para girar o elegí una pieza.'],
  ['Disco','Disco dentado','Los dientes acodados apartan el rastrojo de la línea de siembra.',202,357,98],
  ['Maza','Maza y eje','La maza vincula el disco con el eje del brazo y permite que gire.',282,314,428],
  ['Brazo','Brazo pivotante','Permite que el disco acompañe los desniveles del terreno.',286,247,417],
  ['Resorte','Resorte de tracción','Acompaña el recorrido del brazo y ayuda a recuperar su posición.',209,241,93],
  ['Anclaje','Anclaje y regulación','Fija el conjunto a la sembradora y permite ajustar su posición.',278,120,397]
];
const paths={
 photo:'M3 7h4l2-3h6l2 3h4v13H3Z M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
 cube:'M12 2 3 7v10l9 5 9-5V7Z M3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
 play:'M6 3 20 12 6 21Z',pause:'M5 4h4v16H5z M15 4h4v16h-4z',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',close:'M5 5l14 14M5 19 19 5',
 reset:'M3 10a9 9 0 1 1 1 7 M3 4v6h6'
};
function icon(key){return '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" fill="'+(['play','pause'].includes(key)?'currentColor':'none')+'"><path d="'+paths[key]+'"/></svg>'}
export function mountRowCleaner(host,photoURL){
  const root=host.shadowRoot||host.attachShadow({mode:'open'});
  const pen=makeRenderer(), doc=host.ownerDocument;
  const iconButton=(id,label,key)=>'<button type="button" class="'+id+' circle" title="'+label+'" aria-label="'+label+'">'+icon(key)+'</button>';
  root.innerHTML='<style>:host{display:block;min-width:0;align-self:center;--green:#00613d;--ink:#142a22;--line:#d7e2db;--light:#e6f1e9;--muted:#496256;color:var(--ink);font:inherit} *{box-sizing:border-box} dialog{padding:0;border:0;width:100%;height:100dvh;max-width:none;max-height:none;background:#fff;color:inherit} dialog::backdrop{background:#fff} [hidden]{display:none!important} .viewer{position:relative;container-type:inline-size;border:1px solid var(--line);background:radial-gradient(ellipse at 50% 42%,white 24%,#f7faf8 67%,#eef4ef);user-select:none;isolation:isolate} button{appearance:none;font:inherit;font-size:14px;font-weight:650;line-height:1.1;cursor:pointer;border:none;background:none;color:inherit;display:inline-flex;align-items:center;justify-content:center;padding:0;gap:7px;touch-action:manipulation;transition:background .15s,color .15s} button:disabled{opacity:.34;cursor:default} button:focus-visible,canvas:focus-visible{outline:3px solid #cf903c;outline-offset:-3px} svg{height:18px;width:18px;flex:none} header,footer{display:flex;gap:10px;align-items:center;padding:clamp(12px,2.6cqw,24px);position:relative;z-index:2} header{padding-bottom:4px} footer{padding-top:6px;justify-content:space-between} .group,.circle{display:flex;align-items:center;border:1px solid #cddbd1;background:#fff;border-radius:50px;height:40px} .circle,.zoom button{min-width:40px;height:40px;border-radius:50%} .zoom output{min-width:44px;text-align:center;font-size:14px;font-variant-numeric:tabular-nums;font-weight:600} .modes{padding:3px;gap:1px;margin-right:auto} .modes button{border-radius:32px;height:32px;padding:0 12px;color:var(--muted)} .modes button[aria-pressed=true]{background:var(--light);color:var(--green)} .play{gap:4px;padding:0 16px;background:var(--green);color:white;border-radius:40px;min-height:40px;white-space:nowrap} .play:hover{background:#113e2d} .circle:hover,.zoom button:not(:disabled):hover,.modes button:hover{background:var(--light);color:var(--green)} .play svg{width:15px}.play strong{display:none}.pin svg{width:16px;height:16px;stroke-width:2.5}.photo.magnified .pin span{display:none} .stage{position:relative;display:grid;place-items:center;overflow:hidden;container-type:size;height:clamp(298px,61cqw,522px);min-width:0} .stage:before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(#00613d28 .75px,transparent 1px) center/18px 18px;mask-image:linear-gradient(90deg,black,transparent 33% 67%,black)} .photo{position:absolute;aspect-ratio:550/474;width:min(113cqh,115cqw);mix-blend-mode:multiply;touch-action:pan-y;cursor:pointer} .photo img{display:block;width:100%;height:100%;pointer-events:none} .map{position:absolute;inset:0;pointer-events:none} .pin{position:absolute;transform:translate(-50%,-50%);width:42px;height:42px;gap:0;border-radius:50%} .pin b{transform:scale(var(--inverse,1));display:grid;place-items:center;border-radius:50%;width:29px;height:29px;font-size:13px;color:var(--green);background:white;box-shadow:0 0 0 4px #ffffff82,0 2px 12px #05281255;border:1px solid #bdd4c6} .pin span{position:absolute;white-space:nowrap;letter-spacing:-.02em;line-height:1.3;color:var(--green);font-size:clamp(12px,1.85cqw,15px);padding:3px 7px;border-radius:6px;background:#f7fbf8e8} .pin.left span{right:calc(50% + 19px)} .pin.right span{left:calc(50% + 19px)} .pin:hover b,.pin.hot b,.pin:focus-visible b{color:#fff;background:var(--green)} .pin.hot span{background:#e0efe5} .leader{position:absolute;top:50%;height:1px;background:#30835d;box-shadow:0 0 0 .5px #ffffff90;z-index:-1;pointer-events:none} .left .leader{left:50%}.right .leader{right:50%} .leader:after{position:absolute;top:-3px;content:"";width:7px;height:7px;background:#fff;box-shadow:0 0 0 2px #007145;border-radius:50%} .left .leader:after{right:0}.right .leader:after{left:0} .model{position:absolute;width:min(100cqh,110cqw);height:min(100cqh,110cqw);cursor:grab;touch-action:none;filter:drop-shadow(0 5px 4px #18392815)} .model:active{cursor:grabbing} .stage[data-model=true]:after{content:"";position:absolute;bottom:0;width:min(45cqh,46cqw);height:6%;background:radial-gradient(ellipse,#112d221f,transparent 70%);pointer-events:none} .caption{font-size:14px;line-height:1.4;color:var(--muted);flex:1;text-wrap:pretty} .caption b{color:var(--green);margin-right:5px} nav{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));background:white;border-top:1px solid var(--line)} nav button{min-width:0;position:relative;flex-direction:column;gap:5px;padding:12px 0;letter-spacing:-.025em;font-size:clamp(12px,1.95cqw,15px)} nav button+button:before{content:"";position:absolute;left:0;top:15%;height:70%;width:1px;background:var(--line)} nav img{width:clamp(44px,8cqw,70px);height:auto;transition:transform .2s;filter:drop-shadow(0 2px 1px #142a2220)} nav button[aria-pressed=true],nav button.hot,nav button:hover{color:var(--green);background:linear-gradient(#e7f4eb,#fff);box-shadow:inset 0 3px var(--green)} nav button:hover img{transform:scale(1.08)} dialog .viewer{display:flex;height:100%;flex-direction:column;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);border:none;overflow:auto} dialog .stage{flex:1 1 auto;height:auto;min-height:145px} dialog nav{flex:none} dialog .caption{font-size:16px} @container (max-width:570px){  .pin span{display:none}  .pin b{width:26px;height:26px;font-size:12px}  header,footer{gap:7px}  .modes button{padding:0 10px;font-size:13px}  .modes button svg{display:none}  .play{font-size:13px;padding-inline:12px;gap:5px}  .stage{height:clamp(284px,86cqw,390px)}  footer{display:grid;grid-template-columns:1fr auto auto;row-gap:7px}  .caption{font-size:13px}  .caption.info{grid-column:1/-1;text-align:center}  footer:has(.info) .zoom{grid-column:2;justify-self:end}  .zoom output{min-width:37px;font-size:13px}  .zoom button{min-width:38px}  nav{grid-template-columns:repeat(3,minmax(0,1fr))}  nav button{padding:7px 0;gap:3px;font-size:13px}  nav button:nth-child(4):before{display:none}  nav button:nth-child(-n+3){border-bottom:1px solid var(--line)}  nav img{width:38px}  dialog .caption{font-size:13px} } @container(max-width:379px){.play span{display:none}.play strong{display:inline;font-weight:inherit}.modes button{padding-inline:9px}.play{padding-inline:11px}.caption{font-size:12px}.circle,.zoom button{min-width:36px}.pin b{width:23px;height:23px}} @media(max-height:540px) and (orientation:landscape){dialog header,dialog footer{padding:5px 12px}dialog nav button{flex-direction:row;padding:6px 0;font-size:12px}dialog nav img{width:26px}dialog .caption{font-size:13px}} @media(prefers-reduced-motion:reduce){*{transition:none!important}} </style><div class="base"><section class="viewer" aria-label="Explorador del barre-rastrojos">'+
    '<header><div class="group modes" role="group" aria-label="Vista"><button type="button" class="original">'+icon('photo')+'Foto</button><button type="button" class="three">'+icon('cube')+'3D</button></div><button type="button" class="play"></button>'+iconButton('wide','Ampliar explorador','expand')+'</header>'+
    '<div class="stage"><div class="photo"><img alt="Barre-rastrojos Charrúa con disco rojo de dientes acodados" draggable="false"/><div class="map"></div></div>'+
    '<canvas hidden class="model" tabindex="0" aria-label="Modelo 3D. Arrastrá o usá las flechas para girar. Usá más y menos para acercar o alejar."></canvas></div>'+
    '<footer><div class="caption" aria-live="polite"></div><div class="group zoom" role="group" aria-label="Acercamiento">'+iconButton('minus','Alejar','minus')+'<output>100%</output>'+iconButton('plus','Acercar','plus')+'</div>'+iconButton('reset','Restablecer vista','reset')+'</footer>'+
    '<nav aria-label="Piezas del barre-rastrojos"></nav></section></div><dialog aria-label="Barre-rastrojos ampliado"></dialog>';
  const $=s=>root.querySelector(s),stage=$('.stage'),photo=$('.photo'),viewer=$('.viewer'),canvas=$('canvas'),ctx=canvas.getContext('2d'),pop=$('dialog'),base=$('.base');
  $('.photo img').src=photoURL;
  const keys=[],pins=[],abort=new AbortController(),on=(el,type,fn)=>el.addEventListener(type,fn,{signal:abort.signal});
  const thumbnail=doc.createElement('canvas');thumbnail.width=thumbnail.height=160;
  const thumbCtx=thumbnail.getContext('2d');
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let model=true, selected=0, yaw=views[0][0],pitch=views[0][1],spin=0,zoom=1,held=null,hover=-1,play=!motion.matches,visible=false,last=0,req=0,px=0,py=0,prevOverflow='';
  pieces.forEach(([label,name,,x,y,x2],i)=>{
    const tab=doc.createElement('button');tab.type='button';tab.title=name;tab.setAttribute('aria-label',i?'Explorar '+name:'Ver conjunto completo');
    thumbCtx.putImageData(new ImageData(pen(i,160),160,160),0,0);
    tab.innerHTML='<img alt="" draggable="false" src="'+thumbnail.toDataURL()+'"/>'+label;
    $('nav').append(tab);keys[i]=tab;
    on(tab,'click',()=>select(i,true));on(tab,'pointerenter',()=>highlight(i));on(tab,'pointerleave',()=>highlight(-1));
    if(!i)return;
    const pin=doc.createElement('button');pin.type='button';pin.className='pin '+(x2<x?'left':'right');pin.title=name;
    pin.style.left=x2/5.5+'%';pin.style.top=y/4.74+'%';
    pin.innerHTML='<i class="leader" style="width:'+Math.abs(x-x2)/5.5+'%"></i><b>'+icon('plus')+'</b><span>'+label+'</span>';
    pin.setAttribute('aria-label','Ver '+name+' en 3D');
    $('.map').append(pin);pin.style.pointerEvents='auto';pins[i]=pin;
    on(pin,'click',()=>select(i,true));on(pin,'pointerenter',()=>highlight(i));on(pin,'pointerleave',()=>highlight(-1))
  });
  function highlight(id){
    if(hover===id)return;
    hover=id;keys.forEach((b,i)=>b.classList.toggle('hot',i===id));pins.forEach((b,i)=>b.classList.toggle('hot',i===id));
    if(model&&!selected)canvas.style.cursor=id>0?'pointer':'grab'
  }
  function pinLength(){
    if(model)return;
    const w=photo.clientWidth;
    pins.forEach((b,i)=>{b.firstChild.style.width=Math.abs(pieces[i][3]-pieces[i][5])*w/550+'px'})
  }
  function update(){
    photo.hidden=model;canvas.hidden=!model;stage.dataset.model=model;
    $('.original').setAttribute('aria-pressed',!model);$('.three').setAttribute('aria-pressed',model);
    keys.forEach((b,i)=>b.setAttribute('aria-pressed',i===selected));
    const label=play?'Pausar':selected?'Giro automático':'Ver en movimiento';
    $('.play').innerHTML=icon(play?'pause':'play')+(play?'Pausar':selected?'Girar<span> pieza</span>':'<span>Ver en movimiento</span><strong>Animar</strong>');
    $('.play').setAttribute('aria-label',label);$('.play').title=label;$('.play').setAttribute('aria-pressed',play);
    const cap=$('.caption');cap.classList.toggle('info',selected>0);
    cap.innerHTML=selected?'<b>'+pieces[selected][1]+'.</b>'+pieces[selected][2]:model?'Arrastrá para girar o elegí una pieza.':'Tocá una pieza para verla en 3D.';
    $('.minus').disabled=zoom<=1;$('.plus').disabled=zoom>=2.5;$('output').textContent=Math.round(zoom*100)+'%';
    photo.classList.toggle('magnified',zoom>1);photo.style.setProperty('--inverse',1/zoom);photo.style.transform='translate('+px+'px,'+py+'px) scale('+zoom+')';photo.style.touchAction=zoom>1?'none':'pan-y';
    photo.style.cursor=zoom>1?'grab':'pointer';pinLength();
    $('.wide').innerHTML=icon(pop.open?'close':'expand');
    $('.wide').title=pop.open?'Cerrar ampliación':'Ampliar explorador';$('.wide').setAttribute('aria-label',$('.wide').title);
    queue()
  }
  function reset(){[yaw,pitch]=views[selected];zoom=1;px=py=spin=last=0;held=null;play=model&&!motion.matches;highlight(-1);update()}
  function select(i,three){selected=i;model=three;reset()}
  function queue(){if(!req&&model&&(visible||pop.open)&&!doc.hidden)req=requestAnimationFrame(draw)}
  function draw(now){
    req=0;if(!model||doc.hidden||(!visible&&!pop.open))return;
    let dt=last?Math.min(.07,(now-last)/1000):0;
    if(play&&last&&dt<.027){queue();return}
    last=now;
    if(play){
      if(selected===0)spin-=dt*1.28;
      else {yaw+=dt*.77;if(selected===1||selected===2)spin-=dt*.55}
    }
    let n=Math.round(clamp(canvas.clientWidth*(play||held?1.28:2),170,play||held?760:1420));
    if(canvas.width!==n)canvas.width=canvas.height=n;
    ctx.putImageData(new ImageData(pen(selected,n,yaw,pitch,spin,zoom),n,n),0,0);
    if(play)queue()
  }
  function toggle(){
    if(!model){select(0,true);play=true}
    else play=!play;
    last=0;update()
  }
  function mag(d){zoom=clamp(zoom+d,1,2.5);if(zoom===1)px=py=0;update()}
  function expand(){
    if(pop.open){pop.close();return}
    base.style.height=viewer.offsetHeight+'px';prevOverflow=doc.body.style.overflow;doc.body.style.overflow='hidden';
    pop.append(viewer);pop.showModal();$('.wide').focus({preventScroll:true});update()
  }
  on(pop,'close',()=>{doc.body.style.overflow=prevOverflow;base.append(viewer);base.style.height='';update();$('.wide').focus({preventScroll:true})});
  on($('.wide'),'click',expand);on($('.play'),'click',toggle);
  on($('.original'),'click',()=>select(0,false));on($('.three'),'click',()=>select(0,true));
  on($('.reset'),'click',reset);on($('.minus'),'click',()=>mag(-.25));on($('.plus'),'click',()=>mag(.25));
  function under(e){
    if(model){
      const r=canvas.getBoundingClientRect();
      return selected?-1:pen.pick((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
    }
    const rect=photo.getBoundingClientRect(),x=(e.clientX-rect.left)*550/rect.width,y=(e.clientY-rect.top)*474/rect.height;
    if(Math.hypot(x-272,y-303)<30)return 2;
    if(y>208&&y<274&&Math.abs(x-1.15*(y-216)-181)<17)return 4;
    if(x>219&&x<317&&y>228&&y<297&&Math.abs(y-255)<35)return 3;
    if((y<80&&x>217&&x<430)||(y>68&&x>112&&x<303&&y<151)||(y>=143&&y<225&&x>114&&x<260))return 5;
    return Math.hypot(x-266,y-307)<135?1:-1
  }
  for(const el of [canvas,photo]){
    on(el,'pointerdown',e=>{
      if(e.target.closest('button')||held||e.button!==0)return;
      held={x:e.clientX,y:e.clientY,yaw,pitch,px,py,id:e.pointerId,over:under(e),moved:false};
      if(model||zoom>1)el.setPointerCapture(e.pointerId);
    });
    on(el,'pointermove',e=>{
      if(!held){if(e.pointerType==='mouse'&&!e.target.closest('button'))highlight(under(e));return}
      if(held.id!==e.pointerId)return;
      const dx=e.clientX-held.x,dy=e.clientY-held.y;
      if(Math.hypot(dx,dy)<4&&!held.moved)return;
      held.moved=true;
      if(model){
        if(play&&selected){play=false;update()}
        yaw=held.yaw+dx*4.1/el.clientWidth;pitch=clamp(held.pitch+dy*3.5/el.clientWidth,-1.52,1.52);queue()
      }else if(zoom>1){
        const a=photo.clientWidth*(zoom-1)*.48,b=photo.clientHeight*(zoom-1)*.49;
        px=clamp(held.px+dx,-a,a);py=clamp(held.py+dy,-b,b);update()
      }
    });
    on(el,'pointerup',e=>{
      if(held?.id!==e.pointerId)return;
      const {moved,over}=held;held=null;
      if(!moved&&over>0)select(over,true);else queue()
    });
    on(el,'pointerleave',()=>{if(!model&&zoom===1)held=null;highlight(-1)});
    on(el,'pointercancel',()=>{held=null;queue()})
  }
  on(canvas,'keydown',e=>{
    const actions={ArrowUp:()=>pitch-=.13,ArrowDown:()=>pitch+=.13,ArrowLeft:()=>yaw-=.16,ArrowRight:()=>yaw+=.16,'+':()=>mag(.25),'-':()=>mag(-.25),' ':toggle,Home:reset};
    if(!Object.hasOwn(actions,e.key))return;e.preventDefault();actions[e.key]();pitch=clamp(pitch,-1.52,1.52);queue()
  });
  const ro=new ResizeObserver(()=>{pinLength();queue()});ro.observe(stage);
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;queue()});io.observe(host);
  on(motion,'change',()=>{play=model&&!motion.matches;last=0;update()});
  on(doc,'visibilitychange',()=>{last=0;queue()});update();
  return ()=>{abort.abort();io.disconnect();ro.disconnect();cancelAnimationFrame(req);if(pop.open){pop.close();doc.body.style.overflow=prevOverflow}root.replaceChildren()}
}
