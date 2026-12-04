var e=`
#if defined(SLEEVE_MODE) && SLEEVE_MODE >= 40 && SLEEVE_MODE <= 42
float vh31(vec3 p){if(uSeed>.5)p+=sdO();p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float vn3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(vh31(i),vh31(i+vec3(1.,0.,0.)),f.x),mix(vh31(i+vec3(0.,1.,0.)),vh31(i+vec3(1.,1.,0.)),f.x),f.y),
            mix(mix(vh31(i+vec3(0.,0.,1.)),vh31(i+vec3(1.,0.,1.)),f.x),mix(vh31(i+vec3(0.,1.,1.)),vh31(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}
float vfbm2(vec3 p){return .5*vn3(p)+.25*vn3(p*2.03+vec3(1.7,9.2,4.1));}
float vfbm(vec3 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn3(p);p=p*2.02+vec3(1.7,9.2,4.1);a*=.5;}return s;}
float vridged(vec3 p){float s=0.,a=.5;for(int i=0;i<4;i++){float r=1.-abs(vn3(p)*2.-1.);s+=a*r*r;p=p*2.07+vec3(3.1,1.7,5.3);a*=.5;}return s;}
vec2 vrot2(vec2 v,float a){float s=sin(a),c=cos(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}
/* the presets' settings (labs/holo/holo-presets.js), one block per shape */
#if SLEEVE_MODE == 41
const float VSCALE=1.25,VROT=0.,VSQ=1.,VSWIRL=0.,VDENS=1.3,VVEINS=1.6,VVSHARP=1.3,VGLOW=1.2,VCORE=.35,VABS=.7,VTHIN=1.4,VCON=.8,VSHAD=1.2,VGAS=1.,VWARP=1.,VSEED=.3,VFLOW=.5;
#elif SLEEVE_MODE == 42
const float VSCALE=1.4,VROT=-20.,VSQ=.6,VSWIRL=1.,VDENS=1.,VVEINS=1.,VVSHARP=1.,VGLOW=1.,VCORE=1.,VABS=.5,VTHIN=1.,VCON=.6,VSHAD=1.,VGAS=1.,VWARP=1.,VSEED=.3,VFLOW=.5;
#else
const float VSCALE=1.2,VROT=0.,VSQ=1.,VSWIRL=0.,VDENS=1.,VVEINS=1.,VVSHARP=1.,VGLOW=1.,VCORE=1.,VABS=.6,VTHIN=1.,VCON=.6,VSHAD=1.,VGAS=1.,VWARP=1.,VSEED=.3,VFLOW=.5;
#endif
vec3 vN0,vN1,vN2,vN3;
/* the palette from the commander: a dark and a light of the accent, a pale counter-colour, near-white; Commander tint turns the counter-colour */
void volPal(){
 if(uCTint<.5){
#if SLEEVE_MODE == 41
  vN0=vec3(.6,.23,.08);vN1=vec3(1.,.81,.66);vN2=vec3(.66,.78,1.);vN3=vec3(1.);
#elif SLEEVE_MODE == 42
  vN0=vec3(.16,.12,.42);vN1=vec3(.5,.61,1.);vN2=vec3(1.,.82,.91);vN3=vec3(1.,.96,.86);
#else
  vN0=vec3(.42,.05,.22);vN1=vec3(1.,.35,.63);vN2=vec3(.48,.54,1.);vN3=vec3(1.,.95,.97);
#endif
  return;}
 vec3 c=uCTint<1.5?primC():uAcc;float sh=uCTint<1.5?0.:(uCTint<2.5?.9:-.9);
 vN0=hueRot(c,-.2)*.45;vN1=mix(c,vec3(1.),.45);vN2=mix(hueRot(c,2.6+sh),vec3(1.),.4);vN3=vec3(1.,.98,.95);}
vec3 vramp(float x){x=clamp(x,0.,1.)*3.;return x<1.?mix(vN0,vN1,x):x<2.?mix(vN1,vN2,x-1.):mix(vN2,vN3,x-2.);}
/* sleeve space (p, depth fraction into the slab) to nebula space: the holo card is .63 wide, the sleeve 2.5, so 0.3 card units = 1.19 here */
vec3 toNebS(vec2 q,float zf){vec2 o=q/(1.19*VSCALE);o=vrot2(o,radians(VROT));o.y/=VSQ;float z=(zf-.5)*1.6;float r=length(o);
 o=vrot2(o,VSWIRL*.5/(.45+r)+uT*VSWIRL*.02);o*=1.+sin(uT*.4)*.009;return vec3(o,z);}
float vgD;vec3 vgC;float vgV;
void vfield(vec3 v){float rr=length(vec3(v.xy,v.z*.8));vgD=0.;vgC=vec3(0.);vgV=0.;if(rr>1.7)return;
 vec3 p=v+VSEED*17.,fl=vec3(0.,0.,uT*VFLOW*.05);
 vec3 w=vec3(vfbm2(p*.9+fl),vfbm2(p*.9+vec3(5.2,1.3,2.8)-fl),vfbm2(p*.9+vec3(9.1,4.7,7.3)))-.375;vec3 pw=p+w*1.6*VWARP;
 float gas=clamp(vfbm(pw*1.3)*1.15,0.,1.);float S;vec3 c;float vein;
#if SLEEVE_MODE == 41
 vein=0.;gas=pow(gas,1.+VCON);
 float sr=.8+(vfbm2(p*.7+3.)-.375)*.7;float shellM=exp(-pow((rr-sr)/.3,2.));float inner=smoothstep(sr,sr*.25,rr);
 vec3 fq=pw*3.3;float a1=vfbm2(fq)-.375,b1=vfbm2(fq+vec3(7.1,3.3,1.9))-.375;float a2=vfbm2(fq*2.3+11.)-.375,b2=vfbm2(fq*2.3+vec3(2.7,9.4,5.5))-.375;
 float fw=.026/(.45+.55*VTHIN);float L1=exp(-(a1*a1+b1*b1)/(fw*fw)),L2=exp(-(a2*a2+b2*b2)/(fw*fw*.5));
 float lines=(L1+L2*(.45+.35*VVSHARP))*(shellM+inner*.55);float haze=inner*(.45+.55*gas);
 S=lines*9.*VVEINS+haze*.3*VGAS;vein=clamp(lines*1.6,0.,1.);
 vec3 lc=mix(vN1*1.25,vN0*1.5,smoothstep(sr*.7,sr*1.2,rr));c=mix(vN2*(1.+.6*gas),lc,clamp(lines*3.,0.,1.));
 const float GAIN=1.;
#else
 float rg=vridged(pw*3.+4.);float crest=.76-.06*VTHIN;vein=smoothstep(crest,crest+.12/(1.+VVSHARP*.6),rg);vein*=vein;gas=pow(gas,1.+VCON);
#if SLEEVE_MODE == 42
 float r=length(v.xy),ang=atan(v.y,v.x),arm=.5+.5*cos(2.*ang-log(r+.05)*4.+gas*1.5);
 S=exp(-v.z*v.z*22.)*smoothstep(1.3,.1,r)*(pow(arm,3.)*(.6+gas)*VGAS+vein*arm*VVEINS*.8)+exp(-r*r*18.)*.8;
 c=mix(vN3,mix(vN2,vN1,smoothstep(.3,.9,r)),smoothstep(.05,.3,r));c=mix(c,vN0,(1.-arm)*.6);
#else
 float env=smoothstep(1.35,.25,rr+(gas-.5)*.9),cav=smoothstep(.22,.55,rr+(gas-.5)*.5),bill=smoothstep(.36,.72,gas);
 S=env*cav*(bill*1.5*VGAS+vein*.7*VVEINS);float front=exp(-pow((rr+(gas-.5)*.5-.4)/.12,2.));
 c=vramp(gas*.5+vein*.4+front*.4);c=mix(c,vN3,front*.35);
#endif
 const float GAIN=6.;
#endif
 vgD=max(S,0.)*VDENS*GAIN;vgC=c;vgV=vein;}
/* march the view ray (tangent space, z into the card) through a slab \`depth\` deep: front-to-back emission and absorption */
vec4 volMarch(vec2 p,vec3 rd,float jit,float depth){if(rd.z>-.02)rd.z=-.02;float slab=.516*max(depth,.05);
 float len=slab/-rd.z;const int N=40;float dt=len/float(N);vec3 pos=vec3(p,0.)+rd*dt*jit;vec3 col=vec3(0.);float T=1.;
 float ds=dt/slab*1.6,corek=5.;
 for(int i=0;i<N;i++){if(T<.015)break;vec3 v=toNebS(pos.xy,-pos.z/slab);vfield(v);
  if(vgD>.002){float rr=length(vec3(v.xy,v.z*.8));vec3 tc=-v*.33,sp=v+VSEED*17.;float od=vfbm2(sp*1.3+tc*1.3)+vfbm2(sp*1.3+tc*2.6);
   float shade=exp(-od*VSHAD*1.6*VDENS);float core=exp(-rr*rr*corek);
   float light=VGLOW*(.2+1.2*exp(-rr*1.8))*shade*(1.+vgV*1.2)+core*VCORE*.6;
   float a=1.-exp(-vgD*ds*2.4);col+=T*vgC*light*a;T*=1.-a*clamp(VABS*1.4,0.,1.);}
  pos+=rd*dt;}
 vec2 c0=toNebS(p,0.).xy;col+=vN3*exp(-dot(c0,c0)*corek*6.)*VCORE*.5*T;
 return vec4(min(col,vec3(1.6)),T);}
#endif
`,t=`
#if defined(SLEEVE_MODE) && SLEEVE_MODE >= 45 && SLEEVE_MODE <= 49
/* organic cracks: the thin crest of a domain-warped noise field, with a finer branching set where a mask allows */
float obVein(vec2 q){vec2 w=vec2(fbm(q*.9),fbm(q*.9+5.2))*1.3;float a=abs(fbm(q*1.5+w)-.5),b=abs(fbm(q*3.4+w*1.6+7.)-.5);
 float wa=.024*ew(),wb=.012*ew();float v1=1.-smoothstep(wa*.5,wa,a),v2=(1.-smoothstep(wb*.5,wb,b))*smoothstep(.45,.6,fbm(q*1.2+3.));return max(v1,v2);}
/* the booster shell's lava ramp, tintable by Commander tint */
vec3 lavaRamp(float n){vec3 c=mix(wT(vec3(.25,.02,0.),.8),wT(vec3(1.6,.32,.03),.8),smoothstep(.15,.6,n));return mix(c,wT(vec3(2.4,1.5,.55),.4),smoothstep(.72,.98,n));}
float artLum(vec2 uv){return dot(texture2D(uArt,uv).rgb,vec3(.3,.59,.11));}
#endif
`,n=`
#if defined(SLEEVE_MODE) && (SLEEVE_MODE == 60 || (SLEEVE_MODE >= 100 && SLEEVE_MODE <= 104))
/* per cut: refractive index, fire, depth, table share, room flash, pavilion layers, blur, pavilion share, sparkle, absorption, crown steps, corner cut */
#if SLEEVE_MODE == 100
const float GIOR=2.42,GDISP=1.2,GDEPTH=3.,GTABLE=.3,GENV=2.6,GBOUNCE=6.,GBLUR=1.3,GBACK=.9,GSPARK=.7,GABS=.6,GSTEPS=5.,GCUT=.5;
#elif SLEEVE_MODE == 101
const float GIOR=2.42,GDISP=1.,GDEPTH=1.6,GTABLE=.4,GENV=2.4,GBOUNCE=4.,GBLUR=1.2,GBACK=.8,GSPARK=.5,GABS=.5,GSTEPS=2.,GCUT=.06;
#elif SLEEVE_MODE == 102
const float GIOR=2.6,GDISP=1.1,GDEPTH=2.2,GTABLE=.45,GENV=2.6,GBOUNCE=6.,GBLUR=1.4,GBACK=.85,GSPARK=.6,GABS=.5,GSTEPS=3.,GCUT=.22;
#elif SLEEVE_MODE == 103
const float GIOR=2.42,GDISP=1.4,GDEPTH=1.5,GTABLE=.25,GENV=2.8,GBOUNCE=4.,GBLUR=1.1,GBACK=.8,GSPARK=.8,GABS=.45,GSTEPS=3.,GCUT=.02;
#elif SLEEVE_MODE == 104
const float GIOR=2.6,GDISP=1.3,GDEPTH=3.2,GTABLE=.35,GENV=2.9,GBOUNCE=6.,GBLUR=1.5,GBACK=.9,GSPARK=.75,GABS=.55,GSTEPS=6.,GCUT=.32;
#else
const float GIOR=2.6,GDISP=1.08,GDEPTH=2.5,GTABLE=.45,GENV=2.73,GBOUNCE=6.,GBLUR=1.54,GBACK=.85,GSPARK=.63,GABS=.51,GSTEPS=3.,GCUT=.2;
#endif
const float GU=3.97;
vec3 gOct(vec2 p,vec2 hs,float cut){vec2 a=abs(p);float ax=a.x-hs.x,ay=a.y-hs.y,ac=(a.x+a.y-(hs.x+hs.y-cut))*.7071;vec2 dir;float m;
 if(ax>ay&&ax>ac){m=ax;dir=vec2(sign(p.x),0.);}else if(ay>ac){m=ay;dir=vec2(0.,sign(p.y));}else{m=ac;dir=vec2(sign(p.x),sign(p.y))*.7071;}
 return vec3(dir,-m);}
vec3 gArt(vec2 uv,float bias){uv=1.-abs(1.-mod(uv,2.));return texture2D(uArt,uv,bias).rgb;}
vec3 gTint(float path){vec3 tc=clamp(uAcc/max(max(uAcc.r,uAcc.g),max(uAcc.b,.05)),.03,1.);return pow(tc,vec3(GABS*path));}
/* the flakes' and layers' hash takes the copy's seed (textures only; the cut and the setting never move) */
float gH(vec2 p){float h=dot(p,vec2(127.1,311.7));if(uSeed>.5)h+=sdO();return fract(sin(h)*43758.5453);}
/* Pattern scale on a single stone is its crown steps (the pavés scale their cells instead); Depth is the stone's depth; Age is its fire */
#if SLEEVE_MODE == 101 || SLEEVE_MODE == 103
float gN(){return GSTEPS;}
#else
float gN(){return max(1.,floor(GSTEPS*scl()+.5));}
#endif
float gRing(float t,float cw,out float slope){float n=gN();if(t>=cw){slope=0.;return n;}float r=floor(t/cw*n);slope=mix(.9,.32,r/max(n-1.,1.));return r;}
float gBox(vec3 R,vec3 L0,vec3 L1){float a=dot(R,L0),b=dot(R,L1);return .55*pow(smoothstep(.95,.997,a),2.)+.18*smoothstep(.85,.99,a)+.3*pow(smoothstep(.95,.995,b),2.);}
/* one stone: p local to its centre, hs its half size, c0 where its centre falls on the card (uv), V the view in the face frame; sz scales
   the cut's lengths to the stone (1 = a whole-sleeve stone) */
vec3 gemStone(vec2 p,vec2 hs,vec2 c0,vec3 V,float sz){vec2 uC=uSize;vec2 tuv=c0+p/uC;float cut=GCUT*sz;
 vec3 L0=normalize(vec3(-.45,.6,.75)),L1=normalize(vec3(.55,.35,.8));vec2 o=V.xy/max(V.z,.35);
 float n=gN(),cw=mix(.24,.08,GTABLE)*GU*sz,dz=.03*GDEPTH*GU*sz*uDepth;
 vec3 g=gOct(p,hs,cut);float t=max(g.z,0.),slope,ring=gRing(t,cw,slope),onT=step(n-.5,ring);
 vec3 N=normalize(vec3(g.xy*slope,1.));float ndv=max(dot(N,V),0.),r0=(1.-GIOR)/(1.+GIOR);r0*=r0;float F=r0+(1.-r0)*pow(1.-ndv,5.);
 float bend=1.-1./GIOR;vec2 sh=-o*dz*bend-g.xy*slope*.07*bend*GDEPTH*GU*sz*uDepth;
 float rimT=onT*(1.-smoothstep(0.,.06*GU*sz,t-cw));float bias=GBLUR*(rimT*2.4+(1.-onT)*(1.+(n-ring)*.5));
 vec2 dsp=(g.xy*slope+o*.35)*.007*GDISP*GU*sz*(1.+uAge*2.);vec3 face;
 face.r=gArt(tuv+(sh+dsp)/uC,bias).r;face.g=gArt(tuv+sh/uC,bias).g;face.b=gArt(tuv+(sh-dsp)/uC,bias).b;face*=gTint(mix(1.,.6,onT));
 vec3 deep=vec3(0.);float tr=1.,wsum=0.;
 for(int k=1;k<=6;k++){float fk=float(k);if(fk>GBOUNCE)break;
  vec2 q=(p-o*fk*dz*.6)*(1.+fk*.2);vec3 gq=gOct(q,hs,cut);
  float inQ=step(0.,gq.z),np2=n+3.,uq=max(gq.z,0.)/(hs.x*.98)*np2,rq=min(floor(uq),np2-1.);float sq=mix(.9,.25,rq/(np2-1.));
  vec3 np=normalize(vec3(-gq.xy*sq,1.));float flip=mod(rq+fk,2.)<.5?1.:-1.;
  vec2 auv=c0+(q*(1.-.16*fk)*flip+np.xy*.05*fk*GU*sz)/uC;vec3 a=gArt(auv,GBLUR*(1.6+fk))*gTint(1.+fk*.6);
  vec3 fire;for(int ch=0;ch<3;ch++){float dc=(float(ch)-1.)*.05*GDISP*(1.+uAge*2.);vec3 nc=normalize(np+vec3(gq.xy*dc,0.));fire[ch]=gBox(reflect(-V,nc),L0,L1);}
  float shade=.3+gH(vec2(rq,fk)+floor(gq.xy*2./(GU*sz)));float lq=1.-smoothstep(0.,.14,abs(fract(uq+.5)-.5));
  vec3 lay=a*shade*(1.-.55*lq)+fire*mix(vec3(1.),gTint(1.+fk*.6),.5)*.8*(1.+uAge*2.)+lq*.08*fire;
  deep+=tr*lay*inQ;wsum+=tr*inQ;tr*=.58;}
 deep/=max(wsum,1e-3);
 vec3 body=mix(face,deep,clamp(GBACK*mix(.65,.42,onT),0.,1.));
 body*=.8+.45*clamp(dot(N.xy,normalize(L0.xy+1e-4))*1.4,-1.,1.);
 body*=mix(1.,.62+.75*smoothstep(.2,.95,dot(reflect(-V,N),L0)),(1.-onT)*.8);
 vec3 R=normalize(reflect(-V,N)+vec3(p/(GU*sz)*.9,0.));float u=t/cw*n,across=sin(3.14159*fract(u));
 float flash=gBox(R,L0,L1)*mix(.2+.8*across*across,.4,onT)*.8*(1.+uAge);vec3 room=gArt(.5+R.xy*.35,6.)*.6+.08;
 float db=abs(fract(u+.5)-.5)*cw/n;float ridge=(1.-smoothstep(0.,fwidth(t)*1.3+1e-5,db))*step(t,cw+.002*GU*sz)*step(.003*GU*sz,t);
 float rcatch=pow(max(dot(reflect(-L0,normalize(vec3(g.xy*.8,1.))),V),0.),6.);
 vec3 col=body*(1.-F)+(room*F+flash*(.75+.25*cos(6.2832*(u*.37+vec3(0.,.33,.67)))))*GENV+ridge*(.06+.6*rcatch)*GENV;
 vec3 fx=vec3(0.),Hh=normalize(L0+V);
 for(int k=0;k<4;k++){float fk=float(k),z=(.003+fk*.012*GDEPTH)*GU*sz*uDepth,cs=(.0065+fk*.002)*GU;
  vec2 gg=(p-o*z)/cs+fk*7.3+c0*31.,id=floor(gg),f=fract(gg)-.5;float h1=gH(id),h2=gH(id+3.1),h3=gH(id+9.7);
  vec2 d=f-(vec2(h1,h2)-.5)*.6;vec3 nf=normalize(vec3((h1-.5)*1.6,(h2-.5)*1.6,1.));
  float lit=pow(max(dot(nf,Hh),0.),200.-fk*30.),r=.07+fk*.05;vec3 c=mix(vec3(1.),.5+.5*cos(6.2832*(h3*3.+vec3(0.,.33,.67))),.45);
  fx+=c*exp(-dot(d,d)/(r*r))*lit*(7.-fk*1.2)*step(h3,.3)*gTint(.6+fk*.5);}
 return col+fx*GSPARK*.6*(1.+uAge*1.5);}
/* the metal the stones are set in, between them: polished, takes the room and the key light */
vec3 gMetal(vec3 V,vec2 tl){vec3 n=normalize(vec3(tl,1.));vec3 R=reflect(-V,n);vec3 mc=vec3(.86,.86,.9);
 return mc*(mix(vec3(.06),vec3(.8,.82,.86),smoothstep(-.4,.8,R.y))*.6+vec3(1.)*pow(max(dot(R,normalize(vec3(-.45,.6,.75))),0.),40.)*1.6);}
#endif
`,r=`
#if defined(SLEEVE_MODE) && SLEEVE_MODE >= 61 && SLEEVE_MODE <= 63
const float SCW=.63,SCH=.88,SGU=3.97;
vec3 cvtx(float i,float j,float nx,float ny,float hmin,float hmax,float sd){float hw=SCW*.5+.006,hh=SCH*.5+.006;
 bool edge=i<.5||j<.5||i>nx-.5||j>ny-.5;vec2 b=vec2(-hw+i/nx*hw*2.,-hh+j/ny*hh*2.);
 vec2 jr=edge?vec2(0.):(hash2(vec2(i,j)+sd)-.5)*vec2(hw*2./nx,hh*2./ny)*.95;
 return vec3(b+jr,edge?.002:hmin+hash(vec2(i,j)+sd+17.)*(hmax-hmin));}
vec3 sBary(vec2 p,vec2 a,vec2 b,vec2 c){vec2 v0=b-a,v1=c-a,v2=p-a;float d00=dot(v0,v0),d01=dot(v0,v1),d11=dot(v1,v1),d20=dot(v2,v0),d21=dot(v2,v1);
 float den=d00*d11-d01*d01;float v=(d11*d20-d01*d21)/den,w=(d00*d21-d01*d20)/den;return vec3(1.-v-w,v,w);}
/* the facet under q: its plane's normal (card frame, z out), height, smallest barycentric (distance to its edge) and an id */
void crustAt(vec2 q,float nx,float ny,float hmin,float hmax,float sd,out vec3 nrm,out float dep,out float bm,out float fid){
 float hw=SCW*.5+.006,hh=SCH*.5+.006;vec2 c0=floor(vec2((q.x+hw)/(hw*2.)*nx,(q.y+hh)/(hh*2.)*ny));
 nrm=vec3(0.,0.,1.);dep=0.;bm=1.;fid=0.;bool found=false;
 for(int dj=-1;dj<=1;dj++)for(int di=-1;di<=1;di++){vec2 ij=c0+vec2(float(di),float(dj));
  if(!found&&ij.x>=0.&&ij.y>=0.&&ij.x<=nx-1.&&ij.y<=ny-1.){
   vec3 A=cvtx(ij.x,ij.y,nx,ny,hmin,hmax,sd),B=cvtx(ij.x+1.,ij.y,nx,ny,hmin,hmax,sd),C=cvtx(ij.x,ij.y+1.,nx,ny,hmin,hmax,sd),D=cvtx(ij.x+1.,ij.y+1.,nx,ny,hmin,hmax,sd);
   bool fl=hash(ij+sd+31.)<.5;
   for(int t=0;t<2;t++){vec3 P0=fl?A:(t==0?A:B),P1=fl?(t==0?B:D):(t==0?B:D),P2=fl?(t==0?D:C):C;
    vec3 bc=sBary(q,P0.xy,P1.xy,P2.xy);
    if(!found&&bc.x>=-1e-4&&bc.y>=-1e-4&&bc.z>=-1e-4){found=true;nrm=normalize(cross(P1-P0,P2-P0));if(nrm.z<0.)nrm=-nrm;
     dep=dot(bc,vec3(P0.z,P1.z,P2.z));bm=min(bc.x,min(bc.y,bc.z));fid=hash(ij*2.+float(t)+sd);}}}}}
float shCn(vec2 p){return sin(p.x*3.1+sin(p.y*2.3+uT*.7))*sin(p.y*2.7-uT*.5+sin(p.x*1.9))*.5+.5;}
vec3 shSpec6(float t){return clamp(abs(mod(t*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);}
vec3 shArtSoft(vec2 uv,float r){uv=clamp(uv,vec2(.004),vec2(.996));vec3 s=texture2D(uArt,uv,r*160.).rgb*.4;float a=2.39996;
 for(int i=0;i<5;i++){float fi=float(i)+1.;vec2 o=vec2(cos(fi*a),sin(fi*a))*r*sqrt(fi/5.)*vec2(1.,.72);s+=texture2D(uArt,clamp(uv+o,vec2(.004),vec2(.996)),r*120.).rgb*.12;}return s;}
float shRidge(float n){return 1.-abs(n*2.-1.);}
/* FROST RIME'S NUCLEI (20 Nov 2026, Jacob: no frame look, grow organically, each copy its own): five points where the frost starts, from
   the hash, so the copy's seed moves them; frDist is the distance (in fp, x 0 to 1, y 0 to 1.396) to the nearest, each with its own reach */
vec2 frNuc(float k){return vec2(.08,.1)+hash2(vec2(k*7.1,13.7))*vec2(.84,1.196);}
float frDist(vec2 x,out vec2 nc){float nd=9.;nc=vec2(.5,.7);
 for(int k=0;k<5;k++){float fk=float(k);vec2 c=frNuc(fk);float dd=length(x-c)/(.7+.6*hash(vec2(fk*3.3,29.1)));if(dd<nd){nd=dd;nc=c;}}return nd;}
/* one scale of feathered frost: a spine per cell with branches at sixty degrees, the spine pointing away from its nucleus so fronds radiate */
float shFeathers(vec2 p,float sc,float sd){vec2 g=p*sc,n=floor(g),f=fract(g);float bd=9.;vec2 br=vec2(0.),bid=vec2(0.);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=vec2(float(i),float(j)),o=hash2(n+c+sd),r=c+o-f;float d=dot(r,r);if(d<bd){bd=d;br=r;bid=n+c;}}
 vec2 nc;frDist((g+br)/sc,nc);vec2 od=(g+br)/sc-nc;float a=-atan(od.y,od.x+1e-5)+(hash(bid+sd+3.)-.5)*.9;vec2 q=-br;mat2 m0=mat2(cos(a),sin(a),-sin(a),cos(a));vec2 l=m0*q;
 float sp=shRidge(noise(vec2(l.x*9.,l.y*70.)+bid*7.)),dist=sqrt(bd);
 mat2 m1=mat2(.5,.866,-.866,.5),m2=mat2(.5,-.866,.866,.5);vec2 l1=m1*l,l2=m2*l;
 float b1=shRidge(noise(vec2(l1.x*14.,l1.y*110.)+bid*3.))*step(0.,l.x),b2=shRidge(noise(vec2(l2.x*14.,l2.y*110.)+bid*5.))*step(0.,l.x);
 float spine=pow(sp,14.)*smoothstep(.06,0.,abs(l.y))*1.2;
 return clamp(max(spine,pow(max(b1,b2),10.)*.8)*smoothstep(.75,.05,dist),0.,1.);}
vec3 shLava(float n,float heat){vec3 c=mix(wT(vec3(.25,.02,0.),.8),wT(vec3(1.6,.32,.03),.8),smoothstep(.15,.6,n));c=mix(c,wT(vec3(2.4,1.5,.55),.4),smoothstep(.72,.98,n));return c*heat;}
float shLvn(vec2 p,float t){return fbm(p+vec2(fbm(p*1.7+t*.12),fbm(p*1.7-t*.1+4.))*1.4);}
#endif
`,i=`
#if defined(SLEEVE_MODE) && SLEEVE_MODE >= 68 && SLEEVE_MODE <= 75
/* own copies of the back's cell noises, so this block compiles in any material that takes the finish (the edge as well as the back) */
vec3 stVor(vec2 x){vec2 n=floor(x),f=fract(x);float md=8.,md2=8.;vec2 mid=n;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 r=g+hash2(n+g)-f;float dd=dot(r,r);if(dd<md){md2=md;md=dd;mid=n+g;}else if(dd<md2)md2=dd;}
 return vec3(sqrt(md2)-sqrt(md),hash(mid),hash(mid+3.1));}
vec4 stVorP(vec2 x){vec2 n=floor(x),f=fract(x);float md=8.;vec2 mr=vec2(0.),mg=vec2(0.);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 r=g+hash2(n+g)-f;float dd=dot(r,r);if(dd<md){md=dd;mr=r;mg=g;}}
 return vec4(mr,hash(n+mg),sqrt(md));}
/* a marble vein: the thin crest of a domain-warped turbulence */
float mVein(vec2 q,float sc,float w){vec2 wq=vec2(fbm(q*.6*sc),fbm(q*.6*sc+3.3))*2.2;return 1.-smoothstep(0.,w,abs(fbm(q*sc+wq)-.5));}
/* a crackle web that follows the same kind of warp (Nero Marquina's white net) */
float mWeb(vec2 q,float sc){vec2 wq=vec2(fbm(q*.8),fbm(q*.8+5.))*.9;vec3 v=stVor(q*sc+wq*2.);return 1.-smoothstep(0.,.05,v.x);}
/* strata: a warped field cut into terraces by the caller */
float strataH(vec2 q){vec2 w=vec2(fbm(q*.5),fbm(q*.5+7.))*2.5;return fbm(q*.7+w)+.15*fbm(q*3.+w);}
/* the geode's height: 0 on the agate rim, a bowl into the card inside it, crystals growing up off the bowl, tallest near the walls */
float geoH(vec2 q,float D){vec2 g=q*vec2(1.,.78);float r=length(g)+(fbmL(q*1.3+2.)-.5)*.35;const float R0=.95;
 if(r>R0)return 0.;float fl=-D*sqrt(max(0.,1.-r*r/(R0*R0)));vec4 vp=stVorP(q*5.5);float wall=smoothstep(0.,R0,r);
 float tipH=D*(.25+.6*wall)*(1.-smoothstep(0.,.6,vp.w));return min(fl+tipH,-.01*D);}
/* a height's gradient in p from screen-space derivatives (cheap, no extra samples) */
vec2 dGrad(vec2 p,float h){vec2 dx=dFdx(p),dy=dFdy(p);float hx=dFdx(h),hy=dFdy(h),det=dx.x*dy.y-dx.y*dy.x;
 return abs(det)>1e-12?vec2(hx*dy.y-hy*dx.y,hy*dx.x-hx*dy.x)/det:vec2(0.);}
#endif
`,a=`
#if defined(SLEEVE_MODE) && SLEEVE_MODE >= 80 && SLEEVE_MODE <= 89
vec4 raVorP(vec2 x){vec2 n=floor(x),f=fract(x);float md=8.;vec2 mr=vec2(0.),mg=vec2(0.);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 r=g+hash2(n+g)-f;float dd=dot(r,r);if(dd<md){md=dd;mr=r;mg=g;}}
 return vec4(mr,hash(n+mg),sqrt(md));}
vec3 raSpec(float t){return .5+.5*cos(6.2832*(t+vec3(0.,.33,.67)));}
/* polished metal: the colour carries its own reflection, so gold reads as gold and not as white gloss */
vec3 raMet(vec3 c,vec3 n,vec3 v){vec3 r=reflect(-v,n);return c*(envL(r)*.75+.08)+mix(c,vec3(1.),.35)*pow(max(dot(r,L),0.),48.)*1.5;}
/* opal play of colour: warped patches, each a diffraction grating with its own direction, flashing as the view v crosses it */
vec3 raOpal1(vec2 q,vec2 v,float sd){vec2 w=vec2(fbm(q*.9+sd),fbm(q*.9+sd+4.7));vec4 c=raVorP(q*4.2+w*2.6);float h=c.z;
 vec2 dv=vec2(cos(h*37.),sin(h*37.));float a=dot(v,dv);
 float fl=pow(.5+.5*cos(a*8.+h*6.2832+uT*.15),5.)*smoothstep(.62,.25,c.w),pin=.7+.3*sin(dot(q,dv)*46.+h*20.);
 vec3 sp=raSpec(h*.9+a*.9);vec3 ac=hueRot(wT(uAcc,0.),(h-.5)*2.2);sp=mix(sp,ac*1.15,.3);
 return sp*sp*1.3*fl*pin;}
vec3 raOpal(vec2 q,vec2 v,float sd){return (raOpal1(q,v,sd)+raOpal1(q*2.1+7.3,v*1.3,sd+3.)*.55)*(.45+.55*smoothstep(.25,.6,fbm(q*.7+sd+2.)));}
/* a hex grid: xy the offset from the cell centre (inradius .5, flat sides left and right), zw the centre */
vec4 raHex(vec2 q){vec2 s=vec2(1.,1.7320508),h=s*.5,a=mod(q,s)-h,b=mod(q-h,s)-h;vec2 g=dot(a,a)<dot(b,b)?a:b;return vec4(g,q-g);}
float raHexD(vec2 g){vec2 a=abs(g);return max(dot(a,vec2(.5,.8660254)),a.x);}
/* a superellipse radius (sk 2 = oval, higher = cushion) and its outward direction */
float raSE(vec2 e,float sk,out vec2 nr){vec2 a=abs(e)+1e-4;float r=pow(pow(a.x,sk)+pow(a.y,sk),1./sk);
 vec2 sg=vec2(e.x<0.?-1.:1.,e.y<0.?-1.:1.);nr=normalize(sg*pow(a,vec2(sk-1.)));return r;}
/* one scale's outline: 0 coin, 1 teardrop (round top, pointed foot; Shape sharpens it), 2 wide fish scale, 3 teardrop shrunk (seams) */
float raBot(int kind){return kind==0?.56:kind==2?.46:.72+.2*clamp(uShape,0.,1.);}
float raTop(int kind){return kind==0?.56:kind==2?.46:.5;}
float raSd(vec2 l,int kind){
 if(kind==0)return length(l)-.56;
 if(kind==2)return length(l*vec2(.92,1.2))-.55;
 float b=raBot(kind),a=.5,c=(b*b-a*a)/(2.*a),r=c+a;
 float ves=max(length(l-vec2(-c,0.)),length(l-vec2(c,0.)))-r;
 float sd=l.y>0.?length(l)-a:ves;
 return kind==3?sd+.085:sd;}
/* the overlapping scale field (rows .5 apart, each row on top of the one below): xy local, z signed distance, w found;
 shd is the least distance of any scale above it at q+sdir (below zero = in that scale's shadow) */
vec4 raShingle(vec2 q,int kind,vec2 sdir,out vec2 cid,out float shd){vec4 res=vec4(0.,0.,1.,0.);cid=vec2(0.);shd=1.;
 for(int dj=-2;dj<=2;dj++){float j=floor(q.y/.5)+float(dj),off=mod(j,2.)*.5;
  for(int di=-1;di<=1;di++){float i=floor(q.x-off)+float(di);vec2 l=q-vec2(i+off+.5,(j+.5)*.5);float sd=raSd(l,kind);
   if(sd<0.){res=vec4(l,sd,1.);cid=vec2(i,j);shd=1.;}else if(res.w>.5)shd=min(shd,raSd(l+sdir,kind));}}
 return res;}
/* height on a scale: 0 where it tucks under the row above, 1 at its free foot */
float raZ(vec2 l,int kind){float t=raTop(kind);return clamp((t-l.y)/(t+raBot(kind)),0.,1.);}
/* march the field: a point at depth 1-z is seen through the surface at q - po*(1-z) */
vec4 raScales(vec2 q,int kind,vec2 po,vec2 sdir,out vec2 cid,out float shd){vec4 sc=raShingle(q,kind,sdir,cid,shd);
 for(int it=0;it<2;it++){float z=sc.w>.5?raZ(sc.xy,kind):0.;sc=raShingle(q-po*(1.-z),kind,sdir,cid,shd);}
 return sc;}
#endif
`,o=`
#if defined(SLEEVE_MODE) && SLEEVE_MODE >= 80 && SLEEVE_MODE <= 89
#if SLEEVE_MODE == 80
 // OPAL CABOCHON (80): one domed black opal in a gold bezel with milgrain, on a dark plate engraved with a fine burst
 }else if(uMode==80){vec2 hs=uSize*.5-.1,ce=p/(hs*.9),nr;float sk=2.+clamp(uShape,0.,1.)*3.;float r=raSE(ce,sk,nr);
  float fw=fwidth(r)*1.5+1e-4,din=1.-smoothstep(1.-fw,1.,r),z=sqrt(max(1.-r*r,0.)),th=atan(ce.y,ce.x);
  vec2 tl=nr*r/max(z,.2)*.5*din;
  float bzM=smoothstep(1.-fw,1.,r)*(1.-smoothstep(1.075,1.075+fw,r));vec2 bt=nr*(clamp((r-1.)/.075,0.,1.)-.5)*1.8;
  float fa=fract(th/6.2832*110.)-.5;vec2 bl=vec2(fa*6.2832/110.*1.1,r-1.095);float bdM=1.-smoothstep(.014,.014+fw,length(bl));
  vec2 tg=vec2(-nr.y,nr.x),btn=(nr*bl.y+tg*bl.x)/.014*.9;
  float plate=step(1.075,r)*(1.-bdM);
  tl=tl+bzM*bt+bdM*btn;N=normalize(N0+vTa*tl.x+vBi*tl.y);
  vec3 fire=vec3(0.);float tr=1.;
  for(int k=1;k<=4;k++){float fk=float(k);vec2 q=ce-o*(.07+.09*fk)*uDepth-tl*.06*fk;
   fire+=tr*raOpal(q*(1.5+.25*fk)+fk*5.3,o*(1.+.4*fk)+tl*.3,fk*2.1)*smoothstep(1.05,.7,length(q));tr*=.6;}
  vec3 gold=wT(mix(vec3(.88,.67,.3),uAcc,.18),.4),body=wT(uAcc,0.)*.035+vec3(.006);
  float ray=pow(.5+.5*cos(th*90.+r*3.),6.),shad=.4+.6*smoothstep(1.1,1.3,r);
  vec3 pl=mix(art,uBase,.5)*.2*(1.-.35*smoothstep(1.3,1.9,r))*shad;
  float met=bzM+bdM;
  base=body*din+gold*.35*met+pl*plate;
  extra=fire*din*(.6+.4*uPearl)*1.35*(.4+.6*smoothstep(0.,.5,z))+wT(uAcc,0.)*pow(1.-z,4.)*.18*din+raMet(gold,N,V)*met;
  pm=din*.05+plate*(.08+.3*ray)*shad;gl=din*1.5+met*.25+plate*.6;spread=1.4;
#endif
#if SLEEVE_MODE == 81
 // OPALINE SPIRAL (81): the burst bent into two counter-turning spirals (Shape: how hard they turn); a gold boss at the eye
 }else if(uMode==81){vec2 hs=uSize*.5,ee=p/hs;float th=atan(ee.y,ee.x),rq=length(ee)+1e-4,tw=1.2+clamp(uShape,0.,1.)*2.4,lr=log(rq);
  float sa=(th+tw*lr)/6.2832*14.,sb=(th-tw*lr)/6.2832*14.,ia=floor(sa),ib=floor(sb),alt=mod(ia+ib,2.)*2.-1.,tc=(ia+ib+1.)*3.14159/14.;
  vec2 dr=vec2(cos(tc),sin(tc)),pr=vec2(-dr.y,dr.x),tl=(dr*.14+pr*alt*.1)*smoothstep(.03,.2,rq);
  float fwb=fwidth(rq)*1.2+1e-4,boss=1.-smoothstep(.075-fwb,.075,rq);tl=mix(tl,ee/.075*.8,boss);
  N=normalize(N0+vTa*tl.x+vBi*tl.y);
  float fx=min(min(fract(sa),1.-fract(sa)),min(fract(sb),1.-fract(sb))),fs=min(fwidth(sa),.05)*1.2+1e-4,el=(1.-smoothstep(0.,fs,fx))*smoothstep(.1,.25,rq);
  vec3 fire=vec3(0.);float tr=1.;
  for(int k=1;k<=4;k++){float fk=float(k);vec2 q=(ee-(o*.14*uDepth+tl*.2)*fk/hs)*(1.+fk*.3);float tq=atan(q.y,q.x),rr=length(q)+1e-4,tk=tw*log(rr)*(1.+fk*.15);
   float s2=(tq+tk)/6.2832*20.+fk*.5,i2=floor(s2),hq=hash(vec2(i2,fk)),c2=(i2+.5-fk*.5)/20.*6.2832-tk;
   vec2 d2=-vec2(cos(c2),sin(c2))*(.3+.3*hq);
   vec3 c3;for(int ch=0;ch<3;ch++){float dsp=(float(ch)-1.)*.07*fk;vec3 np=normalize(N0+vTa*(d2.x+dsp)+vBi*(d2.y+dsp*.6));vec3 rp=reflect(-V,np);c3[ch]=envL(rp)+pow(max(dot(rp,L),0.),28.)*1.25;}
   float arw=.5+.5*smoothstep(.25,0.,abs(fract(s2)-.5)-.2);
   fire+=tr*c3*arw*smoothstep(.05,.3,rr);tr*=.58;}
  vec3 tA=wT(uAcc,0.),tB=wT(hueRot(uAcc,.5),.8),tint=mix(vec3(1.),mix(tA,tB,.5+.5*alt)*1.3,.72);
  vec3 gold=wT(mix(vec3(.88,.67,.3),uAcc,.18),.4);
  base=mix(uBase*.05,gold*.35,boss);extra=fire*tint*.75*(.55+.45*uPearl)*(1.-boss)+raMet(gold,N,V)*boss;pm=(.06+el*.6)*(1.-boss);gl=mix(.35,.3,boss);spread=1.6;
#endif
#if SLEEVE_MODE == 82
 // OPALINE COMB (82): a honeycomb of small twelve-ray bursts in raised metal cells; each cell a shrinking hall of itself; cells alternate two hues
 }else if(uMode==82){float S=2.6;vec4 hx4=raHex(p*S);vec2 g=hx4.xy,id=hx4.zw;float hd=raHexD(g),th=atan(g.y,g.x),rg=length(g)+1e-4;
  float sx=th/6.2832*12.,si=floor(sx),tc=(si+.5)/12.*6.2832,alt=mod(si,2.)*2.-1.;
  vec2 dr=vec2(cos(tc),sin(tc)),pr=vec2(-dr.y,dr.x),tl=(dr*.24+pr*alt*.12)*smoothstep(.02,.12,rg);
  float fw=fwidth(hd)*1.2+1e-4,wall=smoothstep(.44-fw,.44,hd);vec2 ga=abs(g);
  vec2 sn=dot(ga,vec2(.5,.8660254))>ga.x?vec2(.5,.8660254)*sign(g):vec2(sign(g.x),0.);
  tl=mix(tl,sn*clamp((hd-.47)/.03,-1.,1.)*.9,wall);N=normalize(N0+vTa*tl.x+vBi*tl.y);
  float hc=hash(id);vec3 fire=vec3(0.);float tr=1.;
  for(int k=1;k<=4;k++){float fk=float(k);vec2 gq=(g-(o*.16*uDepth*S+tl*.1)*fk*.5)*(1.+fk*.3);float ins=step(raHexD(gq),.44),tq=atan(gq.y,gq.x);
   float s2=tq/6.2832*24.+fk*.5,i2=floor(s2),hq=hash(vec2(i2,fk)+id),c2=(i2+.5-fk*.5)/24.*6.2832;
   vec2 d2=-vec2(cos(c2),sin(c2))*(.3+.3*hq);
   vec3 c3;for(int ch=0;ch<3;ch++){float dsp=(float(ch)-1.)*.07*fk;vec3 np=normalize(N0+vTa*(d2.x+dsp)+vBi*(d2.y+dsp*.6));vec3 rp=reflect(-V,np);c3[ch]=envL(rp)+pow(max(dot(rp,L),0.),28.)*1.25;}
   float arw=.5+.5*smoothstep(.25,0.,abs(fract(s2)-.5)-.2);
   fire+=tr*c3*arw*ins*smoothstep(0.,.08,length(gq));tr*=.6;}
  vec3 tint=mix(vec3(1.),mix(wT(uAcc,0.),wT(hueRot(uAcc,.45),.8),step(.62,hc))*1.25,.6);
  vec3 met=wT(mix(vec3(.88,.7,.38),uBase,.3),.4);
  base=mix(uBase*.04+tint*.05*smoothstep(.44,.1,hd),met*.35,wall);extra=fire*tint*.95*(.55+.45*uPearl)*(1.-wall)+raMet(met,N,V)*wall;pm=mix(.06,.15,wall);gl=mix(1.1,.3,wall);spread=1.5;
#endif
#if SLEEVE_MODE == 83
 // OVAL BRILLIANT (83): Gemstone as an oval brilliant (Shape: oval to cushion): table, star, kite and split girdle facets, a five-deep
 // pavilion hall, four claws holding it
 }else if(uMode==83){vec2 hs=uSize*.5-.1,ee=p/hs,nr;float sk=2.+clamp(uShape,0.,1.)*3.;float g=raSE(ee,sk,nr),th=atan(ee.y,ee.x),gin=step(g,1.);
  float sx=th/6.2832*8.,f8=fract(sx),tri=abs(f8-.5)*2.,rT=.42,rS=.42+.2*(1.-tri),rG=.76+.24*tri;
  float sl=0.,ang=0.,tw=0.;
  if(g<rT){}else if(g<rS){sl=.2;ang=(floor(sx)+.5)/8.*6.2832;}else if(g<rG){sl=.42;ang=floor(sx+.5)/8.*6.2832;}
  else{tw=f8<.5?-1.:1.;sl=.62;ang=(floor(sx)+.5+tw*.25)/8.*6.2832;}
  vec2 dr=normalize(mix(vec2(cos(ang),sin(ang)),nr,.45)),pr=vec2(-dr.y,dr.x),tl=(dr*sl+pr*tw*.1*step(.01,sl))*gin;
  float fr=fwidth(g)*1.2+1e-4,fs=min(fwidth(sx),.05)*1.2+1e-4;
  float el=max(max(1.-smoothstep(0.,fr,abs(g-rT)),1.-smoothstep(0.,min(fwidth(g-rS),.03)*1.2+1e-4,abs(g-rS))),max(1.-smoothstep(0.,min(fwidth(g-rG),.03)*1.2+1e-4,abs(g-rG)),1.-smoothstep(0.,fr*1.4,abs(g-1.))));
  el=max(el,(1.-smoothstep(0.,fs,abs(f8-.5)))*step(rG,g)*gin)*.55*step(g,1.02);
  vec2 cd0=vec2(.7071)/raSE(vec2(.7071),sk,pr)*hs,dl=abs(p)-cd0;float cdl=length(dl),fwc=fwidth(cdl)*1.2+1e-4,claw=1.-smoothstep(.085-fwc,.085,cdl);
  tl=mix(tl,dl*sign(p)/.085*1.1,claw);N=normalize(N0+vTa*tl.x+vBi*tl.y);
  vec3 fire=vec3(0.);float tr=1.;
  for(int k=1;k<=5;k++){float fk=float(k);vec2 q=(ee-(o*.2*uDepth+tl*.3)*fk/hs)*(1.+fk*.45),nq;float gq=raSE(q,sk,nq);
   float ins=step(gq,1.),wall=smoothstep(1.,.72,gq),tq=atan(q.y,q.x);
   float s2=tq/6.2832*16.+fk*.5,i2=floor(s2),c2=(i2+.5-fk*.5)/16.*6.2832;
   vec2 d2=-vec2(cos(c2),sin(c2))*(.35+.25*mod(i2,2.))-nq*.25*(1.-wall);
   vec3 c3;for(int ch=0;ch<3;ch++){float dsp=(float(ch)-1.)*.075*fk;vec3 np=normalize(N0+vTa*(d2.x+dsp)+vBi*(d2.y+dsp*.6));vec3 rp=reflect(-V,np);c3[ch]=envL(rp)+pow(max(dot(rp,L),0.),30.)*1.25;}
   float arw=.6+.4*smoothstep(.2,0.,abs(fract(s2)-.5)-.3);
   fire+=tr*c3*arw*ins*(.3+.7*wall);tr*=.62;}
  vec3 tint=mix(vec3(1.),wT(uAcc,0.)*1.25,.55),setting=mix(art,uBase,.3)*.3,met=wT(mix(vec3(.9,.9,.93),uBase,.2),.4);
  float girdle=smoothstep(1.,.8,g),rim=step(1.,g)*(1.-step(1.045,g)),csh=.55+.45*smoothstep(0.,.07,cdl-.085);
  base=mix(setting*(.6+.4*smoothstep(1.,1.25,g)),wT(uAcc,0.)*(.07+.1*girdle)+art*.02,gin);base=mix(base,met*.35,max(rim,claw));
  extra=fire*tint*.85*(.55+.45*uPearl)*gin*(.45+.55*girdle)*(1.-claw)*csh+raMet(met,N,V)*max(rim,claw);
  pm=mix(mix(.3,.08+el*.7,gin),.1,max(rim,claw));gl=mix(1.3,.3,max(rim,claw));spread=1.6;
#endif
#if SLEEVE_MODE == 84
 // PAVÉ (84): small round brilliants set into a metal plate with beads between (Shape: gold to platinum); most stones in your
 // colour, some in a second hue, a few white; each stone sits below the rim and slides under it as the card tilts
 }else if(uMode==84){float S=4.2;vec4 hx4=raHex(p*S);vec2 g=hx4.xy,id=hx4.zw;float R=.4,rg=length(g),fw=fwidth(rg)*1.2+1e-4;
  vec2 gs=g+o*S*.035*uDepth;float rs=length(gs)+1e-4,stn=1.-smoothstep(R-fw,R,rg);
  float va=atan(g.y,g.x),vi=floor((va-.5236)/1.0472+.5),vang=.5236+vi*1.0472;vec2 bl=g-vec2(cos(vang),sin(vang))*.5774;float bd=length(bl),bead=1.-smoothstep(.095-fw,.095,bd);
  float cone=(1.-stn)*(1.-smoothstep(R+.06,R+.06+fw,rg))*(1.-bead);
  float th=atan(gs.y,gs.x),rr=rs/R,sx=th/6.2832*8.,tc=(floor(sx)+.5)/8.*6.2832;vec2 sdr=vec2(cos(tc),sin(tc));
  vec2 tl=stn*sdr*step(.5,rr)*(.25+.3*smoothstep(.5,1.,rr))-cone*g/max(rg,1e-3)*.7+bead*bl/.095;
  N=normalize(N0+vTa*tl.x+vBi*tl.y);
  vec3 fire=vec3(0.);float tr=1.;
  for(int k=1;k<=3;k++){float fk=float(k);vec2 q=(gs-o*S*.05*fk*uDepth-tl*.08*fk)*(1.+fk*.4);float tq=atan(q.y,q.x);
   float s2=tq/6.2832*8.+fk*.5,i2=floor(s2),c2=(i2+.5-fk*.5)/8.*6.2832;
   vec2 d2=-vec2(cos(c2),sin(c2))*(.35+.25*mod(i2,2.));
   vec3 c3;for(int ch=0;ch<3;ch++){float dsp=(float(ch)-1.)*.08*fk;vec3 np=normalize(N0+vTa*(d2.x+dsp)+vBi*(d2.y+dsp*.6));vec3 rp=reflect(-V,np);c3[ch]=envL(rp)+pow(max(dot(rp,L),0.),30.)*1.25;}
   fire+=tr*c3*step(length(q),R);tr*=.6;}
  float h=hash(id);vec3 sc=h<.72?wT(uAcc,0.):h<.9?wT(hueRot(uAcc,.7),.8):vec3(1.);
  float tw=step(.82,hash(id+3.))*pow(max(0.,sin(uT*1.3+h*40.+dot(o,vec2(9.,5.)))),16.);
  float flare=(exp(-abs(gs.x)*40.)*exp(-abs(gs.y)*5.)+exp(-abs(gs.y)*40.)*exp(-abs(gs.x)*5.))*tw;
  vec3 met=wT(mix(mix(vec3(.9,.72,.4),vec3(.86,.88,.92),step(.5,uShape)),uAcc,.12),.4);
  float mm=1.-stn,ao=.6+.4*smoothstep(R,R+.15,rg);
  base=mix(met*.35*ao,sc*.06,stn);extra=fire*mix(vec3(1.),sc*1.3,.6)*stn*(.55+.45*uPearl)*1.1+vec3(1.)*flare*1.2+raMet(met,N,V)*mm*ao;
  pm=mix(.1,.08,stn);gl=mix(.3,1.3,stn);spread=1.6;
#endif
#if SLEEVE_MODE == 85
 // COIN MAIL (85): overlapping struck coins, each with a raised rim and a star stamp on an enamel field; rows alternate two of your
 // colours. Age is wear: tarnish in the recesses, scratches, the high points polished
 }else if(uMode==85){float S=2.6;vec2 cid;float shd;vec4 sc=raScales(p*S,0,o*S*.12*uDepth,vec2(-.05,.08),cid,shd);vec2 l=sc.xy;float sd=sc.z;
  float fw=fwidth(sd)*1.2+1e-4,ins=smoothstep(0.,-fw,sd)*sc.w,sh=smoothstep(-.03,.05,shd),ag=clamp(uAge,0.,1.);
  float rho=length(l)/.56,th=atan(l.y,l.x);vec2 rd=l/max(length(l),1e-4);
  float rim=smoothstep(.8,.84,rho),rS=.26+.14*pow(abs(cos(th*4.)),6.),stM=1.-smoothstep(rS-.03,rS,rho),field=(1.-rim)*(1.-stM);
  float sb=smoothstep(.05,0.,abs(rho-rS+.015));
  vec2 tl=vec2(.15*l.x,.2+.15*l.y)+rd*clamp((rho-.92)/.08,-1.,1.)*.9*rim+rd*sb*.7;N=normalize(N0+(vTa*tl.x+vBi*tl.y)*ins);
  float h=hash(cid);vec3 gold=wT(mix(vec3(.9,.68,.3),uAcc,.22),.4)*(.85+.25*h);
  vec3 ena=mix(wT(uAcc,0.),wT(hueRot(uAcc,.6),.8),step(.5,mod(cid.y,2.)));
  float tn=ag*smoothstep(.35,.75,fbm(p*9.+cid))*(.4+.6*field),scr=(1.-smoothstep(0.,.03,abs(fbm(vec2(p.x*30.,p.y*4.)+cid)-.5)))*ag*.6*(1.-field);
  vec3 gm=gold*(1.-tn*.7)+scr*.25;float mt=1.-field;
  base=mix(art*.04,mix(gm*.3,ena*.45*(1.-tn*.5),field)*mix(.25,1.,sh),ins);
  extra=(raMet(gm,N,V)*mt*(1.+rim*ag*.4)+ena*field*.06*uPearl)*ins*mix(.2,1.,sh);
  pm=ins*field*.35*sh;gl=ins*field*1.2*(.35+.65*sh)*(1.-.4*tn)+.05;spread=.8;phOff=h*3.;
#endif
#if SLEEVE_MODE == 86
 // NACRE SCALES (86): small overlapping mother-of-pearl fish scales, growth lines round each root, colour that turns with the view
 // pulled toward yours, thin bright free edges. Age is the lustre
 }else if(uMode==86){float S=4.2;vec2 cid;float shd;vec4 sc=raScales(p*S,2,o*S*.1*uDepth,vec2(-.04,.07),cid,shd);vec2 l=sc.xy;float sd=sc.z;
  float fw=fwidth(sd)*1.2+1e-4,ins=smoothstep(0.,-fw,sd)*sc.w,sh=smoothstep(-.03,.05,shd),h=hash(cid),h2=hash(cid+7.7);
  vec2 tl=vec2(.7*l.x,.22+.7*l.y)*.6;N=normalize(N0+(vTa*tl.x+vBi*tl.y)*ins);float nv=max(dot(N,V),0.);
  float grw=length((l-vec2(0.,.42))*vec2(1.,1.1)),lines=.5+.5*sin(grw*70.+fbm(l*6.+cid)*4.);
  vec3 film=raSpec(nv*1.8+grw*.9+h*.6+lines*.08),tA=wT(mix(uAcc,vec3(1.),.3),0.);
  vec3 nac=mix(mix(vec3(.82,.8,.86),tA,.55+.25*h2)*.8,film*.9,.32)*(.62+.38*lines)*(.75+.25*nv);
  float thin=smoothstep(-.12,0.,sd)*ins;
  base=mix(art*.04,nac*mix(.3,1.,sh)*(1.-.25*thin),ins);
  extra=(film*mix(tA,vec3(1.),.5)*(.06+.24*clamp(uAge,0.,1.))*uPearl*sh+tA*thin*.14)*ins;
  pm=ins*(.45+.4*h2)*sh;spread=1.6;gl=ins*1.1*(.35+.65*sh)+.05;phOff=h*6.;
#endif
#if SLEEVE_MODE == 87
 // WYRM SCALE (87): big keeled dragon scales in lacquer over metal flake, dark at the root, bright at the point, gilt edges.
 // Shape sharpens the point; Age is battle wear (scratches, chipped points)
 }else if(uMode==87){float S=2.5;vec2 cid;float shd;vec4 sc=raScales(p*S,1,o*S*.14*uDepth,vec2(-.05,.09),cid,shd);vec2 l=sc.xy;float sd=sc.z;
  float fw=fwidth(sd)*1.2+1e-4,ins=smoothstep(0.,-fw,sd)*sc.w,sh=smoothstep(-.03,.06,shd),ag=clamp(uAge,0.,1.);
  float tip=raZ(l,1),kx=l.x/sqrt(l.x*l.x+.0025);
  vec2 tl=vec2(.55*l.x+.5*kx*tip,.3+.45*l.y)*.7;N=normalize(N0+(vTa*tl.x+vBi*tl.y)*ins);
  float h=hash(cid),h2=hash(cid+3.3);
  vec3 dk=wT(uAcc*.16,0.),br=wT(hueRot(uAcc,.25)*1.05,.8),lac=mix(dk,br,smoothstep(.1,.95,tip)*(.75+.35*h2));
  vec2 fc=floor(p*160.),fh=hash2(fc);vec3 fn=normalize(N+(vTa*(fh.x-.5)+vBi*(fh.y-.5))*.9),fr=reflect(-V,fn);
  float flk=step(.55,hash(fc+2.))*pow(max(dot(fr,L),0.),24.)*1.5+envL(fr)*.12;
  float gilt=smoothstep(-.06-fw,-.06,sd)*ins;vec3 gold=wT(mix(vec3(.92,.7,.32),uAcc,.15),.4);
  float scr=(1.-smoothstep(0.,.025,abs(fbm(vec2(dot(l,vec2(.8,.6))*9.,dot(l,vec2(-.6,.8))*1.2)+cid*3.)-.5)))*step(.4,hash(cid+9.))*ag;
  float chip=smoothstep(.62,.7,fbm(l*5.+cid*2.)*.8+tip*.35)*ag;
  lac=mix(lac,dk*.4,chip)+scr*br*.4;
  base=mix(art*.04,mix(lac,gold*.3,gilt)*mix(.3,1.,sh),ins);
  extra=(lac*flk*.6*(1.-chip)*(1.-gilt)+raMet(gold,N,V)*gilt)*ins*mix(.2,1.,sh)*(.55+.45*uPearl);
  pm=ins*(.12+.2*h2)*(1.-chip)*(1.-gilt);gl=ins*(1.25-.8*chip)*(.3+.7*sh)*(1.-gilt*.7)+.05;spread=1.;phOff=h*4.;
#endif
#if SLEEVE_MODE == 88
 // EMBER SCALE (88): charred dragon scales with seams between them; through the seams a flowing lava pool deep beneath, embers
 // rising; the scales' edges glow. Age is heat: brighter lava, cracks opening across the scales
 }else if(uMode==88){float S=3.;vec2 cid;float shd;vec4 sc=raScales(p*S,3,o*S*.16*uDepth,vec2(-.05,.09),cid,shd);vec2 l=sc.xy;float sd=sc.z;
  float fw=fwidth(sd)*1.2+1e-4,ins=smoothstep(0.,-fw,sd)*sc.w,sh=smoothstep(-.03,.06,shd),heat=clamp(uAge,0.,1.);
  vec2 tl=vec2(.6*l.x,.28+.55*l.y)*.6;N=normalize(N0+(vTa*tl.x+vBi*tl.y)*ins);
  vec2 lq=p-o*.45*uDepth;float n=fbm(lq*3.+vec2(0.,-uT*.08)+fbm(lq*2.-uT*.03)*1.5);
  vec3 lc0=wT(uAcc*.2,0.),lc1=wT(mix(uAcc,vec3(1.,.45,.1),.25)*1.7,.4),lc2=wT(mix(uAcc,vec3(1.,.85,.5),.45)*2.2,0.);
  vec3 lava=mix(lc0,lc1,smoothstep(.3,.65,n));lava=mix(lava,lc2,smoothstep(.68,.92,n)*.55);
  float h=hash(cid);vec3 sm=mix(vec3(.045,.04,.04),uBase*.1,.3)*(.6+.7*fbm(l*8.+cid));
  float eg=exp(sd*14.)*ins,crk=(1.-smoothstep(0.,.03,abs(fbm(l*4.+cid*1.7)-.5)))*smoothstep(.3,1.,heat+.2*h)*ins;
  float emb=stars(p-o*.3*uDepth+vec2(0.,uT*.05),14.,.94)*(1.-ins);
  base=mix(lava*.12,sm*mix(.35,1.,sh),ins);
  extra=(1.-ins)*(lava*(.7+.6*heat)+lc2*emb)+ins*(lc1*eg*.45*(.4+heat)+lc1*crk*1.3);
  pm=ins*.06;gl=ins*1.2*(.4+.6*sh)*(1.-crk)+.05;spread=.8;phOff=h*3.;
#endif
#if SLEEVE_MODE == 89
 // OPAL WYRM (89): dragon scales that are each a domed black opal set in a gold edge, the fire at two depths inside every scale
 }else if(uMode==89){float S=2.8;vec2 cid;float shd;vec4 sc=raScales(p*S,1,o*S*.12*uDepth,vec2(-.05,.09),cid,shd);vec2 l=sc.xy;float sd=sc.z;
  float fw=fwidth(sd)*1.2+1e-4,ins=smoothstep(0.,-fw,sd)*sc.w,sh=smoothstep(-.03,.06,shd),h=hash(cid);
  vec2 tl=vec2(1.1*l.x,.15+l.y)*.6;N=normalize(N0+(vTa*tl.x+vBi*tl.y)*ins);
  vec3 fire=vec3(0.);float tr=1.;
  for(int k=1;k<=2;k++){float fk=float(k);vec2 q=l-o*S*.05*fk*uDepth-tl*.05*fk;fire+=tr*raOpal(q*2.2+cid*3.1,o*(1.+.4*fk)+tl*.3,h*9.+fk);tr*=.6;}
  float gilt=smoothstep(-.07-fw,-.07,sd)*ins;vec3 gold=wT(mix(vec3(.9,.68,.3),uAcc,.15),.4),body=wT(uAcc,0.)*.035+vec3(.006);
  base=mix(art*.03,mix(body,gold*.3,gilt)*mix(.3,1.,sh),ins);
  extra=(fire*(1.-gilt)*1.25*(.55+.45*uPearl)+raMet(gold,N,V)*gilt)*ins*mix(.15,1.,sh);
  pm=ins*.05;gl=ins*1.4*(.3+.7*sh)*(1.-gilt*.7)+.05;spread=1.4;phOff=h*4.;
#endif
#endif
`,s=`
#if defined(SLEEVE_MODE) && SLEEVE_MODE >= 90 && SLEEVE_MODE <= 99
/* a thin line from a signed field: 1 on the line, 0 beyond w */
float rbS(float f,float w){return 1.-smoothstep(0.,w,abs(f));}
/* a guilloché rosette: two interlaced rings-with-petals families, m petals (integer) */
float rbRos(vec2 q,float k,float m,float amp){float r=length(q),a=atan(q.y,q.x);
 float f1=sin(r*k+sin(a*m)*amp),f2=sin(r*k-sin(a*m)*amp);return max(rbS(f1,.3),rbS(f2,.3));}
/* braided ribbons: three phase-shifted wave families on one grid cross and interlace */
float rbRib(vec2 q,float k,float amp,float w){float c=0.;
 for(int i=0;i<3;i++){float fi=float(i);c=max(c,rbS(sin(k*(q.y+amp*sin(q.x*w+fi*2.0944))),.3));}return c;}
/* anisotropic highlight of a groove running along T, half vector Hh */
float rbAn(vec3 T,vec3 Hh,float ex){float t=dot(T,Hh);return pow(sqrt(max(1.-t*t,0.)),ex);}
/* damask lozenge lattice: a diamond with a cut ring, a centre dot and small lozenges on the lattice corners; 0 ground, 1 motif */
float rbDiam(vec2 q,float sc){vec2 g=q/sc;vec2 l=fract(g)-.5,lc=fract(g+.5)-.5;float d=abs(l.x)+abs(l.y),d2=abs(lc.x)+abs(lc.y);
 float outer=smoothstep(.46,.44,d);float cut=smoothstep(.016,.0,abs(d-.33)-.012);float inner=smoothstep(.2,.18,d)*(1.-smoothstep(.075,.06,d));
 float small=smoothstep(.15,.13,d2);return clamp(outer-cut*.9+inner*.0+small,0.,1.)*(1.-smoothstep(.04,.025,d)*.0);}
/* velvet quatrefoil: four lobes round a hollow centre, a small round on the lattice corners; 0 ground, 1 motif */
float rbQuat(vec2 q,float sc){vec2 g=q/sc;vec2 l=fract(g)-.5,lc=fract(g+.5)-.5;
 float d=min(min(length(l-vec2(.16,0.)),length(l+vec2(.16,0.))),min(length(l-vec2(0.,.16)),length(l+vec2(0.,.16))))-.2;
 float m=smoothstep(.012,-.012,d)*(1.-smoothstep(.07,.055,length(l)));float cr=smoothstep(.1,.085,length(lc));return clamp(m+cr,0.,1.);}
/* a studio environment for the foils: a top soft box, two strips, a dark floor */
float rbEnv(vec3 R){float e=.3+smoothstep(-.25,.55,dot(R.xy,vec2(-.5,.85)))*.75+smoothstep(.45,.95,R.y)*1.0+smoothstep(.14,.0,abs(R.x+.35+.25*sin(R.y*3.)))*1.;e+=smoothstep(.09,.0,abs(R.x-.58))*.6;return e+.06;}
/* the engraving of 90: big guilloché rosettes, no frame */
float rbG90(vec2 q){vec2 a=abs(q);vec2 qa=q*vec2(1.,.9);float r=length(qa);
 float c=rbRos(qa,36.,18.,2.6)*smoothstep(1.12,1.02,r);
 vec2 cp=a-vec2(.8,1.3);c=max(c,rbRos(cp,32.,10.,2.)*smoothstep(.58,.52,length(cp)));
 vec2 mp=vec2(a.x-.0,a.y-1.35);c=max(c,rbRos(mp,32.,8.,2.)*smoothstep(.42,.36,length(mp))*step(a.x,.45));
 return c;}
/* the sunray and wave engraving that sits high under the enamel of 91 */
float rbRay(vec2 q){vec2 qa=q*vec2(1.,.9);float r=length(qa)+1e-4,a=atan(qa.y,qa.x);
 return max(rbS(sin(a*56.+2.2*sin(r*13.)),.3)*smoothstep(.45,.6,r),rbS(sin(r*54.+1.4*sin(a*12.)),.28)*smoothstep(.55,.4,r));}
/* the two rib sheets of watered silk: warped, one slightly finer, seen at two depths: the beat of them is the water */
float rbWat(vec2 p,vec2 o,float dp){vec2 pA=p-o*dp,pB=p+o*dp;float yA=pA.y+fbm(pA*vec2(.9,2.4))*.3,yB=pB.y*1.06+fbm(pB*vec2(.9,2.4)+vec2(4.,1.))*.3;
 return .5+.5*cos(38.*(yA-yB)+sin(p.x*1.5)*.5);}
/* 91: ribbons with a medallion, the plate under the enamel */
float rbG91(vec2 q){vec2 qa=q*vec2(1.,.9);float r=length(qa);
 float c=rbRib(q,22.,.12,4.2)*smoothstep(.0,.06,r-.52);
 float med=rbRos(qa,46.,14.,2.4)*smoothstep(.56,.5,r);
 float ring=rbS(sin(r*70.),.3)*smoothstep(.66,.62,r)*smoothstep(.5,.56,r);
 return max(max(c,med),ring);}
/* 92: tiled rosettes on a half-drop lattice, fine hatch in the gaps */
float rbG92(vec2 q){vec2 cs=vec2(.6,.6);float row=floor(q.y/cs.y);vec2 g=vec2(q.x/cs.x+mod(row,2.)*.5,q.y/cs.y);
 vec2 l=(fract(g)-.5)*cs;float r=length(l);float ros=rbRos(l,34.,8.,1.8)*smoothstep(.29,.26,r);
 float rg=rbS(sin(r*100.),.3)*smoothstep(.33,.3,r)*smoothstep(.26,.29,r);
 float hatch=rbS(sin((q.x+q.y)*50.),.3)*smoothstep(.3,.35,r)*.8;return max(max(ros,rg),hatch);}
#endif
`,c=`
#if defined(SLEEVE_MODE) && SLEEVE_MODE >= 90 && SLEEVE_MODE <= 99
 // ENGRAVED ROSETTE (mode 90, lab prototype): after Guilloché. Big rosettes engraved into polished gold with no frame: the plate mirrors a studio (softbox, strips) through a slightly wavy sheet,
 // the grooves are matte with a bright wall and an anisotropic sparkle that runs round every ring, a deeper copy of the plate slides under as the card tilts; age fills the grooves with ink.
 }else if(uMode==90){vec2 pp=p-o*.05*uDepth;float e2=.0035;
  float c=rbG90(pp),cx=rbG90(pp+vec2(e2,0.)),cy=rbG90(pp+vec2(0.,e2));vec2 g=vec2(cx-c,cy-c)/e2;
  vec3 Nw=normalize(N0+(vTa*(fbm(p*1.3)-.5)+vBi*(fbm(p*1.3+3.)-.5))*.22);
  N=normalize(Nw+(vTa*g.x+vBi*g.y)*.005);vec3 Rp=reflect(-V,Nw),Rg=reflect(-V,N);
  vec3 deepG=wT(vec3(.55,.3,.06),0.),brightG=wT(vec3(1.,.86,.52),0.);brightG=mix(brightG,art*1.7,.12);
  float ev=clamp(rbEnv(Rp),0.,1.4);vec3 plate=mix(deepG,brightG,clamp(ev,0.,1.))*(.55+.5*ev);
  vec2 rr=pp*vec2(1.,.9);vec3 T=normalize(vTa*(-rr.y)+vBi*rr.x);
  float an=rbAn(T,normalize(L+V),70.)+.6*rbAn(T,normalize(normalize(vec3(.6,-.3,.8))+V),50.);
  float wl=clamp(length(g)*.025,0.,1.);float deep=rbG90(p*.96-o*.14*uDepth+.04);
  vec3 groove=deepG*.35+brightG*(an*.9+wl*pow(max(dot(Rg,L),0.),6.)*.9+envL(Rg)*.18);
  vec3 ink=wT(vec3(.03,.05,.12),.7)*(.5+.5*an);groove=mix(groove,ink+brightG*wl*.4,uAge*.75);
  vec3 col=mix(plate,groove,c);col+=deepG*deep*.1*(1.-c);col*=.92+.08*hash(floor(p*420.));
  base=col*.2;extra=col*.9+brightG*pow(max(dot(Rp,L),0.),60.)*1.6*(1.-c)*(.6+.4*uPearl);
  pm=.06;gl=.15;spread=.8;
 // ENAMEL LATHE (mode 91, lab prototype): after Guilloché, flinqué. Translucent enamel in your colour over two engraved layers at two depths: sunrays and wave rings high, braided ribbons and a medallion
 // deep, so they slide over each other as the card tilts, the deep one dimmer through more enamel; gold flecks (paillons) float in it, and it pools thicker and darker at the edges.
 }else if(uMode==91){vec2 pS=p-o*.07*uDepth,pD=p-o*.24*uDepth,pF=p-o*.14*uDepth;float e2=.0035;
  float s1=rbRay(pS),sx=rbRay(pS+vec2(e2,0.)),sy=rbRay(pS+vec2(0.,e2));vec2 gs=vec2(sx-s1,sy-s1)/e2;
  float d1=rbG91(pD),dx=rbG91(pD+vec2(e2,0.)),dy=rbG91(pD+vec2(0.,e2));vec2 gd=vec2(dx-d1,dy-d1)/e2;
  vec3 Nl=normalize(N0+(vTa*(gs.x+gd.x*.6)+vBi*(gs.y+gd.y*.6))*.005);vec3 Rl=reflect(-V,Nl);
  N=normalize(N0+(vTa*(fbm(p*1.7)-.5)+vBi*(fbm(p*1.7+4.)-.5))*.2);vec3 Rs=reflect(-V,N);
  vec3 en=wT(mix(art,uAcc,.6)*1.1,0.);vec3 enD=en*en*.5;
  float edge=smoothstep(-.35,0.,d);float thick=1.+edge*1.2+uAge*.5;
  vec3 tint=exp(-(1.-en)*.9*thick);
  float lit=s1*.95+d1*.55*exp(-1.2*thick);
  vec3 sil=vec3(.96,.96,1.);vec3 lines=sil*lit*tint*(.35+.9*pow(max(dot(Rl,L),0.),20.)+.4*envL(Rl));
  vec2 fq=pF*30.,fc=floor(fq);float fl=step(.93,hash(fc))*smoothstep(.28,.05,length(fract(fq)-.5-(hash2(fc)-.5)*.4))*(.4+.6*pow(.5+.5*sin(uT*1.3+hash(fc)*40.+dot(o,vec2(9.,7.))),3.));
  vec3 gold=wT(vec3(1.,.82,.45),0.);
  base=enD*(.8+.4*(1.-edge))*(1.-.5*edge)+en*.18*(1.-edge);
  extra=lines*(.6+.4*uPearl)+gold*fl*1.4+sil*(pow(max(dot(Rs,L),0.),50.)*1.3+envL(Rs)*.3);
  pm=.08+s1*.4;gl=1.5;spread=1.2;phOff=s1*2.;
 // IRIS BANKNOTE (mode 92, lab prototype): after Guilloché. Black plate, tiled rosettes and hatch engraved into it and filled with a rainbow ink that runs in bands across the card, as iris printing does;
 // age warms the ink.
 }else if(uMode==92){vec2 pp=p-o*.03*uDepth;float e2=.0035;
  float c=rbG92(pp),cx=rbG92(pp+vec2(e2,0.)),cy=rbG92(pp+vec2(0.,e2));vec2 g=vec2(cx-c,cy-c)/e2;
  N=normalize(N0+(vTa*g.x+vBi*g.y)*.004);vec3 R2=reflect(-V,N);
  vec3 cA=wT(vec3(.98,.35,.25),1.),cB=wT(vec3(1.,.82,.3),0.),cC=wT(vec3(.3,.8,.85),-1.);
  float t=clamp(p.y*.32+.5+.18*sin(p.x*1.7+uAge*2.),0.,1.);
  vec3 ink=mix(mix(cA,cB,smoothstep(0.,.5,t)),cC,smoothstep(.5,1.,t));ink=mix(ink,art*1.6,.2);
  base=vec3(.02,.022,.035)+art*.06;base=mix(base,ink*.6,c);
  extra=ink*c*(.35+.5*pow(max(dot(R2,L),0.),12.)+.3*envL(R2))*(.7+.3*uPearl)+vec3(.9,.92,1.)*pow(max(dot(R2,L),0.),70.)*.7*(1.-c);
  pm=.1+c*.5;gl=1.1;spread=1.4;phOff=t*5.;
 // DAMASK SATIN (mode 93, lab prototype): after Shot Silk. A real satin weave: a lozenge damask, the diamonds warp-faced, the ground weft-faced, the two threads two colours,
 // so the sheen runs one way in the diamonds and the other in the ground and changes colour as it tilts. Age fades the silk.
 }else if(uMode==93){vec2 pp=p-o*.02*uDepth;float m=rbDiam(pp,.34),mx=rbDiam(pp+vec2(.004,0.),.34),my=rbDiam(pp+vec2(0.,.004),.34);
  vec2 q=p*120.;vec2 ci=floor(q),f=fract(q);float wv=1.-smoothstep(.3,.8,fwidth(q.x));
  float sat=mod(ci.x+2.*ci.y,5.);float up=m>.5?1.:0.;
  float warpShows=up*(sat<.5?.35:1.)+(1.-up)*(sat<.5?1.:0.);
  vec3 cWp=mix(wT(vec3(.9,.28,.48),.8),art*1.5,.3),cWf=mix(wT(vec3(.2,.55,.9),-.8),art*1.1,.3);
  vec3 tc=mix(cWf,cWp,warpShows);float ac=up>.5?((f.x-.5)*2.):((f.y-.5)*2.);
  vec3 Tv=up>.5?vBi:vTa,Cv=up>.5?vTa:vBi;Tv=normalize(Tv);
  vec3 Nm=normalize(N0+vTa*(m-mx)*30.*.04+vBi*(m-my)*30.*.04);
  N=normalize(Nm+Cv*ac*.5*wv);float rnd=1.-ac*ac*.6*wv;
  vec3 Hh=normalize(L+V),H2=normalize(normalize(vec3(.1,.9,.4))+V);
  float s1=rbAn(Tv,Hh,34.),s2=rbAn(Tv,H2,12.)*.18;
  float shot=smoothstep(-.5,.5,dot(V.xy,vec2(1.,.6))*2.+sin(p.y*3.+p.x*2.)*.3);
  vec3 sh=mix(mix(cWf,cWp,shot)*1.5,vec3(1.),.2);float fade=1.-.45*uAge;
  base=pow(tc,vec3(1.35))*(.4+.6*rnd)*fade;base=mix(vec3(dot(base,vec3(.3,.59,.11))),base,fade);
  extra=(s1+s2)*rnd*sh*(.75+.35*uPearl)*mix(1.,.55,uAge)*.8*(1.-.15*(1.-up));
  pm=.02;gl=.08;spread=1.;
 // BURNOUT VELVET (mode 94, lab prototype): after Shot Silk. Crushed velvet left in a quatrefoil lattice, the ground burned back to bright satin:
 // the pile leans every way (crushed patches that catch the light differently), grazing light lifts it to a glow; age crushes it more.
 }else if(uMode==94){vec2 pp=p-o*.03*uDepth;float m=rbQuat(pp,.62);float ms=smoothstep(.2,.8,m);
  float cr=fbm(p*1.3+3.)*(.7+.6*uAge),an=fbm(p*1.7)*12.566;vec2 pd=vec2(cos(an),sin(an));
  vec3 Nv=normalize(N0+(vTa*pd.x+vBi*pd.y)*(.28+.5*cr));float nv=max(dot(Nv,V),0.);
  float fib=.82+.18*hash(floor(p*380.));
  vec3 vc=mix(wT(vec3(.8,.1,.32),.5),art*1.1,.3);
  float edge=pow(1.-nv,2.2),lit=.35+.65*max(dot(Nv,L)+.35,0.);
  vec3 velv=vc*(.55+.6*nv+.9*cr)*fib+vc*2.2*edge*lit*fib+vec3(.9,.8,.85)*pow(max(dot(reflect(-V,Nv),L),0.),16.)*.22*edge;
  vec2 q=p*110.;vec2 f2=fract(q);float wv=1.-smoothstep(.3,.8,fwidth(q.x));
  vec3 Tv=normalize(vBi),Cv=vTa;float ac=(f2.x-.5)*2.;vec3 Ns=normalize(N0+Cv*ac*.5*wv);
  float s1=rbAn(Tv,normalize(L+V),30.),s2=rbAn(Tv,normalize(normalize(vec3(.1,.9,.4))+V),9.)*.5;
  vec3 sc=mix(wT(vec3(.93,.84,.62),0.),art*1.6,.3);float shotS=smoothstep(-.6,.6,dot(V.xy,vec2(1.,.4))*2.);
  vec3 satin=sc*(.45+.55*(1.-ac*ac*.6*wv));vec3 satEx=(s1+s2)*mix(sc,wT(vec3(.6,.75,1.),-1.),shotS*.5)*1.3;
  N=normalize(mix(Ns,Nv,ms));base=mix(satin*.5,vc*.12,ms);extra=mix(satEx*.7,velv,ms);
  pm=mix(.04,.02,ms);gl=mix(.3,.06,ms);spread=1.;
 // WATERED SILK (mode 95, lab prototype): after Shot Silk. Two rib sheets, one slightly finer, lie at two depths: their beat is the water, so it really moves across the cloth as the card tilts;
 // the water stands in relief (its gradient tilts the surface), the threads lie along the marks so the sheen flows through them, shot between two colours. Age shifts the water.
 }else if(uMode==95){float e2=.004,dpt=.05*uDepth;float w0=rbWat(p+vec2(uAge*.3,0.),o,dpt),wx=rbWat(p+vec2(uAge*.3+e2,0.),o,dpt),wy=rbWat(p+vec2(uAge*.3,e2),o,dpt);
  vec2 gw=vec2(wx-w0,wy-w0)/e2;float wat=w0;
  vec2 q=p*140.;float f=fract(q.y);float wv=1.-smoothstep(.3,.8,fwidth(q.y));float ac=(f-.5)*2.;
  N=normalize(N0+(vTa*gw.x+vBi*gw.y)*.03*(.5+.5*uDepth)+vBi*ac*.45*wv);float rnd=1.-ac*ac*.5*wv;
  vec3 Tv=normalize(vTa+vBi*(wat-.5)*.5+vBi*gw.x*.02);
  vec3 cWp=mix(wT(vec3(.95,.55,.18),.8),art*1.5,.3),cWf=mix(wT(vec3(.15,.4,.85),-.8),art*1.1,.3);
  float shot=smoothstep(-.6,.6,dot(V.xy,vec2(1.,.5))*2.+(wat-.5)*1.4+length(gw)*.05);
  vec3 tc=mix(cWf,cWp,shot);
  float s1=rbAn(Tv,normalize(L+V),40.),s2=rbAn(Tv,normalize(normalize(vec3(-.3,.8,.5))+V),11.)*.45;
  float rel=clamp(length(gw)*.08,0.,1.);
  base=tc*(.4+.22*wat)*(.5+.5*rnd)*(1.-rel*.2);
  extra=(s1*(.3+.4*wat)+s2*.6)*mix(tc,vec3(1.),.3)*.9*rnd*(.7+.3*uPearl)+tc*rel*pow(max(dot(reflect(-V,N),L),0.),10.)*.9;
  pm=.05+wat*.1;gl=.3+wat*.3;spread=1.2;
 // SUNBURST SPUN (mode 96, lab prototype): after Spun Metal. Brushed radial rays round a polished boss, a lathe-turned rim, the anisotropic highlights sweeping round as the card tilts;
 // age tempers the steel to straw and blue.
 }else if(uMode==96){vec2 qa=p*vec2(1.,.74)*.78;float r=length(qa)+1e-4;vec2 rad=qa/r,tan2=vec2(-rad.y,rad.x);
  float boss=smoothstep(.31,.29,r),rim=smoothstep(.93,.95,r);float ray=1.-boss-rim;
  vec2 tt=rad*ray+tan2*(boss+rim);vec3 T=normalize(vTa*tt.x+vBi*tt.y);
  vec3 Hh=normalize(L+V),H2=normalize(normalize(vec3(.55,-.25,.8))+V);
  vec3 L3=normalize(vec3(cos(uT*.3)*.7,sin(uT*.3)*.7,.7));vec3 H3=normalize(L3+V);
  float a=atan(qa.y,qa.x);float sc=.65+.35*hash(vec2(floor(a*520.),floor(r*40.)));float rg=.85+.15*hash(vec2(floor(r*420.),2.));
  float gv=mix(sc,rg,boss+rim);
  float a1=rbAn(T,Hh,mix(120.,60.,ray)),a2=rbAn(T,H2,80.)*.5,a3=rbAn(T,H3,50.)*.7,a4=rbAn(T,Hh,10.)*.2;
  vec3 mc=mix(wT(vec3(.94,.82,.6),0.),art*1.7,.22);
  vec3 heat=mix(vec3(.9,.78,.45),vec3(.25,.35,.9),smoothstep(.2,1.1,r));heat=mix(heat,wT(heat,0.),.5);
  mc=mix(mc,mc*heat*1.3,uAge*.8);
  float ln1=rbS(r-.3,.012)+rbS(r-.94,.014);
  base=mix(art,uBase,.2)*.34*gv*(1.-ln1*.8);
  extra=(a1*1.2+a2+a3+a4)*mc*gv*(.6+.5*uPearl)*(1.-ln1*.7)+ln1*mc*.5*pow(max(dot(reflect(-V,N0),L),0.),6.);
  pm=.08;gl=.3;spread=1.;phOff=a*.5;
 // KNURLED TURNED (mode 97, lab prototype): after Spun Metal. Bands of diamond knurling, every facet a tiny mirror flashing on its own, between smooth lathe-turned rings with a long anisotropic sheen;
 // age is the wear: the knurl's crests polish bright and the valleys darken.
 }else if(uMode==97){float r=length(p*vec2(1.,.8))+1e-4;float bid=floor(r*2.4),bf=fract(r*2.4);float kn=mod(bid,2.);
  vec2 u=vec2(p.x+p.y,p.x-p.y)*15.;vec2 fu=fract(u)-.5;vec2 tl=abs(fu.x)>abs(fu.y)?vec2(sign(fu.x),0.):vec2(0.,sign(fu.y));
  vec2 tw=vec2(tl.x+tl.y,tl.x-tl.y)*.7071;float crest=max(abs(fu.x),abs(fu.y));
  vec3 Nk=normalize(N0+(vTa*tw.x+vBi*tw.y)*.7);vec3 Rk=reflect(-V,Nk);
  vec2 rd=p/(length(p)+1e-4);vec3 T=normalize(vTa*(-rd.y)+vBi*rd.x);vec3 Hh=normalize(L+V);
  float tn=rbAn(T,Hh,110.)*1.1+rbAn(T,normalize(normalize(vec3(.55,-.25,.8))+V),80.)*.5+rbAn(T,Hh,10.)*.18;
  float gv=.8+.2*hash(vec2(floor(r*380.),1.));
  vec3 mc=mix(wT(vec3(.78,.8,.84),.0),art*1.6,.3);vec3 bronze=wT(vec3(.9,.62,.38),0.);
  float fl=pow(max(dot(Rk,L),0.),44.)*1.8+envL(Rk)*.5;float wr=smoothstep(.35,.0,crest-.2+uAge*0.);
  vec3 kex=mc*fl*(.4+.6*(1.-uAge*(1.-smoothstep(.3,.5,crest))))*(.6+.4*uPearl);
  float edgeL=rbS(bf-.0,.05)+rbS(bf-1.,.05);
  N=normalize(mix(N0,Nk,kn));
  vec3 kb=mix(art,uBase,.2)*.3*(1.-.5*smoothstep(.2,.5,crest)*(.4+.6*uAge));
  base=mix(mix(art,uBase,.2)*.5*gv,kb,kn)*(1.-edgeL*.7);
  extra=mix(tn*mix(mc,bronze,.2)*gv*(.55+.5*uPearl),kex,kn)*(1.-edgeL*.6)+edgeL*mc*.35*pow(max(dot(reflect(-V,N0),L),0.),5.);
  pm=.08;gl=.3;spread=1.;phOff=r*3.;
 // ENGINE TURNED (mode 98, lab prototype): after Spun Metal. A lattice of spun discs like an engine-turned watch dial: every disc has its own concentric micro grooves, so every disc has
 // its own anisotropic highlight, and they flash one after another as the card tilts; the seams are ridges. Age tarnishes the seams.
 }else if(uMode==98){float cs=.4;vec2 a2=p/cs,b2=p/cs-.5;vec2 ca=(floor(a2)+.5),cb=(floor(b2)+.5)+.5;
  vec2 la=(a2-ca)*cs,lb=(b2+.5-cb)*cs;float da=length(la)+1e-4,db=length(lb)+1e-4;
  bool useA=da<db;vec2 l=useA?la:lb;float dc=useA?da:db,dother=useA?db:da;
  vec2 rd=l/dc,tg=vec2(-rd.y,rd.x);vec3 T=normalize(vTa*tg.x+vBi*tg.y);
  float seam=1.-smoothstep(0.,.035,dother-dc);
  float gr=.5+.5*sin(dc*420.);float gv=.78+.22*gr;
  float ridge=cos(dc*420.)*.5;vec3 Ng=normalize(N0+(vTa*rd.x+vBi*rd.y)*ridge*.12*(1.-seam));
  float hid=hash(useA?ca:cb+.37);
  vec3 Hh=normalize(L+V),H2=normalize(normalize(vec3(.55,-.25,.8))+V);
  float a1=rbAn(T,Hh,mix(90.,50.,hid)),a3=rbAn(T,H2,70.)*.5,a4=rbAn(T,Hh,8.)*.2;
  vec3 mc=mix(wT(vec3(.93,.72,.55),0.),art*1.6,.25);
  float tar=smoothstep(.35,.9,fbm(p*3.+1.))*uAge;
  vec3 mcs=mix(mc,mc*vec3(.35,.28,.3)+wT(vec3(.08,.05,.1),.5),tar*.9);
  N=Ng;
  base=mix(art,uBase,.2)*.4*gv*(1.-seam*.7);
  extra=(a1*1.2+a3+a4)*mcs*gv*(.55+.5*uPearl)*(1.-seam*.75)+seam*mcs*.25*pow(max(dot(reflect(-V,N0),L),0.),6.);
  pm=.08;gl=.35;spread=1.;phOff=hid*6.;
#endif
`,l=`
#if defined(SLEEVE_MODE) && SLEEVE_MODE >= 120 && SLEEVE_MODE <= 139
/* saturate c by s and set its luminance to lum */
vec3 qlSat(vec3 c,float s,float lum){float l=dot(c,vec3(.3,.59,.11));c=max(vec3(l)+(c-vec3(l))*s,0.);return min(c*lum/max(dot(c,vec3(.3,.59,.11)),.02),vec3(1.4));}
mat2 qlRot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
#if SLEEVE_MODE == 120
const float GQ_RC=.57,GQ_AI=.67;
/* the geode's radius before its wobble, and with it: 1 at the outer rind, GQ_AI where the agate meets the druzy, GQ_RC the cavity's edge */
float gqE(vec2 q){vec2 u=q/scl();vec2 e=u/vec2(1.2,mix(1.66,1.24,clamp(uShape,0.,1.)));e.x*=1.+.08*e.y;return length(e);}
float gqW(vec2 q){vec2 u=q/scl();return (fbm(u*1.2+3.7)-.5)*.2+(noise(u*5.3+1.)-.5)*.03;}
float gqR(vec2 q){return gqE(q)+gqW(q);}
/* the cavity floor: a shallow slope across the druzy, then a steep wall down into a bowl */
float gqBowl(float r,float D){return -D*(.06*smoothstep(GQ_AI,GQ_RC,r)+.94*sqrt(max(0.,1.-r*r/(GQ_RC*GQ_RC))));}
float gqF(vec2 r,vec2 a,vec2 n,float s){return (s-dot(r,n))/max(s-dot(a,n),.05);}
/* one layer of crystal points: hexagonal pyramids, each seated flat on the floor at its own centre (so every face is a plane) and
   leaning toward the cavity's middle. x the highest surface here (q units), y the winner's hash, z 1 at its apex. w is the wobble at
   q (it varies slowly, so a cell's radius is its own ellipse radius plus w). lay 1 amethyst, 2 quartz ring, 3 druzy. */
vec3 gqLay(vec2 q,float sc,float sd,float slope,float lean,float w,float D,float k,int lay){vec2 g=q*sc,n=floor(g),f=g-n;vec3 best=vec3(-9.,0.,0.);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=vec2(float(i),float(j));vec2 hh=hash2(n+c+sd),cp=c+.15+.7*hh;vec2 cq=(n+cp)/sc;float rc=gqE(cq)+w;
  float ms=lay==1?smoothstep(GQ_RC-.03,GQ_RC-.13,rc):lay==2?smoothstep(.085,.025,abs(rc-GQ_RC+.035)):smoothstep(GQ_RC-.02,GQ_RC+.03,rc)*smoothstep(GQ_AI+.004,GQ_AI-.015,rc);
  if(ms>.01){float h=hash(n+c+sd*1.7+.3);float sz=.34+.5*h*h;mat2 R=qlRot(hh.y*6.2832);
   vec2 ld=-normalize(cq+1e-4)*lean+(hash2(n+c+sd+5.)-.5)*.7;vec2 rr=R*(f-cp),a=R*ld*sz*.85;
   float m=min(min(min(gqF(rr,a,vec2(1.,0.),sz),gqF(rr,a,vec2(.5,.8660254),sz)),min(gqF(rr,a,vec2(-.5,.8660254),sz),gqF(rr,a,vec2(-1.,0.),sz))),min(gqF(rr,a,vec2(-.5,-.8660254),sz),gqF(rr,a,vec2(.5,-.8660254),sz)));
   float ht=gqBowl(lay==2?rc-.02:rc,D)+m*sz*slope*(.8+.5*hh.x)*ms*k/sc;if(m>0.&&ht>best.x)best=vec3(ht,h,m);}}
 return best;}
/* height at q: x height (0 the polished face, below 0 into the card), y layer (-1 agate, 0 bowl, 1 amethyst, 2 quartz ring, 3 druzy),
   z crystal hash, w tip-ness */
vec4 gqInfo(vec2 q,float D,float gr){float e0=gqE(q),w=gqW(q),r=e0+w;vec4 rs=vec4(0.,-1.,0.,0.);if(r>GQ_AI)return rs;
 float k=gr*D/.42;rs=vec4(gqBowl(r,D),0.,0.,0.);vec3 c;
 if(r<GQ_RC+.06){c=gqLay(q,4.,0.,2.4,.55,w,D,k,1);if(c.x>rs.x)rs=vec4(c.x,1.,c.yz);
  c=gqLay(q,7.,21.,2.2,.4,w,D,k,1);if(c.x>rs.x)rs=vec4(c.x,1.,c.y,c.z*.8);}
 if(abs(r-GQ_RC)<.13){c=gqLay(q,10.,7.,2.8,.9,w,D,k,2);if(c.x>rs.x)rs=vec4(c.x,2.,c.yz);}
 if(r>GQ_RC-.04){c=gqLay(q,52.,13.,1.6,.2,w,D,k,3);if(c.x>rs.x)rs=vec4(c.x,3.,c.yz);}
 /* tips that would break the polished face round off just under it instead of being cut flat */
 rs.x=rs.x<-.012?rs.x:-.012*exp(-(rs.x+.012)/.012);return rs;}
float gqH(vec2 q,float D,float gr){return gqInfo(q,D,gr).x;}
#endif
#if SLEEVE_MODE == 121
float shCnQ(vec2 p){return sin(p.x*3.1+sin(p.y*2.3+uT*.7))*sin(p.y*2.7-uT*.5+sin(p.x*1.9))*.5+.5;}
/* the crust: a jittered triangulation with a height at every vertex, so each facet is a plane and neighbours meet in ridges and
   valleys. x height, yz the facet's slope, w its id; ed the distance to the facet's edge (barycentric) */
vec3 cqV(vec2 ij,float D){vec2 jr=(hash2(ij+3.)-.5)*.8;return vec3((ij+.5+jr)/7.,-D*(.42+.55*hash(ij+5.)));}
vec4 cqCrust(vec2 q,float D,out float ed){vec2 c0=floor(q*7.-.5);vec4 res=vec4(-D,0.,0.,0.);ed=1.;bool found=false;
 for(int dj=-1;dj<=1;dj++)for(int di=-1;di<=1;di++){vec2 ij=c0+vec2(float(di),float(dj));
  vec3 A=cqV(ij,D),B=cqV(ij+vec2(1.,0.),D),C=cqV(ij+vec2(0.,1.),D),E=cqV(ij+vec2(1.,1.),D);bool fl=hash(ij+31.)<.5;
  for(int t=0;t<2;t++){vec3 P0=fl?A:(t==0?A:B),P1=fl?(t==0?B:E):(t==0?B:E),P2=fl?(t==0?E:C):(t==0?C:C);if(!fl&&t==0){P0=A;P1=B;P2=C;}if(!fl&&t==1){P0=B;P1=E;P2=C;}
   vec2 v0=P1.xy-P0.xy,v1=P2.xy-P0.xy,v2=q-P0.xy;float d00=dot(v0,v0),d01=dot(v0,v1),d11=dot(v1,v1),d20=dot(v2,v0),d21=dot(v2,v1),den=d00*d11-d01*d01;
   float bv=(d11*d20-d01*d21)/den,bw=(d00*d21-d01*d20)/den;vec3 bc=vec3(1.-bv-bw,bv,bw);
   if(!found&&min(bc.x,min(bc.y,bc.z))>=-1e-4){found=true;vec3 nr=cross(P1-P0,P2-P0);if(nr.z<0.)nr=-nr;
    res=vec4(dot(bc,vec3(P0.z,P1.z,P2.z)),-nr.xy/nr.z,hash(ij*2.+float(t)));ed=min(bc.x,min(bc.y,bc.z));}}}
 return res;}
/* a quartz point lying along dir from b: s along the axis (0 base, 1 tip), hexagonal cross-section with a flat top, a pyramidal cap */
float cqPoint(vec2 q,vec2 b,vec2 dir,float Lp,float R,float hb,float ht,float cap,out float s){vec2 d=q-b;s=dot(d,dir)/Lp;float x=abs(dir.x*d.y-dir.y*d.x);
 float Rs=R*clamp((1.-s)/cap,0.,1.);if(s<0.||s>1.||x>Rs)return -9.;float y=min(.866*Rs,(Rs-x)*1.732);return mix(hb,ht,s)+y;}
/* the quartz clusters near q: x height, y which point (hash), z its s, w 1 when a point is the surface */
vec4 cqCluster(vec2 q,float D){vec2 g=q*1.15,n=floor(g-.5);vec4 best=vec4(-9.,0.,0.,0.);
 /* a cluster reaches at most half a cell past its own, so the two nearest cells each way are enough */
 for(int j=0;j<=1;j++)for(int i=0;i<=1;i++){vec2 cc=n+vec2(float(i),float(j));
  float hc=hash(cc+41.);if(hc<.7){vec2 cp=(cc+.3+.4*hash2(cc+43.))/1.15;float cnt=4.+floor(hash(cc+45.)*3.+clamp(uShape,0.,1.)*4.),a0=hash(cc+47.)*6.2832,sz=1.+.7*hash(cc+49.);
   for(int k=0;k<8;k++){float fk=float(k);if(fk<cnt){float hk=hash(cc+fk*3.7+51.),an=a0+fk*6.2832/cnt+(hk-.5)*.9;vec2 dir=vec2(cos(an),sin(an));
    float Lp=(.1+.12*hash(cc+fk*5.1+53.))*sz,R=(.04+.025*hash(cc+fk*2.3+57.))*sz,s;
    float h=cqPoint(q,cp-dir*.02,dir,Lp,R,-D*1.3,-D*(.01+.2*hk),.3+.2*hk,s);if(h>best.x)best=vec4(h,hk+fk*.13,s,1.);}}
   /* the heart: one point standing straight up at the viewer, a hexagonal pyramid */
   {vec2 d=q-cp;vec2 a2=abs(qlRot(a0)*d);float R0=.045*sz,hd=max(dot(a2,vec2(.5,.8660254)),a2.x);float h=-D*.05-hd*3.2;if(hd<R0*1.6&&h>best.x)best=vec4(h,hc*3.,1.-hd/(R0*1.6),1.);}}}
 return best;}
float cqH(vec2 q,float D){float ed;float c=cqCrust(q,D,ed).x;vec4 k=cqCluster(q,D);float h=max(c,k.x);return h<-.008?h:-.008*exp(-(h+.008)/.008);}
#endif
#if SLEEVE_MODE == 122 || SLEEVE_MODE == 124
/* exact distance to the nearest Voronoi border (two passes), so a crack has the same width all along it: x distance, y the cell's id */
vec2 nmVor(vec2 x){vec2 n=floor(x),f=fract(x),mg=vec2(0.),mr=vec2(0.);float md=8.;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),r=g+hash2(n+g)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
 md=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(float(i),float(j)),r=g+hash2(n+g)-f;vec2 dr=r-mr;if(dot(dr,dr)>1e-5)md=min(md,dot(.5*(mr+r),normalize(dr)));}
 return vec2(md,hash(n+mg));}
/* an anti-aliased line of half-width w (q units) on a distance d whose screen rate is fw; a line thinner than a pixel fades instead */
float nmLine(float d,float w,float fw){return (1.-smoothstep(w,w+fw*1.2,d))*clamp(w/max(fw*.6,1e-5),.25,1.);}
#endif
#if SLEEVE_MODE == 123
/* the band field: distance to the nearest of several warped growth centres, merged smoothly so neighbouring bullseyes flow together */
float mlF(vec2 q){vec2 w=vec2(fbm(q*.7+2.),fbm(q*.7+8.))-.5;vec2 qw=q+w*.6;vec2 g=qw*.8,n=floor(g);float acc=0.;
 for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 c=n+vec2(float(i),float(j));vec2 cp=c+.1+.8*hash2(c+17.);float an=hash(c+7.)*3.1416;
  vec2 d2=qlRot(an)*(g-cp)*vec2(1.,.55+.6*hash(c+3.));float d=length(d2)/(.45+.75*hash(c+5.)*hash(c+5.));acc+=exp(-d*11.);}
 return -log(max(acc,1e-9))/11.+(fbm(q*3.)-.5)*.03;}
#endif
#if SLEEVE_MODE == 124
/* the Holo Lab's gold leaf (booster-shells.js LEAF_H), per pixel on the card's uv: a faceted crumple at three scales, creases, beaten
   fibres (faded where they would alias), and a ridge where two laid sheets overlap */
vec2 glVorF(vec2 x,float seed){vec2 n=floor(x),f=fract(x);float d1=8.,d2=8.;vec2 id=n,rel=vec2(0.);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),o=hash2(n+g+seed),r=g+o-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=n+g;rel=r;}else if(d<d2)d2=d;}
 vec2 gr=(hash2(id+seed+9.1)-.5)*2.;return vec2(sqrt(d2)-sqrt(d1),hash(id+seed)*.6+dot(gr,-rel)*.5);}
float glLeafH(vec2 uv,float fa){vec2 p=uv*vec2(1.,1.396);float sd=3.7;
 vec2 w=p+vec2(fbm(p*2.2+sd),fbm(p*2.2+sd+5.))*.22;
 vec2 a=glVorF(w*5.5,sd),b=glVorF(w*13.+3.,sd+2.),c=glVorF(w*29.+7.,sd+4.);
 float h=a.y*.5+b.y*.2+c.y*.045;
 h+=(1.-smoothstep(0.,.05,a.x))*.12+(1.-smoothstep(0.,.035,b.x))*.06+(1.-smoothstep(0.,.03,c.x))*.012;
 float ang=(fbm(p*1.6+sd*3.)-.5)*4.;vec2 d=vec2(cos(ang),sin(ang));
 h+=(noise(vec2(dot(p,d)*520.,dot(p,vec2(-d.y,d.x))*9.))-.5)*.018*fa;
 float seam=abs(fbm(p*1.3+sd+11.)-.5);h+=smoothstep(.012,0.,seam)*.05;return h;}
#endif
#if SLEEVE_MODE == 125
uniform sampler2D uArtF,uDepF;uniform float uHasF,uHasD;uniform vec4 uArtR,uDepR;
/* the full-bleed art and its depth map on the sleeve's uv (a cover fit); without them the blurred art and its luminance */
vec2 mtUV(vec2 u){return uArtR.xy+clamp(u,0.,1.)*uArtR.zw;}
vec3 mtArt(vec2 u,float b){return uHasF>.5?texture2D(uArtF,mtUV(u),b).rgb:texture2D(uArt,u).rgb;}
vec2 mtDV(vec2 u){return uDepR.xy+clamp(u,0.,1.)*uDepR.zw;}
float mtDep(vec2 u){return uHasD>.5?texture2D(uDepF,mtDV(u),1.).r:dot(texture2D(uArt,u).rgb,vec3(.3,.59,.11));}
#endif
#endif
`,u=`
#if defined(SLEEVE_MODE) && SLEEVE_MODE >= 120 && SLEEVE_MODE <= 139
#if SLEEVE_MODE == 120
 // AMETHYST GEODE (120): see quality.ts. The cavity is marched (32 steps + bisection), lit with facet normals and a shadow ray;
 // the agate is polished and flat; the rind is rough.
 }else if(uMode==120){float D=.42*uDepth+1e-3,gr=.35+.65*clamp(uAge,0.,1.),spk=.5+.5*uPearl;
  vec3 cC=uCTint<.5?vec3(.5,.2,.85):uCTint<2.5?uAcc:hueRot(uAcc,1.2);
  vec3 cA=uCTint<.5?vec3(1.,.42,.1):uCTint<2.5?hueRot(uAcc,2.3):uAcc;
  cC=qlSat(cC,1.8,.34);cA=qlSat(cA,1.7,.38);
  vec3 WH=vec3(.93,.92,.9);
  float r0=gqR(p);vec2 qh=p;vec4 inf=vec4(0.,-1.,0.,0.);
  if(r0<GQ_AI+.01){float dt=D*1.05/32.,th=D*1.05;bool hit=false;
   for(int i=0;i<32;i++){if(!hit){float t=dt*float(i);if(-t<=gqH(p-o*t,D,gr)){hit=true;th=t;}}}
   float a0=max(th-dt,0.),a1=th;for(int i=0;i<5;i++){float m=(a0+a1)*.5;if(-m<=gqH(p-o*m,D,gr))a1=m;else a0=m;}
   qh=p-o*a1;inf=gqInfo(qh,D,gr);}
  vec3 col;
  if(inf.y>-.5){
   // a crystal (or the bowl between them): facet normal from the field, shadow ray to the key light
   float e=.0022;float hx=(gqH(qh+vec2(e,0.),D,gr)-gqH(qh-vec2(e,0.),D,gr))/(2.*e),hy=(gqH(qh+vec2(0.,e),D,gr)-gqH(qh-vec2(0.,e),D,gr))/(2.*e);
   vec3 Nc=normalize(N0-(vTa*hx+vBi*hy));
   vec3 Lt=vec3(dot(L,vTa),dot(L,vBi),dot(L,N0));float sh=1.;
   if(Lt.z>.05){vec2 lo=Lt.xy/Lt.z;float hh=inf.x;for(int i=1;i<=10;i++){float s=-hh*float(i)/10.;sh=min(sh,smoothstep(-.01,.04,hh+s+.004-gqH(qh+lo*s,D,gr)));}}
   float r=gqR(qh),tip=inf.w,hs=inf.z,depth=clamp(-inf.x/D,0.,1.);
   float crev=clamp((inf.x-gqBowl(r,D))/(.05*gr*D/.42+1e-3),0.,1.);
   vec3 body;
   if(inf.y<.5)body=cC*.3;
   else if(inf.y<1.5)body=cC*(.6+.5*hs)*(.7+.4*tip);
   else if(inf.y<2.5)body=mix(cC*.9,WH,smoothstep(.05,.7,tip)*.8);
   else body=mix(cC*1.1,WH*.95,smoothstep(GQ_AI-.015,GQ_RC+.02,r)*.75)*(.75+.5*hs);
   float ao=(.4+.6*exp(-depth*1.3))*(.6+.4*crev);sh=mix(.4,1.,sh);
   vec3 R2=reflect(-V,Nc);float ndl=max(dot(Nc,L),0.),ndv=max(dot(Nc,V),0.),Fr=.04+.96*pow(1.-ndv,5.);
   float glint=pow(max(dot(R2,L),0.),inf.y>2.5?260.:inf.y>1.5?140.:90.)*(inf.y>2.5?4.5*step(.45,hs):2.8);
   /* the quartz ring is clear glass: less diffuse, more mirror */
   float glass=inf.y>1.5&&inf.y<2.5?1.:0.;
   float fill=.35+.3*ndv;
   col=(body*(fill+.85*ndl*sh)*ao+body*(.3+.25*sh)*ao)*(1.-.2*glass)
      +(envL(R2)*(.06+.75*Fr+glass*.35)*(.35+.65*sh)+glint*sh)*mix(vec3(1.),body*1.6,.22)*ao*spk;
  }else if(r0<GQ_AI+.27*ew()){
   // polished agate: bands parallel to the cavity; the translucent chalcedony shows the saturated band beneath it, shifting as it tilts
   float agW=.27*ew(),u=(r0-GQ_AI)/agW+(fbm(p*7.)-.5)*.025,v=u+.02*sin(u*23.+1.)+.012*sin(u*57.);
   float fa=v*95.,fine=sin(fa)*(1.-smoothstep(.25,.6,fwidth(fa)));
   /* the saturated layers: many bands of the agate colour, dark to light, with thin white lines between */
   float n1=noise(vec2(v*15.,.3))*.62+noise(vec2(v*42.,2.1))*.38;
   vec3 c=cA*mix(.3,1.3,smoothstep(.15,.85,n1))*(1.+.06*fine);
   c=mix(c,mix(cA,WH,.75),smoothstep(.8,.92,noise(vec2(v*34.,5.3)))*.85);
   c=mix(mix(cA,WH,.55),c,smoothstep(.015,.035,u));
   /* the chalcedony: translucent blue-grey with faint lamination; the saturated band beneath glows through near its edge, shifting as it tilts */
   float ud=(gqR(p-o*.08)-GQ_AI)/agW,through=smoothstep(.62,.46,ud);
   float cl=fbm(p*2.2+9.);vec3 ch=mix(vec3(.52,.56,.65),cA,.1)*(.7+.3*smoothstep(.2,.8,noise(vec2(v*19.,8.)))+.07*fine)+vec3(.85,.86,.9)*smoothstep(.45,.8,cl)*.18+cA*through*.5;
   c=mix(c,ch,smoothstep(.5,.54,v));
   c=mix(c,WH*(.9+.06*fine),smoothstep(.8,.81,v)*(1.-smoothstep(.84,.855,v))*.9);
   float crust=smoothstep(.86,.9,u),gn=hash(floor(p*95.));
   c=mix(c,mix(vec3(.6,.56,.5),vec3(.92,.89,.82),gn)*(.8+.2*noise(p*30.)),crust);
   vec3 R2=reflect(-V,N0);float ndv=max(dot(N0,V),0.),Fr=.04+.96*pow(1.-ndv,5.);
   float gls=1.-crust*.85;
   col=c*(.72+.28*max(dot(N0,L),0.))+(envL(R2)*(.03+.8*Fr)+pow(max(dot(R2,L),0.),160.)*1.8)*gls+crust*step(.92,gn)*pow(max(dot(reflect(-V,normalize(N0+(vTa*(gn-.5)+vBi*(hash(floor(p*95.)+3.)-.5))*.6)),L),0.),30.)*1.5*spk;
  }else{
   // the rind: rough grey-brown rock, matte
   float e=.008,f0=fbm(p*6.)+.4*fbm(p*19.),fx=fbm((p+vec2(e,0.))*6.)+.4*fbm((p+vec2(e,0.))*19.),fy=fbm((p+vec2(0.,e))*6.)+.4*fbm((p+vec2(0.,e))*19.);
   vec3 Nr=normalize(N0-(vTa*(fx-f0)+vBi*(fy-f0))/e*.05);
   vec3 rc=mix(vec3(.19,.18,.18),vec3(.43,.4,.37),fbm(p*2.5+4.))*(.7+.55*f0)+step(.94,hash(floor(p*70.)))*.08;
   float edge=smoothstep(GQ_AI+.27*ew(),GQ_AI+.27*ew()+.03,r0);
   col=rc*(.22+.85*max(dot(Nr,L),0.))*(.6+.4*edge)+pow(max(dot(reflect(-V,Nr),L),0.),24.)*.06;
  }
  base=vec3(0.);extra=col;pm=0.;gl=0.;spread=1.;N=N0;
#endif
#if SLEEVE_MODE == 121
 // CRYSTAL II (121): see quality.ts. The view ray is marched through the crust and the quartz points (28 steps + bisection).
 }else if(uMode==121){float D=.22*uDepth+1e-3;vec2 q=p;
  vec3 cS=uCTint<.5?vec3(.62,.78,1.):uCTint<2.5?uAcc:hueRot(uAcc,1.2);cS=qlSat(cS,1.5,.42);vec3 cS2=hueRot(cS,.4);
  float dt=D*1.05/28.,th=D*1.05;bool hit=false;
  for(int i=0;i<28;i++){if(!hit){float t=dt*float(i);if(-t<=cqH(q-o*t,D)){hit=true;th=t;}}}
  float a0=max(th-dt,0.),a1=th;for(int i=0;i<5;i++){float m=(a0+a1)*.5;if(-m<=cqH(q-o*m,D))a1=m;else a0=m;}
  vec2 qh=q-o*a1;float hh=cqH(qh,D);
  float ed;vec4 cr=cqCrust(qh,D,ed);vec4 kl=cqCluster(qh,D);bool pt=kl.x>=cr.x;
  /* the normal: the field's own gradient on a point; the shard's plane plus its chip facets on the crust */
  vec3 Nc;float e=.0015;
  if(pt){float hx=(cqH(qh+vec2(e,0.),D)-cqH(qh-vec2(e,0.),D))/(2.*e),hy=(cqH(qh+vec2(0.,e),D)-cqH(qh-vec2(0.,e),D))/(2.*e);Nc=normalize(N0-(vTa*hx+vBi*hy));}
  else{vec2 ct=cr.yz;Nc=normalize(N0-vTa*ct.x-vBi*ct.y);}
  vec3 Lt=vec3(dot(L,vTa),dot(L,vBi),dot(L,N0));float sh=1.;
  if(Lt.z>.05){vec2 lo=Lt.xy/Lt.z;float jt=hash(gl_FragCoord.xy);for(int i=1;i<=12;i++){float s=-hh*(float(i)-jt)/12.;sh=min(sh,smoothstep(-.01,.03,hh+s+.003-cqCluster(qh+lo*s,D).x));}}
  sh=mix(.35,1.,sh);
  float fid=pt?kl.y:cr.w;vec3 stone=hash(vec2(fid,3.))<.2?cS2:cS;stone=mix(stone,vec3(1.),pt?.4:.05+.2*hash(vec2(fid,5.)))*(pt?1.:.8+.4*hash(vec2(fid,9.)));
  vec3 Vt=normalize(vec3(dot(V,vTa),dot(V,vBi),max(dot(V,N0),.05)));vec3 nt=normalize(vec3(dot(Nc,vTa),dot(Nc,vBi),dot(Nc,N0)));
  /* refraction of the art, once per colour */
  vec3 rf;float dpt=(-hh+.02)*1.6;
  vec3 rr0=refract(-Vt,nt,1./1.51),rr1=refract(-Vt,nt,1./1.55),rr2=refract(-Vt,nt,1./1.59);
  rf.r=texture2D(uArt,clamp(vUv+rr0.xy/max(abs(rr0.z),.25)*dpt/uSize,.002,.998)).r;rf.g=texture2D(uArt,clamp(vUv+rr1.xy/max(abs(rr1.z),.25)*dpt/uSize,.002,.998)).g;rf.b=texture2D(uArt,clamp(vUv+rr2.xy/max(abs(rr2.z),.25)*dpt/uSize,.002,.998)).b;
  vec3 R2=reflect(-V,Nc);float ndv=max(dot(Nc,V),0.),Fr=.04+.96*pow(1.-ndv,5.),ndl=max(dot(Nc,L),0.);
  float depth=clamp(-hh/D,0.,1.),ao=.45+.55*(1.-depth*.8);
  float fl=shCnQ(vUv*vec2(5.,7.)+vec2(0.,-uT*.25))*.6+shCnQ(vUv*vec2(11.,14.)+3.-vec2(0.,uT*.4))*.4;
  float chg=clamp(uAge,0.,1.);vec3 glow=mix(stone,vec3(1.),.2)*(.3+.7*smoothstep(.5,.95,fl))*(.2+.8*chg)*(pt?.3:1.)*depth;
  float fidN=fract(sin(dot(floor(nt*19.),vec3(12.9898,78.233,37.719)))*43758.5453);
  float al=pow(max(dot(R2,L),0.),pt?110.:70.),tw=.65+.35*sin(uT*3.+fidN*40.);
  vec3 fire=clamp(abs(mod((fidN+dot(nt,vec3(.7,.3,.2))+uT*.1)*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.)*al*tw*1.3*uPearl;
  float edg=pt?clamp(length(fwidth(Nc))*2.5*ew(),0.,1.):(1.-smoothstep(0.,fwidth(ed)*1.2*ew()+1e-5,ed))*clamp(length(fwidth(Nc))*4.,0.,1.);
  float rl=dot(rf,vec3(.3,.59,.11));vec3 bodyC=mix(stone*(.6+1.1*rl),rf,.18)*(.4+.6*sh*(.55+.45*ndl))*ao;
  vec3 col=bodyC+glow*.7+(envL(R2)*(.06+.85*Fr)+pow(max(dot(R2,L),0.),160.)*(pt?2.2:.9)*sh)*mix(vec3(1.),stone,.25)+fire*sh+edg*mix(stone,vec3(1.),.6)*(.15+.6*Fr+al)*(pt?1.:.6);
  base=vec3(0.);extra=col;pm=0.;gl=0.;spread=1.;N=N0;
#endif
#if SLEEVE_MODE == 122
 // NERO MARQUINA II (122): see quality.ts.
 }else if(uMode==122){float W=ew(),ag=clamp(uAge,0.,1.);vec2 q=p+vec2(3.1,1.7);
  /* the big cells: a strongly warped field so the cells are irregular and the veins curve */
  vec2 wA=vec2(fbm(q*.55+1.3),fbm(q*.55+7.9))-.5;vec2 qa=q*1.25+wA*1.15;
  vec2 fj=vec2(noise(q*9.),noise(q*9.+4.2))-.5,fj2=vec2(noise(q*23.+2.),noise(q*23.+8.))-.5;
  /* a main vein is a braid of fine lines that part and rejoin, not one tube */
  float eA=nmVor(qa+fj*.1).x,eA2=nmVor(qa+fj*.1+fj2*.07+.01).x,eA3=nmVor(qa+fj*.1-fj2*.06-.008).x;float fA=fwidth(eA);
  float tA=smoothstep(.25,.65,noise(q*2.1+5.));
  float vA=max(max(nmLine(eA,.0032*W*(.5+tA),fA),nmLine(eA2,.0022*W*(.4+tA),fA)*.8),nmLine(eA3,.0018*W,fA)*.65)*(.5+.5*smoothstep(.2,.5,noise(q*1.3+11.)));
  vA=max(vA,(1.-smoothstep(0.,.012*W*(.4+tA),eA))*.18);
  /* the middle web: densest near the big veins, breaking off elsewhere */
  float near=smoothstep(.28,0.,eA);
  vec2 eB=nmVor(q*3.4+wA*1.2+fj*.25+fj2*.08);float fB=fwidth(eB.x);
  float mB=smoothstep(.35,.7,noise(q*4.+eB.y*3.)+near*.45);float vB=nmLine(eB.x,.0035*W*(.5+mB),fB)*mB;
  /* the hairlines: finest, clustering round the others */
  vec2 eC=nmVor(q*8.5+wA*.8+fj2*.4);float fC=fwidth(eC.x);
  float mC=smoothstep(.35,.75,noise(q*7.+eC.y*5.)+near*.4+smoothstep(.2,0.,eB.x)*mB*.3);float vC=nmLine(eC.x,.0022*W,fC)*mC*.75;
  /* brecciated clouds where veins gather: crushed white grains */
  /* where veins gather, a cloud of crushed stone: a dense web of the finest cracks over a pale haze */
  float cl=near*smoothstep(.45,.85,fbm(q*2.6+9.)+near*.3);vec2 eE=nmVor(qlRot(.6)*q*24.+fj2*.6);float cloud=cl*(nmLine(eE.x,.0018*W,fwidth(eE.x))*(.6+.6*eE.y)+.22*fbm(q*9.))*1.2;
  float vein=clamp(max(max(vA,vB),vC)+cloud,0.,1.);
  /* ghost veins under the polish */
  vec2 qd=q-o*.05*uDepth;vec2 wd=vec2(fbm(qd*.55+1.3),fbm(qd*.55+7.9))-.5;float eD=nmVor(qd*1.9+wd*1.4+21.).x;float ghost=(1.-smoothstep(.0,.03,eD))*.05+smoothstep(.3,0.,eA)*.035;
  vec3 blk=vec3(.02,.02,.023)*(.75+.5*fbm(q*1.7+3.))+vec3(.012,.008,.004)*smoothstep(.5,.8,fbm(q*.9+6.));
  vec3 wh=mix(vec3(.9,.89,.86),wT(vec3(.9,.89,.86),.8),.35);
  vec3 c=blk+wh*ghost;c=mix(c,wh*(.82+.18*noise(q*40.)),vein);
  /* gold creeping into the veins from the top */
  float reach=(uSize.y*.5-p.y/scl())/uSize.y+(fbm(q*1.4)-.5)*.18;float gold=smoothstep(ag*1.1,ag*1.1-.04,reach)*clamp(max(vA,vB*.8)*1.4,0.,1.);
  vec3 R2=reflect(-V,N0);float ndv=max(dot(N0,V),0.),Fr=.04+.96*pow(1.-ndv,5.);
  vec3 gc=vec3(1.,.76,.32)*(.62+envL(R2)*.8+pow(max(dot(R2,L),0.),40.)*1.6)*(.85+.3*noise(q*60.));c=mix(c,gc,gold);
  /* a deep polish: a clear coat over everything */
  vec3 col=c*(.88+.12*max(dot(N0,L),0.))+(envL(R2)*(.035+.75*Fr)+pow(max(dot(R2,L),0.),220.)*2.2+pow(max(dot(R2,L),0.),30.)*.08)*(1.-gold*.6);
  base=vec3(0.);extra=col;pm=0.;gl=0.;spread=1.;N=N0;
#endif
#if SLEEVE_MODE == 123
 // MALACHITE III (123): see quality.ts.
 }else if(uMode==123){float ag=clamp(uAge,0.,1.),W=ew();vec2 q=p+vec2(1.3,.4);
  vec3 hue=uCTint<.5?vec3(.1,.62,.38):uCTint<1.5?primC():uCTint<2.5?uAcc:hueRot(uAcc,1.2);
  vec3 cD=qlSat(hue,1.6,.03),cM=qlSat(hueRot(hue,.06),1.5,.17),cL=qlSat(hueRot(hue,-.1),1.25,.4),cX=qlSat(hueRot(hue,.35),1.3,.3);
  float F=mlF(q);float e=.004,Fx=mlF(q+vec2(e,0.)),Fy=mlF(q+vec2(0.,e));vec2 gF=vec2(Fx-F,Fy-F)/e;
  /* the bands: irregular widths along the field; a thin dark line closes each, lamination inside */
  float v=F*36.+1.1*noise(vec2(F*6.,1.))+.35*sin(F*71.);float bi=floor(v),bf=fract(v),hb=hash(vec2(bi,9.)),hn=hash(vec2(bi+1.,9.));
  float fw=fwidth(v)*1.5+1e-4;
  /* each band its own tone (dark bands as common as light), a sharp edge where the next begins, a soft shade inside */
  vec3 tn=hb<.38?mix(cD,cM,hb*1.6):mix(cM,cL,smoothstep(.38,1.,hb));tn=mix(tn,cX,step(.9,hb)*.55);
  vec3 tn2=hn<.38?mix(cD,cM,hn*1.6):mix(cM,cL,smoothstep(.38,1.,hn));
  float lam=.5+.5*sin(v*6.2832*4.+noise(q*20.)*2.);lam=mix(.5,lam,1.-smoothstep(.3,.7,fwidth(v*4.)));
  vec3 band=tn*(.8+.2*lam)*(1.-.18*bf);band=mix(band,tn2,smoothstep(1.-fw,1.,bf));
  float dk=step(.72,hash(vec2(bi,4.)))*(1.-smoothstep(.0,.05*W+fw,bf));vec3 c=mix(band,cD*.6,dk);
  /* the matrix the bands have not reached */
  float reach=F-ag*1.7+.12;float lim=smoothstep(.02,-.02,reach);vec3 mat=vec3(.035,.04,.04)*(.7+.6*fbm(q*6.));c=mix(mat,c,lim);
  /* chatoyance: fibres run along the field's gradient (across the bands); their highlight is a band across the fibres that slides */
  vec2 fd=normalize(gF+1e-5);vec3 T=normalize(vTa*fd.x+vBi*fd.y);vec3 Hh=normalize(L+V);float th=dot(T,Hh);
  float silk=pow(sqrt(max(1.-th*th,0.)),70.)*.9+pow(sqrt(max(1.-th*th,0.)),12.)*.18;vec3 Hb=normalize(normalize(vec3(.4,-.3,.85))+V);float th2=dot(T,Hb);silk+=pow(sqrt(max(1.-th2*th2,0.)),40.)*.35;
  silk*=lim*(.35+.65*smoothstep(.2,.8,hb))*(1.-dk*.7)*uPearl;
  vec3 R2=reflect(-V,N0);float ndv=max(dot(N0,V),0.),Fr=.04+.96*pow(1.-ndv,5.);
  vec3 col=c*(.85+.15*max(dot(N0,L),0.))+mix(cL,vec3(1.),.45)*silk+envL(R2)*(.03+.7*Fr)+pow(max(dot(R2,L),0.),200.)*1.8;
  base=vec3(0.);extra=col;pm=0.;gl=0.;spread=1.;N=N0;
#endif
#if SLEEVE_MODE == 124
 // GOLD LEAF MARBLE II (124): see quality.ts.
 }else if(uMode==124){float ag=clamp(uAge,0.,1.),W=ew(),under=clamp(uShape,0.,1.);vec2 q=p+vec2(.7,2.3);vec2 uv=vUv*scl();
  /* the marble: white, soft grey clouds that drift, grey hairlines, a deeper ghost vein */
  vec2 wm=vec2(fbm(q*.45+3.),fbm(q*.45+9.))-.5;float cloud=smoothstep(.42,.85,fbm(q*.8+wm*2.5));float cloud2=smoothstep(.55,.9,fbm(q*2.1+wm*1.5+4.));
  vec3 gry=mix(vec3(.6,.63,.67),qlSat(primC(),.5,.6),uCTint>.5&&uCTint<1.5?.25:0.);
  vec3 mar=mix(vec3(.94,.94,.93),gry,cloud*.55+cloud2*.18);
  vec2 qa=q*.9+wm*1.4;vec2 fj=vec2(noise(q*8.),noise(q*8.+4.))-.5;
  vec2 eA=nmVor(qa+fj*.12);float fA=fwidth(eA.x);float tA=smoothstep(.3,.7,noise(q*1.7+eA.y*4.));
  vec2 eB=nmVor(q*3.2+wm*1.2+fj*.2);float fB=fwidth(eB.x);float mB=smoothstep(.45,.75,noise(q*3.+eB.y*3.));
  float hair=nmLine(eB.x,.0016*W,fB)*mB*smoothstep(.3,.7,noise(q*6.+eB.y*7.))*.4;mar=mix(mar,gry*.8,hair);
  vec2 qd=q-o*.05*uDepth;vec2 eD=nmVor(qd*1.6+wm*1.6+13.);mar=mix(mar,gry,(1.-smoothstep(0.,.05,eD.x))*.12);
  /* gold run into the main cracks, swelling and thinning */
  float crk=nmLine(eA.x,.0045*W*(.3+1.2*tA),fA)*smoothstep(.15,.4,tA+.1);
  /* the leaf's sheets: coverage grows with Age from a warped field; edges ragged at three scales like the Holo Lab's flakes */
  vec2 rg=(vec2(fbm(q*4.5+1.),fbm(q*4.5+6.))-.5)*.09+(vec2(noise(q*30.),noise(q*30.+2.))-.5)*.02+(vec2(noise(q*95.),noise(q*95.+7.))-.5)*.006;
  float fld=fbm((q+rg)*.55+2.)*.75+fbm((q+rg)*1.3+5.)*.25;float thr=mix(.74,.3,ag);float cov=smoothstep(thr,thr+.004,fld);
  float edgeD=fld-thr;
  /* loose flakes and dust beyond the edge */
  vec4 fk=vorP(q*30.+3.);float flake=step(.6,hash(vec2(fk.z,1.)))*step(fk.w,.38)*smoothstep(-.035,0.,edgeD)*(1.-cov);
  float dust=step(.992-.03*smoothstep(-.1,0.,edgeD),hash(floor(qlRot(.5)*q*300.)))*smoothstep(-.18,-.01,edgeD)*(1.-cov);
  float tear=smoothstep(.79,.82,fbm(uv*vec2(1.,1.396)*26.+18.5))*smoothstep(.55,.7,fbm(uv*vec2(1.,1.396)*4.+7.4));
  float leaf=clamp(max(cov*(1.-tear),flake),0.,1.);
  /* the leaf's relief and metal */
  float fa=1.-smoothstep(.3,.8,fwidth(uv.x*520.));float e=.0012;
  float h0=glLeafH(uv,fa),hx=glLeafH(uv+vec2(e,0.),fa)-h0,hy=glLeafH(uv+vec2(0.,e),fa)-h0;/* the Holo Lab's normal map strength (LEAF_NORMAL: 120 per texel pair at 1536 wide) */
  vec2 gL=vec2(hx,hy)/e*.156;gL*=min(1.,1.6/max(length(gL),1e-4));
  vec3 Nl=normalize(N0-(vTa*gL.x+vBi*gL.y));
  vec3 g1=vec3(.96,.84,.54),g2=vec3(.79,.58,.21);if(uCTint>1.5){vec3 ac=qlSat(uCTint<2.5?uAcc:hueRot(uAcc,1.2),1.3,.55);g1=mix(g1,ac*1.15,.7);g2=mix(g2,ac*.7,.7);}
  vec3 gc=mix(g1,g2,smoothstep(.3,.75,fbm(uv*vec2(1.,1.396)*2.4+6.3)))*(.92+.1*noise(uv*90.));gc*=mix(1.,.9,step(.5,fbm(uv*vec2(1.,1.396)*1.3+14.7)));
  vec3 R2=reflect(-V,Nl);float ndv=max(dot(Nl,V),0.),Fr=pow(1.-ndv,5.);
  /* gold sees a warm room: a bright ambient from above, the studio strips, a broad key and a sharp one on the crumple's facets */
  float sky=.55+.45*smoothstep(-.4,.9,R2.y);vec3 metal=gc*(.95*sky+envL(R2)*.9+pow(max(dot(R2,L),0.),24.)*1.1+pow(max(dot(R2,L),0.),200.)*2.2)*mix(vec3(1.),vec3(1.,.96,.88),Fr);
  vec3 R0=reflect(-V,N0);vec3 crkGold=mix(g1,g2,.4)*(.85+envL(R0)*.6+pow(max(dot(R0,L),0.),50.)*1.2)*(.85+.3*noise(q*120.));
  float Fm=.04+.96*pow(1.-max(dot(N0,V),0.),5.);
  vec3 col;
  if(under<.5){
   /* OVER: the leaf lies on the marble, a soft shadow just outside its edge, the torn edge lifting into the light */
   float shd=smoothstep(-.012,0.,edgeD-o.y*.004)*(1.-cov)*.22;vec3 m=mix(mar*(1.-shd),crkGold,max(crk,dust*.8));
   m=m*(.9+.1*max(dot(N0,L),0.))+envL(R0)*(.03+.6*Fm)*.7+pow(max(dot(R0,L),0.),120.)*.8;
   float lip=smoothstep(.02,0.,edgeD)*cov;metal+=g1*lip*.35;
   col=mix(m,metal,leaf);
  }else{
   /* UNDER: a translucent marble over the leaf: the gold glows through, offset by depth, and fills every crack and tear */
   vec2 qu=q-o*.04*uDepth;float fu=fbm((qu+rg)*.55+2.)*.75+fbm((qu+rg)*1.3+5.)*.25;float cu=smoothstep(thr-.03,thr+.05,fu);
   vec3 gth=mix(g2,g1,.5+.5*cloud)*(.75+.35*envL(reflect(-V,Nl)))+gc*pow(max(dot(reflect(-V,Nl),L),0.),24.)*.6;vec3 m=mix(mar,mix(mar*g1,gth,.6),cu*(.6-.25*cloud));m=mix(m,crkGold,max(max(crk,hair*cu*1.5),dust*.6));m=mix(m,metal,cov*tear);
   col=m*(.9+.1*max(dot(N0,L),0.))+envL(R0)*(.03+.6*Fm)*.7+pow(max(dot(R0,L),0.),120.)*.8;
  }
  base=vec3(0.);extra=col;pm=0.;gl=0.;spread=1.;N=N0;
#endif
#if SLEEVE_MODE == 125
 // MIDAS TOUCH V4 (125): see quality.ts.
 }else if(uMode==125){float ag=clamp(uAge,0.,1.),W=ew();vec2 pu=(vUv-.5)*uSize;
  /* parallax: far parts of the art sit deeper and slide further as it tilts */
  float d0=mtDep(vUv);vec2 uvp=vUv-o*(1.-d0)*.035*uDepth/uSize;float dp=mtDep(uvp);
  vec3 sa=mtArt(uvp,0.),bl=mtArt(uvp,5.5);float lum=dot(sa,vec3(.3,.59,.11)),lumB=dot(mtArt(uvp,3.5),vec3(.3,.59,.11));
  /* the art's detail as local contrast, so a dark painting still gilds bright */
  float lumN=clamp((lum-lumB)*3.+.6,0.,1.);
  /* the spread: from one touch at the lower left, reaching near forms (white in the depth map) a little sooner */
  vec2 tp=vec2(-.62,-1.05);float dist=length((pu-tp)*vec2(1.,.85))/3.3+(fbm(pu*1.6+2.)-.5)*.16-(dp-.5)*.09;float Rg=ag*1.18;
  float cov=smoothstep(Rg,Rg-.012,dist),front=exp(-pow((dist-Rg)/.016,2.)),behind=smoothstep(Rg-.004,Rg-.06,dist);
  /* the relief: depth map for the forms, the art's own luminance for the detail */
  vec2 px=vec2(1.5/512.,1.5/700.);
  float dx=mtDep(uvp+vec2(px.x,0.))-mtDep(uvp-vec2(px.x,0.)),dy=mtDep(uvp+vec2(0.,px.y))-mtDep(uvp-vec2(0.,px.y));
  float lx=dot(mtArt(uvp+vec2(px.x,0.),0.)-mtArt(uvp-vec2(px.x,0.),0.),vec3(.3,.59,.11)),ly=dot(mtArt(uvp+vec2(0.,px.y),0.)-mtArt(uvp-vec2(0.,px.y),0.),vec3(.3,.59,.11));
  vec2 tv=-(vec2(dx,dy)*9.*uDepth+vec2(lx,ly)*2.6);
  /* hammer marks at Pattern scale */
  vec4 hm=vorP(pu*30.*scl()+3.);tv+=hm.xy*.16*smoothstep(.0,.5,hm.w);tv+=vec2((fbm(vec2(pu.x*80.,pu.y*3.))-.5)*.06,0.);
  /* the ingot: a stepped, mirror-bright bevel round the edge, its width the Outline width */
  vec2 hs=uSize*.5-.06;vec3 sf=stepF(pu,hs,.4);float t=max(sf.z,0.),cw=.16*W,nS=4.;float inB=step(t,cw)*step(.21,W);
  float ring=floor(t/max(cw,1e-3)*nS);float slope=mix(.95,.35,ring/(nS-1.));tv=mix(tv,sf.xy*slope,inB);
  float db=abs(fract(t/max(cw,1e-3)*nS+.5)-.5);float bevLine=(1.-smoothstep(0.,.07,db))*inB*step(.003,t);
  vec3 nn=normalize(N0+vTa*tv.x+vBi*tv.y);vec3 R2=reflect(-V,nn);
  vec3 env=mix(vec3(.5,.37,.18),vec3(1.,.9,.7),smoothstep(-.9,.6,R2.y))*1.1+vec3(1.)*envL(R2)*.9+pow(max(dot(R2,L),0.),60.)*2.4;
  float F=pow(1.-max(dot(nn,V),0.),5.);vec3 g0=vec3(1.,.76,.33);
  float cav=clamp((mtDep(uvp)-texture2D(uDepF,mtDV(uvp),4.).r)*3.+.5,0.,1.);if(uHasD<.5)cav=.5;
  vec3 gold=env*mix(g0,vec3(1.),F*.5)*mix(.5,1.12,lumN)*mix(.65,1.1,cav)*(1.-.45*bevLine)*mix(1.,1.1,inB);
  /* ahead of the gold, the art soft and a touch dim, as if under a breath of haze; at the front a molten lip */
  vec3 art=bl*(.88+.12*behind)*.92;
  vec3 col=mix(art,gold,cov)+vec3(1.,.72,.3)*front*(.9+.4*noise(pu*40.+uT))*(.6+.4*uPearl)+vec3(1.,.55,.15)*front*front*.6;
  base=vec3(0.);extra=col;pm=0.;gl=0.;spread=1.;N=N0;
#endif
#endif
`,d=`
#if defined(SLEEVE_MODE) && SLEEVE_MODE >= 140 && SLEEVE_MODE <= 149
#define SP_TAU 6.28318530718
float spH21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 spH22(vec2 p){float a=spH21(p);return vec2(a,spH21(p+a*17.17+3.1));}
float spVn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(spH21(i),spH21(i+vec2(1.,0.)),f.x),mix(spH21(i+vec2(0.,1.)),spH21(i+vec2(1.,1.)),f.x),f.y);}
float spFbm(vec2 p){float n=0.,a=.5;for(int i=0;i<5;i++){n+=a*spVn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+vec2(3.1,1.7);a*=.5;}return n;}
float spFbm3(vec2 p){float n=0.,a=.5;for(int i=0;i<3;i++){n+=a*spVn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+vec2(3.1,1.7);a*=.5;}return n*1.14;}
mat2 spRot(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
float spLuma(vec3 c){return dot(c,vec3(.299,.587,.114));}
vec3 spHue3(float x){return .5+.5*cos(SP_TAU*(x+vec3(0.,.333,.667)));}
/* a colour at a set luminance, saturated (the Holo Lab lifts the art's accent this way before it becomes a spectrum) */
vec3 spLift(vec3 c,float s,float lum){float l=spLuma(c);c=max(vec3(l)+(c-vec3(l))*s,0.);return min(c*lum/max(spLuma(c),.02),vec3(1.2));}
/* THE SAVED FINISH (finishes.generated.ts), one block per tier */
#if SLEEVE_MODE == 140
const float F_STR=.67,F_SCALE=1.67,F_ANG=-20.,F_DEPTH=1.5,F_VSH=.8,F_SPREAD=.5,F_BANDS=1.,F_TILT=.4,F_LDEP=.25,F_GLOSS=24.,F_LINES=.4,F_FLOW=.5;
const float F_SPARK=.2,F_SPKSZ=1.,F_SPKDEN=.2,F_SPEC=.4,F_ROUGH=.3,F_RIM=.4,F_RIMW=.012,F_EXP=.95,F_SAT=1.,F_CON=1.04;
#else
const float F_STR=.8,F_SCALE=1.,F_ANG=-24.,F_DEPTH=.5,F_VSH=1.2,F_SPREAD=1.1,F_BANDS=1.,F_TILT=.9,F_LDEP=.65,F_GLOSS=18.,F_LINES=.5,F_FLOW=.5;
const float F_SPARK=.7,F_SPKSZ=1.,F_SPKDEN=.4,F_SPEC=.4,F_ROUGH=.3,F_RIM=.7,F_RIMW=.012,F_EXP=1.,F_SAT=1.,F_CON=1.04;
#endif
vec2 spPar;float spT,spSd;vec3 spAc;
struct SPat{float id;float h;vec2 tilt;float line;float cov;};
/* pattern(): q is the card's centred space (height 1); p the pattern frame, rotated to the angle */
SPat spPattern(vec2 q){SPat P;P.id=0.;P.h=0.;P.tilt=vec2(0.);P.line=0.;P.cov=1.;
 vec2 qp=q+spPar;vec2 p=spRot(radians(F_ANG))*qp*F_SCALE*4.*scl()+spSd*37.;float t=spT;
#if SLEEVE_MODE == 140
 /* halo foil 3 (holo-core.js HALO3): vortices twist the field, a warp rounds it, and brush strokes run along the field's own contours */
 vec2 w=p*.75;
 for(int i=0;i<4;i++){vec2 c=(spH22(vec2(float(i),7.)+floor(spSd))-.5)*3.4;vec2 d=w-c;
  w=c+spRot(2.8*exp(-dot(d,d)*.9)*(mod(float(i),2.)*2.-1.)+t*.02)*d;}
 vec2 q2=w+vec2(spFbm3(w*.8+t*.03),spFbm3(w*.8+4.1))*1.1;
 float v=spFbm3(q2*1.2),e=.02;
 vec2 g=vec2(spFbm3((q2+vec2(e,0.))*1.2)-v,spFbm3((q2+vec2(0.,e))*1.2)-v)/e;
 float ph=v*58.+spVn(q2*5.)*2.5,stroke=.5+.5*sin(ph),body=smoothstep(.32,.6,v);
 P.h=body*.6+stroke*.25;
 P.tilt=g*(.18+.32*cos(ph))+vec2(-g.y,g.x)*.05;
 P.line=pow(stroke,6.)*.6+smoothstep(.45,.5,v)*(1.-smoothstep(.5,.55,v))*.6;
 P.cov=.3+.7*body;
 P.id=v*3.4+stroke*.25;
#else
 /* liquid chrome (holo-shaders.js pattern 13) */
 vec2 w=vec2(spFbm3(p*.5+t*.04),spFbm3(p*.5+5.2-t*.035))*2.6;
 float e=.04,h0=spFbm3(p*.7+w);
 float hx=spFbm3((p+vec2(e,0.))*.7+w),hy=spFbm3((p+vec2(0.,e))*.7+w);
 P.tilt=vec2(hx-h0,hy-h0)/e*.5;P.id=h0*1.4;P.h=h0;
#endif
 return P;}
vec3 spSpectrum(float ph){float s=.5+.5*cos(SP_TAU*ph);
#if SLEEVE_MODE == 140
 /* Commander accent (holo-core.js SPEC_X, HL_SPEC 12) */
 float hi=pow(s,10.);
 return mix(spAc*.28,mix(spAc,vec3(1.),.4),smoothstep(.05,.95,s))+hueRot(spAc,sin(SP_TAU*ph)*.6)*.22+hi*.2;
#else
 /* Gold leaf (spectrum 3) */
 return mix(vec3(.42,.26,.06),vec3(1.,.80,.40),s)+pow(s,8.)*vec3(.4,.33,.2);
#endif
}
vec3 spEdge(float ph,float catchL){
#if SLEEVE_MODE == 140
 return spSpectrum(ph)*(.6+.6*catchL);
#else
 return mix(vec3(.45,.28,.07),vec3(1.,.84,.46),.5+.5*cos(SP_TAU*ph))*(.7+.6*catchL);
#endif
}
/* sparkle(): flakes at two sizes, each its own little mirror catching the key and the fill */
vec3 spSparkle(vec2 uv,vec3 V,vec3 Lk,vec3 L1,float ph){vec3 acc=vec3(0.);vec3 H0=normalize(V+Lk),H1=normalize(V+L1);
 for(int k=0;k<2;k++){float cells=(k==0?210.:95.)/F_SPKSZ;
  vec2 fc=(uv-.5)*vec2(uSize.x/uSize.y,1.)*cells+spPar*cells*.5;vec2 id=floor(fc);
  float h1=spH21(id+float(k)*7.1+spSd),h2=spH21(id+3.7+spSd),h3=spH21(id+9.1+spSd);
  if(h3>F_SPKDEN)continue;
  vec2 sub=fract(fc)-.5-(vec2(h1,h2)-.5)*.6;float dotm=smoothstep(.24,0.,length(sub));
  vec3 nf=normalize(vec3((h1-.5)*1.4,(h2-.5)*1.4,1.));
  float gl=pow(max(dot(nf,H0),0.),140.)*1.4+pow(max(dot(nf,H1),0.),90.)*.6;
#if SLEEVE_MODE == 140
  vec3 c=vec3(1.);
#else
  vec3 c=mix(vec3(1.,.72,.30),vec3(1.,.95,.78),h1);
#endif
  acc+=c*dotm*gl*(k==0?3.:4.2);}
 return acc*F_SPARK;}
/* holoShade(): the holo for one fragment, V and L in the face's frame; blend screen, mask all (nothing on the back to clear) */
float spCatch,spPh;
vec3 spHolo(vec3 base,vec2 uv,vec3 V,vec3 Lk,vec3 L1,float dpt,float pearl){
 spPar=-V.xy/max(V.z,.28)*F_DEPTH*dpt*.045;
 vec2 q=(uv-.5)*vec2(uSize.x/uSize.y,1.);
 SPat P=spPattern(q);
 vec3 N=normalize(vec3(P.tilt*F_TILT*.55,1.));vec3 H=normalize(V+Lk);
 float ndv=clamp(dot(N,V),0.,1.),nh=max(dot(N,H),0.);
 float lob=pow(nh,F_GLOSS),lobB=pow(nh,max(F_GLOSS*.18,1.5));
 float catchL=mix(1.,clamp(lob*1.5+lobB*.65,0.,1.9),F_LDEP);
 vec2 dir=spRot(radians(F_ANG))*vec2(1.,0.);
 float ph=F_VSH*(V.x*.9+V.y*.6+dot(P.tilt,H.xy)*.9)+P.id*F_SPREAD+F_BANDS*dot(q,dir)*1.05+spT*.04+spSd;
 spPh=ph;spCatch=catchL;
 vec3 fc=spSpectrum(ph);
 fc=mix(fc,vec3(1.)+fc*.6,P.line*F_LINES*.6);
 float amt=F_STR*P.cov*(.45+.55*catchL)*(.62+.42*(1.-ndv))*.82;
 vec3 col=mix(base,1.-(1.-base)*(1.-fc*(.42+.42*catchL)),clamp(amt,0.,1.));
 col+=fc*max(amt-1.,0.)*.45+fc*pow(lob,2.)*.35*amt*F_LDEP;
 col*=1.-P.line*F_LINES*.12;
 col+=spSparkle(uv,V,Lk,L1,ph)*pearl;
 vec3 Ns=normalize(vec3(P.tilt*.05,1.));
 col+=vec3(1.,.985,.95)*pow(max(dot(Ns,H),0.),mix(1400.,60.,F_ROUGH))*F_SPEC*mix(1.6,.3,F_ROUGH)*pearl;
 return col;}
vec3 spGrade(vec3 c){c*=F_EXP;float l=spLuma(c);c=mix(vec3(l),c,F_SAT);return max((c-.5)*F_CON+.5,0.);}
#if SLEEVE_MODE == 140
/* GHOST FOIL'S VOLUME: holo-volume.js, VOL_SHAPE 2 (crab), with the saved finish's nv* settings */
const float NV_SCALE=1.81,NV_SQ=1.06,NV_DENS=.13,NV_VEINS=1.6,NV_VSHARP=0.,NV_WARP=1.37,NV_GAS=3.,NV_GLOW=1.03,NV_CORE=0.,NV_CORESIZE=.1;
const float NV_ABS=.88,NV_EDGE=.039,NV_FLOW=.6,NV_SWIRL=-.35,NV_BREATH=.28,NV_SEED=.439,NV_HUE=-.022,NV_THIN=.83,NV_CON=0.,NV_SHAD=2.41,NV_DEPTH=3.;
/* the holo card is .63 wide and the sleeve 2.5: one card unit is 3.968 here; the volume's centre sits at nvY .62 */
const float CU=3.968;const vec2 NV_C=vec2(0.,.12*.88*3.968);
vec3 nN0,nN1,nN2,nN3;
float nH31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float nN3d(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(nH31(i),nH31(i+vec3(1.,0.,0.)),f.x),mix(nH31(i+vec3(0.,1.,0.)),nH31(i+vec3(1.,1.,0.)),f.x),f.y),
            mix(mix(nH31(i+vec3(0.,0.,1.)),nH31(i+vec3(1.,0.,1.)),f.x),mix(nH31(i+vec3(0.,1.,1.)),nH31(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}
float nFbm2(vec3 p){return .5*nN3d(p)+.25*nN3d(p*2.03+vec3(1.7,9.2,4.1));}
float nFbm(vec3 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*nN3d(p);p=p*2.02+vec3(1.7,9.2,4.1);a*=.5;}return s;}
vec2 nRot2(vec2 v,float a){float s=sin(a),c=cos(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}
/* card object space -> nebula space (centred, scaled, swirled, breathing); zf is the depth fraction into the slab */
vec3 nToNeb(vec2 q,float zf){vec2 o=(q-NV_C)/(.3*CU*NV_SCALE);o.y/=NV_SQ;float z=(zf-.5)*1.6;float r=length(o);
 o=nRot2(o,NV_SWIRL*.5/(.45+r)+uT*NV_SWIRL*.02);o*=1.+sin(uT*.4)*NV_BREATH*.03;return vec3(o,z);}
float nD;vec3 nC;float nV;
void nField(vec3 v){float rr=length(vec3(v.xy,v.z*.8));nD=0.;nC=vec3(0.);nV=0.;if(rr>1.7)return;
 vec3 p=v+NV_SEED*17.+spSd*3.1,fl=vec3(0.,0.,uT*NV_FLOW*.05);
 vec3 w=vec3(nFbm2(p*.9+fl),nFbm2(p*.9+vec3(5.2,1.3,2.8)-fl),nFbm2(p*.9+vec3(9.1,4.7,7.3)))-.375;vec3 pw=p+w*1.6*NV_WARP;
 float gas=clamp(nFbm(pw*1.3)*1.15,0.,1.);gas=pow(gas,1.+NV_CON);
 /* a cage of filaments on a lumpy egg-shaped shell; a filament is where two noise isosurfaces cross */
 float sr=.8+(nFbm2(p*.7+3.)-.375)*.7;float shellM=exp(-pow((rr-sr)/.3,2.));float inner=smoothstep(sr,sr*.25,rr);
 vec3 fq=pw*3.3;float a1=nFbm2(fq)-.375,b1=nFbm2(fq+vec3(7.1,3.3,1.9))-.375;float a2=nFbm2(fq*2.3+11.)-.375,b2=nFbm2(fq*2.3+vec3(2.7,9.4,5.5))-.375;
 float fw=.026/(.45+.55*NV_THIN);float L1=exp(-(a1*a1+b1*b1)/(fw*fw)),L2=exp(-(a2*a2+b2*b2)/(fw*fw*.5));
 float lines=(L1+L2*(.45+.35*NV_VSHARP))*(shellM+inner*.55);float haze=inner*(.45+.55*gas);
 float S=lines*9.*NV_VEINS+haze*.3*NV_GAS;
 vec3 lc=mix(nN1*1.25,nN0*1.5,smoothstep(sr*.7,sr*1.2,rr));
 nC=mix(nN2*(1.+.6*gas),lc,clamp(lines*3.,0.,1.));nV=clamp(lines*1.6,0.,1.);nD=max(S,0.)*NV_DENS;}
/* march the view ray (tangent space, z into the card) front to back through the slab: emission and absorption */
vec4 nMarch(vec2 p,vec3 rd,float jit,float dpt){if(rd.z>-.02)rd.z=-.02;float slab=.13*CU*NV_DEPTH*max(dpt,.05);
 float len=slab/-rd.z;const int N=48;float dt=len/float(N);vec3 pos=vec3(p,0.)+rd*dt*jit;vec3 col=vec3(0.);float T=1.;
 float ds=dt/slab*1.6,corek=5./max(NV_CORESIZE,.05);
 for(int i=0;i<N;i++){if(T<.015)break;vec3 v=nToNeb(pos.xy,-pos.z/slab);nField(v);
  if(nD>.002){float rr=length(vec3(v.xy,v.z*.8));vec3 tc=-v*.33,sp=v+NV_SEED*17.+spSd*3.1;float od=nFbm2(sp*1.3+tc*1.3)+nFbm2(sp*1.3+tc*2.6);
   float shade=exp(-od*NV_SHAD*1.6*NV_DENS);float core=exp(-rr*rr*corek);
   float light=NV_GLOW*(.2+1.2*exp(-rr*1.8))*shade*(1.+nV*1.2)+core*NV_CORE*.6;
   float a=1.-exp(-nD*ds*2.4);col+=T*nC*light*a;T*=1.-a*clamp(NV_ABS*1.4,0.,1.);}
  pos+=rd*dt;}
 col=hueRot(col,NV_HUE*SP_TAU);col=min(col,vec3(1.6));
 return vec4(col,T);}
/* the emission particle layer with no gas (npGasAmt 0): ~150 spiked stars scattered through .17 card units of depth, twinkling, and
   one soft core glow at the nebula's centre (holo-particles.js kinds 2 and 3) */
vec3 nStarsL(vec2 p,vec2 o,float dpt){vec3 s=vec3(0.);
 for(int L=0;L<3;L++){float fl=float(L),z=(.12+fl*.18)*.12*CU*dpt*1.4;vec2 q=(p-o*z)/CU;
  vec2 g=q*15.,c=floor(g),f=fract(g)-.5;float h=spH21(c+fl*13.7+spSd*5.);
  if(h<.40){vec2 hh=spH22(c+fl*3.1+spSd);float w=hh.y;vec2 dd=(f-(hh-.5)*.8)/15.;
   /* a star is a point sprite .0028 card units across and up; below a couple of pixels it is widened, not lost */
   float sz=.0028*(.5+w*w*2.5),px=fwidth(q.x)*2.5;float sw=max(sz,px);vec2 d=dd/sw;float r2=dot(d,d);
   float a=(exp(-r2*90.)+(exp(-abs(d.x)*60.)+exp(-abs(d.y)*60.))*exp(-r2*8.)*.35)*1.2*step(r2,.25)*sz/sw;
   a*=1.-.6*(.5+.5*sin(uT*(1.5+w*3.)+w*40.));
   s+=mix(vec3(.75,.85,1.),vec3(1.,.92,.82),w)*(.6+.8*h/.4)*a;}}
 vec2 cq=(p-o*.45*.12*CU*dpt-vec2(0.,.14*.88*CU))/(.18*CU);float cr=dot(cq,cq);
 s+=mix(nN2,nN3,.6)*exp(-cr*12.)*.18*step(cr,.25);
 return s;}
#endif
#endif
`,f=`
#if defined(SLEEVE_MODE) && SLEEVE_MODE >= 140 && SLEEVE_MODE <= 149
#if SLEEVE_MODE == 140
 // GHOST FOIL (140): the uncommon supporter finish, see supporter.ts.
 }else if(uMode==140){vec3 Vt=normalize(vec3(dot(V,vTa),dot(V,vBi),max(dot(V,N0),.05)));vec3 Lt=normalize(vec3(dot(L,vTa),dot(L,vBi),dot(L,N0)));
  vec3 L1w=normalize(vec3(.55,-.25,.8));vec3 L1t=normalize(vec3(dot(L1w,vTa),dot(L1w,vBi),dot(L1w,N0)));
  spT=uT*F_FLOW;spSd=uSeed>.5?floor(fract(uSeed*.6180339887)*9.)+1.:0.;
  /* the accent: the saved Ghost's own teal, or the commander's (Primary: its gradient at this point), lifted the way the lab lifts it */
  vec3 ac=uCTint<.5?vec3(.37,.74,.70):uCTint<1.5?primC():uCTint<2.5?uAcc:hueRot(uAcc,1.2);spAc=spLift(ac,1.25,.5);
  if(uCTint<.5){nN0=vec3(.11,.18,.086);nN1=vec3(.31,.64,.57);nN2=vec3(.45,.85,.9);nN3=vec3(.87,.96,.98);}
  else{nN0=spLift(hueRot(spAc,-.08),1.1,.13);nN1=spLift(spAc,1.1,.5);nN2=spLift(mix(hueRot(spAc,.25),vec3(1.),.25),1.,.72);nN3=mix(spAc,vec3(1.),.85);}
  /* the ground (not a finish setting: the card's is its art). Shape 0, the default, is the void Ghost is shown on: the art as a dim
     tint (Fixed: the saved finish's darkest art tones c0 and c1); Shape 1 is the commander's art at full strength, as on the card (Fixed:
     the saved tones c0 to c3, dark moss to pale cyan, in a slow cloud). Secondary and Tertiary pull the art toward the accent. */
  float gk=smoothstep(.15,.95,fbm(p*.45+2.))*3.;vec3 gF=gk<1.?mix(vec3(.043,.075,.035),vec3(.10,.21,.125),gk):gk<2.?mix(vec3(.10,.21,.125),vec3(.267,.545,.486),gk-1.):mix(vec3(.267,.545,.486),vec3(.584,.886,.922),gk-2.);
  vec3 gA=art*1.05;if(uCTint>1.5)gA=mix(gA,spLift(spAc,1.,spLuma(art)*1.05),.65);
  vec3 gV=uCTint<.5?mix(vec3(.043,.075,.035),vec3(.10,.21,.125),smoothstep(.2,.9,fbm(p*.6+2.))):mix(art*.42,spAc*.16,.35);
  vec3 gnd=mix(gV,uCTint<.5?gF*.85:gA,clamp(uShape,0.,1.));
  float dpt=uDepth;vec3 col=spHolo(gnd,vUv,Vt,Lt,L1t,dpt,uPearl);
  /* the rim foil: Rim .4, width .012 card heights, Spectrum style; Outline width scales it */
  float band=1.-smoothstep(F_RIMW*.55*ew(),F_RIMW*ew(),-d/uSize.y);col=mix(col,spEdge(spPh+.3,spCatch),band*F_RIM);
  col=spGrade(col);
  /* the Crab volume over it, then the particles' stars and core */
  vec4 vm=nMarch(p,vec3(-Vt.xy,-Vt.z),spH21(gl_FragCoord.xy+fract(uT)*61.),dpt);
  float win=smoothstep(0.,-NV_EDGE*uSize.y,d);col=vm.rgb*win+col*mix(1.,vm.a,win);
  col+=nStarsL(p,o,dpt)*win;
  base=vec3(0.);extra=col;pm=0.;gl=0.;spread=1.;N=N0;
#endif
#if SLEEVE_MODE == 141
 // MOLTEN GOLD (141): the rare supporter finish, see supporter.ts.
 }else if(uMode==141){vec3 Vt=normalize(vec3(dot(V,vTa),dot(V,vBi),max(dot(V,N0),.05)));vec3 Lt=normalize(vec3(dot(L,vTa),dot(L,vBi),dot(L,N0)));
  vec3 L1w=normalize(vec3(.55,-.25,.8));vec3 L1t=normalize(vec3(dot(L1w,vTa),dot(L1w,vBi),dot(L1w,N0)));
  spT=uT*F_FLOW;spSd=uSeed>.5?floor(fract(uSeed*.6180339887)*9.)+1.:0.;spAc=uAcc;
  /* the molten ground the gold screens over: the saved ember tones (c0 to c3), or the commander's art / accent, following the liquid */
  vec2 q=(vUv-.5)*vec2(uSize.x/uSize.y,1.);vec2 pp=spRot(radians(F_ANG))*q*F_SCALE*4.*scl()+spSd*37.;
  float lq=spFbm3(pp*.7+vec2(spFbm3(pp*.5+spT*.04),spFbm3(pp*.5+5.2-spT*.035))*2.6);
  vec3 c0=vec3(.102,.039,.024),c1=vec3(.42,.114,.047),c2=vec3(.816,.341,.11),c3=vec3(1.,.765,.353);
  if(uCTint>.5){vec3 a=uCTint<1.5?primC():uCTint<2.5?uAcc:hueRot(uAcc,1.2);c0=spLift(a,1.2,.03);c1=spLift(a,1.3,.12);c2=spLift(a,1.2,.36);c3=spLift(mix(a,vec3(1.),.3),1.,.7);}
  float k=smoothstep(.25,.95,lq)*3.;vec3 ramp=k<1.?mix(c0,c1,k):k<2.?mix(c1,c2,k-1.):mix(c2,c3,k-2.);
  /* Shape 0 (default) the molten ground in those tones; Shape 1 the commander's art itself, as the gold lies on the card */
  vec3 gnd=mix(ramp*.75,art*1.05,clamp(uShape,0.,1.));
  vec3 col=spHolo(gnd,vUv,Vt,Lt,L1t,uDepth,uPearl);
  /* the rim foil: Rim .7, Gilded */
  float band=1.-smoothstep(F_RIMW*.55*ew(),F_RIMW*ew(),-d/uSize.y);col=mix(col,spEdge(spPh+.3,spCatch),band*F_RIM);
  col=spGrade(col);
  base=vec3(0.);extra=col;pm=0.;gl=0.;spread=1.;N=N0;
#endif
#endif
`,p=e=>e.replace(/\buT\b/g,`(uT*tK())`).replace(/\buPearl\b/g,`(uPearl*pK())`),m=p(d),h=p(f),g=`varying vec2 vUv;varying vec3 vW,vN,vTa,vBi;
void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;mat3 m=mat3(modelMatrix);vN=normalize(m*normal);vTa=normalize(m*vec3(1.,0.,0.));vBi=normalize(m*vec3(0.,1.,0.));gl_Position=projectionMatrix*viewMatrix*w;}`,_=`uniform vec2 uFlatV;uniform float uT,uPearl,uDepth,uRad,uFrame,uFlat,uAge,uScale,uHue,uCTint,uEdgeW,uShape,uSeed,uPK,uTK;uniform vec3 uAcc,uBase;uniform vec2 uSize;uniform int uMode;uniform sampler2D uArt,uSig,uCard,uCrN,uCrO,uCrH,uArtS;uniform float uHasS;
varying vec2 vUv;varying vec3 vW,vN,vTa,vBi;
uniform vec4 uClipP;void clipW(){if(dot(vW,uClipP.xyz)+uClipP.w<0.)discard;}
const vec3 L=normalize(vec3(-.45,.6,.75));
float scl(){return uScale>.001?uScale:1.;}
/* a sleeve's own light and speed over the scene's shared ones (tune.ts: Jacob's tuning, and the living sleeves' growth); 1 where unset */
float pK(){return uPK>.001?uPK:1.;}
float tK(){return uTK>.001?uTK:1.;}
float ew(){return uEdgeW>.001?uEdgeW:1.;}
/* THE COPY'S SEED (uSeed, 20 Nov 2026): 0 draws every sleeve exactly as designed; any other whole number folds a per-copy offset into the
   shared hash, so every noise, fbm, Voronoi nucleus and crust built on it lands somewhere else and each copy of a sleeve differs. A
   branch whose LAYOUT is built on the hash (a centred bowl, a mouth) sets sK=0. round that maths so only its textures take the seed;
   sdV(k) is a seeded nudge in -1..1 (zero at seed 0) for growth origins that are constants. */
float sK=1.;
float sdO(){return fract(uSeed*.6180339887)*91.7+3.3;}
vec2 sdV(float k){return uSeed>.5?fract(sin(vec2(uSeed*12.9898+k*78.233,uSeed*39.346+k*11.135))*43758.5453)*2.-1.:vec2(0.);}
float hash(vec2 p){float h=dot(p,vec2(127.1,311.7));if(uSeed>.5)h+=sdO()*sK;return fract(sin(h)*43758.5453);}
vec2 hash2(vec2 p){vec2 h=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));if(uSeed>.5)h+=sdO()*sK;return fract(sin(h)*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
/* the unseeded hash and fbm, for LAYOUT (a bowl outline, a mouth, its teeth): these keep their shape whatever the copy's seed */
float hashL(vec2 p){float k=sK;sK=0.;float r=hash(p);sK=k;return r;}
float fbmL(vec2 p){float k=sK;sK=0.;float r=fbm(p);sK=k;return r;}
float sdRB(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float stars(vec2 q,float sc,float thr){vec2 g=q*sc,i=floor(g),f=fract(g)-.5;float h=hash(i);vec2 c=(hash2(i)-.5)*.6;float d=length(f-c);return step(thr,h)*smoothstep(.14,0.,d)*(.6+.4*sin(uT*2.+h*40.));}
vec3 hueRot(vec3 c,float a){vec3 k=vec3(.57735);float ca=cos(a);return c*ca+cross(k,c)*sin(a)+k*dot(k,c)*(1.-ca);}
/* Commander colour for a sleeve's own colours (uCTint): 0 Fixed (the design's), 1 Primary (the commander's gradient: the blurred art at this
   point, saturated toward the accent, as every catalogue sleeve takes it), 2 Secondary and 3 Tertiary (the accent turned round the wheel). */
vec3 primC(){vec3 a=texture2D(uArt,vUv).rgb;float l=dot(a,vec3(.3,.59,.11));a=clamp(vec3(l)+(a-l)*1.7,0.,1.);return mix(a,uAcc,.3);}
vec3 wT(vec3 c,float sh){if(uCTint<.5)return c;float l=dot(c,vec3(.3,.59,.11));vec3 t=uCTint<1.5?hueRot(primC(),sh*.25):hueRot(uAcc,uCTint<2.5?sh:sh+1.2);return t*l/max(dot(t,vec3(.3,.59,.11)),.05);}
vec3 pearlCol(float ph,float spread){vec3 c=hueRot(uAcc,sin(ph)*.7*spread);return mix(c,vec3(1.,.97,.93),.16+.2*(.5+.5*sin(ph*1.7+1.)));}
float envL(vec3 R){float e=smoothstep(.5,.95,R.y)*.7;e+=smoothstep(.16,.02,abs(R.x+.42))*smoothstep(-.3,.5,R.y);e+=smoothstep(.08,.0,abs(R.x-.6))*smoothstep(-.6,.2,R.y)*.4;return e;}
${e}
${t}
${n}
${r}
vec3 vView(){vec3 V=normalize(cameraPosition-vW);if(uFlat>.5){vec3 n=normalize(vN);V=normalize(n+vec3(uFlatV,0.));}return V;}
`,v=`
float ln(float d,float w){return 1.-smoothstep(w,w+.007,abs(d));}
float octG(vec2 p,vec2 h,float rc,out vec2 nr){vec2 a=abs(p)+1e-5;float gb=max(a.x/h.x,a.y/h.y);
 nr=a.x/h.x>a.y/h.y?vec2(sign(p.x),0.):vec2(0.,sign(p.y));
 float aa=dot(a,a),ah=dot(a,h),D=ah*ah-aa*(dot(h,h)-rc*rc),g=gb;
 if(D>0.){float k=aa/(ah-sqrt(D));if(k>gb){g=k;nr=normalize(h*k-a)*sign(p);}}
 return g;}
float frame(vec2 p){return max(ln(sdRB(p,uSize*.5-.1,uRad*.6),.005),ln(sdRB(p,uSize*.5-.135,uRad*.45),.0025)*.7);}
float guil(vec2 p){float r=length(p*vec2(1.,.82)),a=atan(p.y,p.x);
 float f1=sin(r*55.+sin(a*9.)*2.4),f2=sin(r*55.+sin(a*9.+3.1416)*2.4);
 return max(1.-smoothstep(0.,.28,abs(f1)),1.-smoothstep(0.,.28,abs(f2)))*(.55+.45*smoothstep(1.3,.2,r));}
float rays(vec2 p){float r=length(p),a=atan(p.y,p.x);return pow(.5+.5*cos(a*24.+r*1.5),8.)*smoothstep(1.5,.3,r);}
vec3 vor(vec2 x){vec2 n=floor(x),f=fract(x);float md=8.,md2=8.;vec2 mid=n;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 r=g+hash2(n+g)-f;float dd=dot(r,r);if(dd<md){md2=md;md=dd;mid=n+g;}else if(dd<md2)md2=dd;}
 return vec3(sqrt(md2)-sqrt(md),hash(mid),hash(mid+3.1));}
float kin(vec2 p){vec3 a=vor(p*2.4+vec2(fbm(p*1.5),fbm(p*1.5+4.))*.7);float w=.028+.026*noise(p*4.);float c1=1.-smoothstep(w*.4,w,a.x);
 vec3 b=vor(p*6.3+7.);float c2=(1.-smoothstep(.008,.022,b.x))*.55*smoothstep(.4,.72,noise(p*2.6+2.));return max(c1,c2);}
float astro(vec2 q,float k){return 1.-smoothstep(.88,1.,sqrt(abs(q.x)/k)+sqrt(abs(q.y)/k));}
float arcana(vec2 p){vec2 a=abs(p);float s=0.,r=length(p),ang=atan(p.y,p.x);
 s=max(s,ln(sdRB(p,vec2(1.06,1.56),.07),.006));s=max(s,ln(sdRB(p,vec2(.99,1.49),.05),.0025));
 float ds=mod(a.x+a.y,.07)-.035;s=max(s,(1.-smoothstep(.008,.013,length(vec2(ds,sdRB(p,vec2(1.025,1.525),.06)))))*.9);
 s=max(s,astro(a-vec2(.83,1.33),.075));s=max(s,astro(a-vec2(.84,0.),.06));
 s=max(s,ln(r-.3,.008));s=max(s,ln(r-.245,.003));
 float n=16.,sec=ang/6.2832*n,id=floor(sec+.5),fa=(sec-id)/n*6.2832,odd=mod(id,2.);
 float wav=odd*sin(r*42.)*.018,rw=mix(.02,.009,odd)*(1.-smoothstep(.32,.66,r)*.65);
 s=max(s,(1.-smoothstep(rw,rw+.006,abs(fa*r-wav)))*step(.33,r)*step(r,mix(.66,.52,odd)));
 float eye=max(length(p-vec2(0.,-.16))-.22,length(p-vec2(0.,.16))-.22);s=max(s,ln(eye,.005));
 s=max(s,1.-smoothstep(.034,.042,r));s=max(s,ln(r-.058,.0025)*step(eye,0.));
 float dsec=ang/6.2832*40.;s=max(s,1.-smoothstep(.007,.012,length(vec2((fract(dsec)-.5)*6.2832/40.*r,r-.78))));
 s=max(s,ln(r-.86,.0025));
 vec2 m=vec2(p.x,a.y-1.07);float cr=max(length(m)-.15,-(length(m-vec2(0.,.065))-.135));s=max(s,1.-smoothstep(0.,.006,cr));
 for(int i=0;i<5;i++){float fi=float(i);vec2 q=vec2(p.x-(-.5+.25*fi),a.y-1.36);float cd=length(q)-.05;s=max(s,ln(cd,.003));
  float ph=abs(fi-2.)*.42,sg=fi<2.?1.:-1.,tm=(ph*2.-1.)*sqrt(max(.0025-q.y*q.y,0.));s=max(s,step(cd,0.)*step(tm,q.x*sg));}
 return s;}
vec4 dscale(vec2 q){float h=.5;vec2 bl=vec2(0.,-.5);float bid=0.,f=0.;
 for(int dj=-2;dj<=2;dj++){float j=floor(q.y/h)+float(dj),off=mod(j,2.)*.5;
  for(int di=-1;di<=1;di++){float i=floor(q.x-off)+float(di);vec2 l=q-vec2(i+off+.5,(j+.5)*h);if(length(l)<.62){bl=l;bid=hash(vec2(i,j));f=1.;}}}
 return vec4(bl,bid,f);}
vec4 scales(vec2 q,float a,float b,out vec2 cid){float c=(b*b-a*a)/(2.*a),r=c+a;vec4 res=vec4(0.,-b,1.,0.);cid=vec2(0.);
 for(int dj=-2;dj<=2;dj++){float j=floor(q.y/.5)+float(dj),off=mod(j,2.)*.5;
  for(int di=-1;di<=1;di++){float i=floor(q.x-off)+float(di);vec2 l=q-vec2(i+off+.5,(j+.5)*.5);
   float sd=max(length(l-vec2(-c,0.)),length(l-vec2(c,0.)))-r;if(sd<0.){res=vec4(l,sd,1.);cid=vec2(i,j);}}}
 return res;}
vec4 vorP(vec2 x){vec2 n=floor(x),f=fract(x);float md=8.;vec2 mr=vec2(0.),mg=vec2(0.);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 r=g+hash2(n+g)-f;float dd=dot(r,r);if(dd<md){md=dd;mr=r;mg=g;}}
 return vec4(mr,hash(n+mg),sqrt(md));}
vec3 stepF(vec2 q,vec2 hs,float cut){float ax=abs(q.x)-hs.x,ay=abs(q.y)-hs.y,ac=(abs(q.x)+abs(q.y)-(hs.x+hs.y-cut))*.7071;vec2 dir;float m;
 if(ax>ay&&ax>ac){m=ax;dir=vec2(sign(q.x),0.);}else if(ay>ac){m=ay;dir=vec2(0.,sign(q.y));}else{m=ac;dir=vec2(sign(q.x),sign(q.y))*.7071;}
 return vec3(dir,-m);}
${i}
${a}
${s}
${l}
${m}
float hRk(vec2 q){return floor(texture2D(uCrH,q).r*25.5+.5)/24.;}
float hLv(vec2 q){return texture2D(uCrH,q).g;}
float hB(vec2 q){return texture2D(uCrH,q).b;}
/* the Breaker's crack reach (29 Nov 2026, the beta pass): 0 = the finish's own (Shattered .62, Deep 1.05); above 0 the cracks reach this far (CRACK_CLEAN to CRACK_FULL; tune.ts writes the worn Breaker's, cracks.ts) */
uniform float uCrk;
float lnS(vec2 q,float cr){vec4 t=texture2D(uCrO,q);return t.r*smoothstep(t.g,t.g+.025,cr);}
float Hf(vec2 p){float h=frame(p/scl())*uFrame;
 if(uMode==1)h+=fbm(p*.9+vec2(uT*.03,uT*.02))*4.;
 else if(uMode==2)h+=arcana(p);
 else if(uMode==3)h+=texture2D(uSig,p/uSize+.5).a+rays(p)*.08;
 else if(uMode==5)h-=guil(p)*.6;
 else if(uMode==9||uMode==21)h+=kin(p)*.8;
 return h;}
void main(){
 vec2 p=(vUv-.5)*uSize;float d=sdRB(p,uSize*.5,uRad);if(d>0.)discard;
 p*=scl();
 vec3 V=vView(),N0=normalize(vN);
 vec3 vt=vec3(dot(V,vTa),dot(V,vBi),max(dot(V,N0),.25));vec2 o=vt.xy/vt.z;
 float e=.004;vec2 ex=vec2(e,0.),ey=vec2(0.,e);
 float hx=(Hf(p+ex)-Hf(p-ex))/(2.*e),hy=(Hf(p+ey)-Hf(p-ey))/(2.*e);
 vec3 N=normalize(N0-(vTa*hx+vBi*hy)*.004);
 vec3 art=texture2D(uArt,vUv).rgb,base=art,extra=vec3(0.);float pm=.3,gl=.9,spread=1.,phOff=0.;
 /* the edge's pearl rim, per sleeve: 1 for every sleeve (exactly as before); a sleeve shipped on a tuned light sets its own (mode 21) */
 float rimK=1.;
 if(uMode==0){pm=.42;gl=.95;
 }else if(uMode==1){vec2 ro=-o*.06*uDepth;
  base=vec3(texture2D(uArt,vUv+ro*1.1).r,texture2D(uArt,vUv+ro).g,texture2D(uArt,vUv+ro*.9).b);
  base=mix(base,base*base*1.6,.3)*1.04;
  float v1=fbm(p*1.1-o*.35*uDepth+vec2(uT*.015,uT*.01)),v2=fbm(p*2.3-o*.7*uDepth-vec2(0.,uT*.02)+3.);
  pm=.2+smoothstep(.45,.8,v1)*.55+smoothstep(.55,.85,v2)*.3;phOff=v1*3.;gl=1.2;
  for(int k=0;k<3;k++){float fk=float(k),sc=46.+fk*24.;vec2 fp=(p-o*(.2+.28*fk)*.5*uDepth)*sc+fk*17.3;
   vec2 c=floor(fp),hh=hash2(c),f=fract(fp)-(.2+.6*hh);float on=step(.8,hash(c+7.1));
   vec3 fn=normalize(N0+(vTa*(hh.x-.5)+vBi*(hh.y-.5))*1.5);vec3 Rf=reflect(-V,fn);
   float sp=pow(max(dot(Rf,L),0.),28.)*2.+envL(Rf)*.25;
   float a=on*smoothstep(.15,.03,length(f))*(1.-.3*fk);
   extra+=a*sp*mix(vec3(1.),pearlCol(hh.x*6.283,1.5),.7)*uPearl;}
 }else if(uMode==4){vec3 au=vec3(0.);
  for(int k=0;k<3;k++){float fk=float(k);vec2 q=p-o*(.12+fk*.16)*uDepth;
   float yb=-1.05+fk*.9+sin(q.x*1.2+(uT*tK())*.12+fk*2.1)*.22+(fbm(vec2(q.x*.7+fk*3.,(uT*tK())*.04))-.5)*1.;
   float dy=q.y-yb,body=smoothstep(-.03,.02,dy)*exp(-max(dy,0.)*(2.4-fk*.5));
   float wx=q.x*13.+fbm(vec2(q.x*2.,q.y*.5+(uT*tK())*.05))*7.;
   float ry=(.35+.65*noise(vec2(wx,(uT*tK())*.22+fk*5.)))*(.65+.35*noise(vec2(q.x*38.,fk+(uT*tK())*.1)));
   float hem=exp(-abs(dy)*16.)*1.3;
   vec3 c=mix(pearlCol(fk*1.2+q.x*.4+(uT*tK())*.08,1.),hueRot(uAcc,1.3+fk*.35),smoothstep(0.,1.,dy));
   au+=c*(body*.75+hem)*ry*(.8-.16*fk);}
  vec2 sc=floor(p*90.);float st=step(.992,hash(sc))*(.55+.45*sin((uT*tK())*2.+hash(sc+1.)*30.));
  base=art*.5+st*.7;extra=au*.85*(uPearl*pK());pm=.08;gl=.8;
 }else if(uMode==2){float s=arcana(p),gr=hash(floor(p*240.))*.04,dust=step(.993,hash(floor(p*70.)))*.5;
  base=mix(mix(art,uBase,.45)*.42*(1.-.25*smoothstep(.6,1.9,length(p)))+gr+dust*uAcc*.4,art*1.1,s);pm=s*1.7+.04;gl=mix(.12,1.2,s);
 }else if(uMode==3){float m=texture2D(uSig,vUv).a,ry=rays(p)*.5;
  base=art*(.78+ry*.18);pm=m*1.6+ry*.35+.05;gl=.75+m*.35;
 }else if(uMode==5){float g=guil(p);base=art*(.6+.22*g);pm=g*1.35+.04;gl=.95;spread=.8;
 }else if(uMode==6){vec3 vo=vor(p*9.);float ed=smoothstep(0.,.05,vo.x);
  N=normalize(N+(vTa*(vo.y-.5)+vBi*(vo.z-.5))*.3*ed);base=art*(.82+.12*ed);pm=(.35+.5*vo.y)*ed+.06;spread=1.8;phOff=vo.y*6.283;gl=1.;
 }else if(uMode==7){float r=length(p)+1e-4;vec2 t2=vec2(-p.y,p.x)/r;vec3 T=normalize(vTa*t2.x+vBi*t2.y);
  float th1=dot(T,normalize(L+V)),th2=dot(T,normalize(normalize(vec3(.55,-.25,.8))+V));
  float a1=pow(sqrt(max(1.-th1*th1,0.)),140.),a2=pow(sqrt(max(1.-th2*th2,0.)),90.)*.45,a3=pow(sqrt(max(1.-th1*th1,0.)),12.)*.18;
  float gv=.8+.2*hash(vec2(floor(r*380.),1.));
  base=mix(art,uBase,.2)*.62*gv;extra=(a1*1.1+a2+a3)*mix(vec3(1.),pearlCol(r*2.5+dot(V.xy,vec2(2.)),1.),.7)*gv*(.5+.5*uPearl);pm=.12;gl=.35;
 }else if(uMode==8){vec2 cid;vec4 sc=scales(p*4.4,.5,.78,cid);vec2 l=sc.xy;float sd=sc.z;
  float fw=fwidth(sd)*1.2+1e-4,ins=smoothstep(0.,-fw,sd),rim=smoothstep(-.075-fw,-.075,sd)*ins;
  float h=hash(cid),h2=hash(cid+5.3),tone=fbm(cid*.18)*.5+.75;
  vec3 sb=art*(.78+.3*h2)*tone;if(h<.14)sb=hueRot(sb,(h2-.5)*1.4)*1.15;else if(h>.9)sb*=.55;
  float ao=mix(.38,1.,smoothstep(.15,-.55,l.y));
  vec3 sn=normalize(N0+(vTa*(l.x*1.1)+vBi*(.32-l.y*.25))*.75);N=normalize(mix(N0,sn,ins));
  base=mix(art*.12,sb*ao,ins);pm=(.22+.25*h2)*ao*ins+rim*1.6;spread=1.2;phOff=h*4.;gl=.9;
 }else if(uMode==9){float c=kin(p);vec3 cv=vor(p*2.4);base=art*(.92+.12*(cv.y-.5))*(1.-c*.6);pm=c*2.+.08;gl=1.1+c*.3;spread=.7;
 }else if(uMode==10){vec2 q=p*46.,c=floor(q),f=fract(q);bool wp=mod(c.x+c.y,2.)<1.;
  vec2 td=wp?vec2(0.,1.):vec2(1.,0.),cd=wp?vec2(1.,0.):vec2(0.,1.);float bu=((wp?f.x:f.y)-.5)*2.;
  vec3 T=normalize(vTa*td.x+vBi*td.y);N=normalize(N0+(vTa*cd.x+vBi*cd.y)*bu*.8);
  float th=dot(T,normalize(L+V)),shn=pow(sqrt(max(1.-th*th,0.)),36.);
  float th2=dot(T,normalize(vec3(0.,1.,.4)+V)),shn2=pow(sqrt(max(1.-th2*th2,0.)),10.)*.35;
  float rnd=1.-bu*bu*.7;vec3 wc=art*.95,fc=mix(art,uAcc,.6)*1.05;
  base=(wp?wc:fc)*(.55+.45*rnd);extra=(shn+shn2)*rnd*(wp?mix(vec3(1.),art*1.6,.5):pearlCol(dot(V.xy,vec2(2.,1.))*2.,1.))*.75*(.5+.5*uPearl);pm=.05;gl=.3;
 }else if(uMode==11){vec2 cid;vec4 sc=scales(p*3.3,.5,.66,cid);vec2 l=sc.xy;float sd=sc.z;
  float fw=fwidth(sd)*1.2+1e-4,ins=smoothstep(0.,-fw,sd);
  float ap=-.12,ex=sqrt(l.x*l.x+.0009),ey=sqrt((l.y-ap)*(l.y-ap)+.0009);
  float u=ex/.5,v=ey/.62,hh=clamp(.5+.5*(u-v)/.06,0.,1.);
  vec2 gr=vec2(hh*(l.x/ex)/.5,(1.-hh)*((l.y-ap)/ey)/.62);
  vec3 fn=normalize(N0+(vTa*gr.x+vBi*gr.y)*.62);N=normalize(mix(N0,fn,ins));
  float h=hash(cid),gn=fbm(p*14.+cid)*.5+fbm(p*40.)*.25;
  vec3 metal=mix(uBase,vec3(dot(uBase,vec3(.333))),.55)*(.55+.35*gn)+.06;
  float glow=exp(sd*18.)*smoothstep(.1,-.5,l.y)*ins*.7+(1.-ins)*.3;
  base=metal*(.85+.3*h);extra=uAcc*glow*(.55+.45*uPearl)*.9;pm=.18+.12*h;spread=.8;gl=1.25;phOff=h*3.;
 }else if(uMode==12){vec2 g=p*vec2(1.,.78);float r=length(g)+(fbmL(p*1.3+2.)-.5)*.5;float R0=.88;
  float bf=r*15.+fbm(p*3.1)*2.6,bn=.5+.5*sin(bf);
  vec3 agA=mix(art,uBase,.5)*.5,agB=mix(art*1.25,vec3(.92,.9,.96),.4);
  vec3 agate=mix(agA,agB,smoothstep(.35,.95,bn));agate=mix(agate,hueRot(uAcc,.3)*.8,smoothstep(.93,1.,bn)*.5);
  agate*=1.-smoothstep(1.45,1.85,r)*.75;
  float msk=smoothstep(R0+.012,R0-.012,r),qz=exp(-abs(r-R0-.05)*40.);
  vec3 cav=vec3(0.);float tr=1.;
  for(int k=0;k<3;k++){float fk=float(k);vec2 q=p-o*(.06+fk*.13)*uDepth;float rq=length(q*vec2(1.,.78))+(fbmL(q*1.3+2.)-.5)*.5;
   vec4 vp=vorP(q*(6.+fk*4.)+fk*11.);vec2 rr=-vp.xy;float id=vp.z,ds=vp.w;
   float an=atan(rr.y,rr.x)+id*6.283,sec=floor(an/1.0472+.5)*1.0472-id*6.283;vec2 fd=vec2(cos(sec),sin(sec));
   vec3 nk=normalize(N0+(vTa*fd.x+vBi*fd.y)*1.2);vec3 rk=reflect(-V,nk);
   float shd=smoothstep(.75,.15,ds),wall=smoothstep(R0-fk*.07,R0-fk*.07-.1,rq);
   float spk=pow(max(dot(rk,L),0.),36.)*2.2+envL(rk)*.45;
   vec3 cc=mix(uAcc,hueRot(uAcc,-.35)*.5,fk*.45);
   cav+=tr*wall*(cc*(.1+.3*shd)+spk*shd*mix(vec3(1.),uAcc,.4)*.75);tr*=.5;}
  base=mix(agate,cav*.3,msk);extra=cav*.7*msk*(.55+.45*uPearl)+qz*vec3(.85,.85,.95)*.35;
  pm=(1.-msk)*(.14+smoothstep(.93,1.,bn)*.6);gl=mix(.95,.25,msk);N=normalize(mix(N,N0,msk));
 }else if(uMode==13){vec2 hs=uSize*.5-.1;vec3 sf=stepF(p,hs,.75);float t=sf.z;
  float b1=.19,b2=.37,b3=.57,s=t<b1?.8:t<b2?.52:t<b3?.28:0.;
  N=normalize(N0+(vTa*sf.x+vBi*sf.y)*s);
  float fwt=fwidth(t)*1.5+1e-4;float el=max(max(1.-smoothstep(0.,fwt,abs(t-b1)),1.-smoothstep(0.,fwt,abs(t-b2))),1.-smoothstep(0.,fwt,abs(t-b3)));
  vec3 deep=vec3(0.);float tr=1.;
  for(int k=1;k<=4;k++){float fk=float(k);vec2 q=(p-o*fk*.17*uDepth)*(1.+fk*.42);vec3 sq=stepF(q,hs,.75);float tq=max(sq.z,0.);
   float bq=floor(tq*5.5);vec3 np=normalize(N0-(vTa*sq.x+vBi*sq.y)*(.45+.12*mod(bq,3.)));
   vec3 rp=reflect(-V,np);float lum=envL(rp)*.8+pow(max(dot(rp,L),0.),24.)*1.4;
   float lq=smoothstep(.86,1.,abs(fract(tq*5.5)-.5)*2.);
   vec3 cc=mix(uAcc,hueRot(uAcc,.3)*.7,fk*.18)*(1.-fk*.15);
   deep+=tr*cc*(.06+lum*.75+lq*.32)*step(0.,sq.z);tr*=.62;}
  base=mix(uBase*.22,deep,.9)+art*.06;pm=.1+el*1.1;gl=1.3;spread=.9;
 }else if(uMode==14){vec2 hs=uSize*.5;float ed=-sdRB(p,hs,uRad),BW=.24,B1=.085;
  float dx=hs.x-abs(p.x),dy=hs.y-abs(p.y);bool vt=dx<dy;
  vec2 on=vt?vec2(sign(p.x),0.):vec2(0.,sign(p.y)),tg=vt?vec2(0.,1.):vec2(1.,0.);
  float al=vt?p.y:p.x,inb=step(ed,BW),outer=step(ed,B1);
  float sw=mix(.26,.13,outer),sx=al/sw+outer*.5,si=floor(sx),fx=fract(sx),alt=mod(si,2.)*2.-1.;
  float slope=outer>.5?.8:.42;vec2 tilt=(on*slope+tg*alt*.07)*inb;
  N=normalize(N0+vTa*tilt.x+vBi*tilt.y);
  float fe=fwidth(ed)*1.3+1e-4,fa=min(fwidth(sx),.2)*1.3+1e-4,fm=fwidth(dx-dy)*1.3+1e-4;
  float el=max(1.-smoothstep(0.,fe,abs(ed-BW)),1.-smoothstep(0.,fe,abs(ed-B1)));
  el=max(el,(1.-smoothstep(0.,fa,min(fx,1.-fx)))*inb);el=max(el,(1.-smoothstep(0.,fm,abs(dx-dy)))*inb);
  vec2 hz=hs-.1,ee=p/hz,rf=tilt*.22;vec3 fire=vec3(0.);float tr=1.;
  for(int k=1;k<=4;k++){float fk=float(k);vec2 qq=(ee-(o*.09*uDepth+rf)*fk/hz)*(1.+fk*.3);
   float tq=atan(qq.y,qq.x),rq=length(qq),rg=floor(rq*2.6+fk*.4);
   float s2=tq/6.2832*24.+fk*.5+rg*.5,i2=floor(s2),c2=(i2+.5-fk*.5-rg*.5)/24.*6.2832,hq=hash(vec2(i2,rg+fk*7.));
   float sg=mod(i2+rg,2.)*2.-1.;vec2 d2=vec2(cos(c2+(hq-.5)*.9),sin(c2+(hq-.5)*.9))*sg*(.22+.42*hq)*smoothstep(.12,.32,rq)+(hash2(vec2(rg,fk))-.5)*.25;
   vec3 c3;for(int ch=0;ch<3;ch++){float dsp=(float(ch)-1.)*.06*fk;vec3 np=normalize(N0+vTa*(d2.x+dsp)+vBi*(d2.y+dsp*.6));vec3 rp=reflect(-V,np);c3[ch]=envL(rp)+pow(max(dot(rp,L),0.),26.)*1.3;}
   float arw=.55+.45*smoothstep(.22,0.,abs(fract(s2)-.5)-.28);
   fire+=tr*c3*arw;tr*=.6;}
  vec3 tint=mix(vec3(1.),uAcc*1.25,.55),refr=texture2D(uArt,clamp(vUv-rf*.3-o*.03*uDepth,0.,1.)).rgb;
  base=uBase*.12+refr*.08;extra=fire*tint*(.62+.25*inb)*(.55+.45*uPearl);pm=.08+el*.85+inb*.12;gl=mix(1.,1.45,inb);spread=1.6;
 }else if(uMode==15){vec2 hs=uSize*.5-.1,nr;float g=octG(p,hs,.3,nr);vec2 ee=p/hs;float th=atan(ee.y,ee.x),gin=step(g,1.);
  float nn=8.,off=0.,sl=0.;if(g<.46){}else if(g<.64){off=.5;sl=.2;}else if(g<.82){sl=.42;}else{nn=16.;off=.5;sl=.62;}
  float sx=th/6.2832*nn+off,si=floor(sx),tc=(si+.5-off)/nn*6.2832,tw=mod(si,2.)*2.-1.;
  vec2 dr=normalize(mix(vec2(cos(tc),sin(tc)),nr,.5)),pr=vec2(-dr.y,dr.x),tl=(dr*sl+pr*tw*.12*step(.01,sl))*gin;
  N=normalize(N0+vTa*tl.x+vBi*tl.y);
  float fr=fwidth(g)*1.5+1e-4,fs=min(fwidth(sx),.05)*1.5+1e-4;
  float el=max(max(1.-smoothstep(0.,fr,abs(g-.46)),1.-smoothstep(0.,fr,abs(g-.64))),max(1.-smoothstep(0.,fr,abs(g-.82)),1.-smoothstep(0.,fr*1.4,abs(g-1.))));
  float fx=fract(sx);el=max(el,(1.-smoothstep(0.,fs,min(fx,1.-fx)))*step(.46,g)*gin);
  vec3 fire=vec3(0.);float tr=1.;
  for(int k=1;k<=3;k++){float fk=float(k);vec2 q=(ee-o/hs*fk*.12*uDepth)*(1.+fk*.3);float tq=atan(q.y,q.x);
   float s2=tq/6.2832*16.+fk*.5,i2=floor(s2),c2=(i2+.5-fk*.5)/16.*6.2832;
   vec2 d2=-vec2(cos(c2),sin(c2))*(.35+.25*mod(i2,2.));
   vec3 c3;for(int ch=0;ch<3;ch++){float dsp=(float(ch)-1.)*.07;vec3 np=normalize(N0+vTa*(d2.x+dsp)+vBi*(d2.y+dsp*.6));vec3 rp=reflect(-V,np);c3[ch]=envL(rp)+pow(max(dot(rp,L),0.),30.)*1.2;}
   float arw=.6+.4*smoothstep(.2,0.,abs(fract(s2)-.5)-.3);
   fire+=tr*c3*arw;tr*=.55;}
  vec3 tint=mix(vec3(1.),uAcc*1.25,.55),setting=mix(art,uBase,.3)*.55;
  base=mix(setting,uBase*.15+art*.06,gin);extra=fire*tint*.75*(.55+.45*uPearl)*gin;pm=mix(.75+el,.1+el*.7,gin);gl=1.25;spread=1.6;
 }else if(uMode==16){vec2 hs=uSize*.5-.1,nr;float g=octG(p,hs,.3,nr),gin=step(g,1.);
  float s=g>1.?0.:g>.86?.85:g>.71?.56:g>.56?.3:0.;
  N=normalize(N0+(vTa*nr.x+vBi*nr.y)*s);
  float fr=fwidth(g)*1.5+1e-4,el=0.;for(int i=0;i<4;i++){float b=1.-float(i)*.145;el=max(el,1.-smoothstep(0.,fr,abs(g-b)));}
  vec2 a=abs(p);float mt=a.x/hs.x-a.y/hs.y;el=max(el,(1.-smoothstep(0.,fwidth(mt)*1.5+1e-4,abs(mt)))*step(.56,g)*gin*step(max(a.x/hs.x,a.y/hs.y),g-.001));
  vec3 deep=vec3(0.);float tr=1.;
  for(int k=1;k<=4;k++){float fk=float(k);vec2 q=(p-o*fk*.17*uDepth)*(1.+fk*.42),nq;float tq=octG(q,hs,.3,nq);
   float bq=floor(tq*6.5);vec3 np=normalize(N0-(vTa*nq.x+vBi*nq.y)*(.45+.12*mod(bq,3.)));
   vec3 rp=reflect(-V,np);float lum=envL(rp)*.8+pow(max(dot(rp,L),0.),24.)*1.4;
   float lq=smoothstep(.86,1.,abs(fract(tq*6.5)-.5)*2.);
   vec3 cc=mix(uAcc,hueRot(uAcc,.3)*.7,fk*.18)*(1.-fk*.15);
   deep+=tr*cc*(.06+lum*.75+lq*.32)*step(tq,1.);tr*=.62;}
  vec3 setting=mix(art,uBase,.3)*.55;
  base=mix(setting,mix(uBase*.22,deep,.9)+art*.06,gin);pm=mix(.75+el,.1+el*1.1,gin);gl=1.3;spread=.9;
 }else if(uMode==17){vec2 hs=uSize*.5,ee=p/hs;float th=atan(ee.y,ee.x),rq=length(ee);
  float sx=th/6.2832*24.,si=floor(sx),ring=floor(rq*3.2),alt=mod(si+ring,2.)*2.-1.,tc=(si+.5)/24.*6.2832;
  vec2 dr=vec2(cos(tc),sin(tc)),pr=vec2(-dr.y,dr.x),tl=(dr*(.18+.1*ring)+pr*alt*.1)*smoothstep(.04,.2,rq);
  N=normalize(N0+vTa*tl.x+vBi*tl.y);
  vec3 fire=vec3(0.);float tr=1.;
  for(int k=1;k<=4;k++){float fk=float(k);vec2 q=(ee-(o*.14*uDepth+tl*.2)*fk/hs)*(1.+fk*.3);float tq=atan(q.y,q.x),rr=length(q);
   float s2=tq/6.2832*32.+fk*.5,i2=floor(s2),c2=(i2+.5-fk*.5)/32.*6.2832,hq=hash(vec2(i2,fk));
   vec2 d2=-vec2(cos(c2),sin(c2))*(.3+.3*hq);
   vec3 c3;for(int ch=0;ch<3;ch++){float dsp=(float(ch)-1.)*.07*fk;vec3 np=normalize(N0+vTa*(d2.x+dsp)+vBi*(d2.y+dsp*.6));vec3 rp=reflect(-V,np);c3[ch]=envL(rp)+pow(max(dot(rp,L),0.),28.)*1.25;}
   float arw=.5+.5*smoothstep(.25,0.,abs(fract(s2)-.5)-.2);
   fire+=tr*c3*arw*smoothstep(0.,.25,rr);tr*=.58;}
  vec3 tint=mix(vec3(1.),uAcc*1.25,.55);
  base=uBase*.06;extra=fire*tint*.8*(.55+.45*uPearl);pm=.06;gl=1.1;spread=1.6;
 }else if(uMode==18){vec2 hs=uSize*.5-.1,nr;float g=octG(p,hs,.3,nr);vec2 ee=p/hs;float th=atan(ee.y,ee.x),gin=step(g,1.);
  float nn=8.,off=0.,sl=0.;if(g<.46){}else if(g<.64){off=.5;sl=.2;}else if(g<.82){sl=.42;}else{nn=16.;off=.5;sl=.62;}
  float sx=th/6.2832*nn+off,si=floor(sx),tc=(si+.5-off)/nn*6.2832,tw=mod(si,2.)*2.-1.;
  vec2 dr=normalize(mix(vec2(cos(tc),sin(tc)),nr,.5)),pr=vec2(-dr.y,dr.x),tl=(dr*sl+pr*tw*.12*step(.01,sl))*gin;
  N=normalize(N0+vTa*tl.x+vBi*tl.y);
  float fr=fwidth(g)*1.2+1e-4,fs=min(fwidth(sx),.05)*1.2+1e-4;
  float el=max(max(1.-smoothstep(0.,fr,abs(g-.46)),1.-smoothstep(0.,fr,abs(g-.64))),max(1.-smoothstep(0.,fr,abs(g-.82)),1.-smoothstep(0.,fr*1.4,abs(g-1.))));
  float fx=fract(sx);el=max(el,(1.-smoothstep(0.,fs,min(fx,1.-fx)))*step(.46,g)*gin)*.55;
  vec3 fire=vec3(0.);float tr=1.;
  for(int k=1;k<=5;k++){float fk=float(k);vec2 q=(ee-(o*.2*uDepth+tl*.3)*fk/hs)*(1.+fk*.45),nq;float gq=octG(q*hs,hs,.3,nq);
   float ins=step(gq,1.),wall=smoothstep(1.,.72,gq),tq=atan(q.y,q.x);
   float s2=tq/6.2832*16.+fk*.5,i2=floor(s2),c2=(i2+.5-fk*.5)/16.*6.2832;
   vec2 d2=-vec2(cos(c2),sin(c2))*(.35+.25*mod(i2,2.))-nq*.25*(1.-wall);
   vec3 c3;for(int ch=0;ch<3;ch++){float dsp=(float(ch)-1.)*.075*fk;vec3 np=normalize(N0+vTa*(d2.x+dsp)+vBi*(d2.y+dsp*.6));vec3 rp=reflect(-V,np);c3[ch]=envL(rp)+pow(max(dot(rp,L),0.),30.)*1.25;}
   float arw=.6+.4*smoothstep(.2,0.,abs(fract(s2)-.5)-.3);
   fire+=tr*c3*arw*ins*(.3+.7*wall);tr*=.62;}
  vec3 tint=mix(vec3(1.),uAcc*1.25,.55),setting=mix(art,uBase,.3)*.55;
  float girdle=smoothstep(1.,.8,g);
  base=mix(setting,uBase*.1+art*.04,gin);extra=fire*tint*.85*(.55+.45*uPearl)*gin*(.45+.55*girdle);pm=mix(.75+el,.08+el*.7,gin);gl=1.3;spread=1.6;
 // PATINA (mode 22, lab prototype 19 Nov 2026): a polished bronze plate that weathers as uAge runs 0 to 1 (the game would feed it
 // games played): verdigris blooms from the edges and the hollows, with rust in its darkest pockets; the metal that is left stays bright.
 }else if(uMode==22){float ag=clamp(uAge,0.,1.);float d=sdRB(p,uSize*.5,uRad);float e=1.-smoothstep(0.,.55,-d);
  float n1=fbm(p*3.2+3.1),n2=fbm(p*8.6-1.7),n3=fbm(p*26.);float thr=1.05-ag*.95;float pat=smoothstep(thr,thr+.1,n1*.7+n2*.3+e*.32);
  float rs=smoothstep(.52,.78,fbm(p*5.4+9.))*pat;vec3 metal=mix(vec3(.62,.38,.24),uAcc,.28)*(.62+.38*n3);
  vec3 verd=wT(mix(vec3(.13,.47,.4),vec3(.42,.78,.64),n3),.8)*(.6+.4*n2);vec3 rust=wT(vec3(.42,.18,.07),-.8)*(.7+.5*n3);
  float grain=.93+.07*sin(p.y*150.+n3*4.);base=mix(metal*grain,mix(verd,rust,rs*.7),pat)*(.9+.1*art.g);
  pm=mix(1.5,.04,pat);gl=mix(1.3,.25,pat);spread=.8;extra=metal*(1.-pat)*pow(max(dot(reflect(-V,N0),L),0.),20.)*.6*uPearl;
 // GOLD KINTSUGI (mode 21, lab prototype): the Kintsugi sleeve's own crackle channels (kin, mode 9) cleaned up and filled with gold;
 // a pulse of molten light sweeps across the seams, the gold glints off the key light.
 // GOLD KINTSUGI (mode 21; shipped 1 Dec 2026 as "Living Kintsugi", the beta pass's tier 3): the pulse's speed and light take the sleeve's
 // own tune (tK, pK from tune.ts; 1 where unset, so the lab's untuned sleeve draws exactly as it did), as Aurora's do.
 }else if(uMode==21){float c=kin(p);float seam=smoothstep(.1,.42,c);float core=smoothstep(.5,.9,c);
  float fl=fract((uT*tK())*.1-length(p-vec2(.25,.35))*.26);float pulse=smoothstep(0.,.06,fl)*smoothstep(.4,.06,fl)*seam;
  vec3 cv=vor(p*2.4);base=art*(.5+.1*(cv.y-.5))*(1.-seam*.3)+uBase*.1;
  vec3 R2=reflect(-V,N0);float gs=pow(max(dot(R2,L),0.),14.),gd=hash(floor(p*70.));
  vec3 gold=mix(vec3(1.,.72,.26),vec3(1.,.93,.62),pulse*.8+gs*.3+core*.25);
  base=mix(base,gold*(.28+.45*gs+.25*pulse+.2*core),seam);
  extra=gold*seam*(gs*.9+pulse*1.3*(uPearl*pK())+.3+.2*step(.93,gd)*gs)*(.75+.25*gd);
  pm=mix(.1,.0,seam)*pK();rimK=pK();gl=mix(.95,.5,seam);spread=.7;
 // OXIDISED IRON (mode 23, lab prototype): dark iron that rusts as uAge rises, orange blooms from the edges, pitted where it is worst.
 }else if(uMode==23){float ag=clamp(uAge,0.,1.);float d=sdRB(p,uSize*.5,uRad);float e=1.-smoothstep(0.,.5,-d);
  float n1=fbm(p*2.6+5.),n2=fbm(p*9.+2.),n3=fbm(p*30.);float thr=1.02-ag*.9;float ox=smoothstep(thr,thr+.14,n1*.65+n2*.35+e*.25);
  vec3 iron=mix(vec3(.16,.17,.2),uAcc*.35,.2)*(.7+.5*n3);vec3 rust=wT(mix(vec3(.5,.2,.07),vec3(.78,.36,.12),n2),.8)*(.55+.5*n3);
  float pit=smoothstep(.62,.8,n3)*ox;base=mix(iron,rust,ox)*(1.-.5*pit);pm=mix(.3,.03,ox);gl=mix(1.2,.2,ox);spread=.6;
  extra=iron*(1.-ox)*pow(max(dot(reflect(-V,N0),L),0.),24.)*.35*uPearl;
 // HOARFROST (mode 24, lab prototype): dark glass that frosts over from the edges as uAge rises, crystal facets with bright seams and sparkle.
 }else if(uMode==24){float ag=clamp(uAge,0.,1.);float d=sdRB(p,uSize*.5,uRad);float e=1.-smoothstep(0.,.9,-d);
  vec3 cv=vor(p*7.+fbm(p*3.)*1.5);float n1=fbm(p*4.+8.);float t0=1.-ag*1.1;float fr=smoothstep(t0,t0+.18,e*.8+n1*.55+cv.y*.12);
  float seam=1.-smoothstep(0.,.07,cv.x);vec3 deep=mix(vec3(.05,.08,.13),uBase*.5,.3);
  vec3 ice=wT(mix(vec3(.62,.82,.95),vec3(.9,.97,1.),cv.y),.8)*(.75+.35*cv.y);
  float sp=step(.975,hash(floor(p*90.)))*pow(max(dot(reflect(-V,N0),L),0.),6.);
  base=mix(deep,ice*(.5+.35*seam),fr);pm=mix(.4,1.3,fr);gl=mix(.9,1.5,fr);spread=1.2;extra=ice*fr*(seam*.5+sp*2.)*(.4+.6*uPearl);
 // OVERGROWN (mode 25, lab prototype): cut stone slabs that moss over from the gaps, the edges and the foot as uAge rises.
 }else if(uMode==25){float ag=clamp(uAge,0.,1.);float d=sdRB(p,uSize*.5,uRad);float e=1.-smoothstep(0.,.5,-d);
  vec3 cv=vor(p*3.2);float gap=1.-smoothstep(0.,.09,cv.x);float n1=fbm(p*5.+1.),n3=fbm(p*30.);float t0=1.-ag*1.05;
  float ms=smoothstep(t0,t0+.16,n1*.6+gap*.35+e*.3+(.5-p.y/uSize.y)*.25);
  vec3 stone=mix(vec3(.2,.2,.23),uBase*.8,.3)*(.65+.16*cv.y+.4*n3);vec3 moss=wT(mix(vec3(.12,.3,.08),vec3(.38,.6,.16),n3),.8)*(.7+.5*n1);
  base=mix(stone*(1.-gap*.45),moss,ms);pm=mix(.15,.02,ms);gl=mix(.5,.2,ms);spread=.6;extra=vec3(0.);
 // MAW (mode 26, lab prototype; Jacob 19 Nov: "the maw should actually be like a monster mouth"). A gaping mouth that fills the card:
 // wet lips round an oval opening, three rows of curved fangs, each row deeper in the card and smaller so the rows slide past each other
 // as it tilts, gum walls between them, and a ribbed throat at the bottom glowing faintly in the commander's accent.
 }else if(uMode==26){vec3 flesh=wT(vec3(.36,.07,.08),.6),gum=wT(vec3(.52,.16,.17),.6);
  vec3 col=vec3(0.),nn=N0;float hit=0.,wet=0.;
  for(int k=0;k<3;k++){if(hit<.5){float fk=float(k);vec2 q=p-o*(.05+fk*.2)*uDepth;vec2 g=q*vec2(1.,.8);
   float wob=(fbmL(q*1.7+fk*3.1)-.5)*.14;float sk=2.+clamp(uShape,0.,1.)*8.;float rr=pow(pow(abs(g.x),sk)+pow(abs(g.y),sk),1./sk)+wob,ang=atan(g.y,g.x);float Rk=1.02*(1.-.2*fk);
   if(rr>Rk){hit=1.;float rd=rr-Rk;float rid=.5+.5*sin(ang*(22.+fk*6.)+fbm(q*4.)*3.);
    vec2 gd=normalize(g+1e-4);vec2 tv=gd*(.55*exp(-rd*9.))+vec2(-gd.y,gd.x)*(rid-.5)*.35;nn=normalize(N0+vTa*tv.x+vBi*tv.y);
    col=mix(gum,flesh,smoothstep(0.,.25,rd))*(.75+.35*rid)*(1.-fk*.28)*(.8+.4*fbm(q*9.));wet=1.-fk*.3;}
   else{float n=13.+fk*4.;float u=ang/6.2832*n+fk*.5+.25;float tid=floor(u),fu=fract(u)-.5;float h=hashL(vec2(tid,fk+5.)),h2=hashL(vec2(tid,fk+9.));
    float Lt=Rk*(.32+.3*h);float t=(Rk-rr)/Lt;
    if(t>0.&&t<1.){float fb=fu-(h2-.5)*.5*t*t;float w=.44*pow(1.-t,.85);
     if(abs(fb)<w){hit=1.;float x=fb/w;vec2 gd=normalize(g+1e-4),tg=vec2(-gd.y,gd.x);vec2 tv=tg*x*.95+gd*.25*(1.-t);nn=normalize(N0+vTa*tv.x+vBi*tv.y);
      vec3 ivory=mix(vec3(.62,.52,.36),vec3(.95,.92,.82),smoothstep(0.,.35,t));ivory=mix(ivory,vec3(1.,.98,.94),smoothstep(.75,1.,t)*.6);
      col=ivory*(.7+.3*(1.-abs(x)))*(1.-fk*.22);wet=.7-fk*.2;}}}}}
  if(hit<.5){vec2 q=p-o*.95*uDepth;vec2 g=q*vec2(1.,.8);float sk2=2.+clamp(uShape,0.,1.)*8.;float rt=pow(pow(abs(g.x),sk2)+pow(abs(g.y),sk2),1./sk2);float rib=.5+.5*sin(rt*30.-uT*.6+fbm(q*3.)*2.);
   col=flesh*.35*(.5+.5*rib)*smoothstep(0.,.75,rt);nn=N0;extra=uAcc*exp(-rt*2.6)*(.55+.45*sin(uT*1.4))*.55*uPearl;}
  base=col;N=nn;pm=.05;gl=.6+wet*.9;spread=.6;
 // GEODE III (mode 27, lab prototype): gemstones jutting out of the card. Agate rings as before; the cavity is packed with faceted crystal heads
 // seen tip-on: six steep facets each with its own brightness, a flat polished tip, dark gaps between stones, per-stone colour, a spectral
 // refraction sheen and a hard mirror glint, at three depths that slide past each other.
 }else if(uMode==27){vec2 g=p*vec2(1.,.78);float r=length(g)+(fbmL(p*1.3+2.)-.5)*.5;float R0=.88;
  float bf=r*15.+fbm(p*3.1)*2.6,bn=.5+.5*sin(bf);
  vec3 agA=mix(art,uBase,.5)*.5,agB=mix(art*1.25,vec3(.92,.9,.96),.4);
  vec3 agate=mix(agA,agB,smoothstep(.35,.95,bn));agate=mix(agate,hueRot(uAcc,.3)*.8,smoothstep(.93,1.,bn)*.5);
  agate*=1.-smoothstep(1.45,1.85,r)*.75;
  float msk=smoothstep(R0+.012,R0-.012,r),qz=exp(-abs(r-R0-.05)*40.);
  vec3 cav=vec3(0.);float tr=1.;
  for(int k=0;k<3;k++){float fk=float(k);vec2 q=p-o*(.07+fk*.12)*uDepth;float rq=length(q*vec2(1.,.78))+(fbmL(q*1.3+2.)-.5)*.5;
   vec4 vp=vorP(q*(5.2+fk*3.2)+fk*11.);vec2 rr=-vp.xy;float id=vp.z,ds=vp.w;
   float an=atan(rr.y,rr.x)+id*6.283,si=floor(an/1.0472+.5),sec=si*1.0472-id*6.283;vec2 fd=vec2(cos(sec),sin(sec));
   float tip=smoothstep(.22,.04,ds);
   vec3 nk=normalize(N0+(vTa*fd.x+vBi*fd.y)*(1.8*(1.-tip*.85)));vec3 rk=reflect(-V,nk);
   float fb=.3+.7*hash(vec2(si+id*9.,fk+1.));
   float spk=pow(max(dot(rk,L),0.),44.)*2.8+envL(rk)*.7;
   vec3 film=.5+.5*cos(6.2832*(max(dot(nk,V),0.)*2.4+id*2.+vec3(0.,.33,.67)));
   vec3 gem=hueRot(uAcc,(id-.5)*.8)*(.2+.8*fb)+vec3(.95,.92,1.)*tip*.25;
   float gap=smoothstep(.6,.95,ds);
   vec3 cv=(gem+film*.14*fb+spk*mix(vec3(1.),uAcc,.3)*(.5+.5*fb))*(1.-gap*.88);
   float wall=smoothstep(R0-fk*.07,R0-fk*.07-.1,rq);
   cav+=tr*wall*cv;tr*=.5;}
  base=mix(agate,cav*.45,msk);extra=cav*.65*msk*(.55+.45*uPearl)+qz*vec3(.85,.85,.95)*.35;
  pm=(1.-msk)*(.14+smoothstep(.93,1.,bn)*.6);gl=mix(.95,.4,msk);N=normalize(mix(N,N0,msk));
 // MOLTEN OBSIDIAN (mode 38, lab prototype): after the Holo Lab / Booster Lab Molten Obsidian camo. Black volcanic glass broken into polished slabs,
 // each tilted on its own so it glints on its own, with lava (the booster shell's palette and warped-noise flow) running in the seams and pooling in the hollows.
 }else if(uMode==38){vec3 cv=vor(p*3.1+fbm(p*1.4)*.5);float seam=1.-smoothstep(0.,.085,cv.x),hl=1.-smoothstep(0.,.3,cv.x);
  float ang=cv.y*6.2832;vec3 nk=normalize(N0+(vTa*cos(ang)+vBi*sin(ang))*.42);vec3 rk=reflect(-V,nk);
  float spk=pow(max(dot(rk,L),0.),90.)*.9+envL(rk)*.12;
  vec3 film=.5+.5*cos(6.2832*(max(dot(nk,V),0.)*1.8+cv.y*2.+vec3(0.,.33,.67)));
  float n=fbm(p*2.2+vec2(fbm(p*1.7+uT*.12),fbm(p*1.7-uT*.1+4.))*1.4);float heat=(.55+.45*sin(uT*.8+n*6.))*uPearl;
  vec3 lv=mix(wT(vec3(.25,.02,0.),.8),wT(vec3(1.6,.32,.03),.8),smoothstep(.15,.6,n));lv=mix(lv,wT(vec3(2.4,1.5,.55),.4),smoothstep(.72,.98,n));
  vec3 stone=vec3(.014,.012,.02)+uBase*.05+film*.02;
  base=mix(stone,lv*.18,seam);extra=lv*(seam*(.55+.7*heat)+hl*.06*n*heat)+spk*(1.-seam)*vec3(.9,.9,1.)*.45;
  N=normalize(mix(nk,N0,seam));pm=mix(.06,0.,seam);gl=mix(.55,.3,seam);spread=.8;
 // QUARTZ (mode 39, lab prototype): a faceted crystal slab. Big polished facets each refract the inside through their own tilt; the inside is not clear:
 // three depths of milky haze, sparkling inclusions and thin fracture feathers slide past each other, and every facet edge splits into spectral colour.
 }else if(uMode==39){vec3 cv=vor(p*1.15+fbm(p*.8)*.3);float edge=1.-smoothstep(0.,.04*ew(),cv.x);float ang=cv.y*6.2832;
  float tiltk=.55+.5*hash(vec2(cv.y,3.));vec3 nk=normalize(N0+(vTa*cos(ang)+vBi*sin(ang))*tiltk);vec3 rk=reflect(-V,nk);
  float spk=pow(max(dot(rk,L),0.),50.)*2.+envL(rk)*.5;float nvk=max(dot(nk,V),0.);
  vec3 film=.5+.5*cos(6.2832*(nvk*2.6+cv.y*1.5+vec3(0.,.33,.67)));
  vec2 ro=vec2(cos(ang),sin(ang))*.05*tiltk;vec3 inner=vec3(0.);float tr=1.;
  for(int k=0;k<3;k++){float fk=float(k);vec2 q=p+ro*(1.+fk)*3.-o*(.08+fk*.14)*uDepth;
   float cloud=fbm(q*(1.6+fk*1.1)+fk*7.);float haze=smoothstep(.45,.85,cloud);
   float fl=step(.985,hash(floor(q*(26.+fk*14.))))*pow(max(dot(rk,L),0.),6.);
   float feather=(1.-smoothstep(0.,.035,abs(fbm(q*3.4+fk*3.)-.5)))*step(.62,fbm(q*.9+fk));
   inner+=tr*(mix(vec3(.55,.6,.68),uAcc*.9,.45)*haze*.55+vec3(1.)*fl*1.4+vec3(.9,.95,1.)*feather*.5);tr*=.62;}
  vec3 body=mix(vec3(.05,.06,.09),uAcc*.35,.35)*(.3+.7*nvk);
  base=body+inner*.55;extra=spk*mix(vec3(1.),uAcc,.2)*.7+film*(.03+.45*edge)+vec3(.9,.95,1.)*edge*.4;
  N=nk;pm=.35+edge*.6;gl=1.4;spread=1.4;
 // MOLTEN OBSIDIAN V2 (mode 43, lab prototype): real depth. Obsidian slabs sit on the surface with bevelled edges and conchoidal ripple marks;
 // through the gaps you look DOWN past the slabs' glassy side walls (lit orange from below, brighter the deeper they go) to a lava pool
 // well below, which flows, carries a cooled crust of dark plates with glowing cracks, and throws embers up through the gaps.
 }else if(uMode==43){float sc=2.6;vec3 cv=vor(p*sc);float gw=(.07+.06*hash(vec2(cv.y,7.)))*ew();float DT=.24*uDepth,DL=.46*uDepth;
  float heat=(.7+.3*sin(uT*.7))*uPearl;vec3 lc0=wT(vec3(.25,.02,0.),.8),lc1=wT(vec3(1.6,.32,.03),.8),lc2=wT(vec3(2.4,1.5,.55),.4);
  vec3 col=vec3(0.),em=vec3(0.),nn=N0;float g2=.25;
  if(cv.x>gw){
   float e2=.012;vec2 gr=vec2(vor((p+vec2(e2,0.))*sc).x-vor((p-vec2(e2,0.))*sc).x,vor((p+vec2(0.,e2))*sc).x-vor((p-vec2(0.,e2))*sc).x);
   float bev=1.-smoothstep(gw,gw+.09,cv.x);vec4 cp=vorP(p*sc);vec2 rc=cp.xy+(hash2(vec2(cv.y,3.))-.5)*.5;float rp=length(rc);
   float ang=cv.y*6.2832;vec2 tv=vec2(cos(ang),sin(ang))*.22-normalize(gr+1e-5)*bev*.9+normalize(rc+1e-4)*sin(rp*38.)*exp(-rp*1.4)*.07;
   nn=normalize(N0+vTa*tv.x+vBi*tv.y);
   vec3 film=.5+.5*cos(6.2832*(max(dot(nn,V),0.)*1.8+cv.y*2.+vec3(0.,.33,.67)));
   col=vec3(.012,.011,.016)+uBase*.03+film*.025;
   float hl=(1.-smoothstep(0.,.018,abs(fbm(p*7.+cv.y*9.)-.5)))*smoothstep(.55,.75,fbm(p*2.+cv.y*4.));
   em=mix(lc1,lc2,.3)*(pow(bev,2.)*.22+hl*.18)*heat;g2=.95;}
  else{float hitT=-1.;for(int j=1;j<=6;j++){if(hitT<0.){float t=DT*float(j)/6.;vec2 qt=p-o*t;vec3 c2=vor(qt*sc);
     if(c2.x>(.07+.06*hash(vec2(c2.y,7.)))*ew())hitT=t;}}
   if(hitT>0.){float f=hitT/max(DT,1e-3);col=vec3(.02,.016,.02);em=mix(lc0,lc1,f)*pow(f,1.4)*.9*heat;g2=.5;}
   else{vec2 ql=p-o*DL;float n=fbm(ql*2.4+vec2(fbm(ql*1.7+uT*.12),fbm(ql*1.7-uT*.1+4.))*1.4);
    vec3 lv=mix(lc0,lc1,smoothstep(.15,.6,n));lv=mix(lv,lc2,smoothstep(.72,.98,n));
    vec3 ck=vor(ql*5.+vec2(uT*.03,-uT*.02));float cool=smoothstep(.05,.13,ck.x)*(1.-smoothstep(.55,.8,n));
    em=mix(lv,lv*.05+vec3(.015,.008,.006),cool*.85)*heat;col=vec3(.01);
    float sp=stars(vec2(p.x,p.y-uT*.18)-o*DT*.5,18.,.965);em+=vec3(1.,.55,.15)*sp*1.3*heat;g2=.1;}}
  base=col;extra=em;N=nn;pm=.03;gl=g2;spread=.8;
 // KINTSUGI V2 (mode 44, lab prototype): the Kintsugi crackle in depth. Each shard is tilted and toned a little on its own; a fine crazing
 // network sits under the glaze and shifts against it; the gold is a raised, hammered bead whose normal comes from the seam's own gradient,
 // reflecting the room like metal, with a soft shadow beside it. Age is the repair: gold flows out along the seams from one point, and
 // the seams it has not reached yet are dark open cracks.
 }else if(uMode==44){float e3=.006;float c=kin(p);vec2 gr=vec2(kin(p+vec2(e3,0.))-kin(p-vec2(e3,0.)),kin(p+vec2(0.,e3))-kin(p-vec2(0.,e3)))/(2.*e3);
  vec3 sh=vor(p*2.4+vec2(fbm(p*1.5),fbm(p*1.5+4.))*.7);float sid=sh.y,ang=sid*6.2832;
  vec2 sp0=vec2(.3,.45)+sdV(2.)*vec2(.8,1.2);float reach=length(p-sp0)/2.3;float fill=smoothstep(reach-.06,reach+.02,uAge*1.15);float seam=smoothstep(.12,.5,c);
  vec2 qz=p-o*.05*uDepth;vec3 cz=vor(qz*9.+3.);float craze=(1.-smoothstep(0.,.03,cz.x))*.5;
  vec3 body=art*.45+uBase*.15;body*=(.9+.2*sid)*(1.-craze*.35);
  vec2 hmm=(vec2(fbm(p*55.),fbm(p*55.+3.))-.5)*.35;
  vec2 tv=vec2(cos(ang),sin(ang))*.07*(1.-seam)*uDepth+(-gr*.025)*seam*(fill*2.-1.)+hmm*seam*fill;vec3 nn=normalize(N0+vTa*tv.x+vBi*tv.y);
  vec3 R2=reflect(-V,nn);float fl=fract(uT*.1-length(p-(vec2(.25,.35)+sdV(2.)*vec2(.8,1.2)))*.26);float pulse=smoothstep(0.,.06,fl)*smoothstep(.4,.06,fl)*seam*fill;
  vec3 gold=mix(vec3(1.,.72,.26),vec3(1.,.9,.58),pulse*.8);vec3 gref=gold*(envL(R2)*.9+pow(max(dot(R2,L),0.),30.)*2.2+.12);
  float ao=1.-.35*smoothstep(0.,.12,c)*(1.-seam);
  base=mix(body*ao,mix(vec3(.015,.012,.01),gold*.25,fill),seam);
  extra=seam*fill*gref*.8+gold*pulse*1.2*uPearl;N=nn;pm=.08*(1.-seam);gl=mix(1.3,.2,seam);spread=.7;
#if defined(SLEEVE_MODE) && SLEEVE_MODE >= 40 && SLEEVE_MODE <= 42
 // NEBULA V2, CRAB V2, GALAXY V2 (modes 40 to 42): the Holo Lab's ray-marched nebula volume (volume.ts) behind the sleeve's face, in the
 // commander's colours, over a star field that sits deeper still.
 }else if(uMode==40||uMode==41||uMode==42){volPal();
  vec4 vm=volMarch(p,vec3(-dot(V,vTa),-dot(V,vBi),-max(dot(V,N0),.05)),hash(gl_FragCoord.xy),uDepth);
  float st=stars(p-o*.5*uDepth,14.,.93)+stars(p-o*.8*uDepth,24.,.95)*.7;vec3 bg=uBase*.05+art*.03+vec3(.95,.97,1.)*st*.85;
  float win=smoothstep(0.,-.12,d);vec3 vc=(1.-exp(-vm.rgb*(1.3+.9*uPearl)))*1.15;base=bg*vm.a;extra=vc*win;pm=.1;gl=.45;spread=1.1;
#endif
#if defined(SLEEVE_MODE) && SLEEVE_MODE >= 45 && SLEEVE_MODE <= 49
 // OBSIDIAN FLOW (mode 45, lab prototype; Jacob: Molten Obsidian with an organic pattern, not the ripple rings). Volcanic glass with flow
 // banding; lava runs in branching organic cracks (obVein, luxe.ts). Through a crack you look down past its glowing glass walls (marched in
 // six steps) to the lava pool well below, with a cooled crust and rising embers. The crack lips glow; Outline width sets the cracks.
 }else if(uMode==45){float DT=.24*uDepth,DL=.46*uDepth;float heat=(.7+.3*sin(uT*.7))*uPearl;float v=obVein(p);
  vec3 col=vec3(0.),em=vec3(0.),nn=N0;float g2=.25;
  if(v<.5){float e2=.012;vec2 gr=vec2(obVein(p+vec2(e2,0.))-obVein(p-vec2(e2,0.)),obVein(p+vec2(0.,e2))-obVein(p-vec2(0.,e2)));
   float fl=fbm(p*vec2(.8,2.4)+vec2(fbm(p*.6)*2.,0.));float band=.5+.5*sin(fl*26.);
   vec2 tv=-gr*.9+vec2(0.,cos(fl*26.))*.035;nn=normalize(N0+vTa*tv.x+vBi*tv.y);
   vec3 film=.5+.5*cos(6.2832*(max(dot(nn,V),0.)*1.8+fl*2.+vec3(0.,.33,.67)));
   col=vec3(.011,.010,.014)+uBase*.025+vec3(.022,.02,.03)*band+film*.018;
   em=mix(lavaRamp(.6),lavaRamp(.85),.3)*pow(smoothstep(.08,.5,v),2.)*.35*heat;g2=.95;}
  else{float hitT=-1.;for(int j=1;j<=6;j++){if(hitT<0.){float t=DT*float(j)/6.;if(obVein(p-o*t)<.5)hitT=t;}}
   if(hitT>0.){float f=hitT/max(DT,1e-3);col=vec3(.02,.016,.02);em=lavaRamp(.3+.5*f)*pow(f,1.3)*.9*heat;g2=.5;}
   else{vec2 ql=p-o*DL;float n=fbm(ql*2.4+vec2(fbm(ql*1.7+uT*.12),fbm(ql*1.7-uT*.1+4.))*1.4);vec3 lv=lavaRamp(n);
    vec3 ck=vor(ql*5.+vec2(uT*.03,-uT*.02));float cool=smoothstep(.05,.13,ck.x)*(1.-smoothstep(.55,.8,n));
    em=mix(lv,lv*.05+vec3(.015,.008,.006),cool*.85)*heat;col=vec3(.01);
    em+=vec3(1.,.55,.15)*stars(vec2(p.x,p.y-uT*.18)-o*DT*.5,18.,.965)*1.3*heat;g2=.1;}}
  base=col;extra=em;N=nn;pm=.03;gl=g2;spread=.8;
 // MIDAS TOUCH (mode 46, lab prototype): whatever the sleeve shows (the commander's blurred art) turns to gold from one touch. Age is how far
 // the gold has spread: an organic front glowing molten as it advances, thin gold tendrils creeping ahead of it, and behind it hammered gold
 // that keeps the art's forms as relief and reflects the room.
 }else if(uMode==46){float ag=clamp(uAge,0.,1.);vec2 tp=vec2(-.55,-.9)+sdV(1.)*vec2(1.3,1.8);
  float dist=length((p-tp)*vec2(1.,.85))/3.+(fbm(p*1.8+2.)-.5)*.32;float Rg=ag*1.15;
  float gold=smoothstep(Rg,Rg-.04,dist),front=exp(-pow((dist-Rg)/.025,2.));
  float tend=(1.-smoothstep(0.,.03,abs(fbm(p*3.+vec2(fbm(p*1.3),0.))-.5)))*smoothstep(Rg+.22,Rg,dist)*(1.-gold);
  vec2 px=vec2(1./192.);float l0=dot(art,vec3(.3,.59,.11));
  vec2 lg=vec2(artLum(vUv+vec2(px.x,0.))-artLum(vUv-vec2(px.x,0.)),artLum(vUv+vec2(0.,px.y))-artLum(vUv-vec2(0.,px.y)));
  vec2 hmm=(vec2(fbm(p*42.),fbm(p*42.+3.))-.5)*.25;vec2 tv=(lg*9.+hmm)*gold;vec3 nn=normalize(N0+vTa*tv.x+vBi*tv.y);
  vec3 R2=reflect(-V,nn);vec3 gc=mix(vec3(1.,.7,.26),vec3(1.,.88,.52),l0);vec3 gref=gc*(envL(R2)*1.3+pow(max(dot(R2,L),0.),40.)*2.4+.35);
  float sp=step(.97,hash(floor(p*90.)))*pow(max(dot(R2,L),0.),8.)*gold;
  base=mix(art*.85+uBase*.1,gc*.5,max(gold,tend));
  extra=gref*gold*.9+vec3(1.,.72,.3)*front*.8*uPearl+gc*tend*.8+vec3(1.)*sp*1.5;N=nn;pm=.1*(1.-gold);gl=mix(.7,.25,gold);spread=.8;
 // MARBLE (mode 47, lab prototype): polished Calacatta. Soft grey veins from warped turbulence, fine hair veins, and deeper veins seen a little
 // below the surface (marble is translucent) that shift as it tilts. Age is a gold inlay flowing into the main veins from the foot of the card.
 // Commander tint recolours the veins.
 }else if(uMode==47){float ag=clamp(uAge,0.,1.);vec2 w=vec2(fbm(p*.7),fbm(p*.7+3.3))*2.2;
  float vein=1.-smoothstep(0.,.035,abs(fbm(p*1.1+w)-.5));float fine=(1.-smoothstep(0.,.02,abs(fbm(p*2.6+w*1.4+9.)-.5)))*.6;
  vec2 qd=p-o*.07*uDepth;vec2 wd=vec2(fbm(qd*.7+11.),fbm(qd*.7+7.))*2.;float deep=(1.-smoothstep(0.,.06,abs(fbm(qd*1.4+wd+4.)-.5)))*.35;
  vec3 body=mix(vec3(.93,.91,.87),vec3(.86,.85,.82),fbm(p*3.));vec3 vc=wT(vec3(.38,.38,.4),.8);
  float reach=(p.y+1.75)/3.5+(fbm(p*1.5)-.5)*.2;float inl=smoothstep(ag*1.1,ag*1.1-.05,reach)*vein;
  vec3 R2=reflect(-V,N0);vec3 gc=vec3(1.,.8,.4)*(envL(R2)*.9+pow(max(dot(R2,L),0.),40.)*2.+.2);
  base=mix(body*(1.-fine*.18)*(1.-deep*.2),vc,vein*.75*(1.-inl));base=mix(base,vec3(.6,.45,.18),inl);
  extra=gc*inl*.7;pm=.15;gl=1.15;spread=.6;
 // MOTHER OF PEARL (mode 48, lab prototype): abalone nacre. Three translucent layers of wavy growth lines, each a thin film whose colour
 // turns with the view and is pulled toward the commander's accent; they sit at different depths. Age is the nacre growing over the dark shell.
 }else if(uMode==48){float ag=clamp(uAge,0.,1.);float d2=sdRB(p,uSize*.5,uRad);float e4=1.-smoothstep(0.,.6,-d2);
  vec3 nc=vec3(0.);float tr=1.;float nv=max(dot(N0,V),0.);
  for(int k=0;k<3;k++){float fk=float(k);vec2 q=p-o*(.03+fk*.07)*uDepth;vec2 w=vec2(fbm(q*.8+fk*2.),fbm(q*.8+fk*2.+5.))*1.6;
   float g=fbm(q*1.2+w)*6.+q.y*.6;float ln=.5+.5*sin(g*12.566);
   vec3 film=.5+.5*cos(6.2832*(nv*2.2+g*.35+fk*.3+vec3(0.,.33,.67)));film=mix(film,hueRot(uAcc,g*.5)*.8+.2,.3);
   nc+=tr*film*smoothstep(.2,.8,ln)*(.6+.4*fbm(q*7.))*.55;tr*=.55;}
  float cover=smoothstep(1.-ag*1.1,1.-ag*1.1+.15,e4*.6+fbm(p*1.6)*.6+.2);
  base=mix(vec3(.05,.045,.05)+uBase*.08,nc*.6+.08,cover);extra=nc*.5*cover*uPearl;pm=.3+cover*.6;gl=1.25;spread=1.6;
 // MALACHITE (mode 49, lab prototype): polished botryoidal malachite, bands of light and dark green round several growth centres, with a
 // chatoyant sheen that slides across the bands as it tilts. Age is the bands growing out from their centres over the dark matrix.
 }else if(uMode==49){float ag=clamp(uAge,0.,1.);vec2 w=vec2(fbm(p*.6),fbm(p*.6+4.))*1.4;vec4 vp=vorP((p+w*.3)*.9);
  float r=length(-vp.xy+(vec2(fbm(p*2.),fbm(p*2.+6.))-.5)*.25);float bands=.5+.5*sin(r*30.+fbm(p*3.)*2.5);
  vec3 g0=wT(vec3(.02,.22,.13),.8),g1=wT(vec3(.12,.62,.38),.8);vec3 mc=mix(g0,g1,smoothstep(.35,.65,bands))*(.8+.3*fbm(p*12.));
  float lim=smoothstep(ag*1.3,ag*1.3-.08,r);float chat=pow(.5+.5*sin(r*30.+dot(o,vec2(4.,2.))*3.),8.)*.18;
  base=mix(vec3(.02,.03,.03),mc,lim);extra=g1*chat*lim*uPearl;pm=.08;gl=1.2;spread=.7;
#endif
#if defined(SLEEVE_MODE) && SLEEVE_MODE >= 61 && SLEEVE_MODE <= 63
 // CRYSTAL (61), the rare booster wrapper (shells.ts, after makeCrystalShell): a crust of refracting facets with quartz clusters and fire.
 }else if(uMode==61){vec2 q=p/scl()/SGU;vec2 cuv=q/vec2(SCW,SCH)+.5;float nx=floor(8.*scl()+.5),ny=floor(11.*scl()+.5);
  vec3 nrm;float dep,bm,fid;crustAt(q,nx,ny,.006,.036*max(uDepth,.1),9.,nrm,dep,bm,fid);
  /* quartz clusters: hexagonal points standing out of the crust, leaning away from each cluster's heart */
  vec2 cg=q*3.6*scl(),ci=floor(cg);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 cc=ci+vec2(float(i),float(j));float hc=hash(cc+41.);
   if(hc<.75){vec2 cp=(cc+hash2(cc+43.))/(3.6*scl());float rc=(.02+hash(cc+47.)*.05)/scl();vec2 dv=q-cp;float dc=length(dv);
    if(dc<rc){vec4 vp=vorP(q*58.*scl()+cc*7.);vec2 rr=-vp.xy;float an=atan(rr.y,rr.x)+vp.z*6.2832,sec=floor(an/1.0472+.5)*1.0472-vp.z*6.2832;
     vec2 fd=vec2(cos(sec),sin(sec));vec2 lean=dv/max(dc,1e-4)*(.15+.5*hash(cc+53.));float tip=smoothstep(.3,.05,vp.w);
     nrm=normalize(vec3((fd*(1.-tip*.8)*.9+lean)*uDepth,1.));dep=max(dep,(.012+.03*(1.-vp.w)*(1.-dc/rc))*uDepth);fid=vp.z+hc;
     bm=min(bm,smoothstep(0.,.12,abs(fract(an/1.0472+.5)-.5))*.5+step(.95,vp.w));}}}
  vec3 Vt=normalize(vec3(dot(V,vTa),dot(V,vBi),max(dot(V,N0),.05)));float chg=uAge;
  vec3 a1=uAcc,a2=hueRot(uAcc,.9);vec3 stone=hash(vec2(fid,3.))<.2?a2:a1;stone*=.92+.16*hash(vec2(fid,5.));stone=mix(stone,vec3(1.),.36*(.5+.5*hash(vec2(fid,7.))));
  vec3 glowC=mix(uAcc,vec3(1.),.35),edgeC=mix(vec3(.94,.81,.51),uAcc,.35);
  float refK=4.42,disp=.05,fireK=.85*uPearl,blur=.6,inner=.6;
  float depth=(dep+.006)*refK*(1.+chg*.6),fres=pow(1.-max(dot(nrm,Vt),0.),3.),br=blur*(.002+dep*.5);
  vec3 col=vec3(0.);float tir=0.;vec2 offG=vec2(0.);
  for(int c=0;c<3;c++){float eta=1./(1.9+(float(c)-1.)*disp*6.);vec3 r=refract(-Vt,nrm,eta);if(dot(r,r)<.001){tir+=1.;r=reflect(-Vt,nrm);}
   vec2 off=r.xy/max(abs(r.z),.22)*depth/vec2(SCW,SCH);if(c==1)offG=off;col[c]=shArtSoft(cuv+off,br)[c];}
  vec3 thru=mix(vec3(1.),stone*1.15,clamp(.6+dep*14.,0.,1.));
  float flow=shCn(cuv*vec2(5.,7.))*.65+shCn(cuv*vec2(11.,14.)+3.)*.35;
  vec3 innerC=mix(stone,glowC,.35)*inner*(.25+.75*flow)*(.2+clamp(dep*30.,0.,1.))*(1.+chg*.8);
  vec3 refr=col*thru*(1.-tir*.28)*(.86-fres*.45)*(1.+inner*.15);
  float rim=1.-smoothstep(0.,fwidth(bm)*.9*ew()+1e-5,bm);
  float fid2=fract(sin(dot(floor(nrm*23.),vec3(12.9898,78.233,37.719)))*43758.5453);vec3 key=normalize(vec3(-.35,.55,.75));
  float al=pow(max(dot(reflect(-Vt,nrm),key),0.),mix(90.,22.,clamp(fireK*.35,0.,1.))),tw=.6+.4*sin(uT*3.+fid2*40.);
  vec3 fire=shSpec6(fid2+dot(nrm,vec3(.7,.3,.2))+uT*.15)*al*tw*fireK;
  vec2 fq=(cuv+offG*1.3)*vec2(7.,5.)+vec2(0.,-uT*1.4);float wv=shCn(fq*.6+vec2(uT*.3,0.)),flm=shCn(vec2(fq.x*1.3+wv*2.2,fq.y*.7))*.65+shCn(fq*2.3+vec2(wv*1.5,0.)+7.)*.35;
  float flick=.75+.25*sin(uT*13.+fid2*30.)*sin(uT*7.3+fid2*11.),flame=smoothstep(.6,.92,flm)*flick*(.35+clamp(dep*26.,0.,1.))*(1.+chg*.8);
  vec3 hue=mix(stone,glowC,.3);hue=hue/max(max(hue.r,max(hue.g,hue.b)),.001);hue=pow(hue,vec3(1.8));
  fire+=mix(hue*1.6,vec3(1.,.95,.85),pow(clamp(flame,0.,1.),5.))*flame*fireK*.5;
  extra=refr+innerC*.22+rim*edgeC*(.03+fres*.22+al*.5)+min(fire*.7,vec3(1.1))+stone*fres*.18;base=stone*.05;
  N=normalize(N0*nrm.z+vTa*nrm.x+vBi*nrm.y);pm=.05;gl=1.;spread=1.;
 // FROST RIME (62), after makeFrostShell: feathered frost over rime on fine ice plates. Age is how far the frost has grown.
 }else if(uMode==62){vec2 q=p/scl()/SGU;vec2 cuv=q/vec2(SCW,SCH)+.5;float den=.25+uAge*1.05;vec2 fp=cuv*vec2(1.,1.396);float sd=7.;
  /* 20 Nov: no longer from the card's edges (a frame). It grows out of seeded nuclei (shells.ts frDist): a warped distance to the nearest,
     so the front is ragged; feathers reach a little past the front and radiate from their nucleus; rime and cover are densest at the heart. */
  float f=max(shFeathers(fp,3.2*scl(),sd),shFeathers(fp,6.5*scl(),sd+11.)*.8);f=max(f,shFeathers(fp,13.*scl(),sd+23.)*.55);
  vec2 wq=fp+(vec2(fbm(fp*3.+sd),fbm(fp*3.+sd+5.))-.5)*.3,nc;float nd=frDist(wq,nc);float rad=.06+uAge*.95,core=clamp(1.-nd/rad,0.,1.);
  float fr=rad-nd+(fbm(fp*2.5+sd*4.)-.5)*.3+(fbm(fp*9.+sd)-.5)*.12;
  float rime=smoothstep(.45,.85,fbm(fp*24.+sd))*.45+fbm(fp*70.+sd*2.)*.25;
  float grow=smoothstep(-.04,.1,fr),growF=smoothstep(-.12,.04,fr);
  float h=clamp(f*growF+rime*(.35+core*.6)*den*grow,0.,1.),cov=clamp(.35+core*.55+fbm(fp*2.5+sd*4.)*.35,0.,1.)*den*grow;float gF=clamp(h*(.6+cov*.8),0.,1.);
  vec3 nrm;float dep,bm,fid;crustAt(q,22.,30.,.0015,.005,13.,nrm,dep,bm,fid);
  vec2 dux=dFdx(cuv),duy=dFdy(cuv);float hx=dFdx(h),hy=dFdy(h);float det=dux.x*duy.y-dux.y*duy.x;
  vec2 gh=abs(det)>1e-12?vec2(hx*duy.y-hy*dux.y,hy*dux.x-hx*duy.x)/det:vec2(0.);
  /* Depth is the frost's relief and the bend of the ice (both as drawn at 1) */
  vec3 n=normalize(vec3((nrm.xy/max(nrm.z,.2)-gh*.0068)*uDepth,1.));vec3 Vt=normalize(vec3(dot(V,vTa),dot(V,vBi),max(dot(V,N0),.05)));
  vec2 off=n.xy*(.012+dep*1.5)*uDepth;float br=.002+gF*.012;vec3 c=texture2D(uArt,cuv+off,3.+gF*4.).rgb*.5;
  for(int i=0;i<4;i++){float a=float(i)*1.5708+.6;c+=texture2D(uArt,cuv+off+vec2(cos(a),sin(a)*.72)*br,gF*5.).rgb*.125;}
  vec3 thru=c*vec3(.82,.92,1.06)*(1.-gF*.82)*.95;
  vec2 cell=floor(cuv*vec2(240.,335.));float hs=hash(cell),tw=.5+.5*sin(uT*(2.+hs*4.)+hs*60.);
  float al=pow(max(dot(reflect(-Vt,n),normalize(vec3(-.35,.55,.75))),0.),6.);
  base=mix(vec3(.02,.025,.03),wT(vec3(.84,.9,.97),.8),gF);extra=thru+vec3(1.1,1.15,1.25)*step(.972,hs)*tw*(.3+al*1.5)*gF*uPearl;
  N=normalize(N0*n.z+vTa*n.x+vBi*n.y);pm=.05;gl=mix(1.3,.45,gF);spread=1.;
 // OBSIDIAN SHELL (63), after makeObsidianShell: a crust of dark iridescent volcanic glass with lava in the seams and the hollows. Age is heat.
 }else if(uMode==63){vec2 q=p/scl()/SGU;vec2 cuv=q/vec2(SCW,SCH)+.5;float nx=floor(15.*scl()+.5),ny=floor(21.*scl()+.5);
  vec3 nrm;float dep,bm,fid;crustAt(q,nx,ny,.002,.014*max(uDepth,.1),5.,nrm,dep,bm,fid);float chg=.1+uAge*.9;
  vec3 cv=vor(q*6.7*scl()+2.);float seam=pow(1.-smoothstep(0.,.06*ew(),cv.x),2.);
  float n=shLvn(cuv*vec2(4.,5.6),uT);float low=1.-smoothstep(0.,.0035,dep-.002);
  vec3 em=shLava(n,uPearl)*(seam*(.08+chg*1.5)+low*.015*(.3+chg*3.))*smoothstep(.35,.75,n)+shLava(.55,uPearl)*max(0.,chg-.35)*.05;
  float fh=hash(vec2(fid,2.));vec3 Vt=normalize(vec3(dot(V,vTa),dot(V,vBi),max(dot(V,N0),.05)));
  vec3 film=.5+.5*cos(6.2832*(max(dot(nrm,Vt),0.)*1.6+fh+vec3(0.,.33,.67)));
  vec3 stone=wT(vec3(.035,.028,.05),0.)*(.55+.9*fh);
  vec3 Rk=reflect(-Vt,nrm);float fr3=pow(1.-max(dot(nrm,Vt),0.),3.);
  base=stone+film*.05;extra=em+film*(.06+.25*fr3)+vec3(.85,.85,.95)*(pow(max(dot(Rk,normalize(vec3(-.35,.55,.75))),0.),40.)*.9+envL(Rk)*.12);N=normalize(N0*nrm.z+vTa*nrm.x+vBi*nrm.y);pm=.04;gl=1.25;spread=.8;
#endif
 // PEARLOID (64, black) and ABALONE PEARLOID (65), after Jacob's guitar picks: crushed pearl in celluloid. Swirled flakes, each a small
 // mirror at its own angle, so whole flakes flash light or dark as it tilts; streaks inside each flake; a second layer of flakes deeper in.
 }else if(uMode==64||uMode==65){vec3 acc=vec3(0.);float tr=1.;
  for(int k=0;k<2;k++){float fk=float(k);vec2 q=p-o*(.01+fk*.06)*uDepth;vec2 w=vec2(fbm(q*.8+fk*3.),fbm(q*.8+4.+fk*3.))*1.9;vec2 qq=q*1.5+w;
   vec3 cv=vor(qq+fk*5.);float ang=cv.y*6.2832;vec2 tl=vec2(cos(ang),sin(ang))*(.3+.55*cv.z);vec3 nf=normalize(N0+vTa*tl.x+vBi*tl.y);vec3 R2=reflect(-V,nf);
   float sheen=pow(max(dot(R2,L),0.),5.)*1.3+envL(R2)*.7+.08;float streak=.55+.45*sin(dot(qq,vec2(cos(ang),sin(ang)))*16.+fbm(qq*3.)*4.);
   vec3 fc;if(uMode==64){vec3 dk=wT(vec3(.05,.05,.06),0.);fc=mix(dk,mix(vec3(.82,.84,.88),wT(vec3(.82,.84,.88),0.),.6),clamp(sheen*streak,0.,1.));}
   else{vec3 film=.5+.5*cos(6.2832*(cv.y*1.7+streak*.25+dot(o,vec2(.5,.3))+vec3(0.,.33,.67)));film=mix(film,wT(film,cv.y*2.-1.),.55);
    fc=mix(film*.35+.04,film*1.05+.12,clamp(sheen*streak*1.2,0.,1.));}
   fc*=1.-(1.-smoothstep(0.,.04,cv.x))*.35;acc+=tr*fc*(fk<.5?.7:1.);tr*=.3;}
  base=acc*.6;extra=acc*.35*uPearl;pm=.1;gl=1.35;spread=1.;
 // TORTOISESHELL (66), after Jacob's shell pick: amber celluloid with dark mottling at three depths, lit through from behind where it is thin.
 }else if(uMode==66){vec3 acc=vec3(0.);float tr=1.,front=0.;
  /* Depth: parallax grows with its square and the deeper mottling shows more (both as drawn at 1) */
  for(int k=0;k<3;k++){float fk=float(k);vec2 q=p-o*(.02+fk*.07)*uDepth*uDepth;float m=fbm(q*2.2+fk*5.+vec2(fbm(q*1.1+fk)*1.5,0.));
   float dark=smoothstep(.36,.56,m+fbm(q*5.+fk)*.12);if(k==0)front=dark;vec3 amb=wT(vec3(.86,.4,.08),.6)*(.6+.55*fbm(q*7.));
   acc+=tr*mix(amb,vec3(.07,.025,.01),dark)*(1.-dark*.4);tr*=.45*(.5+.5*uDepth);}
  base=acc*.7;extra=wT(vec3(1.,.55,.15),.6)*(1.-front)*.22*uPearl;pm=.05;gl=1.3;spread=.7;
 // MOTHER OF PEARL II (67): natural white nacre, not psychedelic. Silver-white platelets with soft growth lines and a pastel play of colour
 // pulled toward the commander's accent, at two depths. Age deepens the lustre.
 }else if(uMode==67){vec3 nc=vec3(0.);float tr=1.;float nv=max(dot(N0,V),0.);
  for(int k=0;k<2;k++){float fk=float(k);vec2 q=p-o*(.02+fk*.06)*uDepth;vec2 w=vec2(fbm(q*.9+fk*2.),fbm(q*.9+fk*2.+5.))*1.4;
   float g=fbm(q*1.1+w)*5.+q.y*.4;float ln=.5+.5*sin(g*12.566);vec3 film=.5+.5*cos(6.2832*(nv*1.6+g*.25+fk*.2+vec3(0.,.33,.67)));
   film=mix(vec3(1.),film,.35)*mix(vec3(1.),uAcc*1.4,.3);float pl=.85+.15*fbm(q*14.);
   nc+=tr*film*(.78+.22*smoothstep(.3,.9,ln))*pl;tr*=.4;}
  float lus=.4+.6*clamp(uAge,0.,1.);base=nc*.7;extra=nc*.18*lus*uPearl;pm=.6*lus;gl=1.2;spread=1.2;
#if defined(SLEEVE_MODE) && SLEEVE_MODE >= 68 && SLEEVE_MODE <= 75
 // NERO MARQUINA (68): black marble with a dense white web of veins at three scales and soft white clouds, translucent so fainter veins
 // sit deeper and slide as it tilts. Age is gold creeping into the main veins from the top.
 }else if(uMode==68){float ag=clamp(uAge,0.,1.);
  float v1=mVein(p,1.,.03),v2=mVein(p+3.,2.3,.018)*.85,v3=mWeb(p,4.5)*.6*smoothstep(.35,.7,fbm(p*1.3+9.));
  float cloud=smoothstep(.55,.9,fbm(p*1.6+vec2(fbm(p*.7),0.)*1.5))*.35;vec2 qd=p-o*.06*uDepth;
  float vd=mVein(qd+7.,1.6,.05)*.3+smoothstep(.6,.9,fbm(qd*2.+3.))*.15;float vein=clamp(max(max(v1,v2),v3)+cloud,0.,1.);
  vec3 blk=vec3(.018,.018,.021)+uBase*.02,wht=wT(vec3(.86,.86,.84),.8);
  float reach=(1.75-p.y)/3.5+(fbm(p*1.4)-.5)*.2;float gold=smoothstep(ag*1.1,ag*1.1-.05,reach)*max(v1,v2);
  vec3 R2=reflect(-V,N0);vec3 gc=vec3(1.,.78,.36)*(envL(R2)*.9+pow(max(dot(R2,L),0.),40.)*2.+.2);
  base=mix(blk+wht*vd*.35,wht*(.75+.25*fbm(p*20.)),vein*(1.-gold));base=mix(base,vec3(.55,.4,.15),gold);extra=gc*gold*.75;pm=.08;gl=1.35;spread=.6;
 // GOLD LEAF MARBLE (69): white marble with grey cloud and hair veins and deeper veins below; gold leaf laid in crinkled sheets with gold seams
 // running out of it and gold dust at its edges. Age is how much of the slab the leaf covers.
 }else if(uMode==69){float ag=clamp(uAge,0.,1.);
  vec3 body=mix(vec3(.93,.93,.92),vec3(.78,.8,.82),smoothstep(.4,.85,fbm(p*.9+vec2(fbm(p*.5),0.)*2.)));
  float vg=mVein(p,1.2,.02)*.7+mVein(p+5.,2.8,.012)*.4;vec2 qd=p-o*.05*uDepth;float deep=mVein(qd+11.,1.,.06)*.25;
  float lf=fbm(p*1.1+vec2(fbm(p*2.3),fbm(p*2.3+4.))*.6)+(p.y/3.5)*.6;float th=1.05-ag*.75;float leaf=smoothstep(th,th+.015,lf);
  float lcrk=mVein(p+2.,1.4,.02)*smoothstep(th-.1,th,lf);float dust=step(.985,hash(floor(p*70.)))*smoothstep(th-.12,th,lf)*(1.-leaf);
  vec2 cr=vec2(fbm(p*25.),fbm(p*25.+3.))-.5;vec3 nl=normalize(N0+(vTa*cr.x+vBi*cr.y)*.9);vec3 R2=reflect(-V,nl);
  vec3 gc=mix(vec3(1.,.62,.15),vec3(1.,.85,.45),fbm(p*8.));vec3 gref=gc*(envL(R2)*1.1+pow(max(dot(R2,L),0.),24.)*2.2+.25);
  float g=max(leaf,max(lcrk*.9,dust));base=mix(body*(1.-vg*.35)*(1.-deep*.3),gc*.45,g);extra=gref*g*.8;N=normalize(mix(N0,nl,leaf));pm=.12*(1.-g);gl=mix(1.2,.3,g);spread=.6;
 // STRATA (70): carved sediment, after Jacob's layered-relief reference. Terraces of cream, sand-gold, slate and teal stepping down into the
 // card; the view ray is marched through them, so the upper layers overhang the lower as it tilts; stacked bedding lines on the walls, gold
 // on alternate rims, a paper grain. Age is erosion: how deep the layers are cut. Commander tint recolours them.
 }else if(uMode==70){float ag=clamp(uAge,0.,1.);const float nL=7.;float Dp=.2*uDepth*(.35+ag);vec2 q=p;bool hit=false;
  for(int i=0;i<18;i++){if(!hit){float t=Dp*float(i)/17.;vec2 qt=p-o*t;float lv=clamp(floor((strataH(qt)-.15)*nL*2.2)/nL,0.,1.);float hz=-(1.-lv)*Dp;if(-t<=hz){hit=true;q=qt;}}}
  float sh=(strataH(q)-.15)*nL*2.2;float li=floor(sh),fr=fract(sh);float k4=mod(li,4.);
  vec3 lc=k4<.5?wT(vec3(.92,.88,.8),.8):k4<1.5?wT(vec3(.82,.66,.38),.8):k4<2.5?wT(vec3(.35,.4,.45),.8):wT(vec3(.22,.42,.45),.8);
  float grain=.85+.3*fbm(q*40.),bed=.86+.14*sin(sh*70.);float wall=1.-smoothstep(0.,.1,fr),rimE=smoothstep(.93,1.,fr);
  vec2 gs=dGrad(q,sh);vec2 tv=-gs*.04*wall;vec3 nn=normalize(N0+vTa*tv.x+vBi*tv.y);float ao=1.-.5*(1.-li/nL)*(.35+ag)*.6;
  base=lc*grain*mix(1.,bed,wall)*(1.-wall*.3)*ao;extra=vec3(1.,.78,.35)*rimE*.45*step(.5,mod(li,2.))*uPearl;N=nn;pm=.04;gl=.45;spread=.6;
 // ONYX (71): banded translucent onyx at three depths, light coming through the thin bands; iron-stained cracks spread with Age.
 }else if(uMode==71){float ag=clamp(uAge,0.,1.);vec3 acc=vec3(0.);float tr=1.;
  for(int k=0;k<3;k++){float fk=float(k);vec2 q=p-o*(.02+fk*.08)*uDepth;vec2 w=vec2(fbm(q*.6+fk),fbm(q*.6+4.+fk))*2.;float b=fbm(q+w);
   float bands=.5+.5*sin(b*40.+fk);vec3 c=mix(wT(vec3(.86,.8,.68),.8),wT(vec3(.42,.5,.48),.8),bands*bands)*mix(1.,.72,smoothstep(.45,.8,fbm(q*3.+fk)));
   acc+=tr*c*(.7+.3*smoothstep(.2,.8,bands));tr*=.45;}
  float crk=mVein(p+4.,1.3,.012)*smoothstep(1.-ag*1.1,1.05-ag*1.1,fbm(p*1.2+2.)+.3);
  base=mix(acc*.62,vec3(.62,.32,.12)*.8,crk);extra=acc*.1*uPearl;pm=.2;gl=1.25;spread=1.3;
 // MALACHITE V2 (72): three depths of banded malachite under a clear polish, each band a step along a gradient (dark, mid, light and a
 // second hue), with a chatoyant sheen sliding across. Age grows the bands. Commander tint turns the whole gradient.
 }else if(uMode==72){float ag=clamp(uAge,0.,1.);vec3 acc=vec3(0.);float tr=1.;
  vec3 g0=wT(vec3(.01,.16,.1),.8),g1=wT(vec3(.06,.42,.28),.8),g2=wT(vec3(.25,.75,.55),.8),g3=hueRot(g2,.6)*.95;
  for(int k=0;k<3;k++){float fk=float(k);vec2 q=p-o*(.015+fk*.06)*uDepth;vec2 w=vec2(fbm(q*.6+fk*2.),fbm(q*.6+4.+fk*2.))*1.4;vec4 vp=vorP((q+w*.3)*.9+fk*3.);
   float r=length(-vp.xy+(vec2(fbm(q*2.),fbm(q*2.+6.))-.5)*.25);float bnd=r*30.+fbm(q*3.)*2.5,b=.5+.5*sin(bnd);float t=fract(bnd/25.1+vp.z);
   vec3 grad=t<.33?mix(g0,g1,t*3.):t<.66?mix(g1,g2,(t-.33)*3.):mix(g2,g3,(t-.66)*3.);
   vec3 c=mix(g0,grad,smoothstep(.3,.7,b))*(.85+.3*fbm(q*12.));float lim=smoothstep(ag*1.3,ag*1.3-.08,r);acc+=tr*mix(vec3(.02,.03,.03),c,lim);tr*=.42;}
  float chat=pow(.5+.5*sin(length(p)*20.+dot(o,vec2(4.,2.))*3.),8.)*.12;base=acc*.8;extra=acc*(.12+chat)*uPearl;pm=.08;gl=1.4;spread=.8;
 // MIDAS TOUCH V2 (73): the gold now infects a carved, weathered surface in the art's colours; it runs into the low places first, keeps
 // the carving as relief, is made of tiny crystals that each catch the light, and its advancing edge is a bright molten lip.
 }else if(uMode==73){float ag=clamp(uAge,0.,1.);float sh=fbm(p*3.+vec2(fbm(p*1.5),fbm(p*1.5+3.))*1.2)*.7+fbm(p*11.)*.3;vec2 gs=dGrad(p,sh);
  vec2 tp=vec2(-.55,-.9)+sdV(1.)*vec2(1.3,1.8);float dist=length((p-tp)*vec2(1.,.85))/3.+(fbm(p*1.8+2.)-.5)*.25-(.5-sh)*.18;float Rg=ag*1.15;
  float gold=smoothstep(Rg,Rg-.03,dist),front=exp(-pow((dist-Rg)/.02,2.));vec3 cg=vor(p*60.);vec2 gtl=(hash2(vec2(cg.y,cg.z)*9.)-.5)*.5;
  vec2 tv=-gs*.06*(1.-gold)+(-gs*.045+gtl*.35)*gold;vec3 nn=normalize(N0+vTa*tv.x+vBi*tv.y);vec3 R2=reflect(-V,nn);
  vec3 gc=mix(vec3(.95,.62,.18),vec3(1.,.88,.5),sh);vec3 gref=gc*(envL(R2)*1.4+pow(max(dot(R2,L),0.),50.)*3.+.3);
  float glint=step(.9,hash(vec2(cg.y,3.)))*pow(max(dot(R2,L),0.),12.)*gold*2.;vec3 sub=(art*.8+uBase*.15)*(.55+.6*sh);
  base=mix(sub,gc*.35,gold);extra=gref*gold*.9+vec3(1.,.8,.4)*front*1.2*uPearl+vec3(1.,.95,.8)*glint;N=nn;pm=.08*(1.-gold);gl=mix(.6,.35,gold);spread=.8;
 // OBSIDIAN ROCK (74): Molten Obsidian V2's slabs and lava pool, but the slab tops are earthy: rough rock grain, pumice pits holding pale
 // ash, glassy only in patches. No ripple rings.
 }else if(uMode==74){float sc=2.6;vec3 cv=vor(p*sc);float gw=(.07+.06*hash(vec2(cv.y,7.)))*ew();float DT=.24*uDepth,DL=.46*uDepth;
  float heat=(.7+.3*sin(uT*.7))*uPearl;vec3 lc0=wT(vec3(.25,.02,0.),.8),lc1=wT(vec3(1.6,.32,.03),.8),lc2=wT(vec3(2.4,1.5,.55),.4);
  vec3 col=vec3(0.),em=vec3(0.),nn=N0;float g2=.25;
  if(cv.x>gw){float e2=.012;vec2 gr=vec2(vor((p+vec2(e2,0.))*sc).x-vor((p-vec2(e2,0.))*sc).x,vor((p+vec2(0.,e2))*sc).x-vor((p-vec2(0.,e2))*sc).x);
   float bev=1.-smoothstep(gw,gw+.09,cv.x);float rh=fbm(p*14.+cv.y*7.)*.6+fbm(p*38.)*.3+fbm(p*90.)*.1;vec2 rg=dGrad(p,rh);
   float pit=smoothstep(.62,.72,noise(p*55.+cv.y*9.));float glassy=smoothstep(.55,.75,fbm(p*3.+cv.y*5.));
   float ang=cv.y*6.2832;vec2 tv=vec2(cos(ang),sin(ang))*.12-normalize(gr+1e-5)*bev*.9-rg*.05*(1.-glassy);nn=normalize(N0+vTa*tv.x+vBi*tv.y);
   col=mix(mix(vec3(.035,.032,.034),vec3(.12,.11,.1),rh*.7),vec3(.012,.011,.016),glassy)*(1.-pit*.5)+vec3(.2,.19,.18)*pit*.35;
   em=mix(lc1,lc2,.3)*pow(bev,2.)*.22*heat;g2=mix(.3,1.,glassy);}
  else{float hitT=-1.;for(int j=1;j<=6;j++){if(hitT<0.){float t=DT*float(j)/6.;vec3 c2=vor((p-o*t)*sc);if(c2.x>(.07+.06*hash(vec2(c2.y,7.)))*ew())hitT=t;}}
   if(hitT>0.){float f=hitT/max(DT,1e-3);col=vec3(.03,.026,.025);em=mix(lc0,lc1,f)*pow(f,1.4)*.9*heat;g2=.35;}
   else{vec2 ql=p-o*DL;float n=fbm(ql*2.4+vec2(fbm(ql*1.7+uT*.12),fbm(ql*1.7-uT*.1+4.))*1.4);vec3 lv=mix(lc0,lc1,smoothstep(.15,.6,n));lv=mix(lv,lc2,smoothstep(.72,.98,n));
    vec3 ck=vor(ql*5.+vec2(uT*.03,-uT*.02));float cool=smoothstep(.05,.13,ck.x)*(1.-smoothstep(.55,.8,n));
    em=mix(lv,lv*.05+vec3(.015,.008,.006),cool*.85)*heat+vec3(1.,.55,.15)*stars(vec2(p.x,p.y-uT*.18)-o*DT*.5,18.,.965)*1.3*heat;col=vec3(.01);g2=.1;}}
  base=col;extra=em;N=nn;pm=.03;gl=g2;spread=.8;
 // GEODE DEEP (75): a geode with real depth. The cavity is a height field (a bowl with crystals growing up off its walls) and the view ray is
 // marched into it, so crystals stand in front of one another and hide what is behind them as it tilts; they brighten toward their tips and
 // darken into the hollow. Agate rings round the rim.
 }else if(uMode==75){float D=.55*uDepth;float tH=0.;vec2 qh=p;bool hit=false;float dtc=D*1.05/27.;
  for(int i=0;i<28;i++){if(!hit){float t=dtc*float(i);vec2 qt=p-o*t;if(-t<=geoH(qt,D)){hit=true;tH=t;qh=qt;}}}
  float a0=max(tH-dtc,0.),a1=tH;for(int i=0;i<5;i++){float m=(a0+a1)*.5;if(-m<=geoH(p-o*m,D))a1=m;else a0=m;}qh=p-o*a1;tH=a1;
  vec2 g=qh*vec2(1.,.78);float r=length(g)+(fbmL(qh*1.3+2.)-.5)*.35;
  if(r>.95){float bf=r*15.+fbm(qh*3.1)*2.6,bn=.5+.5*sin(bf);vec3 agA=mix(art,uBase,.5)*.5,agB=mix(art*1.25,vec3(.92,.9,.96),.4);
   vec3 agate=mix(agA,agB,smoothstep(.35,.95,bn));agate=mix(agate,hueRot(uAcc,.3)*.8,smoothstep(.93,1.,bn)*.5);agate*=1.-smoothstep(1.45,1.85,r)*.75;
   base=agate;pm=.14+smoothstep(.93,1.,bn)*.6;gl=.95;spread=.8;}
  else{vec4 vp=vorP(qh*5.5);vec2 rr=-vp.xy;float an=atan(rr.y,rr.x)+vp.z*6.2832,sec=floor(an/1.0472+.5)*1.0472-vp.z*6.2832;vec2 fd=vec2(cos(sec),sin(sec));
   float tip=smoothstep(.2,.03,vp.w);vec3 nk=normalize(N0+(vTa*fd.x+vBi*fd.y)*(1.5*(1.-tip*.8)));vec3 rk=reflect(-V,nk);float f=clamp(tH/max(D,1e-3),0.,1.);
   float fb=.35+.65*hash(vec2(floor(an/1.0472+.5)+vp.z*9.,1.));vec3 film=.5+.5*cos(6.2832*(max(dot(nk,V),0.)*2.2+vp.z*2.+vec3(0.,.33,.67)));
   vec3 gem=mix(hueRot(uAcc,(vp.z-.5)*.6)*.35,mix(uAcc,vec3(1.),.45),1.-f)*(.45+.55*fb);float ao=1.-f*.75;
   base=gem*ao;extra=(pow(max(dot(rk,L),0.),48.)*2.4+envL(rk)*.5)*mix(vec3(1.),uAcc,.3)*ao+film*.08*fb*ao+uAcc*.05*(1.-f);N=nk;pm=.06;gl=.5;spread=1.;}
#endif
${o}${c}${u}${h}#if defined(SLEEVE_MODE) && (SLEEVE_MODE == 60 || (SLEEVE_MODE >= 100 && SLEEVE_MODE <= 104))
 // SECRET LAIR (mode 60, lab prototype): the Holo Lab's Secret Lair I diamond (gemcard) as the whole sleeve, in the commander's colour
 // (diamond.ts); since its own gemFaceS went with the cut family it is the one whole-sleeve stone, with the I preset's numbers (20 Nov).
 // SECRET LAIR CUTS (100 to 104, diamond.ts): the Secret Lair stone in other shapes and sizes. Asscher (one deep square step cut in a
 // platinum setting), Baguette Pavé (a brick wall of baguettes), Emerald Trio (three stacked emerald cuts), Princess Pavé (a grid of
 // small square stones), Radiant (the whole sleeve, six steps, deeper). Each stone refracts the art under it; metal between them.
 }else if(uMode==60||uMode==100||uMode==101||uMode==102||uMode==103||uMode==104){vec3 Vt=normalize(vec3(dot(V,vTa),dot(V,vBi),max(dot(V,N0),.05)));vec2 q=p/scl();vec2 lp=q,hs=uSize*.5,c0=vec2(.5);float sz=1.,s=scl();
#if SLEEVE_MODE == 100
  hs=vec2(1.02);sz=.75;
#elif SLEEVE_MODE == 101
  float bw=.62/s,bh=.3/s,row=floor(q.y/bh),sft=.5*bw*mod(row,2.);float col=floor((q.x+sft)/bw);vec2 cc=vec2((col+.5)*bw-sft,(row+.5)*bh);lp=q-cc;hs=vec2(bw*.5-.035/s,bh*.5-.035/s);c0=cc/uSize+.5;sz=.22/s;
#elif SLEEVE_MODE == 102
  float sp=1.16/s,nm=max(0.,floor(uSize.y*.5/sp-.5)),yy=clamp(floor(q.y/sp+.5),-nm,nm);vec2 cc=vec2(0.,yy*sp);lp=q-cc;hs=min((yy==0.?vec2(1.08,.52):vec2(.92,.46))/s,uSize*.5-.06);c0=cc/uSize+.5;sz=.42/s;
#elif SLEEVE_MODE == 103
  vec2 cs=vec2(.5)/s;vec2 cc=(floor(q/cs)+.5)*cs;lp=q-cc;hs=vec2(.21)/s;c0=cc/uSize+.5;sz=.17/s;
#else
  hs=uSize*.5-.04;
#endif
  vec3 g0=gOct(lp,hs,GCUT*sz);
  if(g0.z>0.)extra=gemStone(lp,hs,c0,Vt,sz);
  else{vec2 tl=(vec2(fbm(q*30.),fbm(q*30.+3.))-.5)*.25-g0.xy*.6*smoothstep(-.05,0.,g0.z);extra=gMetal(Vt,tl)*.9;}
  base=vec3(0.);pm=0.;gl=0.;spread=1.;N=N0;
#endif
#if defined(SLEEVE_MODE) && SLEEVE_MODE == 76
 // MIDAS TOUCH V3 (76): the commander's card art itself, gilded. As the gold spreads from one touch it uncovers an ingot: a stepped,
 // mirror-polished bevel round the edge and a table where the art stands in gold relief. The gold is metal, not paint: it reflects a
 // studio (dark floor, warm sky, softboxes), is tinted by gold's own reflectance, brightens toward grazing angles, has fine brush marks,
 // and keeps the art's darks as antique gold. Ahead of it the art is untouched; its edge is a molten lip. Age is how far it has spread.
 }else if(uMode==76){float ag=clamp(uAge,0.,1.);vec2 uv=vUv;vec2 px=vec2(1./512.);
  vec3 sa=uHasS>.5?texture2D(uArtS,uv).rgb:art;float lum=dot(sa,vec3(.3,.59,.11));
  float lx=uHasS>.5?dot(texture2D(uArtS,uv+vec2(px.x,0.)).rgb-texture2D(uArtS,uv-vec2(px.x,0.)).rgb,vec3(.3,.59,.11)):0.;
  float ly=uHasS>.5?dot(texture2D(uArtS,uv+vec2(0.,px.y)).rgb-texture2D(uArtS,uv-vec2(0.,px.y)).rgb,vec3(.3,.59,.11)):0.;
  vec2 hs=uSize*.5-.08;vec3 sf=stepF(p/scl(),hs,.45);float t=max(sf.z,0.);const float cw=.42,nS=4.;float ring=t<cw?floor(t/cw*nS):nS;float slope=t<cw?mix(.95,.35,ring/(nS-1.)):0.;
  float brush=(fbm(vec2(p.x*90.,p.y*4.))-.5)*.08;vec2 tv=sf.xy*slope+(t>=cw?-vec2(lx,ly)*5.:vec2(0.))+vec2(brush,0.);
  vec3 nn=normalize(N0+vTa*tv.x+vBi*tv.y);vec3 R2=reflect(-V,nn);
  vec3 env=mix(vec3(.05,.035,.015),vec3(1.,.86,.62),smoothstep(-.35,.85,R2.y))*.55+vec3(1.)*envL(R2)*.9+pow(max(dot(R2,L),0.),60.)*2.5;
  float F=pow(1.-max(dot(nn,V),0.),5.);vec3 g0=vec3(1.,.77,.34);vec3 gold=env*mix(g0,vec3(1.),F*.5)*(t>=cw?mix(.5,1.12,lum):1.);
  float db=abs(fract(t/cw*nS+.5)-.5);gold*=1.-.55*(1.-smoothstep(0.,.06,db))*step(t,cw)*step(.01,t);
  vec2 tp=vec2(-.55,-.9)+sdV(1.)*vec2(1.3,1.8);float dist=length((p-tp)*vec2(1.,.85))/3.+(fbm(p*1.8+2.)-.5)*.2-(lum-.5)*.08;float Rg=ag*1.15;
  float cov=smoothstep(Rg,Rg-.02,dist),front=exp(-pow((dist-Rg)/.018,2.));
  base=sa*(1.-cov)*.95;extra=gold*cov*.9+vec3(1.,.75,.35)*front*1.1*uPearl;N=normalize(mix(N0,nn,cov));pm=0.;gl=.45*(1.-cov);spread=.6;
#endif
 // NEBULA (mode 28, lab prototype): after the Holo Lab's Orion and Violet nebulae. Domain-warped gas at three depths and star fields that
 // slide past each other as the card tilts; the Holo Lab's palette, or the commander's secondary and tertiary with Commander tint on.
 }else if(uMode==28){float g1=fbm(p*1.6+vec2(uT*.01,0.)+fbm(p*2.2+3.)*1.3),g2=fbm(p*3.4-o*.08*uDepth+7.+fbm(p*1.1)*1.6),g3=fbm(p*5.+2.+o*.14*uDepth);
  vec3 cA=wT(vec3(.86,.12,.4),.8),cB=wT(vec3(1.,.55,.78),.3),cC=wT(vec3(.42,.48,.94),-.8),cD=wT(vec3(1.,.95,.97),0.);
  vec3 gas=mix(vec3(.02,.01,.04),cA,smoothstep(.3,.7,g1));gas=mix(gas,cC,smoothstep(.45,.8,g2)*.7);gas=mix(gas,cB,smoothstep(.55,.85,g3)*.6);
  gas+=cD*pow(smoothstep(.6,.9,g1*g2*2.),2.)*.5;
  float st=0.;for(int k=0;k<3;k++){float fk=float(k);st+=stars(p-o*(.05+fk*.12)*uDepth,10.+fk*9.,.9+fk*.02)*(1.-fk*.25);}
  vec3 film=.5+.5*cos(6.2832*(dot(o,vec2(.9,.6))+g1*.8+vec3(0.,.33,.67)));
  base=gas*.8;extra=film*gas*.22*uPearl+vec3(.95,.97,1.)*st*.9;pm=.2+st*.5;gl=.45;spread=1.2;
 // CRAB (mode 29, lab prototype): after the Holo Lab's Crab nebula. A cage of thin red and amber filaments round a blue haze and a pulsing pulsar core,
 // the filaments at two depths.
 }else if(uMode==29){vec2 q=p*vec2(1.,.82);float r=length(q);
  float w1=fbm(q*5.+fbm(q*3.)*2.2+o*.08*uDepth),w2=fbm(q*9.-1.+o*.16*uDepth+fbm(q*4.)*1.8);
  float v1=1.-smoothstep(0.,.07,abs(w1-.5)),v2=1.-smoothstep(0.,.05,abs(w2-.5));
  float shell=smoothstep(1.15,.35,r),gas=fbm(q*2.+4.)*shell;
  vec3 cF=wT(vec3(.88,.25,.18),.8),cG=wT(vec3(1.,.6,.24),0.),cH=wT(vec3(.62,.75,1.),-.8);
  vec3 core=vec3(.75,.88,1.)*exp(-r*13.)*1.6*(.85+.15*sin(uT*6.));
  float st=stars(p-o*.1*uDepth,12.,.93)+stars(p-o*.2*uDepth,20.,.95)*.7;
  base=vec3(.02,.01,.03)+cF*v1*shell*.95+cG*v2*shell*.7+cH*smoothstep(.55,0.,r)*gas*.9+core;
  extra=vec3(.95,.97,1.)*st*.8+cG*v2*shell*.25*uPearl;pm=.2+v1*.3;gl=.5;spread=1.1;
 // GALAXY (mode 30, lab prototype): after the Holo Lab's Galaxy. A spiral disk turning slowly, two layers of arms at different depths, a warm bulge, a star field.
 }else if(uMode==30){float acc2=0.;vec3 col=vec3(.01,.01,.03);
  vec3 cA=wT(vec3(.4,.25,.7),.8),cC=wT(vec3(.55,.68,1.),-.8),cD=wT(vec3(1.,.9,.7),0.);
  for(int k=0;k<2;k++){float fk=float(k);vec2 q=(p-o*(.06+fk*.12)*uDepth)*vec2(1.,.78);float r=length(q),a=atan(q.y,q.x);
   float arm=.5+.5*cos(a*2.+log(r+.05)*5.5+fbm(q*3.+fk)*1.8+uT*.03*(1.-fk*.5));arm=pow(arm,1.5)*smoothstep(1.2,.15,r);
   float dust=fbm(q*7.+arm*2.+fk*5.);col+=mix(cA,cC,arm)*arm*(.4+.7*dust)*(.8-fk*.3);
   col+=cD*exp(-r*5.)*(1.3-fk*.8);}
  float st=stars(p-o*.1*uDepth,12.,.92)+stars(p-o*.22*uDepth,22.,.95)*.7;
  base=col;extra=vec3(.95,.97,1.)*st*.8;pm=.2+st*.4;gl=.45;spread=1.2;

#ifdef SHATTER
}else if(uMode==19||uMode==20||uMode==31){float X=uMode==20?1.:0.,cr=uCrk>0.?uCrk:(X>.5?1.05:.62),k1=1.+X*1.6,lt=X>.5?1.01:.3;
  vec4 ck=texture2D(uCrN,vUv),co=texture2D(uCrO,vUv);float ms=ck.a*smoothstep(co.b,co.b+.05,cr);vec2 px=vec2(1./768.,1./1072.);float ln=lnS(vUv,cr);vec2 nn=(ck.gb-.5)*2.;
  float lo=lnS(vUv+px*vec2(-1.2,1.2),cr),hi=lnS(vUv+px*vec2(1.2,-1.2),cr),bev=max(0.,lo-ln),shd=max(0.,hi-ln);
  vec2 gd=vec2(lnS(vUv+vec2(px.x*5.,0.),cr)-lnS(vUv-vec2(px.x*5.,0.),cr),lnS(vUv+vec2(0.,px.y*5.),cr)-lnS(vUv-vec2(0.,px.y*5.),cr));float ge=length(gd);
  float pid=fract(sin(dot(floor(ck.gb*64.),vec2(12.9898,78.233)))*43758.5453),mir=smoothstep(.45,.95,pid);
  vec2 tl=(nn*(.45+.5*mir)+gd*.9)*ms*k1*.8;N=normalize(N0+vTa*tl.x+vBi*tl.y);
  vec2 ro=(nn*.022+gd*.024)*k1*ms-o*(.004+.014*pid)*ms*(1.+X*2.)*uDepth;
  vec3 rc=vec3(texture2D(uArt,vUv+ro*(1.15+X*.2)).r,texture2D(uArt,vUv+ro).g,texture2D(uArt,vUv+ro*(.85-X*.2)).b);
  vec3 fire=vec3(0.);if(X>.5){float tr=1.;for(int k=1;k<=2;k++){float fk=float(k);vec3 c3;for(int ch=0;ch<3;ch++){float dsp=(float(ch)-1.)*.09*fk;vec3 np=normalize(N0+vTa*(nn.x*(1.+fk*.4)+dsp)+vBi*(nn.y*(1.+fk*.4)+dsp*.6));vec3 rp=reflect(-V,np);c3[ch]=envL(rp)+pow(max(dot(rp,L),0.),30.)*1.2;}fire+=tr*c3;tr*=.55;}}
  vec3 R2=reflect(-V,N);float nv=max(dot(N,V),0.),fr=.04+.96*pow(1.-nv,5.);vec3 film=.5+.5*cos(6.2832*(nv*2.4+pid*1.7+vec3(0.,.33,.67)));
  vec3 g=rc*(.82+.3*pid)+film*ge*.3*(.3+fr)+film*(.03+.14*fr)*mir*(1.+X);base=mix(art,g,ms);
  float gl2=pow(max(dot(R2,L),0.),24.)*(.5+.5*hash(floor(vUv*vec2(60.,84.))));base=mix(base,base*.08+vec3(.008,.008,.012),min(1.,ln*1.15));base*=1.-shd*.5;
  extra=vec3(.95,.97,1.)*ln*gl2*.9+(vec3(.92,.95,1.)*(.2+.35*fr)+film*.14)*bev*(.4+.6*gl2)+fire*mix(vec3(1.),uAcc*1.25,.45)*ms*.5*(.4+.6*mir)*(.55+.45*uPearl);
  pm=.3+mir*ms*.4+ge*.6;gl=1.+ms*(.4+.6*mir)*(1.+X*.5);spread=1.+X*.6;
  // lifted panes (branch-free so the shader compiles fast): pieces hinged off the glass, cavity beneath
  float hs0=(.05+X*.09)*(1.-uFlat);vec4 h0=texture2D(uCrH,vUv);float r0=floor(h0.r*25.5+.5)/24.,s0=step(.01,r0)*step(r0,lt);
  vec2 q=vUv+o*hs0*(.55+.7*h0.g)*h0.b*s0/uSize;vec4 h1=texture2D(uCrH,q);float r1=floor(h1.r*25.5+.5)/24.,s1=step(.01,r1)*step(r1,lt);
  q=vUv+o*hs0*(.55+.7*h1.g)*h1.b*s1/uSize;vec4 h2=texture2D(uCrH,q);float r2=floor(h2.r*25.5+.5)/24.,hitF=step(.01,r2)*step(r2,lt);vec2 hq=q;float hlv=h2.b;
  vec2 pn=(texture2D(uCrN,hq).gb-.5)*2.;float ra=floor(texture2D(uCrH,hq+vec2(px.x*3.,0.)).r*25.5+.5)/24.,rb=floor(texture2D(uCrH,hq-vec2(px.x*3.,0.)).r*25.5+.5)/24.,rc2=floor(texture2D(uCrH,hq+vec2(0.,px.y*3.)).r*25.5+.5)/24.,rd=floor(texture2D(uCrH,hq-vec2(0.,px.y*3.)).r*25.5+.5)/24.;
  float rim=step(.001,abs(ra-r2)+abs(rb-r2)+abs(rc2-r2)+abs(rd-r2))*smoothstep(.05,.35,hlv);
  vec2 hg2=vec2(texture2D(uCrH,hq+vec2(px.x*4.,0.)).b-texture2D(uCrH,hq-vec2(px.x*4.,0.)).b,texture2D(uCrH,hq+vec2(0.,px.y*4.)).b-texture2D(uCrH,hq-vec2(0.,px.y*4.)).b);hg2=hg2/max(length(hg2),1e-4);
  vec2 t2=-hg2*(.35+.4*X)+pn*(.25+.25*X);vec3 N3=normalize(N0+vTa*t2.x+vBi*t2.y),R3=reflect(-V,N3);float nv3=max(dot(N3,V),0.),fr3=.04+.96*pow(1.-nv3,5.);
  vec2 r3=pn*.03*(1.+X)+o*.01;vec3 pc3=vec3(texture2D(uArt,hq+r3*1.2).r,texture2D(uArt,hq+r3).g,texture2D(uArt,hq+r3*.8).b);vec3 f3=.5+.5*cos(6.2832*(nv3*2.6+r2*7.+vec3(0.,.33,.67)));
  vec3 bP=pc3*(.95+.25*max(dot(N3,L),0.)),eP=envL(R3)*(.05+.4*fr3)*.7+vec3(1.,.99,.96)*pow(max(dot(R3,L),0.),110.)*1.4+f3*(.05+.18*fr3)+(bP*.6+f3*.22+vec3(.7,.78,.9)*.12*envL(R3))*rim;
  float cv=s0*(1.-hitF),dk=cv*(.25+.75*h0.b);base=mix(base,base*.12+vec3(.012,.013,.02)+art*.04,dk);extra*=1.-dk;pm=mix(pm,.05,dk);gl=mix(gl,.25,dk);
  float rs=floor(texture2D(uCrH,vUv+vec2(-.014,.02)*(1.+X)*.6).r*25.5+.5)/24.;base*=1.-.45*step(.01,rs)*step(rs,lt)*(1.-hitF)*(1.-s0);
  base=mix(base,bP,hitF);extra=mix(extra,eP,hitF);pm=mix(pm,.25+rim*.35,hitF);gl=mix(gl,.85,hitF);N=normalize(mix(N,N3,hitF));
#endif
 }
 pm+=frame(p/scl())*1.3*uFrame;
 vec3 R=reflect(-V,N);float ndv=max(dot(N,V),0.),F=.04+.96*pow(1.-ndv,5.);
 float ph=dot(R.xy,vec2(2.4,1.5))*1.6+p.y*.5+phOff;vec3 pc=pearlCol(ph,spread);
 float band=pow(.5+.5*sin(ph*1.3),2.);
 vec3 col=base*(.6+.4*max(dot(N,L),0.));
 col+=pc*pm*uPearl*(.2+.8*band)*.6;
 col+=(envL(R)*(.16+.5*F)+pow(max(dot(R,L),0.),90.)*1.6)*gl*mix(vec3(1.),pc,.4);
 col+=extra;
 col*=.8+.2*smoothstep(0.,-.04,d);col+=pc*smoothstep(-.02,0.,d)*.18*uPearl*rimK;
 col=hueRot(col,uHue);gl_FragColor=vec4(col,1.);}`,y=`uniform sampler2D uPop;uniform float uPopOn,uCardAsp;
void main(){vec2 p=(vUv-.5)*uSize;float d=sdRB(p,uSize*.5,uRad);if(d>0.)discard;
 vec3 V=vView(),N=normalize(vN);vec2 cs=uSize-vec2(.1);float dc=sdRB(p,cs*.5,uRad*.75);
 vec2 cuv=p/cs+.5;cuv.x=(cuv.x-.5)*(cs.x/cs.y)/uCardAsp+.5;vec3 card=texture2D(uCard,cuv).rgb;
 float pa=texture2D(uPop,cuv).a,ps=texture2D(uPop,cuv+vec2(-.014,.02)).a;card*=1.-uPopOn*max(pa*.72,ps*.5);
 vec3 col=mix(card,uBase*.3,smoothstep(-.004,.004,dc));
 vec3 R=reflect(-V,N);float F=.04+.96*pow(1.-max(dot(N,V),0.),5.);vec3 pc=pearlCol(dot(R.xy,vec2(2.4,1.5))*1.6,1.);
 col*=.85+.15*max(dot(N,L),0.);
 col+=envL(R)*(.07+.4*F)*mix(vec3(1.),pc,.25)+pow(max(dot(R,L),0.),90.)*1.2;
 col+=pc*smoothstep(-.03,0.,d)*.4*uPearl;gl_FragColor=vec4(col,1.);}`,b=`
void main(){vec3 V=vView(),N=normalize(vN);float ndv=abs(dot(N,V));
 vec3 R=reflect(-V,N);vec3 pc=pearlCol(dot(R.xy,vec2(2.4,1.5))*1.6,1.);
 vec3 col=mix(uBase*.25,pc,clamp(pow(1.-ndv,1.6)*.6*uPearl+.1,0.,1.));
 col+=pow(max(dot(R,L),0.),40.)*.8;gl_FragColor=vec4(col,1.);}`,x=e=>e.includes(`clipW();`)?e:e.replace(`void main(){`,`void main(){clipW();`),S=`
#ifdef SLEEVE_MODE
#define uMode SLEEVE_MODE
#endif
`;function C(e,t){let n=Math.round(Number(t)||0);return e.defines?.SLEEVE_MODE===n||!e.fragmentShader.includes(`
#ifdef SLEEVE_MODE
#define uMode SLEEVE_MODE
#endif
`)?!1:(e.defines={...e.defines,SLEEVE_MODE:n},e.needsUpdate=!0,!0)}var w=_+S+x(v),T=_+x(y),E=_+x(b),D=`uniform float uCardR;
void plastic(out float b,out float k,out vec3 add){vec2 p=(vUv-.5)*uSize;float d=sdRB(p,uSize*.5,uRad);if(d>0.)discard;
 vec3 V=vView(),N=normalize(vN);vec2 cs=uSize-vec2(.1);float dc=sdRB(p,cs*.5,uCardR);
 b=smoothstep(-.004,.004,dc);
 vec3 R=reflect(-V,N);float F=.04+.96*pow(1.-max(dot(N,V),0.),5.);vec3 pc=pearlCol(dot(R.xy,vec2(2.4,1.5))*1.6,1.);
 k=.85+.15*max(dot(N,L),0.);
 add=envL(R)*(.07+.4*F)*mix(vec3(1.),pc,.25)+pow(max(dot(R,L),0.),90.)*1.2;
 add+=pc*smoothstep(-.03,0.,d)*.4*uPearl;}
`,O=`${_}${D}void main(){clipW();float b,k;vec3 add;plastic(b,k,add);gl_FragColor=vec4(vec3((1.-b)*k),1.);}`,k=`${_}${D}void main(){clipW();float b,k;vec3 add;plastic(b,k,add);gl_FragColor=vec4(uBase*.3*b*k+add,0.);}`,A=`${_}${D}void main(){clipW();float b,k;vec3 add;plastic(b,k,add);gl_FragColor=vec4(add,0.);}`;export{E as a,A as c,C as d,_ as i,O as l,v as n,T as o,w as r,k as s,S as t,g as u};