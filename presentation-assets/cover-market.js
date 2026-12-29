/* P1 · one continuous point field, two silhouettes */
(() => {
  const hero = document.querySelector('.p1'), canvas = hero.querySelector('canvas');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  if (!document.body.classList.contains('mode-deck')) return;
  const tau = 2*Math.PI, {sin,cos,hypot,round,abs}=Math;
  let seed=83;
  const random=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const noise=()=>random()+random()+random()-1.5;
  const dot=(arr,x,y,z,c,light,size)=>arr.push([x,y,z,c,light,size]);
  const mix=(a,b,t)=>a+(b-a)*t;
  const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
  const unit=([x,y,z])=>{const l=hypot(x,y,z)||1;return [x/l,y/l,z/l]};
  const cross=([x,y,z],[i,j,k])=>[y*k-z*j,z*i-x*k,x*j-y*i];
  const cart=[], phone=[], plus=[], dust=[], field=[];
  // 0 = vermilion, 1 = white. Sampling a surface keeps its topology readable when it turns.
  function pipe(arr,curve,len,r,c,light=1,spacing=2.9){
    const N=Math.ceil(len/spacing), M=Math.max(1,round(tau*r/spacing));
    for(let i=0;i<=N;i++){
      const t=i/N,center=curve(t),next=curve(t+.0001);
      const dir=unit(next.map((v,k)=>v-center[k]));
      const x=unit(cross(dir,abs(dir[2])<.93?[0,0,1]:[0,1,0])),y=cross(dir,x);
      for(let j=0;j<M;j++){
        const a=tau*(j+.5*(i%2))/M;
        const n=x.map((v,k)=>cos(a)*v+sin(a)*y[k]);
        const p=center.map((v,k)=>v+r*n[k]);
        const shade=.63+.33*cos(a)+.19*random();
        dot(arr,...p,c,light*shade,1.68+random()*.64);
      }
    }
  }
  const line=(arr,a,b,...args)=>pipe(arr,t=>lerp(a,b,t),hypot(...a.map((v,i)=>v-b[i])),...args);
  const wire=(a,b,...args)=>line(cart,a,b,...args);
  const arc=(a,b,d,len,...args)=>pipe(cart,t=>lerp(lerp(a,b,t),lerp(b,d,t),t),len,...args);
  function trolley(){
    // tapered wire basket
    const vertex=(x,y,z)=>[mix(-158+48*y,226-42*y,x),-103+192*y,(105-19*y-12*x)*z];
    for(let side of [-1,1]){
      for(let row=0;row<=9;row++){
        const y=row/9,edge=!row||row===9;
        wire(vertex(0,y,side),vertex(1,y,side),edge?4.7:.91,0,edge?1.19:.92,edge?2.45:3.2);
        const f=side===1?1:0;
        wire(vertex(f,y,1),vertex(f,y,-1),edge?4.7:.92,0,edge?1.12:.83,edge?2.45:3.2);
      }
      for(let i=0;i<=18;i++){
        wire(vertex(i/18,0,side),vertex(i/18,1,side),i%18===0?3.1:.94,0,i%18===0?1.18:.98,2.85);
      }
      for(let i=1;i<10;i++){
        let x=side===1?1:0;
        wire(vertex(x,0,i/5-1),vertex(x,1,i/5-1),1.12,0,.8,3);
      }
      // push bar, rolled chassis and wheel forks
      const z=side*88;
      wire([-246,-176,z],[-210,-176,z],6,0,1,2.35);
      arc([-210,-176,z],[-188,-176,z],[-181,-151,z],45,6,0,1,2.35);
      wire([-181,-151,z],[-110,84,z],6,0,1.1,2.35);
      arc([-110,84,z],[-107,95,z],[-118,111,z],30,6,0,1,2.35);
      arc([-118,111,z],[-148,151,z],[-112,151,z],56,6,0,.97,2.35);
      wire([-112,151,z],[155,151,z*.83],6,0,.95,2.6);
      wire([-101,96,z],[133,96,z*.83],3.4,0,.91,2.8);
      for(let x of [-107,135]){
        const zz=x<0?z:z*.83;
        wire([x+5,153,zz],[x+5,169,zz],10,0,.87,2.55);
        wire([x+5,169,zz+side*10],[x-5,192,zz+side*10],4.4,0,.96,2.5);
        for(let radius of [26,15]){
          pipe(cart,t=>[x-5+radius*cos(t*tau),195+radius*sin(t*tau),zz],radius*tau,radius===26?6:2.5,radius===26?0:.35,1.04,2.4);
        }
        wire([x-5,195,zz-10],[x-5,195,zz+10],6,.45,.91,2.55);
      }
    }
    for(let i=1;i<16;i++)wire(vertex(i/16,1,-1),vertex(i/16,1,1),.85,0,.42,3.6);
    wire([155,151,-73],[155,151,73],5.5,0,.95,2.5);
    wire([-246,-176,-95],[-246,-176,95],10,.83,.96,2.4);
    for(let s of [-1,1])wire([-246,-176,s*95],[-246,-176,s*107],11,0,1.25,2.35);
    for(let y=-49;y<=49;y+=2.78)for(let x=-49;x<=49;x+=2.78){
      if(abs(x)>13&&abs(y)>13)continue;
      const edge=abs(x)>46||abs(y)>46||Math.min(abs(x),abs(y))>10;
      for(let z=-8;z<9;z+=edge?3:16)dot(plus,x,y,z,1,z===8?1:.4,1.74);
    }
  }
  function device(){
    const outline=(x,y,w,h,r,z,stroke,c,power,sep=2.7)=>{
      for(let k=0;k<4;k++){
        let a=k*tau/4,sx=cos(a)-sin(a),sy=sin(a)+cos(a);
        const cx=x+sx*(w/2-r),cy=y+sy*(h/2-r);
        pipe(phone,t=>[cx+r*cos(a+t*tau/4),cy+r*sin(a+t*tau/4),z],r*tau/4,stroke,c,power,sep);
        const end=[cx+r*cos(a),cy+r*sin(a),z];
        line(phone,end,[end[0]+sin(a)*(w-2*r),end[1]-cos(a)*(h-2*r),z],stroke,c,power,sep);
      }
    };
    outline(0,0,284,550,44,11,3.6,0,1.15,2.35);
    outline(0,0,284,550,44,-10,3.6,0,.87,2.5);
    for(let i=-7;i<10;i+=4)outline(0,0,284,550,44,i,.1,0,.48,3.6);
    outline(0,0,264,530,35,12,1,.36,.67);
    line(phone,[-24,-242,13],[24,-242,13],6,.85,.94,2.65);
    line(phone,[-38,249,13],[38,249,13],1.6,1,.86);
    outline(0,-173,215,40,19,14,1.45,.42,.85);
    pipe(phone,t=>[-82+8*cos(t*tau),-175+8*sin(t*tau),14],51,1,1,.93,2);
    line(phone,[-76,-169,14],[-70,-163,14],.8,1,.93,2);
    // Produce, fish and milk pictograms in the recommendation row.
    const icon=(x,curve,len)=>pipe(phone,t=>{
      const [u,v]=curve(t); return [x+u,123+v,15];
    },len,.81,.98,1.1,1.71);
    icon(-76,t=>[14*sin(t*tau)*(1+.24*cos(t*tau)),4-13*cos(t*tau)+2.8*cos(t*tau*2)],92);
    icon(-76,t=>[5+6*cos(t*tau),-13+2.9*sin(t*tau)-3*cos(t*tau)],31);
    for(const side of [-1,1]){
      icon(0,t=>[14-t*25,side*9.5*sin(t*3.07)],36);
      icon(0,t=>[-9-7*t,side*8*t],11);
      icon(76,t=>[side*(6+4*t*t*t),t*13-15],15);
      icon(76,t=>[side*10,t*18-2],18);
    }
    icon(0,t=>[-16,t*16-8],16);
    icon(0,t=>[6+1.2*cos(t*tau),-1+1.2*sin(t*tau)],9);
    icon(76,t=>[15*t-7.5,-16],15);
    icon(76,t=>[20*t-10,16],20);
    icon(76,t=>[20*t-10,0],20);
    for(let i=0;i<3;i++){
      const x=i*76-76;
      outline(x,123,62,62,11,14,1.25,.18,.74);
      for(let k=0;k<18;k++)for(let j=0;j<18;j++){
        dot(phone,x+(k-8.5)*3,123+(j-8.5)*3,14,.06,.20*random(),1.42);
      }
      line(phone,[x-27,169,14],[x+12,169,14],1.05,.63,.88);
    }
    for(let x=-103;x<=103;x+=2.32)for(let y=-17;y<18;y+=2.35){
      if(hypot(Math.max(0,abs(x)-85),y)<17.6)dot(phone,x,209+y,14,0,1,1.69);
    }
    outline(0,209,212,38,18,14,1,0,1.1);
  }
  function surround(){
    // One broad cloth of points traces the aisle, low behind the title.
    for(let i=0;i<340;i++)for(let j=0;j<48;j++){
      const u=i/339,v=j/47;
      dot(field,u,v,random(),0,.12+.88*random(),.86+random()*.68);
    }
    for(let i=0;i<2600;i++){
      const a=random()*tau,r=185+random()*320;
      dot(dust,r*cos(a),r*sin(a)*.78,noise()*215,random()<.09?1:0,random()**4,.8+1.5*random());
    }
  }
  function pack(){
    seed=83;
    trolley();device();surround();
    const data=[];
    // A smaller set stays together as the cart icon. The other points
    // peel off into a continuous ribbon, each column docking along the device.
    const append=(a,b,kind,u=random(),v=random())=>data.push(...a,...b,kind,u,v,noise());
    const loose=[];
    for(const a of cart){
      const spread=random()<.036?24:(random()<.10?3:0);
      const x=a.map((q,i)=>i<3?q+noise()*spread:(i===4&&spread?q*.6:q));
      if(!spread && random()<.28)append(x,a,.25);
      else loose.push(x);
    }
    const angle=([x,y,z])=>Math.atan2(y-.20*x,x-z*.44);
    loose.sort((a,b)=>angle(a)-angle(b));
    while(phone.length<loose.length)phone.push(phone[Math.floor(random()*phone.length)]);
    phone.sort((a,b)=>angle(a)-angle(b));
    const lanes=51, steps=Math.ceil(loose.length/lanes);
    loose.forEach((a,i)=>append(a,phone[i],0,(Math.floor(i/lanes))/steps,(i%lanes)/(lanes-1)));
    for(const [arr,id] of [[plus,1],[field,2],[dust,3]])for(const a of arr)append(a,a,id);
    cart.length=phone.length=plus.length=dust.length=field.length=0;
    return new Float32Array(data);
  }
  // 0–1.9 s: cart · 1.9–5.3 s: unfold · 5.3–8.14 s: phone · 8.14–12 s: return.
  // seed.x selects the shell (0), persistent icon (.25), plus (1) or background (2,3).
  const vertex=`
    precision highp float;
    attribute vec3 a,b,inkA,inkB;
    attribute vec4 seed;
    uniform float time,pixel,glow;
    varying vec3 rgb;
    const float TAU=6.2831853;
    mat2 turn(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
    vec3 tilt(vec3 p,float yaw,float pitch,float roll){
      p.xz=turn(yaw)*p.xz;
      p.yz=turn(-pitch)*p.yz;
      p.xy=turn(roll)*p.xy;
      return p;
    }
    void main(){
      float t=time*TAU/12.;
      vec3 ink=inkA;
      vec2 pos;
      float gain=1.;
      float phase=(seed.y+seed.w)*TAU;
      float shimmer=sin(phase+4.*t);
      float sweep=time+seed.w*.002;
      float f=smoothstep(1.90,5.30,sweep)-smoothstep(8.14,11.54,time-seed.w*.002);

      float yaw=.49+.19*sin(t+.05);
      float roll=-.295+.06*sin(t-.6);
      float pitch=.25+.05*cos(t+.6);
      float mobileYaw=-.35+.30*sin(t+.9);
      float mobileTilt=.178+.08*sin(t);
      if(seed.x<1.5){
        vec3 p;
        if(seed.x<.5){
          vec3 A=tilt(a,yaw,pitch,roll)*1.07+vec3(7.,16.,0.);
          vec3 B=tilt(b,mobileYaw,.12,mobileTilt);
          float v=seed.z;
          float u=seed.y;
          float k=TAU*(u-.5);
          float spin=(f-.5)*2.67;
          float phi=k+spin+v*.37;
          float fold=smoothstep(.025,.355,f)*(1.-smoothstep(.645,.975,f));
          float rad=240.+70.*(v-.5)*cos(3.*phi+spin)+28.*sin(phi*3.-spin*1.3+v*2.);
          vec3 ribbon=vec3(
            rad*cos(phi),
            rad*sin(phi)*.93+42.*cos(phi*2.+v*2.-spin),
            140.*sin(phi*2.+spin)+105.*(v-.5));
          ribbon.xy+=seed.w*vec2(.28,.32);
          p=mix(mix(A,B,f),ribbon,fold);
          ink=mix(inkA,inkB,f);
          ink.x+=.038*smoothstep(-38.,162.,p.z);
          ink.x=mix(ink.x,.015+pow(v,18.)*.28,fold);
          ink.z=mix(ink.z,1.63,fold);
          gain=.20+.87*smoothstep(-153.,104.,p.z);
          gain*=.96+.09*shimmer+.48*pow(max(0.,cos(a.y*.021-2.*t)),12.);
          gain=mix(gain,gain*1.16+.11,f);
          gain=mix(gain,.73+.27*cos(phi*2.)+.22*cos(spin+v*7.),fold);
          ink.y=mix(ink.y,.93,fold);
          if(seed.x>.1){
            float h=smoothstep(2.13,4.80,time)-smoothstep(8.54,11.18,time);
            vec3 icon=tilt(a,.96,.32,-.25)*.311+vec3(-1.,-36.,24.);
            p=mix(A,tilt(icon,mobileYaw,.12,mobileTilt),h);
            ink=inkA;
            ink.z*=1.-.42*h;
            gain=mix(gain,.52+.49*smoothstep(-12.,46.,icon.z),h);
            ink.x=mix(ink.x,.96,fold);
          }
        }else{
          vec3 A=tilt(a,.12+.47*sin(t*2.),.21*cos(t*2.),roll*.66)+vec3(22.,-215.+7.*sin(t*3.),24.);
          vec3 B=tilt(a*.34+vec3(56.,-103.,33.),mobileYaw,.12,mobileTilt);
          float u=smoothstep(2.18,4.90,time)-smoothstep(8.57,11.22,time);
          p=mix(A,B,u);
          p.xy+=4.*u*(1.-u)*vec2(59.,-13.);
          p.xy+=vec2(0.,9.)*(smoothstep(1.,1.64,time)-smoothstep(1.64,2.63,time));
          ink.z*=1.-u*.53;
          gain=.94;
        }
        float view=1520./(1520.-p.z);
        pos=p.xy*view+vec2(913.,353.+7.*sin(2.*t));
        ink.z*=view;
      }else if(seed.x<2.5){
        float u=a.x,v=a.y;
        float x=u*1510.-112.;
        float w=(x-870.)*.006;
        float y=507.+(v-.5)*171.+44.*sin(w+v*2.+t)+18.*sin(w*1.53+v*3.-t)
          -105.*smoothstep(1030.,1340.,x);
        pos=vec2(x+v*90.,y+f*(84.*sin(w*1.65+t+v)-93.));
        gain=(.54+f*.44)*smoothstep(293.,891.,x)*(.85+.15*cos(w*2.+v*7.+t))*sin(3.14159*v);
        ink.z=1.5+.22*sin(w+v*5.+t);
      }else{
        pos=vec2(905.,343.)+turn(.22*sin(t))*a.xy;
        pos.xy+=vec2(24.*cos(t+phase),17.*sin(2.*t+phase));
        gain=(.4+.26*shimmer)*smoothstep(476.,755.,pos.x);
      }
      gain*=smoothstep(465.,612.,pos.x);
      vec3 red=vec3(1.,.078,.133), white=vec3(.94,.973,1.);
      rgb=mix(red,white,ink.x)*ink.y*gain*1.17;
      float sz=ink.z;
      if(glow>.5){rgb*=.022;sz*=6.7;}
      gl_Position=vec4(pos.x/640.-1.,1.-pos.y/360.,0.,1.);
      gl_PointSize=max(1.,sz*pixel);
    }`;
  const fragment=`
    precision highp float;
    varying vec3 rgb;
    uniform float glow;
    void main(){
      vec2 uv=gl_PointCoord*2.-1.;
      float d=dot(uv,uv);
      float alpha=glow>.5?exp(-4.8*d):1.-smoothstep(.25,1.,d);
      gl_FragColor=vec4(rgb*alpha,1.);
    }`;
  function renderer(){
    const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:false});
    if(!gl)return;
    const prog=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(prog,shader);
    }
    gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const data=pack(), pointCount=data.length/16;
    const buf=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    for(const [key,count,start] of [['a',3,0],['inkA',3,3],['b',3,6],['inkB',3,9],['seed',4,12]]){
      const id=gl.getAttribLocation(prog,key);
      gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,count,gl.FLOAT,false,64,start*4);
    }
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
    const time=gl.getUniformLocation(prog,'time'),glow=gl.getUniformLocation(prog,'glow');
    gl.uniform1f(gl.getUniformLocation(prog,'pixel'),canvas.width/1280);
    gl.clearColor(.004,.004,.009,1);
    let previous=-1;
    return (t)=>{
      const pct=Math.max(0,Math.min(1,Math.min((t%12-3.23)/.81,(10.24-t%12)/.81)));
      if(pct!==previous){
        hero.style.setProperty('--mix',String(pct*pct*(3-2*pct)));
        previous=pct;
      }
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(time,t%12);
      for(let pass=1;pass>=0;pass--){
        gl.uniform1f(glow,pass);
        gl.drawArrays(gl.POINTS,0,pointCount);
      }
    };
  }
  // The poster owns print, preview, reduced motion and machines without WebGL.
  let draw, raf=0, last=null, elapsed=0, lost=false;
  const paper=matchMedia('print');
  function step(now){
    if(last!==null)elapsed+=Math.min(.08,(now-last)*.001);
    last=now;
    draw(elapsed);
    raf=requestAnimationFrame(step);
  }
  function sync(){
    cancelAnimationFrame(raf);
    last=null;
    canvas.style.visibility='hidden';
    if(!hero.classList.contains('is-active')){
      elapsed=0;
      return;
    }
    if(document.hidden||calm.matches||paper.matches||lost)return;
    if(draw===undefined){
      try { draw=renderer()||null; }
      catch(error){ console.warn('Cover poster active.',error); draw=null; }
    }
    if(!draw)return;
    draw(elapsed);
    canvas.style.visibility='visible';
    raf=requestAnimationFrame(step);
  }
  new MutationObserver(sync).observe(hero,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',sync);
  calm.addEventListener('change',sync);
  paper.addEventListener('change',sync);
  canvas.addEventListener('webglcontextlost',e=>{ e.preventDefault(); lost=true; sync(); });
  canvas.addEventListener('webglcontextrestored',()=>{ lost=false; draw=undefined; sync(); });
  sync();
})();
