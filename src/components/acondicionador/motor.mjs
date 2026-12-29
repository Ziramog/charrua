// Modelos ilustrativos en coordenadas relativas. No usar como planos de fabricación.
const pi=Math.PI, tau=2*pi, sin=Math.sin, cos=Math.cos, clamp=(a,l,h)=>Math.max(l,Math.min(h,a));
const jade=0, red=1, steel=2, silver=3, iron=4, black=5, gold=6, dark=7, edge=8, grass=9;
const paint=[
  [61,149,6,.39,.52], [153,13,14,.28,.53], [82,84,84,.27,.14], [161,169,171,.76,.39],
  [37,38,37,.24,.19],[18,19,18,.23,.30], [203,166,84,.68,.46], [50,55,53,.48,.22],[118,122,123,.47,.24],[38,111,4,.26,.38]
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
  function roller(){
    cyl(grass,.139,-1.1,2.2,.008);
    for(let side of [-1,1]){
      let z=side*.998;
      turn(jade,[[.853,z-.047,.77],[.973,z-.047],[.986,z-.035],[.986,z+.035],[.973,z+.047],[.853,z+.047],[.838,z+.032,.9],[.838,z-.032,.76],[.853,z-.047,.77]],96)
      for(let i=0;i<6;i++){
        let a=i*pi/3+.12;
        box(jade,.542*cos(a),.542*sin(a),z,.806,.189,.083,a,.035)
      }
      cyl(jade,.28,z-.067,.134,.014);
      const ex=(m,r,d,h,b)=>cyl(m,r,z+side*d-(side<0?h:0),h,b)
      ex(dark,.228,.065,.056,.008);ex(silver,.197,.11,.083,.016);
      ex(edge,.16,.185,.025,.008);ex(iron,.134,.208,.024,.007);
      ex(black,.12,.23,.01,.005)
    }
    for(let i=0;i<14;i++){
      let a=i*tau/14+.12;
      box(jade,.952*cos(a),.952*sin(a),0,.085,.093,2.043,a,.022)
    }
    return 1.50
  }
  function fluted(){
    for(let side of [-1,1]){
      let rows=[],n=216,steps=18;
      const surf=(a,t)=>{
        let wave=sin(a*12+side*.37+.62*t),r=.12+.854*t+.027*t**4*wave;
        const z=side*(.237+.052*t*t+(.099*wave+.021*sin(2*a*12+side*.74+1.24*t))*t**1.65)
        return [r*cos(a),r*sin(a),z]
      };
      for(let i=0;i<=steps;i++){
        let row=[],t=i/steps;
        for(let j=0;j<n;j++){
          let a=j*tau/n,[x,y,z]=surf(a,t),[A,B,C]=surf(a+.0001,t),[D,E,F]=surf(a,t+.0001);
          A-=x;B-=y;C-=z;D-=x;E-=y;F-=z;
          let nx=E*C-F*B,ny=F*A-D*C,nz=D*B-E*A;
          let shade=.95-.4*Math.max(0,1-t*6);
          row.push([add(x,y,z+.013,nx,ny,nz,side>0?shade:.73),add(x,y,z-.013,-nx,-ny,-nz,side<0?shade:.73)])
        }
        rows.push(row)
      }
      rows.forEach((row,i)=>row.forEach((p,j)=>{
        let k=(j+1)%n,q=row[k];
        if(i)for(let s=0;s<2;s++)quad(p[s],q[s],rows[i-1][k][s],rows[i-1][j][s],jade);
        if(i===steps)quad(p[0],q[0],q[1],p[1],grass)
      }))
      const ex=(m,r,d,h,b)=>cyl(m,r,side*d-(side<0?h:0),h,b)
      ex(iron,.246,.254,.045,.009);ex(black,.233,.293,.041,.008);
      ex(iron,.152,.33,.046,.01);ex(black,.134,.371,.034,.007);
      ex(gold,.106,.404,.021,.004);
      bolts(5,.187,side*.333,.026,silver,side);
      bolt(0,0,side*.426,.078,gold,side);
    }
    cyl(iron,.13,-.272,.544);
    return 1.12
  }
  function knife(){
    turn(steel,[[0,-.021,.54],[.27,-.021,.73],[.42,-.021],[.957,-.021,1,edge],[1,-.003,1,silver],[1,.003,1,edge],[.957,.021],[.43,.021],[.304,.021,.67],[0,.021,.5]],144)
    for(let s of [-1,1]){
      let path=[[0,.019],[.327,.019,.53],[.334,.03,.8],[.334,.053],[.323,.066],[.203,.066],[.191,.076,.83],[.185,.142],[.17,.158],[.139,.158,.62],[0,.158,.58]].map(([r,z,b])=>[r,z*s,b]);
      turn(jade,s<0?path.reverse():path,80);bolts(6,.263,s*.067,.031,silver,s);
      cyl(black,.136,s>0?.153:-.178,.025,.005);
      cyl(jade,.126,s>0?.175:-.237,.062,.012);
      bolt(0,0,s*.236,.062,silver,s)
    }
    return 1.07
  }
  function toothed(){
    let n=16,cols=[];
    // Machined root fillets and rounded tips.
    const contour=[[0,.856],[.056,.858],[.11,.866],[.15,.88],[.18,.898],[.239,.98],[.257,.991],[.28,.997],[.31,1],[.69,1],[.72,.997],[.743,.991],[.761,.98],[.82,.898],[.85,.88],[.89,.866],[.944,.858]];
    for(let i=0;i<n;i++)for(let [t,r] of contour){
      const a=(i+t)*tau/n+.047;cols.push([cos(a)*r,sin(a)*r])
    }
    const rows=cols.map(([x,y],i)=>{
      const r=Math.hypot(x,y);
      const [X,Y]=cols[(i+1)%cols.length],[A,B]=cols[(i+cols.length-1)%cols.length];
      const l=Math.hypot(Y-B,X-A),nx=(Y-B)/l,ny=-(X-A)/l;
      return [[.19/r,-.022,0,-1,.44],[.34/r,-.022,0,-1,1],[.991,-.022,0,-1,1],[1,-.014,1,-.1,.94],[1,.014,1,.1,1],[.991,.022,0,1,1],[.34/r,.022,0,1,1],[.19/r,.022,0,1,.46]].map(([r,z,k,w,b])=>add(x*r,y*r,z,k*nx,k*ny,w,b))
    })
    rows.forEach((row,i)=>{const next=rows[(i+1)%rows.length];for(let j=1;j<row.length;j++)quad(row[j-1],next[j-1],next[j],row[j],red)});
    for(let s of [-1,1]){
      const ex=(m,r,d,h,b)=>cyl(m,r,s*d-(s<0?h:0),h,b);
      ex(iron,.237,0,.044,.01);ex(black,.226,.042,.033,.007);ex(iron,.156,.073,.071,.013);
      ex(black,.135,.142,.042,.008);ex(iron,.123,.181,.018,.006);
      bolts(6,.19,s*.075,.029,silver,s,.12)
    }
    return 1.078
  }
  function spring(compression=0){
    const down=.235*compression;
    const turning=(m,r,low,high,b,n)=>cyl(m,r,low,high-low,b,0,0,n);
    turning(dark,.101,-1.026,1.16,.009,42);
    turning(iron,.116,-.81,.71-down,.01);
    for(let j=0;j<20;j++)turning(silver,.114,1.121-j*.033,1.141-j*.033,.008,28)
    for(let s of [-1,1]){
      let center=.74*s-(s>0?down:0);
      turning(jade,.337,center-.06,center+.06,.021,64);
      turning(grass,.292,center-.036-s*.052,center+.036-s*.052,.011,56);
      turning(silver,.189,center-.025+s*.083,center+.025+s*.083,.007,48);
      turning(edge,.164,center-.06+s*.166,center+.06+s*.166,.011,6);
      turning(silver,.133,center-.012+s*.23,center+.012+s*.23,.005,36)
    }
    let prev,n=400,m=16;
    for(let i=0;i<=n;i++){
      let t=i/n,a=t*tau*7.35,ca=cos(a),sa=sin(a),r=.254,row=[];
      for(let j=0;j<m;j++){
        let b=j*tau/m,u=cos(b),w=sin(b),l=r+u*.069;
        row.push(add(l*ca,l*sa,-.644+(1.288-down)*t+.069*w,ca*u+sa*w*.095,sa*u-ca*w*.095,w,.78+.21*u))
      }
      if(i)for(let j=0;j<m;j++){let k=(j+1)%m;quad(prev[j],prev[k],row[k],row[j],jade)}
      prev=row
    }
    for(let i=0;i<v.length;i+=7){let y=v[i+1];v[i+1]=v[i+2]-.06;v[i+2]=-y;y=v[i+4];v[i+4]=v[i+5];v[i+5]=-y}
    return 1.22
  }
  function tine(){
    const levels=[[1.02,-.267,.054],[1.00,-.30,.085],[.958,-.317,.105],[.45,-.317,.105],[.31,-.302,.103],[.12,-.266,.111],[-.20,-.20,.156],[-.51,-.136,.198],[-.70,-.092,.236],[-.807,-.064,.283],[-.881,-.016,.347],[-.927,.036,.435],[-.984,.232,.488],[-.995,.423,.493]];
    function panel(d){
      return levels.map(([y,l,r])=>[add(l+.011,y,d*.078,0,0,d),add(r-.011,y,d*.078,0,0,d)])
    }
    const a=panel(1),b=panel(-1);
    for(let i=1;i<levels.length;i++){
      for(let r of [a,b])quad(...r[i-1],r[i][1],r[i][0],iron)
      for(let j=0;j<=1;j++){
        const dx=levels[i][j+1]-levels[i-1][j+1],dy=levels[i][0]-levels[i-1][0];
        const s=2*j-1,X=-dy*s,Y=dx*s;
        const side=(k,z,n)=>add(levels[k][j+1],levels[k][0],z*.067,X,Y,n);
        let p=side(i-1,1,0),q=side(i,1,0),r=side(i,-1,0),t=side(i-1,-1,0);
        quad(p,q,r,t,iron);quad(a[i-1][j],a[i][j],q,p,dark);quad(b[i-1][j],b[i][j],r,t,dark)
      }
    }
    for(let i of [0,levels.length-1])quad(a[i][0],a[i][1],b[i][1],b[i][0],dark)
    for(let s of [-1,1]){
      for(let [x,y] of [[-.11,.877],[-.11,.453],[-.023,-.126]])bolt(x,y,s*.078,.056,s===1?gold:silver,s,.14)
      for(let [x,y] of [[-.034,-.346],[.061,-.423]]){
        cyl(black,.036,s===1?.077:-.083,.006,.002,x,y,24);
        turn(dark,[[.026,s*.085],[.036,s*.083],[.036,s*.079]],24,x,y)
      }
    }
    return 1.19
  }
  return function(index,compression){
    let radius=[roller,fluted,tine,knife,spring,toothed][index](compression);
    return {v:Float32Array.from(v),f:Uint32Array.from(f),radius}
  }
}
const angles=[[.71,.34,0],[.71,.215,.13],[.48,.19,.025],[.793,.26,0],[.47,.175,-.045],[.54,.26,.09]];
const cache=new Map();
function geometry(index,compress=0){
  let step=index===4?Math.round(compress*26):0,k=index+step*10;
  if(!cache.has(k))cache.set(k,mesh()(index,step/26));
  return cache.get(k)
}
function makeRenderer(){
  let zbuf,buf,temp=new Float32Array(0),size=0;
  function render(id,N,yaw=angles[id][0],pitch=angles[id][1],spin=0,zoom=1,compress=0){
    const {v,f,radius}=geometry(id,compress);
    if(size!==N){size=N;zbuf=new Float32Array(N*N);buf=new Uint32Array(N*N)}
    if(temp.length<v.length)temp=new Float32Array(v.length);
    zbuf.fill(-10);buf.fill(0);
    let a=spin+angles[id][2],c=cos(yaw),s=sin(yaw),m=cos(pitch),n=sin(pitch),u=cos(a),w=sin(a);
    let ox=c*u,oy=-c*w,oz=s,px=m*w+n*s*u,py=m*u-n*s*w,pz=-n*c,qx=n*w-m*s*u,qy=n*u+m*s*w,qz=m*c;
    const t=temp,scale=(N*.478/radius)*zoom;
    for(let i=0;i<v.length;i+=7){
      const x=v[i],y=v[i+1],z=v[i+2],nx=v[i+3],ny=v[i+4],nz=v[i+5];
      let d=qx*x+qy*y+qz*z,p=scale/(1-d*.069);
      t[i]=N*.5+p*(ox*x+oy*y+oz*z);
      t[i+1]=N*.5-p*(px*x+py*y+pz*z);
      t[i+2]=d;
      let side=(qx*nx+qy*ny+qz*nz)<0?-1:1;
      t[i+3]=127.5+side*127.38*(ox*nx+oy*ny+oz*nz);
      t[i+4]=127.5+side*127.38*(px*nx+py*ny+pz*nz);
      t[i+5]=v[i+6];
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
            b*=.973-(Y*.10+X*.067)-.048*X*X+.022*X*Y;
          }
          if(b!==1)color=0xff000000|(Math.min(255,(color&255)*b)|0)|((Math.min(255,((color>>8)&255)*b)|0)<<8)|((Math.min(255,((color>>16)&255)*b)|0)<<16);
          buf[k]=color
        }
      }
    }
    return new Uint8ClampedArray(buf.buffer)
  }
  return render
}

// Los soportes fijos se superponen a la geometría en movimiento.
function mount(canvas,photo,makeCanvas){
  const ctx=canvas.getContext('2d',{alpha:false}),surface=makeCanvas(),render=makeRenderer();
  const path=s=>new Path2D(s);
  const discs=path('M329 681 L331 601 379 548 492 504 608 490 694 534 723 648 721 733 715 834 678 937 470 962 396 919 304 764Z');
  const top=path('M330 383H720V648L695 583 674 532 647 514 601 496 523 511 Q501 512 491 522 Q479 535 461 570 Q442 597 410 573 L384 561 336 562Z');
  const rack=path('M42 609L127 610 234 641 290 657 373 705 C422 733 433 803 423 843 L416 885 489 991 381 1024H0V714Z');
  const shaft=path('M87 557L297 598 301 652 341 791 Q392 800 380 865 Q371 906 327 903 Q272 899 277 840 L291 810 247 690 169 654 159 646 144 628 109 651 98 651Z');
  const arm=path('M1023 548L1172 415 Q1190 399 1209 417L1226 436 1215 460 1045 598 Q1023 613 1009 592 Q998 569 1023 548Z');
  const bracket=path('M1315 342H1427V390L1418 401 1385 405 1371 405 1360 420 1351 417 1343 397 1328 407 1314 384Z');
  const spring=path('M1172 237L1174 185 1255 185 1255 406 1221 413 1182 401 1170 386Z');
  const pin=path('M1140 369L1169 379 1171 382 1189 385 1191 406 1211 414 1236 418 1248 408 1258 412 1256 434 1250 435 1251 462 1245 471 1246 484 1222 485 1225 475 1196 473 1157 498 1140 475Z');
  const tooth=path('M1295 392L1410 395 1469 456 1536 735 1182 715 1208 496 1252 429Z');
  const tine=path('M654 490L682 484 688 377 757 365 762 388 760 548 787 744Q790 774 817 808L779 814 Q735 797 730 768L700 593 692 545Z');
  const keep=(p)=>{ctx.save();ctx.clip(p);ctx.drawImage(photo,0,0);ctx.restore()}
  const shadow=(x,y,w,h,opacity)=>{
    ctx.save();ctx.translate(x,y);ctx.rotate(-.148);ctx.scale(w,h);
    let grad=ctx.createRadialGradient(0,0,0,0,0,1);grad.addColorStop(0,'rgba(0,0,0,'+opacity+')');grad.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  function blendFloor(x1,x2,y1,y2){
    
    ctx.save();ctx.beginPath();ctx.rect(Math.min(x1,x2),y1,Math.abs(x2-x1),y2-y1);ctx.clip();
    ctx.globalCompositeOperation='source-over';
    const left=Math.min(x1,x2);
    for(let i=0;i<22;i++){
      const w=Math.abs(x2-x1)/22,x=left+w*i;
      ctx.globalAlpha=x1<x2?1-i/22:i/22;
      ctx.drawImage(photo,x,y1,w+.8,y2-y1,x,y1,w+.8,y2-y1)
    }
    ctx.restore()
  }
  const clear=(p,fn)=>{
    ctx.save();ctx.clip(p);ctx.fillStyle='#fdfdfd';ctx.fillRect(0,0,1536,1024);if(fn)fn();ctx.restore()
  };
  const base=makeCanvas();base.width=1536;base.height=1024;
  const b=base.getContext('2d');b.drawImage(photo,0,0);
  function wheel(id,N,x,y,w,h,yaw,pitch,angle,compression=0,shear=0){
    const data=render(id,N,yaw,pitch,angle,1,compression);
    if(surface.width!==N)surface.width=surface.height=N;
    surface.getContext('2d').putImageData(new ImageData(data,N,N),0,0);
    ctx.save();ctx.translate(x,y);ctx.transform(1,0,shear,1,0,0);ctx.drawImage(surface,-w/2,-h/2,w,h);ctx.restore();
  }
  function draw(list,theta,single=-1,amount=0){
    ctx.drawImage(base,0,0);
    const floor=()=>{shadow(499,871,271,49,.28);shadow(538,872,132,27,.50);shadow(743,808,164,29,.18);shadow(274,943,197,41,.21);shadow(399,889,158,43,.17);};
    const big=id=>single===id?1+.048*amount:1;
    if(list[1]){
      clear(discs,floor);blendFloor(725,677,796,938);
      wheel(1,472,531,684,423*big(1),415*big(1),.644,.362,-theta[1],0,-.071);
      keep(top);
      if(!list[0])keep(path('M40 626L165 610 249 646 312 673 373 706Q431 733 424 829 L413 877 290 1005H56Z'));
      keep(tine)
    }
    if(list[0]){
      ctx.save();ctx.beginPath();ctx.rect(0,0,457,1024);ctx.clip();clear(rack,()=>{floor();shadow(193,918,159,53,.19);shadow(291,964,132,27,.44);ctx.fillStyle='#1c5203';ctx.fill(new Path2D('M365 657 Q324 704 341 750 L379 809 444 854 452 739Z'))});
      ctx.restore();wheel(0,510,237,797,402*big(0),414*big(0),.682,.553,-theta[0]);
      keep(shaft)
    }
    if(list[3]){
      ctx.save();ctx.beginPath();ctx.ellipse(989,560,143,202,.31,0,Math.PI*2);ctx.clip();
      wheel(3,461,994,566,455*big(3),455*big(3),.782,.341,-theta[3]);
      ctx.restore();
      keep(arm);
      // El reflejo barre la cara plana sólo dentro del acero.
      ctx.save();ctx.translate(989,560);ctx.rotate(.32);ctx.scale(138,202);ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.clip();
      ctx.rotate(theta[3]);const gloss=ctx.createLinearGradient(-.92,0,.95,0);gloss.addColorStop(0,'#fff0');gloss.addColorStop(.3,'#fff1');gloss.addColorStop(.54,'#fff0');gloss.addColorStop(.77,'#0001');gloss.addColorStop(1,'#0000');ctx.fillStyle=gloss;ctx.fillRect(-1.3,-1.3,2.6,2.6);ctx.restore();
    }
    if(list[5]){
      clear(tooth,()=>{shadow(1326,654,147,35,.22);shadow(1319,657,91,18,.35);shadow(1170,688,102,19,.04)});
      blendFloor(1205,1251,611,721);
      wheel(5,352,1336,530,310*big(5),310*big(5),.536,.394,-theta[5]);
      keep(bracket);keep(pin)
    }
    if(list[4]){
      clear(spring);
      wheel(4,307,1213,310,247*big(4),271*big(4),.23,.175,0,(1-Math.cos(theta[4]))*.35,-.012);
      keep(pin)
    }
    if(single===2&&amount>0){
      ctx.save();ctx.translate(732,589);ctx.scale(1+.162*amount,1+.092*amount);ctx.translate(-732,-589);
      ctx.shadowColor='rgba(0,0,0,'+.29*amount+')';ctx.shadowBlur=14;ctx.shadowOffsetX=8;ctx.shadowOffsetY=11;ctx.fillStyle='#1a1c18';ctx.fill(tine);ctx.restore();
      ctx.save();ctx.translate(732,589);ctx.scale(1+.162*amount,1+.092*amount);ctx.translate(-732,-589);keep(tine);ctx.restore()
    }
  }
  return draw
}
export {angles,makeRenderer,mount};
