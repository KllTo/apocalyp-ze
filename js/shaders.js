// GLSL for Apocalyp-ze! Shared chunks first, then one entry per program.
const GLSL={};
GLSL.head=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler3D;precision highp sampler2DShadow;
`;
GLSL.quadVS=GLSL.head+`out vec2 uv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
// ---- procedural, tileable materials -------------------------------------------------
GLSL.skyVS=GLSL.head+`out vec2 uv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);uv=p*.5+.5;gl_Position=vec4(p,1.,1.);}`;
GLSL.texFS=GLSL.head+`in vec2 uv;layout(location=0)out vec4 oA;layout(location=1)out vec4 oN;uniform int L;uniform float px;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030)+.017);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13+p.y);}
vec2 h2(vec2 p){return vec2(h1(p),h1(p+71.7));}
float vn(vec2 p,float per,float s){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);vec2 a=mod(i,per),b=mod(i+1.,per);return mix(mix(h1(a+s),h1(vec2(b.x,a.y)+s),f.x),mix(h1(vec2(a.x,b.y)+s),h1(b+s),f.x),f.y);}
float fb(vec2 u,float per,float s,int o){float a=0.,k=.5,n=0.;for(int i=0;i<o;i++){a+=vn(u*per,per,s+float(i)*13.7)*k;n+=k;per*=2.;k*=.52;}return a/n;}
vec3 vor(vec2 u,float per,float s){vec2 p=u*per,i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 c=mod(i+g,per);vec2 o=h2(c+s);float d=length(g+o-f);if(d<a){b=a;a=d;id=h1(c+s+5.);}else if(d<b)b=d;}return vec3(a,b-a,id);}
float crk(vec2 u,float per,float s){vec2 w=vec2(fb(u,per*2.,s+3.,3),fb(u,per*2.,s+9.,3))-.5;return vor(u+w*.12,per,s).y;}
float ln(float d,float w){return 1.-smoothstep(0.,w,abs(d));}
void mt(vec2 u,out vec3 c,out float r,out float h,out float m){m=0.;h=.5;r=.8;c=vec3(.5);
 float g=fb(u,4.,1.,5),g2=fb(u,16.,2.,4),fine=fb(u,96.,3.,2);
 if(L==0){float k=crk(u,3.,4.),k2=crk(u,9.,14.);float ag=vor(u,64.,6.).x;float pit=smoothstep(.70,.80,fb(u,72.,8.,3));float st=smoothstep(.42,.72,fb(u,3.,11.,6));float ring=ln(fb(u,4.,17.,5)-.5,.006); float ck=ln(k,.0055)*smoothstep(.35,.6,g);float hc=ln(k2,.013)*smoothstep(.55,.75,fb(u,5.,19.,4))*.7;float sp=smoothstep(.640,.675,fb(u,8.,23.,6)*.6+fb(u,42.,24.,4)*.4); c=vec3(.355,.35,.332)*(.60+.52*g+.42*(g2-.5)+.42*(fine-.5));c=mix(c,vec3(.165,.15,.13),st*.62);c*=1.-.28*ring;c=mix(c,mix(vec3(.27,.255,.23),vec3(.46,.44,.41),smoothstep(.34,.12,ag))*(.7+.5*g2),sp*.6); c*=1.-.78*ck;c*=1.-.5*hc;c*=1.-.32*pit;h=.62+.16*(g2-.5)+.14*(fine-.5)-.36*ck-.18*hc-.26*pit-sp*(.14+.3*ag);r=.58+.3*g2-.24*st+.12*sp;}
 else if(L==1){vec2 q=u*2.;vec2 e=abs(fract(q)-.5);float s=max(ln(.5-e.x,.010),ln(.5-e.y,.010));float sh=max(ln(.478-e.x,.012),ln(.478-e.y,.012));float bd=length(e-.43);float bolt=1.-smoothstep(.012,.018,bd);float dr=smoothstep(.42,.85,fb(u*vec2(1.,.25),16.,5.,5))*smoothstep(0.,1.,g+.15);float cn=fb(u,7.,21.,6)*.6+fb(u,30.,22.,4)*.4;cn=cn*.8+fb(u,80.,20.,3)*.2;float ch=smoothstep(.585,.645,cn);float ed=smoothstep(.535,.585,cn)*(1.-ch);float sc=ln(fb(u*vec2(1.,5.),6.,25.,3)-.5,.006)*step(.55,g); c=vec3(.42,.42,.4)*(.72+.45*g+.2*(fine-.5));c=mix(c,vec3(.2,.165,.12),dr*.62);c=mix(c,mix(vec3(.060,.046,.038),vec3(.165,.098,.060),fine),ch);c=mix(c,vec3(.20,.145,.10),ed*.45);c*=1.+.22*ed;c=mix(c,vec3(.6),sc*.5);c*=1.-.72*s;c*=1.-.3*ln(bd-.026,.008);h=.6-.42*s+.10*sh+.22*bolt-.16*ch+.05*ed+.06*(g2-.5);r=.46+.34*g2+.22*ch-.15*sc;m=.25*sc;}
 else if(L==2){vec2 q=u*8.,f=abs(fract(q)-.5),id=mod(floor(q),8.);float gd=max(f.x,f.y);float gr=smoothstep(.474,.490,gd);float bev=smoothstep(.43,.476,gd);float t=h1(id+3.);float br=step(.92,h1(id+17.));float k=ln(crk(u,5.,31.),.016)*step(.7,h1(id+41.));float chp=smoothstep(.60,.66,fb(u,14.,35.,5)+.22*bev)*step(.45,h1(id+9.)); c=vec3(.56,.58,.555)*(.78+.3*t+.12*(fine-.5));float dirt=smoothstep(.40,.78,fb(u,4.,33.,6));c=mix(c,vec3(.27,.24,.175),dirt*.62);c=mix(c,vec3(.19,.18,.16)*(.55+g2),gr*.92);c=mix(c,vec3(.33,.31,.28)*(.6+.8*g2),max(br,chp)*(1.-gr));c*=1.-.7*k;c*=1.-.18*bev;h=.78-.55*gr-.12*bev*bev-.34*max(br,chp)-.28*k+.05*(t-.5)+.03*(fine-.5)*max(br,chp);r=mix(.12+.38*dirt+.12*t,.85,max(gr,max(br,chp)));}
 else if(L==3){vec2 q=u*10.;vec2 id=floor(q);vec2 f=fract(q)-.5;float o=mod(id.x+id.y,2.);vec2 w=o>.5?f:f.yx;w=vec2(w.x+w.y,w.x-w.y)*.707;float dd=length(vec2(max(abs(w.x)-.32,0.),w.y*2.6))-.13;float dm=1.-smoothstep(-.02,.045,dd);float ru=smoothstep(.48,.80,fb(u,5.,44.,6)*.6+fb(u,24.,45.,4)*.4+.10*(1.-dm)-.05);float sc=ln(fb(u*vec2(6.,1.),5.,47.,3)-.5,.008)+ln(fb(u*vec2(1.,6.),5.,48.,3)-.5,.007); c=vec3(.30)*(.66+.5*g+.3*(fine-.5));c=mix(c,vec3(.150,.110,.080)*(.6+.8*g2),ru*.80);c*=1.+.5*dm*(1.-ru);c+=.12*sc*(1.-ru);c*=1.-.35*ln(dd,.05);h=.36+.46*dm+.06*(g2-.5)+.08*ru*(fine-.5);r=mix(.30+.24*g2-.10*dm-.08*sc,.88,ru);m=.88*(1.-ru);}
 else if(L==4){float cn=fb(u,6.,51.,6)*.46+fb(u,22.,52.,5)*.34+fb(u,70.,53.,3)*.20;float ch=smoothstep(.600,.650,cn);float ed=smoothstep(.545,.600,cn)*(1.-ch);float ws=smoothstep(.46,.74,fb(u*vec2(1.,.16),26.,50.,5))*smoothstep(.35,.62,g);float bub=smoothstep(.66,.74,fb(u,30.,56.,3))*smoothstep(.5,.62,cn);float gm=smoothstep(.42,.85,fb(u*vec2(1.,.3),12.,55.,5));float sc=ln(fb(u*vec2(1.,4.),5.,57.,3)-.5,.006)+ln(fb(u*vec2(5.,1.),5.,58.,3)-.49,.005); c=vec3(.46)*(.78+.3*g+.16*(fine-.5));c=mix(c,vec3(.2,.18,.15),gm*.5);c=mix(c,vec3(.17,.125,.085),ws*.55);c=mix(c,mix(vec3(.060,.045,.036),vec3(.175,.100,.058),fb(u,40.,59.,3)),ch);c=mix(c,vec3(.19,.130,.088),ed*.42);c+=.13*sc*(1.-ch);h=.64-.34*ch+.14*ed+.10*bub+.035*(fine-.5)+.12*ch*(g2-.5);r=mix(.36+.24*g2-.1*sc,.9,ch);m=.12+.3*sc*(1.-ch);}
 else if(L==5){float a=fb(u,5.,61.,6),b=fb(u,18.,62.,5);float fl=smoothstep(.6,.66,fb(u,9.,64.,6));float run=smoothstep(.5,.8,fb(u*vec2(3.,.4),10.,68.,4));c=mix(vec3(.10,.058,.04),vec3(.34,.175,.095),smoothstep(.3,.7,a));c=mix(c,vec3(.48,.29,.15),smoothstep(.56,.74,b)*.55);c=mix(c,vec3(.24,.235,.23),smoothstep(.62,.68,fb(u,4.,66.,5))*.6);c=mix(c,vec3(.07,.045,.035),fl*.6);c*=1.-.3*run;h=.5+.38*(b-.5)-.2*fl+.26*(fine-.5);r=.72+.25*b;m=.25;}
 else if(L==6){float x=fract(u.x*8.);float s=smoothstep(.06,.2,x)-smoothstep(.5,.64,x);float cn=fb(u,5.,71.,6)*.55+fb(u*vec2(1.,.5),26.,72.,4)*.45;float ch=smoothstep(.60,.645,cn);float ed=smoothstep(.575,.60,cn)*(1.-ch);float gm=smoothstep(.3,.8,fb(u*vec2(2.,.25),14.,75.,6));float dn=fb(u,3.,77.,3);vec2 bq=vec2(fract(u.x*4.)-.5,fract(u.y*2.)-.5);float bl=1.-smoothstep(.0,.012,length(bq*vec2(.25,.5))-.010); c=vec3(.44)*(.70+.42*g+.14*(fine-.5));c*=.70+.38*s;c=mix(c,vec3(.2,.155,.11),gm*.6);c=mix(c,mix(vec3(.13,.065,.035),vec3(.18,.105,.062),g2),ch);c=mix(c,vec3(.20,.14,.095),ed*.4);c*=1.-.35*bl;h=.20+.6*s-.05*ch+.07*(dn-.5)+.12*bl;r=mix(.40+.3*g2,.92,ch);m=.22;}
 else if(L==7){vec3 v=vor(u,150.,81.);float bg=smoothstep(.5,.3,v.x);c=mix(vec3(.13,.13,.136),vec3(.31,.305,.30),v.z*v.z*v.z)*(.52+.72*g)*(.8+.4*g2);c=mix(c,vec3(.085,.085,.09),smoothstep(.48,.70,fb(u,3.,84.,5))*.65);float k=ln(crk(u,2.5,85.),.011);float k2=ln(crk(u,8.,86.),.03)*smoothstep(.5,.7,fb(u,4.,87.,4));c*=1.-.7*k;c*=1.-.45*k2;h=.42+.26*bg-.32*k-.16*k2+.3*(g-.5);r=.66+.26*v.z;}
 else if(L==8){c=vec3(.72,.76,.82)*(.8+.25*g);h=.5+.4*(g2-.5)+.2*(fine-.5);r=.75;}
 else if(L==9){vec2 wb=vec2(fb(u,12.,97.,3),fb(u,12.,98.,3))-.5;vec2 q=(u+wb*.006)*vec2(8.,16.);float row=mod(floor(q.y),2.);q.x+=row*.5;vec2 id=mod(floor(q),vec2(8.,16.));vec2 f=abs(fract(q)-.5);float dg=max((f.x-.5)*2.+1.,f.y*2.);float chp=.16*(fb(u,34.,99.,4)-.5);float mo=max(smoothstep(.448,.476,f.x+chp*.25),smoothstep(.39,.455,f.y+chp*.5));float t=h1(id+91.);float brk=step(.9,h1(id+53.)); c=mix(vec3(.19,.072,.05),vec3(.40,.185,.115),t)*(.56+.62*g2+.35*(fine-.5));c=mix(c,vec3(.10,.07,.06),brk*.6);c=mix(c,vec3(.29,.27,.235)*(.55+.7*g2),mo);float so=smoothstep(.45,.8,fb(u*vec2(1.,.4),6.,95.,6));c=mix(c,vec3(.055,.05,.045),so*.72);float ef=smoothstep(.60,.72,fb(u,5.,96.,5));c=mix(c,vec3(.55,.53,.48),ef*.22);h=.74-.52*mo+(.34*(g2-.5)+.2*(fine-.5))*(1.-mo)+.14*(t-.5)-.22*brk*(1.-mo);r=.80+.14*g2-.12*so;}
 else if(L==10){float pl=floor(u.x*5.);float f=abs(fract(u.x*5.)-.5);float gp=smoothstep(.462,.488,f);float t=h1(vec2(pl,9.));float kn=vor(u*vec2(1.,1.)+t,5.,107.).x;float gn=fb(vec2(u.x*4.,u.y*.25+t),24.,101.,5);float gr2=fb(vec2(u.x*8.,u.y*.25+t),40.,102.,3);float rg=fb(vec2(u.x*6.,u.y*.5),12.,103.,4);float knt=smoothstep(.10,.03,kn);float spl=ln(gn-.5,.02)*smoothstep(.45,.65,rg); c=mix(vec3(.15,.085,.045),vec3(.45,.30,.17),gn)*(.62+.45*t)*(.68+.5*rg)*(.86+.28*gr2);c=mix(c,vec3(.08,.045,.025),knt*.8);c*=1.-.82*gp;c*=1.-.5*spl;h=.64-.55*gp+.32*(gn-.5)+.16*(gr2-.5)-.18*spl;r=.70+.2*gn;}
 else if(L==11){c=vec3(.2)*(.8+.4*g);h=.5+.12*(fine-.5);r=.62+.2*g2;}
 else if(L==12){vec3 v=vor(u,60.,121.),v2=vor(u,20.,122.);float cv=fb(u,4.,126.,5);float ve=ln(crk(u,4.,123.),.040)*smoothstep(.28,.55,g);float ve2=ln(crk(u,11.,124.),.045)*smoothstep(.42,.66,cv);float wr=fb(u*vec2(1.,3.),14.,125.,5);float bl=smoothstep(.46,.72,fb(u,5.,127.,5));float sn=fb(u,9.,129.,6);float sore=smoothstep(.645,.70,sn),edge=smoothstep(.585,.645,sn)-sore;float gr=smoothstep(.5,.8,fb(u,7.,128.,5)); c=vec3(.5)*(.50+.86*g)*(.84+.30*v.x)*(.80+.40*wr);c=mix(c,vec3(.41,.235,.26),bl*.62);c=mix(c,vec3(.20,.235,.30),ve*.62);c=mix(c,vec3(.36,.15,.165),ve2*.55);c=mix(c,vec3(.27,.055,.045),sore*.9);c=mix(c,vec3(.52,.42,.25),edge*.6);c=mix(c,vec3(.19,.165,.12),gr*.38); h=.5+.36*(wr-.5)-.20*(1.-smoothstep(0.,.32,v.x))+.22*ve+.12*ve2-.30*sore+.12*edge+.14*(v2.x-.5);r=.40+.28*wr-.22*sore+.1*gr;}
 else if(L==13){vec2 q=u*72.;float wx=abs(sin(q.x*3.1416)),wy=abs(sin(q.y*3.1416));float w=mod(floor(q.x)+floor(q.y),2.)<.5?wx:wy;float fo=fb(u,5.,131.,5);float sn=smoothstep(.48,.78,fb(u,6.,133.,6));float fr=smoothstep(.66,.74,fb(u,18.,135.,4));float cr=ln(fb(u*vec2(1.,2.),5.,136.,3)-.5,.03); c=vec3(.5)*(.50+.62*fo+.30*w)*(.9+.2*(fine-.5));c=mix(c,vec3(.205,.165,.115),sn*.72);c=mix(c,vec3(.1,.085,.07),fr*.6);c*=1.-.22*cr;h=.42+.18*w*(1.-fr)+.46*(fo-.5)-.12*cr-.16*fr;r=.84+.1*w;}
 else if(L==14){vec3 v=vor(u+.05*vec2(g2,g),12.,141.);float fi=fb(u*vec2(6.,1.),8.,143.,5);float sr=.5+.5*sin(fi*46.);float fat=smoothstep(.60,.70,fb(u,7.,145.,5));float clot=smoothstep(.48,.70,fb(u,4.,147.,5));float vs=ln(crk(u,7.,148.),.05); c=mix(vec3(.25,.042,.036),vec3(.60,.20,.165),fi*.7+.3*sr)*(.55+.60*v.x);c=mix(c,vec3(.70,.52,.29),fat*.55);c=mix(c,vec3(.135,.016,.016),clot*.75);c=mix(c,vec3(.33,.03,.05),vs*.5);h=.36+.36*v.x+.32*(fi-.5)+.12*sr+.16*fat-.12*clot+.12*vs;r=.13+.22*g2+.18*fat;}
 else if(L==15){float s=fb(u*vec2(1.,12.),24.,151.,4);float sc=ln(fb(u*vec2(1.,3.),5.,153.,4)-.5,.006)+ln(fb(u*vec2(3.,1.),5.,157.,4)-.47,.005)+.6*ln(fb(u*vec2(7.,1.),7.,158.,3)-.5,.008);float wr=smoothstep(.52,.75,fb(u,6.,159.,6));float sm=smoothstep(.45,.7,fb(u,3.,160.,4));c=vec3(.5)*(.76+.30*g+.18*(s-.5));c+=.26*sc;c=mix(c,vec3(.26,.2,.155),wr*.42);h=.5+.05*(s-.5)-.13*sc+.07*(fine-.5)-.06*wr;r=.26+.18*s+.26*wr+.14*sm;m=1.;}
 else if(L==16){vec3 v=vor(u,40.,161.);float a=fb(u,24.,162.,4),b=fb(u,64.,163.,2);float sc=ln(fb(u*vec2(1.,6.),4.,164.,3)-.5,.010)+ln(fb(u*vec2(6.,1.),4.,165.,3)-.5,.009);c=vec3(.5)*(.62+.42*a+.34*b)*(1.-.22*smoothstep(.3,.0,v.x));c+=.10*sc;h=.5+.5*(a-.5)+.35*(b-.5)-.22*smoothstep(.32,.0,v.x)-.12*sc;r=.5+.5*(a-.5)-.12*sc;}
 else{vec3 v=vor(u+.06*vec2(g2,g),9.,171.),w=vor(u,26.,172.);float t=fb(u,5.,173.,6);c=vec3(t);h=.5+.4*(t-.5)+.25*(.5-v.x)+.12*(.5-w.x);r=v.x;m=w.x;}
}
void main(){vec3 c,c2;float r,h,m,r2,hx,hy,m2;mt(uv,c,r,h,m);float e=1./px;mt(uv+vec2(e,0.),c2,r2,hx,m2);mt(uv+vec2(0.,e),c2,r2,hy,m2);
 float st[18]=float[18](4.5,5.,6.,5.,4.6,5.,10.,6.,4.,7.5,6.,2.,5.4,4.2,7.,3.4,4.,6.);float s=st[L]*px/512.;vec3 n=normalize(vec3((h-hx)*s,(h-hy)*s,1.));oA=vec4(clamp(c,0.,1.),clamp(r,.04,1.));oN=vec4(n.xy*.5+.5,m,clamp(h,0.,1.));}`;
// ---- lighting library ---------------------------------------------------------------
GLSL.light=`
uniform vec3 uEye;uniform vec4 uLP[8];uniform vec4 uLC[8];uniform int uLN;uniform vec4 uFP[4];uniform vec4 uFD[4];uniform vec4 uFC[4];uniform int uFN;uniform sampler2DArray tEnv;uniform vec4 uFog;uniform vec2 uFog2;uniform vec3 uRmin[7];uniform vec3 uRmax[7];uniform float uEnvOn,uTime;uniform sampler2DShadow tFS;uniform mat4 uFS;uniform float uFSOn;
vec2 octa(vec3 d){d/=abs(d.x)+abs(d.y)+abs(d.z);vec2 o=d.y>=0.?d.xz:(1.-abs(d.zx))*vec2(d.x>=0.?1.:-1.,d.z>=0.?1.:-1.);return o*.5+.5;}
vec3 env(vec3 P,vec3 R,int rm,float ro){vec3 a=uRmin[rm],b=uRmax[rm];vec3 c=vec3((a.x+b.x)*.5,1.9,(a.z+b.z)*.5);if(rm<6){vec3 t=max((a-P)/R,(b-P)/R);float d=max(0.,min(t.x,min(t.y,t.z)));R=P+R*d-c;}return min(textureLod(tEnv,vec3(octa(normalize(R)),float(rm)),ro*5.5).rgb,vec3(6.));}
float ggx(float nh,float a){float d=nh*nh*(a*a-1.)+1.;return a*a/(3.1416*d*d+1e-4);}
vec3 spc(vec3 N,vec3 V,vec3 Lg,vec3 f0,float ro,float nl){vec3 H=normalize(V+Lg);float nh=max(dot(N,H),0.),vh=max(dot(V,H),0.),nv=max(dot(N,V),.05);float a=max(ro*ro,.012);float k=(ro+1.);k=k*k*.125;float vis=.25/((nl*(1.-k)+k)*(nv*(1.-k)+k));vec3 F=f0+(1.-f0)*pow(1.-vh,5.);return F*min(ggx(nh,a)*vis,40.);}
float fsh(vec3 P,vec3 N){if(uFSOn<.5)return 1.;vec4 s=uFS*vec4(P+N*.025,1.);if(s.w<=.1)return 1.;vec3 q=s.xyz/s.w*.5+.5;if(q.x<=0.||q.y<=0.||q.x>=1.||q.y>=1.||q.z>=1.)return 1.;
#ifdef FSH_SMOOTH
 // skin and cloth move, so nothing averages a dithered edge over time: use a wide fixed kernel instead
 q.z-=.00016;float k=0.;for(int i=0;i<6;i++){float a=float(i)*2.4,r=sqrt(float(i)+.4)*1.05/1024.;k+=textureLod(tFS,vec3(q.xy+vec2(cos(a),sin(a))*r,q.z),0.);}return k/6.;}
#else
 float an=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283;vec2 r=vec2(cos(an),sin(an))*(1.6/1024.);q.z-=.00012;return(textureLod(tFS,vec3(q.xy+r,q.z),0.)+textureLod(tFS,vec3(q.xy-r,q.z),0.)+textureLod(tFS,vec3(q.xy+vec2(-r.y,r.x)*.55,q.z),0.)+textureLod(tFS,vec3(q.xy+vec2(r.y,-r.x)*.55,q.z),0.))*.25;}
#endif

float coneF(int i,vec3 q,float d,float d2){float c=dot(-q,uFD[i].xyz);if(c<uFD[i].w)return 0.;float s=(c-uFD[i].w)/(1.-uFD[i].w);s=smoothstep(0.,.55,s)*(.55+.75*smoothstep(.45,1.,s));return s*(.35+.65*smoothstep(.4,5.,d))/(1.+d2*.022)*(1.-d2/1600.);}
// wr: how far each colour wraps past the terminator (skin lets red through). Bodies add the wet film in the same loop
#ifdef FSH_SMOOTH
vec3 cN=vec3(0.,1.,0.);float cK=0.;
#define WET(q,l) if(cK>0.){float cn=max(dot(cN,q),0.);o+=l*cn*min(spc(cN,V,q,vec3(.045),.12,cn),vec3(6.))*cK;}
#else
#define WET(q,l)
#endif
vec3 dyn(vec3 P,vec3 N,vec3 V,vec3 alb,vec3 f0,float ro,vec3 wr){vec3 o=vec3(0.);for(int i=0;i<uLN;i++){vec3 q=uLP[i].xyz-P;float d2=dot(q,q),r=uLP[i].w;if(d2>r*r)continue;float d=sqrt(d2);q/=d;float n0=dot(N,q);vec3 nl=max((n0+wr)/(1.+wr),0.);float f=1.-d2/(r*r);vec3 lc=uLC[i].rgb*(f*f/(1.+d2*.55));o+=lc*(nl*alb+max(n0,0.)*spc(N,V,q,f0,ro,max(n0,0.)));WET(q,lc)}
 for(int i=0;i<uFN;i++){vec3 q=uFP[i].xyz-P;float d2=dot(q,q);if(d2>1600.)continue;float d=sqrt(d2);q/=d;float s=coneF(i,q,d,d2);if(s<=0.)continue;if(i==0)s*=fsh(P,N);float n0=dot(N,q);vec3 nl=max((n0+wr)/(1.+wr),0.);vec3 lc=uFC[i].rgb*s;o+=lc*(nl*alb+max(n0,0.)*spc(N,V,q,f0,ro,max(n0,0.)));WET(q,lc)}return o;}
vec3 fogit(vec3 c,vec3 P){vec3 d=P-uEye;float l=length(d);float h=max(0.,1.-max(P.y,0.)*uFog2.y);float f=1.-exp(-l*uFog.w*(.45+.9*h));return mix(c,uFog.rgb*(.7+.6*h),clamp(f,0.,.92));}
`;
// ---- static world -------------------------------------------------------------------
GLSL.worldVS=GLSL.head+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in float aM;layout(location=3)in vec2 aL;layout(location=4)in vec2 aU;layout(location=5)in vec4 aT;layout(location=6)in vec4 aV;
uniform mat4 uVP;uniform vec3 uRmin[7];uniform vec3 uRmax[7];out vec3 vP,vN;flat out int vM,vR;out vec2 vL,vU;out vec4 vT,vV;
invariant gl_Position;void main(){vP=aP;vN=aN;vM=int(aM+.5);vL=aL;vU=aU;vT=aT;vT.rgb*=vM==11?10.:2.;vV=aV;vec3 q=aP+aN*.35;int r=0;float b=1e9;for(int i=0;i<7;i++){vec3 d=max(max(uRmin[i]-q,q-uRmax[i]),0.);float l=dot(d,d);if(l<b){b=l;r=i;}}vR=r;gl_Position=uVP*vec4(aP,1.);if(vM==21)gl_Position.z-=.00035*gl_Position.w;}`;
GLSL.worldFS=GLSL.head+GLSL.light+`in vec3 vP,vN;flat in int vM,vR;in vec2 vL,vU;in vec4 vT,vV;layout(location=0)out vec4 o;layout(location=1)out vec4 oG;uniform sampler2DArray tA,tN;uniform sampler2D tLM,tLD,tSign;uniform float uPom,uDet,uMB;uniform sampler2DShadow tSh;uniform mat4 uSh;uniform float uShOn,uWet,uHi;
const float SC[23]=float[23](.25,.333,.5,1.,.5,.5,.5,.25,.3,.5,.75,.5,1.,1.,1.,1.,1.,1.,1.,1.,1.,1.,1.);
const float PD[23]=float[23](.020,.016,.014,.016,.012,.02,.05,.026,.02,.040,.022,.0,.0,.0,.0,.0,.0,.0,.0,.0,.0,.0,.0);
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 k=vec2(0.,1.);
#define HH(q) fract(sin(dot(q,vec2(41.3,289.1)))*4375.5)
return mix(mix(HH(i),HH(i+k.yx),f.x),mix(HH(i+k.xy),HH(i+k.yy),f.x),f.y);}
void main(){vec3 N=normalize(vN),V=normalize(uEye-vP);if(vM==22){vec3 c=vT.rgb*(vT.a*5.2+.03);o=vec4(fogit(c,vP),1.);oG=vec4(octa(N),.5,1.);return;}
 vec3 e;float k;vec3 D;if(vV.a>.5){vec3 t=texture(tLM,vL).rgb;e=t*t*t*8.;e*=clamp(pow(dot(e,vec3(.5,.7,.3))+.004,.42),.18,1.35);D=texture(tLD,vL).rgb*2.-1.;k=length(D);D/=max(k,1e-3);}else{vec3 t=vV.rgb;e=t*t*t*8.;e*=clamp(pow(dot(e,vec3(.5,.7,.3))+.004,.42),.18,1.35);D=normalize(N+vec3(.12,.35,.1));k=.45;}
 vec3 alb;float ro,mt=0.;vec3 n=N;float al=1.,em=0.;
 if(vM>=20){vec4 s=texture(tSign,vU);alb=s.rgb*s.rgb*vT.rgb;ro=.55;al=s.a;em=vT.a;if(vM==21){if(al<.03)discard;float rd=step(.12,s.r-s.g);alb*=mix(.9,.38,rd);ro=mix(.8,.20,rd);}}
 else{vec3 an=abs(N);vec2 u;vec3 T,B;if(an.y>an.x&&an.y>an.z){u=vP.xz;T=vec3(1,0,0);B=vec3(0,0,1);}else if(an.x>an.z){u=vP.zy;T=vec3(0,0,1);B=vec3(0,1,0);}else{u=vP.xy;T=vec3(1,0,0);B=vec3(0,1,0);}vec2 wu=u;u*=SC[vM];float dist=length(uEye-vP),lay=float(vM);vec2 ux=dFdx(u)*uMB,uy=dFdy(u)*uMB;
  if(uPom>0.&&dist<11.&&PD[vM]>0.){vec3 vt=vec3(dot(V,T),dot(V,B),max(dot(V,N),.22));float k=smoothstep(11.,6.,dist);int ns=int(mix(18.,7.,vt.z)*uPom);vec2 st=-vt.xy/vt.z*PD[vM]*SC[vM]*k/float(ns);float hh=1.,ls=1./float(ns),ph=1.,t=textureGrad(tN,vec3(u,lay),ux,uy).a;vec2 pu=u;for(int i=0;i<20;i++){if(i>=ns||t>=hh)break;pu=u;ph=hh-t;u+=st;hh-=ls;t=textureGrad(tN,vec3(u,lay),ux,uy).a;}float af=max(t-hh,0.),w=ph/(ph+af+1e-4);u=mix(pu,u,w);}
  vec4 a=textureGrad(tA,vec3(u,lay),ux,uy),m=textureGrad(tN,vec3(u,lay),ux,uy);alb=a.rgb*a.rgb*1.55*vT.rgb;ro=a.a;mt=m.b;vec2 nx=(m.rg*2.-1.);alb*=mix(.72,1.12,smoothstep(.18,.62,m.a));if(uDet>0.&&dist<9.){float k=smoothstep(9.,2.5,dist);const mat2 R2=mat2(.8,-.6,.6,.8);float s2=vM==2||vM==9||vM==3||vM==6?3.7:4.6,l2=vM==2||vM==9||vM==3||vM==6||vM==11?0.:lay;vec2 v=R2*u*s2+.37;vec4 a2=textureGrad(tA,vec3(v,l2),R2*ux*s2,R2*uy*s2),m2=textureGrad(tN,vec3(v,l2),R2*ux*s2,R2*uy*s2);float lm=dot(a2.rgb,vec3(.33));float am=vM==2?.35:.75;alb*=1.+clamp((lm*lm-.27)*2.6,-.62,.55)*k*am;ro=clamp(ro+(a2.a-.7)*.35*k,.04,1.);nx+=(m2.rg*2.-1.)*mat2(.8,.6,-.6,.8)*k*am*.8;}
  if(uDet>0.&&vM!=8){float df=smoothstep(7.5,1.2,dist)*uDet;if(df>0.){vec2 du=wu*2.3;vec4 d=texture(tN,vec3(du,16.)),da=texture(tA,vec3(du,16.));nx+=(d.rg*2.-1.)*.62*df;alb*=mix(1.,da.r*da.r*4.2,df*.55);ro=clamp(ro+(da.a-.5)*.45*df,.05,1.);}}
  float mac=vnoise(vP.xz*.31+vP.y*.37)*.6+vnoise(vP.xy*.9+vP.zz*.7)*.4;alb*=.72+.56*mac;ro=clamp(ro+(mac-.5)*.22,.05,1.);
  if(an.y>.9&&N.y>0.&&uWet>0.){float w=vnoise(vP.xz*.42)*.62+vnoise(vP.xz*1.7+7.)*.38;float lim=vR==6?.38:vR==1?.6:.585;float p=smoothstep(lim,lim+.12,w-(m.a-.5)*.16);p*=vR==6?1.:.85;alb*=1.-.55*p;ro=mix(ro,.045,p);nx*=1.-.94*p;if(vR==6&&p>.3){vec2 rp=vP.xz*2.6;vec2 ci=floor(rp);float t0=fract(sin(dot(ci,vec2(12.9,78.2)))*437.5);float t=fract(uTime*1.3+t0);vec2 cc=fract(rp)-.5-(vec2(fract(t0*17.),fract(t0*31.))-.5)*.5;float rr=length(cc);float w2=sin((rr-t*.45)*60.)*smoothstep(.09,.0,abs(rr-t*.45))*(1.-t);nx+=normalize(cc+1e-4)*w2*.16*p;}}
  n=normalize(T*nx.x+B*nx.y+N*sqrt(max(.05,1.-dot(nx,nx))));}
 float sh=1.;if(uShOn>0.){vec4 s=uSh*vec4(vP+N*.04,1.);vec3 q=s.xyz*.5+.5;if(q.x>.01&&q.y>.01&&q.x<.99&&q.y<.99&&q.z<1.){float t=1./1024.;sh=(texture(tSh,vec3(q.xy+vec2(-t,-t*.4),q.z))+texture(tSh,vec3(q.xy+vec2(t*.4,-t),q.z))+texture(tSh,vec3(q.xy+vec2(t,t*.4),q.z))+texture(tSh,vec3(q.xy+vec2(-t*.4,t),q.z)))*.25;vec2 ed=smoothstep(vec2(.5),vec2(.4),abs(q.xy-.5));sh=mix(1.,sh,ed.x*ed.y*.72*clamp(N.y*1.5+.35,0.,1.));}}
 float rw=0.;vec3 f0=mix(vec3(.04),alb,mt);vec3 df=alb*(1.-mt);float nd=max(dot(n,D),0.),gd=max(dot(N,D),.12);vec3 E=e*mix(1.,min(nd/gd,2.2),k*.85)*sh;
 vec3 c=df*E;{float nl=nd;vec3 H=normalize(V+D);float a=max(ro*ro,.02);float nv=max(dot(n,V),.05);vec3 F=f0+(1.-f0)*pow(1.-max(dot(V,H),0.),5.);c+=F*min(ggx(max(dot(n,H),0.),a)*.25/(mix(nv,1.,.5)),14.)*e*k*nl*sh*.55;}
 if(uEnvOn>0.){vec3 R=reflect(-V,n);float nv=max(dot(n,V),0.);vec3 F=f0+(max(vec3(1.-ro),f0)-f0)*pow(1.-nv,5.);float oc=clamp(dot(e,vec3(.33))*3.+.12,0.,1.);c+=env(vP,R,vR,ro)*F*oc*mix(1.,sh,.6);rw=dot(F,vec3(.3333))*oc;}
 c+=dyn(vP,n,V,df,f0,ro,vec3(0.));if(em>0.)c+=alb*em*4.2;o=vec4(fogit(c,vP),1.);oG=vec4(octa(n),min(ro,.97),1.-clamp(rw,0.,1.));if(vM==21)o=vec4(o.rgb*al,al);}`;
// ---- skinned instances ---------------------------------------------------------------
GLSL.modelVS=GLSL.head+`layout(location=0)in vec4 aP;layout(location=1)in vec4 aN;layout(location=2)in vec4 aC;layout(location=3)in vec4 aMt;layout(location=4)in vec4 aB;layout(location=5)in vec4 aW;layout(location=6)in float aI;
uniform mat4 uVP;uniform sampler2D tB;uniform vec4 uQ;uniform float uDepthOnly;out vec3 vP,vN,vBP,vBN;out vec4 vC,vMt;flat out vec4 vA,vF,vG,vH;flat out int vWb;out float vE,vGore;
vec4 tx(int i){return texelFetch(tB,ivec2(i&255,i>>8),0);}
void main(){int b=int(aI+.5);vA=tx(b);vF=tx(b+1);vG=tx(b+2);vH=tx(b+3);b+=4;vWb=b+int(vH.z+.5)*3;vec4 p=vec4(uQ.xyz+aP.xyz*uQ.w*65535.,1.);vec3 n=normalize(aN.xyz);vec3 P=vec3(0.),N=vec3(0.);float g=0.;
 for(int k=0;k<4;k++){float w=aW[k];if(w<=0.)continue;int i=b+int(aB[k]+.5)*3;vec4 r0=tx(i),r1=tx(i+1),r2=tx(i+2);P+=w*vec3(dot(r0,p),dot(r1,p),dot(r2,p));vec3 q=vec3(dot(r0.xyz,n),dot(r1.xyz,n),dot(r2.xyz,n));N+=w*q;if(dot(r0.xyz,r0.xyz)<1e-5)g+=w;}
 int wc=int(vH.x+.5);if(wc>0&&uDepthOnly<.5){vec3 nn=normalize(N+1e-6);for(int k=0;k<wc;k++){vec4 w=tx(vWb+k);float q=length(p.xyz-w.xyz);if(q<w.w)P-=nn*smoothstep(w.w,w.w*.2,q)*w.w*.62;}}
 vP=P;vN=N;vBP=p.xyz;vBN=n;vC=aC;vMt=aMt;vE=(aN.w<0.?aN.w*127.+256.:aN.w*127.)/255.;vGore=g;gl_Position=uVP*vec4(P,1.);}`;
GLSL.modelDecl=`in vec3 vP,vN,vBP,vBN;in vec4 vC,vMt;flat in vec4 vA,vF,vG,vH;flat in int vWb;in float vE,vGore;layout(location=0)out vec4 o;layout(location=1)out vec4 oG;uniform sampler2D tB;uniform sampler2DArray tA,tN;uniform sampler3D tP0,tP1;uniform vec3 uPo,uPs,uPn;uniform float uVM,uExpo,uDet,uStat,uMB;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`;
GLSL.modelPre=`void main(){if(!(dot(vN,vN)>1e-6))discard;vec3 N=normalize(vN),V=normalize(uEye-vP);if(dot(N,V)<-.35)N=-N;vec3 Ng=N;float room=vA.x,cloak=vG.z,burn=vG.x,frz=vG.y,flash=vA.w,dist=length(uEye-vP);
 float fr=pow(1.-max(dot(N,V),0.),2.);if(cloak>0.){float a=mix(1.,.07+.5*fr,cloak);if(ign(gl_FragCoord.xy)>a)discard;}
 vec3 bp=vBP*vF.w,bn=vBN;vec3 an=abs(bn);an=an*an*an;an/=an.x+an.y+an.z;
`;
// one lighting model for everything that moves: undead skin, cloth, wet meat, metal
GLSL.modelLit=` if(wd>0.){float dp=smoothstep(.0,.65,wd);alb=mix(tex*.95,tex*vec3(.34,.20,.20),dp);float rb=abs(fract(vBP.y*13.+gn*.7)-.5);bone=smoothstep(.34,.42,wd)*smoothstep(.16,.10,rb)*step(-.12,gn);alb=mix(alb,vec3(.50,.42,.29)*(.55+.7*m.a),bone);ro=mix(.13+.2*a.a,.4,bone);ao*=1.-.62*dp;float rim=smoothstep(.0,.06,wd)*smoothstep(.17,.07,wd);alb=mix(alb,vec3(.30,.09,.075),rim*.5);wn*=1.6;}
 // blood film: painted by hits, thickest around wounds, runs downwards
 float bf=vH.y;if(bf>0.||wc>0){float run=uDet>0.?texture(tA,vec3(bp.x*2.2+bp.z*1.4,bp.y*.42,17.)).r:.5+ns;float f=max(bf*1.25,smoothstep(-.85,-.02,wd)*1.0);float t=smoothstep(1.02-f,1.16-f,.34+gn*.9+(gz.a-.5)*.75+(run-.5)*1.5+.2);if(wd>0.)t*=.4;float th=t*(.35+1.5*clamp(.5+gn*1.4+(gz.a-.5),0.,1.));bool bile=mod(vH.w,2.)>.5;alb=alb*exp(-th*(bile?vec3(1.2,1.0,4.5):vec3(1.75,5.6,6.2)))+(bile?vec3(.036,.038,.005):vec3(.0075,.0006,.0005))*th;ro=mix(ro,.07+.09*a.a,t);ao=mix(ao,max(ao,.75),t*.5);mt*=1.-t;wn*=1.-.55*t;coat=max(coat,t*min(1.,th));}
 {float l=length(wn);if(l>0.)N=normalize(N+wn*nk);}
 if(frz>0.){float fz=frz*(.55+.6*m.a);alb=mix(alb,vec3(.42,.6,.78),clamp(fz,0.,.85));ro=mix(ro,.16,frz);}
 if(burn>0.){alb*=1.-.72*burn;ro=mix(ro,.75,burn*.6);}
 vec3 pc=(vP+Ng*.25-uPo)/uPs;pc=(pc+.5)/uPn;vec3 f=texture(tP0,pc).rgb;f=f*f*f*16.;f*=clamp(pow(dot(f,vec3(.33,.45,.2))+.004,.36),.30,1.3);vec3 D=texture(tP1,pc).rgb*2.-1.;float k=length(D);vec3 Dn=D/max(k,1e-3);
 // skin scatters: red uses a softer normal and wraps past the terminator
 bool skin=L==12||L==14;vec3 nd=skin?mix(vec3(dot(Ng,D)),vec3(dot(N,D)),vec3(.45,.95,1.)):vec3(dot(N,D));vec3 E=f*max(.24+.52*nd,.045)*ao;vec3 f0=mix(vec3(skin?.035:.045),alb,mt),df0=alb*(1.-mt);vec3 c=df0*E;
 if(skin){c+=vec3(.20,.035,.018)*alb*f*.55*pow(clamp(1.-abs(dot(N,Dn)),0.,1.),2.)*k;}
 {float nl=max(dot(N,Dn),0.);vec3 H=normalize(V+Dn);float nh=max(dot(N,H),0.),aa=max(ro*ro,.03);vec3 F=f0+(1.-f0)*pow(1.-max(dot(V,H),0.),5.);float g=min(ggx(nh,aa)*.3,9.);if(skin)g=g*.55+min(ggx(nh,max(aa*.28,.02))*.12,5.);c+=F*g*f*k*nl*ao*.6;}
 {vec3 R=reflect(-V,N);float nv=max(dot(N,V),0.);vec3 F=f0+(max(vec3(1.-ro),f0)-f0)*pow(1.-nv,5.);float so=clamp(pow(nv+ao,2.)-1.+ao,0.,1.);c+=env(vP,R,int(room+.5),ro)*F*mix(ao,so,.5)*(L==15?1.15:.75);if(coat>.02){float fc=(.035+.965*pow(1.-nv,5.))*coat;c+=env(vP,R,int(room+.5),.09)*fc*clamp(dot(f,vec3(.5)),.12,1.1)*mix(ao,1.,.4)*1.35;
#ifdef FSH_SMOOTH
 if(coat>.25&&dist<7.){cN=normalize(mix(N,Ng,.35));cK=coat*.8;}
#endif
}}
 c+=f*fr*(.006+alb*.05)*ao;c+=dyn(vP,N,V,df0,f0,ro,skin?vec3(.42,.14,.09):vec3(.05))*(.3+.7*ao);
 float em=vE*vF.a==0.?0.:vE;vec3 ec=vA.z>0.?vec3(1.,.09,.04)*vA.z:emc;c+=ec*em*(2.3*abs(vG.w))*(wd>0.?0.:1.);
 if(burn>0.){float t=texture(tA,vec3(bp.xy*2.3+vec2(uTime*.05,-uTime*.32),12.)).g;c+=vec3(1.,.26,.04)*burn*smoothstep(.45,.62,t)*1.6;}
 if(cloak>0.)c=mix(c,c*.3+vec3(.12,.4,.55)*fr*1.6,cloak);
 c+=vec3(1.,.32,.22)*flash*(.02+.22*fr);if(vA.y>0.)c+=vec3(1.,.2,.12)*vA.y*(fr*1.4+.05);
 o=vec4(uVM>0.?c:fogit(c,vP),1.);oG=vec4(octa(N),uStat>0.?min(ro,.97):1.,1.);}`;
GLSL.modelFS=GLSL.head+GLSL.light+GLSL.modelDecl+GLSL.modelPre+` vec4 gz=vec4(.5);float gn=0.;if(uDet>0.){gz=texture(tN,vec3(bp.xy*1.35+bp.z*1.1,17.));gn=texture(tA,vec3(bp.yz*2.1+bp.x*1.6,17.)).r-.5;}float ns=texture(tA,vec3(bp.xy*1.7+bp.z*1.3,13.)).g-.36;
 // shot wounds: craters in bind space, torn rim, wet interior
 float wd=-9.;int wc=int(vH.x+.5);for(int i=0;i<wc;i++){vec4 w=texelFetch(tB,ivec2((vWb+i)&255,(vWb+i)>>8),0);float q=length(vBP-w.xyz)/w.w;q+=gn*.9+(gz.a-.5)*.5;wd=max(wd,1.-q);}
 vec4 mw=vMt;mw.z=max(mw.z,smoothstep(.05,.3,vGore));mw+=vec4(0.,ns*.9,ns*1.5,0.)*step(.02,mw);if(wd>0.)mw=vec4(0.,0.,1.,0.);int L=12;float b=mw.x;if(mw.y>b){L=13;b=mw.y;}if(mw.z>b){L=14;b=mw.z;}if(mw.w>b)L=15;
 float sc=L==12?2.6:L==13?3.2:L==14?3.6:uStat>0.?1.15:4.5;vec3 q=bp*sc;vec3 dx=dFdx(q)*uMB,dy=dFdy(q)*uMB;vec4 a=vec4(0.),m=vec4(0.);float w=0.;vec3 tn=vec3(0.);float df=uDet>0.?smoothstep(4.5,1.1,dist)*uDet:0.;
 for(int i=0;i<3;i++){float k=an[i];if(k<.22)continue;vec2 u=i==0?q.zy:i==1?q.xz:q.xy,ux=i==0?dx.zy:i==1?dx.xz:dx.xy,uy=i==0?dy.zy:i==1?dy.xz:dy.xy;vec4 s=textureGrad(tA,vec3(u,float(L)),ux,uy),t=textureGrad(tN,vec3(u,float(L)),ux,uy);vec2 z=t.rg*2.-1.;if(df>0.&&k>.4){float ds=L==12?4.3:L==15?5.:3.1,dl=L==12?12.:16.;vec4 d=textureGrad(tN,vec3(u*ds+.37,dl),ux*ds,uy*ds);z+=(d.rg*2.-1.)*df*(L==15?.35:.75);s.rgb*=1.+(d.a-.5)*df*(L==15?.35:.7);}a+=s*k;m+=t*k;z*=k;tn+=i==0?vec3(0.,z.y,z.x):i==1?vec3(z.x,0.,z.y):vec3(z.x,z.y,0.);w+=k;}
 a/=w;m/=w;tn/=w;
 // detail normal: bring bind-space offset to world through the surface frame
 vec3 px=dFdx(vP),py=dFdy(vP),bx=dFdx(vBP),by=dFdy(vBP);float d11=dot(bx,bx),d12=dot(bx,by),d22=dot(by,by),r1=dot(tn,bx),r2=dot(tn,by),dt=d11*d22-d12*d12;vec3 wn=vec3(0.);if(dt>1e-18){float s=(r1*d22-r2*d12)/dt,t=(r2*d11-r1*d12)/dt;wn=px*s+py*t;float l=length(wn);if(l>3.)wn=vec3(0.);}
 vec3 tex=a.rgb*a.rgb;if(L==13&&max(uStat,uVM)>0.){tex=mix(tex,vec3(.25),.74);a.a=mix(a.a,.54,.7);m.a=mix(m.a,.5,.7);tn*=.45;} // polymer and wood, not cloth
 vec3 base=vC.rgb*vC.rgb;if(vGore>.02)base=mix(base,vec3(.2,.012,.01),smoothstep(.02,.35,vGore));vec3 alb=base*tex*4.*vF.rgb;float ro=a.a,mt=L==15?.7:0.;float ao=vC.a*(L==15?1.:(.42+1.05*m.a));ao=min(ao,1.);
 if(L==14){float l=dot(base,vec3(.4,.3,.3));alb=mix(tex*.95*(.40+1.5*l),alb*.40,.3);alb*=mix(.30,1.12,smoothstep(.22,.68,gz.a+gn*.35));ro*=.75;}
 if(L==12)alb=mix(alb,alb*alb*1.5,.25);
 if(L==15){float wr=smoothstep(.55,.2,m.a);ro=clamp(ro*(vC.a*.5+.6),.12,1.);alb=min(alb*1.25,vec3(.95));mt=mix(.7,.4,wr);}
 float nk=L==15?.6:L==12?1.05:1.2;vec3 emc=vC.rgb*vC.rgb;
 float bone=0.,coat=0.;
`+GLSL.modelLit;
// characters: baked colour, normal and roughness maps plus tiling pores and weave up close
GLSL.bodyVS=GLSL.head+`layout(location=0)in vec4 aP;layout(location=1)in vec2 aN;layout(location=2)in vec2 aX;layout(location=3)in vec4 aMt;layout(location=4)in vec4 aB;layout(location=5)in vec4 aW;layout(location=6)in float aI;layout(location=7)in vec2 aU;
uniform mat4 uVP;uniform sampler2D tB;uniform vec4 uQ;uniform float uDepthOnly;uniform vec3 uJ[20];uniform vec4 uHd;uniform vec2 uHs;out vec3 vP,vN,vBP,vBN;out vec2 vU;out vec4 vC,vMt;flat out vec4 vA,vF,vG,vH;flat out int vWb;out float vE,vGore;
vec4 tx(int i){return texelFetch(tB,ivec2(i&255,i>>8),0);}
void main(){int b=int(aI+.5);vA=tx(b);vF=tx(b+1);vG=tx(b+2);vH=tx(b+3);b+=4;vWb=b+int(vH.z+.5)*3;vec4 p=vec4(uQ.xyz+aP.xyz*uQ.w*65535.,1.);vec3 n=vec3(aN,1.-abs(aN.x)-abs(aN.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);n=normalize(n);vU=aU;
 // fingers bend as a chain of arcs beyond the knuckles, each a little out of step
 int hb=int(aB.x+.5);if((hb==8||hb==11)&&aW.x>.5&&vH.w>1.5){float sd=hb==8?1.:-1.,hs=hb==8?uHs.x:uHs.y,q=floor(vH.w*.5),cu=hb==8?mod(q,16.):floor(q/16.);if(hs>0.&&cu>.5){vec3 d=vec3(.65983*sd,-.74981,.04999),m=vec3(-.75075*sd,-.66066,0.),w=vec3(uHd.x*sd,uHd.yz),o=(p.xyz-w)/hs;float a=dot(o,d),L=a-.084;if(L>0.){float b2=dot(o,m),k=(cu-8.)/7.*13.5*(1.+.30*sin(o.z*88.+vA.x+cu*.6)),ex=max(L-.115,0.);L-=ex;if(abs(k)>.05){float f=k*L,sf=sin(f),cf=cos(f),na=.084+sf/k-b2*sf+ex*cf,nb=(1.-cf)/k+b2*cf+ex*sf;p.xyz+=hs*(d*(na-a)+m*(nb-b2));float nd=dot(n,d),nm=dot(n,m);n+=d*(nd*cf-nm*sf-nd)+m*(nd*sf+nm*cf-nm);}}}}
vec3 P=vec3(0.),N=vec3(0.),X=vec3(0.),Y=vec3(0.),Z=vec3(0.),C=vec3(0.);float g=0.;vec4 c=vec4(uJ[int(max(aB.x,aW.y>.02?aB.y:0.)+.5)],1.);
 for(int k=0;k<4;k++){float w=aW[k];if(w<=0.)continue;int i=b+int(aB[k]+.5)*3;vec4 r0=tx(i),r1=tx(i+1),r2=tx(i+2);P+=w*vec3(dot(r0,p),dot(r1,p),dot(r2,p));vec3 q=vec3(dot(r0.xyz,n),dot(r1.xyz,n),dot(r2.xyz,n));N+=w*q;X+=w*r0.xyz;Y+=w*r1.xyz;Z+=w*r2.xyz;C+=w*vec3(dot(r0,c),dot(r1,c),dot(r2,c));if(dot(r0.xyz,r0.xyz)<1e-5)g+=w;}
 // joints keep their volume: blend the rotation, not the positions, around the joint itself
 if(aW.x<.995&&g<=0.){bool ok=true;for(int k=0;k<3;k++){vec3 cx=cross(Y,Z);float dt=dot(X,cx);if(dt<.04){ok=false;break;}vec3 cy=cross(Z,X),cz=cross(X,Y);X=.5*(X+cx/dt);Y=.5*(Y+cy/dt);Z=.5*(Z+cz/dt);}if(ok){vec3 q=p.xyz-c.xyz;P=C+vec3(dot(X,q),dot(Y,q),dot(Z,q));N=vec3(dot(X,n),dot(Y,n),dot(Z,n));}}
 int wc=int(vH.x+.5);if(wc>0&&uDepthOnly<.5){vec3 nn=normalize(N+1e-6);for(int k=0;k<wc;k++){vec4 w=tx(vWb+k);float q=length(p.xyz-w.xyz);if(q<w.w)P-=nn*smoothstep(w.w,w.w*.2,q)*w.w*.62;}}
 vP=P;vN=N;vBP=p.xyz;vBN=n;vC=vec4(1.,1.,1.,aX.x);vMt=aMt;vE=aX.y;vGore=g;gl_Position=uVP*vec4(P,1.);}`;
GLSL.bodyFS=GLSL.head+'\n#define FSH_SMOOTH\n'+GLSL.light+`in vec2 vU;uniform sampler2D tC,tM;`+GLSL.modelDecl+GLSL.modelPre+` int ax=an.x>an.y?(an.x>an.z?0:2):(an.y>an.z?1:2);vec3 qx=dFdx(bp)*uMB,qy=dFdy(bp)*uMB;vec2 d0=ax==0?bp.zy:ax==1?bp.xz:bp.xy,dx=ax==0?qx.zy:ax==1?qx.xz:qx.xy,dy=ax==0?qy.zy:ax==1?qy.xz:qy.xy;
 vec4 gz=vec4(.5);float gn=0.,ns=0.,wd=-9.;int wc=int(vH.x+.5);if(wc>0||vH.y>0.||vGore>.01||frz>0.){gz=textureGrad(tN,vec3(d0*1.35,17.),dx*1.35,dy*1.35);gn=textureGrad(tA,vec3(d0*2.1+.3,17.),dx*2.1,dy*2.1).r-.5;ns=gz.a-.5;}
 for(int i=0;i<wc;i++){vec4 w=texelFetch(tB,ivec2((vWb+i)&255,(vWb+i)>>8),0);float q=length(vBP-w.xyz)/w.w;q+=gn*.9+(gz.a-.5)*.5;wd=max(wd,1.-q);}
 vec4 mw=vMt;mw.z=max(mw.z,smoothstep(.05,.3,vGore));if(wd>0.)mw=vec4(0.,0.,1.,0.);int L=12;float b=mw.x;if(mw.y>b){L=13;b=mw.y;}if(mw.z>b){L=14;b=mw.z;}if(mw.w>b)L=15;
 vec4 c0=texture(tC,vU);vec3 n0=texture(tM,vU).rgb;vec3 alb=c0.rgb*c0.rgb*vF.rgb*.50,emc=c0.rgb*c0.rgb;emc/=max(emc.r,max(emc.g,emc.b))+.02;{float rd=smoothstep(.70,.93,1.-max(alb.g,alb.b)/max(alb.r,1e-3));alb*=1.-.52*rd;}float ro=n0.b,ao=vC.a,mt=0.,bone=0.,coat=0.;vec2 nm=n0.rg*2.-1.0039;
 vec3 px=dFdx(vP),py=dFdy(vP),wn=vec3(0.);{vec2 ux=dFdx(vU),uy=dFdy(vU);vec3 r1=cross(py,Ng),r2=cross(Ng,px);float sg=dot(px,r1)<0.?-1.:1.;vec3 gu=(r1*ux.x+r2*uy.x)*sg,gv=(r1*ux.y+r2*uy.y)*sg;gu-=Ng*dot(gu,Ng);if(dot(gu,gu)>1e-18){vec3 T=normalize(gu),B=cross(Ng,T);if(dot(B,gv)<0.)B=-B;wn=(T*nm.x+B*nm.y)/sqrt(max(.06,1.-dot(nm,nm)));}}
 float df=uDet>0.?smoothstep(4.2,1.0,dist):0.;if(df>0.){float k=L==12?10.5:L==13?9.:L==14?6.:8.,ly=L==12?16.:float(L);vec4 d=textureGrad(tN,vec3(d0*k,ly),dx*k,dy*k);vec2 z=(d.rg*2.-1.)*df*(L==15?.22:L==13?.55:.62);float hv=1.+(d.a-.5)*df*(L==15?.2:L==13?.62:.5);alb*=hv;ro=clamp(ro+(.5-d.a)*df*.25,.06,1.);
  vec3 tn=ax==0?vec3(0.,z.y,z.x):ax==1?vec3(z.x,0.,z.y):vec3(z.x,z.y,0.);vec3 bx=dFdx(vBP),by=dFdy(vBP);float d11=dot(bx,bx),d12=dot(bx,by),d22=dot(by,by),r1=dot(tn,bx),r2=dot(tn,by),dt=d11*d22-d12*d12;if(dt>1e-18){float s=(r1*d22-r2*d12)/dt,t=(r2*d11-r1*d12)/dt;vec3 e=px*s+py*t;float l=length(e);if(l<3.)wn+=e;}}
 {float rd=smoothstep(.72,.93,1.-max(alb.g,alb.b)/max(alb.r,1e-3))*step(alb.r,.10);ro=mix(ro,.10+ro*.28,rd*.85);coat=rd*.8;}
 if(L==12)alb*=.86;vec4 a=vec4(alb,ro),m=vec4(0.,0.,0.,.5+(gz.a-.5)*.6);vec3 tex=vec3(.25,.05,.04);
 if(wd>0.||vGore>.02){tex=textureGrad(tA,vec3(d0*3.6,14.),dx*3.6,dy*3.6).rgb;tex*=tex;float gk=max(step(0.,wd),smoothstep(.02,.35,vGore));alb=mix(alb,tex*.62*mix(.4,1.12,smoothstep(.22,.68,gz.a+gn*.35)),gk);ro=mix(ro,.2,gk);ao=mix(ao,max(ao,.7),gk);}
 if(L==15){float pl=smoothstep(.72,.42,ro);mt=.62*pl;alb=mix(alb,min(alb*1.7,vec3(.9)),pl);}
 float nk=1.;
`+GLSL.modelLit;
GLSL.depthFS=GLSL.head+`in vec3 vN;flat in vec4 vG;void main(){if(vG.z>.5||!(dot(vN,vN)>1e-6))discard;}`;
GLSL.wdepthVS=GLSL.head+`layout(location=0)in vec3 aP;uniform mat4 uVP;invariant gl_Position;void main(){gl_Position=uVP*vec4(aP,1.);}`;
GLSL.wdepthFS=GLSL.head+`void main(){}`;
// ---- sprites: particles, decals, beams, glows ----------------------------------------
GLSL.spriteVS=GLSL.head+`layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;layout(location=3)in vec4 a3;uniform mat4 uVP;uniform vec3 uRt,uUp,uEye;out vec2 vU;out vec4 vC;flat out vec4 vX;out vec3 vP;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float t=a3.x;vec2 sz=a0.w*vec2(1.,1.);vec3 P=a0.xyz;vec3 ax=a1.xyz;float mode=a3.w;
 if(mode<.5){float c=cos(a1.w),s=sin(a1.w);vec2 r=vec2(q.x*c-q.y*s,q.x*s+q.y*c)*a0.w;P+=uRt*r.x+uUp*r.y;}
 else if(mode<1.5){vec3 d=normalize(ax);vec3 v=normalize(uEye-P);vec3 sd=normalize(cross(d,v));P+=ax*(q.y*.5);P+=sd*q.x*a0.w*clamp(length(uEye-P)*.55,.04,1.);}
 else{vec3 n=normalize(ax);vec3 u=normalize(abs(n.y)<.9?cross(vec3(0,1,0),n):cross(vec3(1,0,0),n));vec3 v=cross(n,u);float c=cos(a1.w),s=sin(a1.w);vec2 r=vec2(q.x*c-q.y*s,q.x*s+q.y*c)*a0.w;P+=u*r.x+v*r.y+n*.012;}
 vU=(vec2(mod(t,4.),floor(t/4.))+.5+q*vec2(.495,-.495))/4.;vC=a2;vX=a3;vP=P;gl_Position=uVP*vec4(P,1.);if(mode>1.5)gl_Position.z-=.0006*gl_Position.w;}`;
GLSL.spriteFS=GLSL.head+`in vec2 vU;in vec4 vC;flat in vec4 vX;in vec3 vP;out vec4 o;uniform sampler2D tS,tD;uniform vec2 uRes;uniform vec2 uNF;uniform vec4 uFog;uniform vec3 uEye;uniform sampler3D tP0;uniform vec3 uPo,uPs,uPn;uniform float uSoft;
float lz(float d){return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}
void main(){vec4 t=texture(tS,vU);float a=t.a*vC.a;if(a<.004)discard;vec3 c=t.rgb*vC.rgb;if(vX.z>0.){vec3 f=texture(tP0,((vP-uPo)/uPs+.5)/uPn).rgb;f=f*f*f*16.;c*=mix(vec3(1.),f*(vX.w>1.5?.13:.28)+.015,vX.z);if(vX.w>.5&&vX.w<1.5){vec2 q=fract(vU*4.)*2.-1.;float nz=sqrt(max(0.,1.-dot(q,q)));vec3 n=vec3(q,nz);float hl=pow(max(dot(n,vec3(-.40,.55,.733)),0.),42.)+.4*pow(max(dot(n,vec3(.62,-.25,.74)),0.),18.);c=c*(.6+1.5*(1.-nz))+f*hl*.16;a*=mix(.50,.93,nz);}}
 if(uSoft>0.&&vX.w<1.5){float d=lz(texture(tD,gl_FragCoord.xy/uRes).r)-lz(gl_FragCoord.z);a*=clamp(d*3.,0.,1.);}
 float l=length(vP-uEye);float fg=exp(-l*uFog.w*.8);if(vX.y>0.)a*=fg;else c=mix(uFog.rgb,c,fg);o=vec4(c*a,a*(1.-vX.y));}`;
// ---- projected decals: a box per splat, shaped by the depth behind it -----------------
GLSL.recon=`uniform highp sampler2D tD;uniform mat4 uIV;uniform vec2 uIn;
vec3 wpos(vec2 u,float d){float z=d<.04?0.:(d-.04)/.96;vec4 q=uIV*vec4(vec3(u,z)*2.-1.,1.);return q.xyz/q.w;}
`;
GLSL.decalVS=GLSL.head+`layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;layout(location=3)in vec4 a3;uniform mat4 uVP;uniform float uTime;flat out vec4 d0,d1,d2,d3;
void main(){int b=1<<gl_VertexID;vec3 q=vec3((0x287a&b)!=0,(0x02af&b)!=0,(0x31e3&b)!=0)*2.-1.;vec3 U=a1.xyz,N=a2.xyz,W=cross(N,U);vec3 P=a0.xyz+U*q.x*a0.w+W*q.y*a1.w+N*q.z*a2.w;d0=a0;d1=a1;d2=a2;d3=a3;gl_Position=(a3.z<=0.||a3.y>uTime)?vec4(2.,2.,2.,1.):uVP*vec4(P,1.);}`;
GLSL.decalHead=`flat in vec4 d0,d1,d2,d3;uniform sampler2D tBl;
float hgt(vec2 l,float tile){vec2 u=(vec2(mod(tile,4.),floor(tile*.25))+.5+vec2(l.x,-l.y)*.488)*.25;return texture(tBl,u).r;}
float vh(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(vh(i),vh(i+vec2(1.,0.)),f.x),mix(vh(i+vec2(0.,1.)),vh(i+1.),f.x),f.y);}
// thickness of the splat at this pixel, 0 when outside. nr: local coords
float splat(vec3 P,out vec2 l,out float wet){vec3 r=P-d0.xyz;vec3 U=d1.xyz,N=d2.xyz,W=cross(N,U);l=vec2(dot(r,U)/d0.w,dot(r,W)/d1.w);float z=dot(r,N)/d2.w;wet=0.;if(max(abs(l.x),abs(l.y))>1.||abs(z)>1.)return 0.;
 vec3 g=cross(dFdx(P),dFdy(P));float gl=length(g);if(gl>0.&&abs(dot(g,N))<gl*.30)return 0.;float kd=floor(d3.w+.01),age=uTime-d3.y;float t;
 // up close the stain is bigger than its texture: fray the outline by a few millimetres and pull the edge back to a crisp bead
 if(kd<2.){vec2 wl=l*vec2(d0.w,d1.w),fw=fwidth(l);float mg=clamp(1.25-max(fw.x,fw.y)*250.,0.,1.);vec2 q=wl*46.+d0.xz*7.;vec2 wv=(vec2(vn2(q),vn2(q+17.3))-.5)*.016+(vec2(vn2(q*3.1),vn2(q*3.1+5.7))-.5)*.006;t=hgt(l+wv*mg/vec2(d0.w,d1.w),d3.x);float sh=smoothstep(.17,.44,t)*(.36+.64*t)*(.78+.34*vn2(wl*31.+3.));t=mix(t,sh,mg*.92);}else t=hgt(l,d3.x);
 if(kd<2.){float sp=fract(d3.w)*10.;if(d3.x>7.5&&d3.x<9.5)t*=smoothstep(0.,.16,min(age*.42,1.)*1.2-(l.x*.5+.5));else{float gr=sp>0.?clamp(age/sp,0.,1.):clamp(age*9.,0.,1.);t=max(t-(1.-gr)*.8,0.)*mix(.7,1.,gr);}wet=exp(-age*.022);}
 return t*(1.-smoothstep(.55,1.,abs(z)))*d3.z;}
`;
GLSL.decalFS=GLSL.head+GLSL.light+GLSL.recon+GLSL.decalHead+`layout(location=0)out vec4 o;layout(location=1)out vec4 oG;uniform sampler3D tP0,tP1;uniform vec3 uPo,uPs,uPn;uniform float uLit;
void main(){vec2 uv=gl_FragCoord.xy/uIn;float d=texelFetch(tD,ivec2(gl_FragCoord.xy),0).r;if(d<.04||d>=1.)discard;vec3 P=wpos(uv,d);vec2 l;float wet;float t=splat(P,l,wet);if(t<.03)discard;float kd=floor(d3.w+.01);oG=vec4(0.);
 if(kd>=2.){float m;if(kd<3.)m=clamp(t*1.25,0.,.96);else{float r=length(l);m=max(smoothstep(.30,.17,r+(t-.5)*.1)*.95,smoothstep(.62,.36,r)*t*.35);}o=vec4(0.,0.,0.,m);return;}
 vec3 U=d1.xyz,N=d2.xyz,W=cross(N,U);float a=smoothstep(.02,.16,t)*mix(.42,.965,smoothstep(.06,.62,t));float dist=length(uEye-P);vec3 V=(uEye-P)/dist;bool near=uLit>0.&&dist<15.;vec3 n=N;if(near){float e=.02;n=normalize(N-(U*(hgt(l+vec2(e,0.),d3.x)-hgt(l-vec2(e,0.),d3.x))+W*(hgt(l+vec2(0.,e),d3.x)-hgt(l-vec2(0.,e),d3.x)))*1.25);}
 vec3 alb=kd<.5?mix(vec3(.036,.0026,.0021),vec3(.015,.0008,.0007),smoothstep(.08,.55,t)):mix(vec3(.20,.21,.02),vec3(.09,.10,.012),smoothstep(.08,.55,t));alb*=mix(vec3(.50,.62,.62),vec3(1.),wet);float ro=mix(.62,mix(.32,.13,smoothstep(.1,.5,t)),wet);
 vec3 pc=((P+N*.25-uPo)/uPs+.5)/uPn;vec3 f=texture(tP0,pc).rgb;f=f*f*f*16.;f*=clamp(pow(dot(f,vec3(.33,.45,.2))+.004,.36),.30,1.3);vec3 D=texture(tP1,pc).rgb*2.-1.;float k=length(D);D/=max(k,1e-3);vec3 c=alb*f*max(.30+.55*dot(n,D)*k,.08)*1.25;
 if(near){c+=spc(n,V,D,vec3(.04),ro,max(dot(n,D),.05))*f*k*max(dot(n,D),0.)*.55*wet;float nv=max(dot(n,V),0.);int rm=0;float bd=1e9;for(int i=0;i<7;i++){vec3 q=max(max(uRmin[i]-P,P-uRmax[i]),0.);float m=dot(q,q);if(m<bd){bd=m;rm=i;}}c+=env(P,reflect(-V,n),rm,ro)*(.035+.45*pow(1.-nv,5.))*clamp(dot(f,vec3(.5)),.1,1.)*wet;c+=min(dyn(P,n,V,alb,vec3(.04)*wet,ro,vec3(0.)),vec3(9.));}
 else if(uLit>0.)c+=min(dyn(P,n,V,alb,vec3(0.),1.,vec3(0.)),vec3(6.));
 c=fogit(c,P);o=vec4(c*a,a);oG=vec4(octa(N)*a,ro*a,a);}`;
// ---- blood as a liquid: splats first add up as thickness, then one pass per pixel bends, tints and mirrors the scene behind it
GLSL.filmFS=GLSL.head+GLSL.recon+`uniform float uTime;`+GLSL.decalHead+`out vec4 o;
void main(){vec2 uv=gl_FragCoord.xy/uIn;float d=texelFetch(tD,ivec2(gl_FragCoord.xy),0).r;if(d<.04||d>=1.)discard;vec3 P=wpos(uv,d);vec2 l;float wet;float t=splat(P,l,wet);if(t<.012)discard;float kd=floor(d3.w+.01);
 if(kd>=2.){float m;if(kd<3.)m=clamp(t*1.25,0.,.96);else{float r=length(l);m=max(smoothstep(.30,.17,r+(t-.5)*.1)*.95,smoothstep(.62,.36,r)*t*.35);}o=vec4(0.,0.,0.,m);return;}
 float h=smoothstep(.02,.95,t);h=h*(.55+.45*h);o=vec4(h,h*wet,kd>.5?h:0.,0.);}`;
GLSL.fluidFS=GLSL.head+GLSL.light+GLSL.recon+`layout(location=0)out vec4 o;layout(location=1)out vec4 oG;uniform sampler2D tBu,tSc;uniform vec2 uK;uniform sampler3D tP0,tP1;uniform vec3 uPo,uPs,uPn;
void main(){ivec2 ip=ivec2(gl_FragCoord.xy);vec4 b=texelFetch(tBu,ip,0);if(max(b.r,b.a)<.012)discard;vec2 uv=gl_FragCoord.xy/uIn;float d=texelFetch(tD,ip,0).r;if(d<.04||d>=1.)discard;vec3 P=wpos(uv,d);vec3 dx=dFdx(P),dy=dFdy(P),N=cross(dx,dy);float nl=length(N);vec3 V=uEye-P;float dist=length(V);V/=dist;N=nl>0.?N/nl:V;if(dot(N,V)<0.)N=-N;
 // surface of the liquid from the slope of its thickness
 vec2 px=1./vec2(textureSize(tBu,0));vec2 c0=gl_FragCoord.xy*px;float w=clamp(3.2/dist,.75,2.5);float hx=textureLod(tBu,c0+vec2(px.x*w,0.),0.).r-textureLod(tBu,c0-vec2(px.x*w,0.),0.).r,hy=textureLod(tBu,c0+vec2(0.,px.y*w),0.).r-textureLod(tBu,c0-vec2(0.,px.y*w),0.).r;hx/=2.*w;hy/=2.*w;float a11=dot(dx,dx),a12=dot(dx,dy),a22=dot(dy,dy),dt=a11*a22-a12*a12;vec3 g=vec3(0.);if(dt>1e-20)g=(dx*(a22*hx-a12*hy)+dy*(a11*hy-a12*hx))/dt;float gl=length(g);g*=min(1.,70./max(gl,1e-4));vec3 n=normalize(N-g*.021*smoothstep(26.,5.,dist));
 float h=b.r,wet=clamp(b.g/max(b.r,1e-3),0.,1.),bi=clamp(b.b/max(b.r,1e-3),0.,1.);float th=h*h*.98+h*.26;n=normalize(n+(vec3(sin(P.x*21.+2.*sin(P.z*13.)),0.,sin(P.z*19.+2.*sin(P.x*15.)))*.055+vec3(sin(P.x*61.+P.z*17.),0.,sin(P.z*57.-P.x*23.))*.012)*step(.5,N.y)*smoothstep(.2,.7,h)*wet);
 vec2 off=vec2(dot(n-N,normalize(dx)),dot(n-N,normalize(dy)))*h*wet*26./max(dist,.6);vec3 bg=textureLod(tSc,clamp(c0+off*px,px,uK-px),0.).rgb;
 vec3 T=exp(-th*mix(vec3(1.55,8.6,9.4),vec3(1.9,1.5,7.5),bi));vec3 pc=((P+N*.25-uPo)/uPs+.5)/uPn;vec3 f=texture(tP0,pc).rgb;f=f*f*f*16.;f*=clamp(pow(dot(f,vec3(.33,.45,.2))+.004,.36),.30,1.3);vec3 D=texture(tP1,pc).rgb*2.-1.;float k=length(D);D/=max(k,1e-3);
 float dry=1.-wet;vec3 sc=mix(mix(vec3(.0095,.0004,.00035),vec3(.0105,.0030,.0021),dry),vec3(.13,.135,.014),bi)*(1.-exp(-th*2.6));float ro=mix(.045,.42,dry*dry)+.10*(1.-smoothstep(.0,.30,h))+smoothstep(6.,22.,dist)*.12;
 vec3 c=bg*T+sc*f*max(.30+.55*dot(n,D)*k,.08)*1.25;
 // clear coat: the wet film mirrors the room, sharper where it is deep
 float cv=smoothstep(.03,.22,h),nv=max(dot(n,V),0.),fr=.055+.945*pow(1.-nv,4.6);int rm=0;float bd=1e9;for(int i=0;i<7;i++){vec3 q=max(max(uRmin[i]-P,P-uRmax[i]),0.);float m=dot(q,q);if(m<bd){bd=m;rm=i;}}
 float rk=clamp(fr*(.55+clamp(dot(f,vec3(.5)),.16,1.2))*3.4,0.,1.)*cv*(1.-.75*dry);c+=spc(n,V,D,vec3(.05),max(ro,.10),max(dot(n,D),.05))*f*k*max(dot(n,D),0.)*2.6*cv*(1.-.75*dry)+spc(n,V,D,vec3(.06),.36,max(dot(n,D),.05))*f*k*1.5*cv*(1.-.6*dry)+env(P,reflect(-V,n),rm,ro)*rk;
 c+=min(dyn(P,n,V,sc,vec3(.045)*(1.-.7*dry)*cv,max(ro,.07),vec3(.04,.002,.002)),vec3(12.));
 c*=1.-b.a;o=vec4(c,1.);oG=vec4(octa(n),min(ro+.02,.95),1.-min(rk,.85));}`;
// glass, light cones, sky, rain
GLSL.coneVS=GLSL.head+`layout(location=0)in vec3 aP;uniform mat4 uVP,uM;uniform vec3 uEye;out vec3 vP;out vec2 vK;out vec3 vN;void main(){vec4 p=uM*vec4(aP,1.);vP=p.xyz;vN=mat3(uM)*vec3(aP.x,0.,aP.z);vK=vec2(aP.y,0.);gl_Position=uVP*p;}`;
GLSL.coneFS=GLSL.head+`in vec3 vP;in vec2 vK;in vec3 vN;out vec4 o;uniform vec4 uC;uniform vec3 uEye;uniform float uMode,uTime;void main(){vec3 V=normalize(uEye-vP);float f=abs(dot(normalize(vN),V));if(uMode<.5){float a=pow(f,2.2)*pow(1.-vK.x,1.6)*smoothstep(0.,.06,vK.x);o=vec4(uC.rgb*a*uC.a,0.);}else{float r=pow(1.-f,2.5);float w=.5+.5*sin(vP.y*9.+uTime*1.4+vP.x*4.);o=vec4(uC.rgb*(.11+.05*w+r*.55)*uC.a+vec3(.5)*r*.15,.12+r*.35);}}`;
GLSL.skyFS=GLSL.head+`in vec2 uv;layout(location=0)out vec4 o;layout(location=1)out vec4 oG;uniform mat4 uIV;uniform float uTime;uniform vec4 uFog;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}float fb(vec2 p){float a=0.,k=.5;for(int i=0;i<5;i++){a+=n(p)*k;p=p*2.1+7.;k*=.5;}return a;}
void main(){vec4 q=uIV*vec4(uv*2.-1.,1.,1.);vec3 d=normalize(q.xyz/q.w);float y=max(d.y,0.);vec3 c=mix(vec3(.055,.066,.09),vec3(.008,.011,.022),pow(y,.45));vec3 M=normalize(vec3(.36,.78,.51));float m=dot(d,M);vec2 u=d.xz/(d.y+.12);float cl=fb(u*1.3+uTime*.012);c+=vec3(.9,.95,1.)*smoothstep(.9993,.9996,m)*1.8;c+=vec3(.1,.12,.17)*pow(max(m,0.),40.);c=mix(c,vec3(.05,.058,.078)*(.5+cl)+vec3(.12,.13,.16)*pow(max(m,0.),12.),smoothstep(.35,.75,cl)*smoothstep(0.,.18,d.y));vec2 st=floor(d.xz/(d.y+.3)*160.);c+=step(.9975,h(st))*.35*y*(1.-smoothstep(.35,.6,cl));c=mix(uFog.rgb*.9,c,smoothstep(-.02,.28,d.y));o=vec4(c,1.);oG=vec4(.5,.5,.5,1.);}`;
GLSL.rainVS=GLSL.head+`uniform mat4 uVP;uniform vec3 uEye;uniform float uTime;out float vA;float h(float n){return fract(sin(n)*43758.5453);}
void main(){int i=gl_VertexID/2;float k=float(gl_VertexID&1);float f=float(i);vec3 b=vec3(h(f*1.13)*34.,h(f*2.71)*16.,h(f*3.97)*34.);vec3 v=vec3(-1.1,-17.,.7);b+=v*uTime*(.8+.4*h(f*5.3));vec3 o=uEye-vec3(17.,7.,17.);vec3 p=mod(b-o,vec3(34.,16.,34.))+o;vA=(p.z>14.2&&abs(p.x)<34.&&p.z<32.)?1.:0.;p-=v*.028*k;vA*=.16*(1.-k*.6)*smoothstep(17.,6.,length(p.xz-uEye.xz));gl_Position=uVP*vec4(p,1.);if(vA<=0.)gl_Position=vec4(2.,2.,2.,1.);}`;
GLSL.rainFS=GLSL.head+`in float vA;out vec4 o;void main(){o=vec4(vec3(.55,.65,.8)*vA,0.);}`;
// ---- screen-space lighting -----------------------------------------------------------
GLSL.unoct=`vec3 unoct(vec2 f){f=f*2.-1.;vec3 d=vec3(f.x,1.-abs(f.x)-abs(f.y),f.y);if(d.y<0.){vec2 s=vec2(d.x>=0.?1.:-1.,d.z>=0.?1.:-1.);d.xz=(1.-abs(d.zx))*s;}return normalize(d);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`;
GLSL.aoFS=GLSL.head+GLSL.recon+GLSL.unoct+`in vec2 uv;out vec4 o;uniform sampler2D tG;uniform vec3 uEye;uniform vec2 uK;uniform float uPx,uFr;vec2 pk(float z){z=clamp(z/64.,0.,.9999)*255.;return vec2(floor(z)/255.,fract(z));}
void main(){vec2 u=uv*uK;float d=texture(tD,u).r;if(d<.04||d>=.99999){o=vec4(1.);return;}vec3 P=wpos(uv,d);vec3 N=unoct(texture(tG,u).rg);float z=length(P-uEye);P+=N*(.004+.0012*z);float R=.75,rp=min(uPx*R/z,.22);float ph=ign(gl_FragCoord.xy+uFr*5.588)*6.2832;float s=0.;const int K=11;
 for(int i=0;i<K;i++){float a=(float(i)+.5)/float(K);float r=a*rp;float t=ph+a*6.2832*3.;vec2 q=uv+vec2(cos(t)*uIn.y/uIn.x,sin(t))*r;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)continue;float e=textureLod(tD,q*uK,0.).r;if(e<.04)continue;vec3 v=wpos(q,e)-P;float vv=dot(v,v),vn=dot(v,N)-.012*z*.12;float f=max(R*R-vv,0.);s+=f*f*f*max(vn/(vv+.012),0.);}
 float A=max(0.,1.-s*5.6/(pow(R,6.)*float(K)*.42)*.16);o=vec4(pow(A,1.15),pk(.06*130./(130.-(d-.04)/.96*129.94)),1.);}`;
GLSL.volFS=GLSL.head+GLSL.light+GLSL.recon+`in vec2 uv;out vec4 o;uniform sampler2DArray tN;uniform sampler3D tP0;uniform vec3 uPo,uPs,uPn;uniform vec2 uK;uniform vec4 uVo;uniform float uFr;
void main(){float d=texture(tD,uv*uK).r;vec3 P=wpos(uv,d<.04?.5:d);vec3 D=P-uEye;float L=min(d<.04?.6:length(D),24.);D=normalize(D);const int n=14;float t0=fract(52.9829189*fract(dot(gl_FragCoord.xy+uFr*5.588,vec2(.06711056,.00583715))));vec3 S=vec3(0.);float T=1.;float pt=0.;
 for(int i=0;i<n;i++){float a=(float(i)+t0)/float(n);float t=L*a*(.35+.65*a);float dt=max(t-pt,0.);pt=t;vec3 p=uEye+D*t;vec3 pc=((p-uPo)/uPs+.5)/uPn;vec3 f=textureLod(tP0,pc,0.).rgb;f=f*f*f*16.;float ns=textureLod(tN,vec3(p.xz*.09+vec2(uTime*.012,p.y*.11-uTime*.02),8.),2.).a;float yd=smoothstep(13.6,15.,p.z);float den=mix(uVo.x,uVo.y,yd)*(.25+1.5*ns)*mix(1.25,.55,clamp(p.y*.22,0.,1.));
  vec3 s=f*.16;for(int k=0;k<uLN;k++){vec3 q=uLP[k].xyz-p;float d2=dot(q,q),r=uLP[k].w;if(d2<r*r){float g=1.-d2/(r*r);s+=uLC[k].rgb*g*g/(1.+d2*.55)*.045;}}
  for(int k=0;k<uFN;k++){vec3 q=uFP[k].xyz-p;float d2=dot(q,q);if(d2>900.)continue;float dd=sqrt(d2);q/=dd;float g=coneF(k,q,dd,d2);if(g>0.){if(k==0)g*=fsh(p,vec3(0.));float ct=dot(D,-q);float ph=.30/(1.42-1.2*ct);s+=uFC[k].rgb*g*ph*uVo.z;}}
  S+=T*s*den*dt;T*=exp(-den*dt*.8);}
 o=vec4(min(S,vec3(8.)),T);}`;
GLSL.compFS=GLSL.head+GLSL.light+GLSL.recon+GLSL.unoct+`in vec2 uv;out vec4 o;uniform sampler2D tH,tG,tAO,tVo;uniform mat4 uVP;uniform vec2 uK;uniform vec4 uLo,uLd;uniform float uFr,uAoK,uSsr,uVoK;
float lin(float d){return .06*130./(130.-(d-.04)/.96*129.94);}
// one low-resolution fog sample, weighted by how close its depth is to ours
void vtap(vec2 u,float z,float g,inout vec4 s,inout float w){u=clamp(u,vec2(0.),vec2(1.));float e=textureLod(tD,u*uK,0.).r;float ez=e<.04?.4:lin(e);g*=1./(.05+abs(min(ez,24.)-min(z,24.))/min(z,24.));s+=textureLod(tVo,u*uLo.zw,0.)*g;w+=g;}
void main(){ivec2 ip=ivec2(gl_FragCoord.xy);vec3 c=texelFetch(tH,ip,0).rgb;float d=texelFetch(tD,ip,0).r;bool vm=d<.04,sky=d>=.99999;vec4 G=texelFetch(tG,ip,0);float z=vm?.4:lin(d);
 if(!vm&&!sky){vec3 P=wpos(uv,d);
  if(uSsr>0.&&G.a<.98&&G.b<.48){vec3 V=normalize(uEye-P),N=unoct(G.rg);vec3 R=reflect(-V,N);float wt=1.-G.a;if(R.y>-2.){float j=ign(gl_FragCoord.xy+uFr*5.588);R=normalize(R+(vec3(ign(gl_FragCoord.yx+uFr*3.1),ign(gl_FragCoord.xy*1.7+uFr*7.3),ign(gl_FragCoord.yx*1.3+uFr*2.7))-.5)*G.b*G.b*.7);
   float t=.06+.10*j,pt=0.;vec3 hit=vec3(0.);float cf=0.;for(int i=0;i<18;i++){vec3 p=P+N*.02+R*t;vec4 q=uVP*vec4(p,1.);if(q.w<=.05)break;vec2 u=q.xy/q.w*.5+.5;if(u.x<=0.||u.y<=0.||u.x>=1.||u.y>=1.)break;float e=textureLod(tD,u*uK,0.).r;if(e>=.04){float zs=lin(e),dz=q.w-zs;float th=.12+t*.18;if(dz>0.&&dz<th){float lo=pt,hi=t;for(int k=0;k<4;k++){float md=(lo+hi)*.5;vec4 y=uVP*vec4(P+N*.02+R*md,1.);vec2 uu=y.xy/y.w*.5+.5;float ee=textureLod(tD,uu*uK,0.).r;if(y.w-lin(ee)>0.){hi=md;u=uu;}else lo=md;}vec2 eg=smoothstep(vec2(0.),vec2(.1),u)*smoothstep(vec2(1.),vec2(.9),u);cf=eg.x*eg.y*smoothstep(11.,6.,t);hit=min(textureLod(tH,u*uK,0.).rgb,vec3(7.));break;}}pt=t;t+=.10+t*.32;}
   if(cf>0.){int rm=0;float bd=1e9;for(int i=0;i<7;i++){vec3 q=max(max(uRmin[i]-P,P-uRmax[i]),0.);float m=dot(q,q);if(m<bd){bd=m;rm=i;}}vec3 ev=env(P,R,rm,G.b);c+=(hit-ev)*wt*cf*smoothstep(.48,.25,G.b)*uSsr;c=max(c,vec3(0.));}}}
  // half-res ambient shadowing, weighted by depth so it does not bleed
  if(uAoK>0.){vec2 h=uLd.xy,p=uv*h-.5,b=floor(p),f=p-b;float s=0.,w=0.;
  // moving bodies have no usable history: average the full 3x3 dither cell here instead of over time
  if(G.b>.985){vec2 q0=floor(uv*h)+.5;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 u=(q0+vec2(x,y))/h;vec3 e=textureLod(tAO,u*uLo.xy,0.).rgb;float g=1./(.02+abs((e.g*255.+e.b)*.25098-min(z,64.))/z);s+=e.r*g;w+=g;}}
  else for(int i=0;i<4;i++){vec2 q=vec2(i&1,i>>1);vec2 u=(b+q+.5)/h;vec3 e=textureLod(tAO,u*uLo.xy,0.).rgb;float g=mix(1.-f.x,f.x,q.x)*mix(1.-f.y,f.y,q.y)+.02;g*=1./(.02+abs((e.g*255.+e.b)*.25098-min(z,64.))/z);s+=e.r*g;w+=g;}float A=s/w;float l=dot(c,vec3(.33));c*=mix(vec3(1.),mix(vec3(A),vec3(1.),vec3(.12,.03,.0)*(1.-A)),uAoK*(1.-smoothstep(.9,2.5,l)));}}
 if(uVoK>0.){vec2 h=uLd.zw,p=uv*h-.5,b=floor(p),f=p-b;vec4 s=vec4(0.);float w=0.;
  if(G.b>.985&&!sky){b=floor(uv*h)+.5;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)vtap((b+vec2(x,y))/h,z,1.,s,w);}
  else for(int y=0;y<2;y++)for(int x=0;x<2;x++)vtap((b+vec2(x,y)+.5)/h,z,mix(1.-f.x,f.x,float(x))*mix(1.-f.y,f.y,float(y))+.02,s,w);
  s/=w;c=c*s.a+s.rgb*uVoK;}
 o=vec4(c,1.);}`;
// temporal accumulation that also upsamples: jittered low-res input, full-res history
GLSL.taaFS=GLSL.head+GLSL.recon+`in vec2 uv;out vec4 o;uniform sampler2D tC,tHi,tG;uniform mat4 uPV;uniform vec2 uTI,uJ,uRes;uniform float uHOn,uUp;
vec3 toY(vec3 c){c/=1.+max(c.r,max(c.g,c.b));return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}
vec3 frY(vec3 y){vec3 c=vec3(y.x+y.y-y.z,y.x+y.z,y.x-y.y-y.z);c=max(c,0.);return c/max(1.-max(c.r,max(c.g,c.b)),1e-3);}
void main(){vec2 ip=uv*uIn;vec2 c0=floor(ip+uJ);vec3 s=vec3(0.),m1=vec3(0.),m2=vec3(0.);float w=0.,wm=0.,dm=2.;vec2 dp=c0;ivec2 mx=ivec2(uIn)-1;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 q=clamp(ivec2(c0)+ivec2(x,y),ivec2(0),mx);vec3 c=texelFetch(tC,q,0).rgb;if(!(dot(c,c)>=0.))c=vec3(0.);c=toY(min(c,vec3(60.)));vec2 e=vec2(q)+.5-uJ-ip;float g=exp(-dot(e,e)*uUp);s+=c*g;w+=g;wm=max(wm,g);m1+=c;m2+=c*c;float d=texelFetch(tD,q,0).r;if(d<dm){dm=d;dp=vec2(q);}}
 s/=w;m1/=9.;vec3 sd=sqrt(max(m2/9.-m1*m1,0.));bool vm=dm<.04;bool dy=!vm&&texelFetch(tG,ivec2(dp),0).b>.985;vec2 hu=uv;if(!vm){vec3 P=wpos((dp+.5)/uIn,dm);vec4 q=uPV*vec4(P,1.);vec4 a=uPV*vec4(P,1.);hu=a.xy/a.w*.5+.5+(uv-(dp+.5-uJ)/uIn);}
 float al=mix(.05,.11,wm);if(vm)al=max(al,.22);if(dy)al=max(al,.17);
 if(uHOn<.5||hu.x<0.||hu.y<0.||hu.x>1.||hu.y>1.){o=vec4(frY(s),1.);return;}
 // sharp history fetch (Catmull-Rom, five taps)
 vec2 hp=hu*uRes,tc=floor(hp-.5)+.5,f=hp-tc,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2,p0=(tc-1.)/uRes,p3=(tc+2.)/uRes,p12=(tc+w2/w12)/uRes;
 vec4 h=vec4(texture(tHi,vec2(p12.x,p0.y)).rgb,1.)*(w12.x*w0.y)+vec4(texture(tHi,vec2(p0.x,p12.y)).rgb,1.)*(w0.x*w12.y)+vec4(texture(tHi,p12).rgb,1.)*(w12.x*w12.y)+vec4(texture(tHi,vec2(p3.x,p12.y)).rgb,1.)*(w3.x*w12.y)+vec4(texture(tHi,vec2(p12.x,p3.y)).rgb,1.)*(w12.x*w3.y);
 vec3 H=max(h.rgb/h.a,0.);if(!(dot(H,H)>=0.))H=frY(s);H=toY(H);float gm=vm||dy?1.05:1.3;vec3 r=H-m1,u=r/(sd*gm+.002);float k=max(abs(u.x),max(abs(u.y),abs(u.z)));if(k>1.)H=m1+r/k;
 vec2 mv=(hu-uv)*uRes;al=mix(al,min(al*1.6,.3),clamp(length(mv)*.05,0.,1.));o=vec4(frY(mix(H,s,al)),1.);}`;
GLSL.casFS=GLSL.head+`in vec2 uv;out vec4 o;uniform sampler2D tS;uniform vec2 uT;uniform float uSharp;void main(){vec3 e=texture(tS,uv).rgb;vec3 b=texture(tS,uv+vec2(0.,-uT.y)).rgb,d=texture(tS,uv+vec2(-uT.x,0.)).rgb,f=texture(tS,uv+vec2(uT.x,0.)).rgb,h=texture(tS,uv+vec2(0.,uT.y)).rgb;vec3 mn=min(e,min(min(b,d),min(f,h))),mx=max(e,max(max(b,d),max(f,h)));vec3 a=sqrt(clamp(min(mn,1.-mx)/max(mx,1e-3),0.,1.));vec3 w=a*(-1./mix(8.,5.,uSharp));o=vec4(clamp((e+(b+d+f+h)*w)/(1.+4.*w),0.,1.),1.);}`;
// ---- post ---------------------------------------------------------------------------
GLSL.octFS=GLSL.head+`in vec2 uv;out vec4 o;uniform samplerCube tC;void main(){vec2 f=uv*2.-1.;vec3 d=vec3(f.x,1.-abs(f.x)-abs(f.y),f.y);if(d.y<0.){vec2 s=vec2(d.x>=0.?1.:-1.,d.z>=0.?1.:-1.);d.xz=(1.-abs(d.zx))*s;}o=vec4(min(textureLod(tC,normalize(d),0.).rgb,vec3(12.)),1.);}`;
GLSL.downFS=GLSL.head+`in vec2 uv;out vec4 o;uniform sampler2D tS;uniform vec2 uT,uK;uniform float uTh;void main(){vec2 u=uv*uK;vec2 m=uK-uT;
#define S(a,b) texture(tS,min(u+uT*vec2(a,b),m)).rgb
vec3 c=S(0.,0.)*.25+(S(-1.,-1.)+S(1.,-1.)+S(-1.,1.)+S(1.,1.))*.125+(S(-2.,0.)+S(2.,0.)+S(0.,-2.)+S(0.,2.))*.0625;if(uTh>0.){c=min(c,vec3(24.));float l=max(c.r,max(c.g,c.b));c*=max(l-uTh,0.)/(l+.25);}o=vec4(c,1.);}`;
GLSL.upFS=GLSL.head+`in vec2 uv;out vec4 o;uniform sampler2D tS;uniform vec2 uT;uniform float uA;void main(){
#define S(a,b) texture(tS,uv+uT*vec2(a,b)).rgb
o=vec4((S(0.,0.)*4.+(S(1.,0.)+S(-1.,0.)+S(0.,1.)+S(0.,-1.))*2.+S(1.,1.)+S(-1.,1.)+S(1.,-1.)+S(-1.,-1.))/16.*uA,1.);}`;
GLSL.finalFS=GLSL.head+`in vec2 uv;out vec4 o;uniform sampler2D tH,tB,tBl;uniform vec3 uGs;uniform vec2 uK,uT;uniform vec4 uFx;uniform vec4 uFx2;uniform float uTime,uExpo,uBl,uCA;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 c=uv-.5;float r2=dot(c,c);float bd=0.;vec2 dv=vec2(0.);if(uGs.x>.01){vec2 a=vec2(uGs.z,1.)*c*1.05;float s=uGs.y;for(int i=0;i<2;i++){float fi=float(i);vec2 q=a*(1.-.35*fi)+vec2(fract(s*3.7+fi*.41)-.5,fract(s*5.3+fi*.73)-.5)*.5;vec2 k=clamp(q+.5,.02,.98);float t=textureLod(tBl,(vec2(1.+fi,3.)+k)*.25,.5).r;vec2 e=vec2(.005,0.);float mk=smoothstep(.17,.40,r2*(1.6-.5*fi)+.05);vec2 b0=(vec2(1.+fi,3.)+k)*.25;e*=1.3;vec2 sl=.55*vec2(textureLod(tBl,b0+e.xy,4.).r-textureLod(tBl,b0-e.xy,4.).r,textureLod(tBl,b0+e.yx,4.).r-textureLod(tBl,b0-e.yx,4.).r);dv+=sl*mk;bd=max(bd,smoothstep(.20,.52,t)*(.28+.55*t)*mk);}float fd=smoothstep(0.,.5,uGs.x);bd*=fd;dv*=fd;}
 vec2 u=clamp(uv+dv*smoothstep(.02,.3,bd)*.16,vec2(0.),vec2(1.))*uK,m=uK-uT;float ca=uCA+uFx.x*.004+uFx.z*.003;vec3 h;if(ca>0.){vec2 d=c*r2*ca*4.*uK;h=vec3(texture(tH,min(u+d,m)).r,texture(tH,u).g,texture(tH,max(u-d,vec2(0.))).b);}else h=texture(tH,u).rgb;
 vec3 b=texture(tB,uv).rgb;h=h+b*uBl;h*=uExpo;float l=dot(h,vec3(.3,.59,.11));h=mix(h,vec3(l),uFx.y*.65);h=mix(h,l*vec3(.75,.95,1.25)*1.12,uFx.z*.55);h=aces(h);{float q=dot(h,vec3(.3,.59,.11));h=mix(vec3(q),h,.80);}
 h=pow(h,vec3(1./2.2));h=mix(h,h*h*(3.-2.*h),.42);float sl=dot(h,vec3(.33));h+=mix(vec3(-.008,.002,.008),vec3(.010,.005,-.010),sl)*.8;h*=1.-r2*(.72+uFx.y*.9+uFx.z*.4);
 h=mix(h,vec3(.45,.01,.0)*(.4+h),clamp(uFx.x*smoothstep(.08,.55,r2)*1.3,0.,.85));h=mix(h,vec3(.25,.85,.4)*(.3+h),clamp(uFx.w*smoothstep(.1,.6,r2),0.,.5));h=mix(h,vec3(.55,.8,.1)*(.3+h),clamp(uFx2.x*smoothstep(.02,.5,r2),0.,.7));h=mix(h,vec3(1.),uFx2.y);if(bd>.004){h*=exp(-bd*vec3(.35,3.6,3.9));vec3 gn=normalize(vec3(dv*vec2(1.,-1.)*7.,1.));h+=vec3(1.,.93,.88)*(pow(max(dot(gn,normalize(vec3(-.42,-.60,.68))),0.),26.)*.85+.05*(1.-gn.z))*smoothstep(.03,.25,bd);}
 float g=fract(sin(dot(uv*vec2(1231.,917.)+fract(uTime)*37.,vec2(12.9898,78.233)))*43758.5453);h+=(g-.5)*.020*(1.-sl*.6);o=vec4(h,dot(h,vec3(.3,.59,.11)));}`;
GLSL.fxaaFS=GLSL.head+`in vec2 uv;out vec4 o;uniform sampler2D tS;uniform vec2 uT;uniform float uSharp;void main(){vec4 M=texture(tS,uv);float n=texture(tS,uv+vec2(0,-uT.y)).a,s=texture(tS,uv+vec2(0,uT.y)).a,e=texture(tS,uv+vec2(uT.x,0)).a,w=texture(tS,uv+vec2(-uT.x,0)).a;float mn=min(M.a,min(min(n,s),min(e,w))),mx=max(M.a,max(max(n,s),max(e,w))),rg=mx-mn;
 if(rg<max(.04,mx*.13)){vec3 b=(texture(tS,uv+vec2(uT.x,uT.y)).rgb+texture(tS,uv-vec2(uT.x,uT.y)).rgb+texture(tS,uv+vec2(uT.x,-uT.y)).rgb+texture(tS,uv+vec2(-uT.x,uT.y)).rgb)*.25;o=vec4(M.rgb+(M.rgb-b)*uSharp,1.);return;}
 float nw=texture(tS,uv-uT).a,se=texture(tS,uv+uT).a,ne=texture(tS,uv+vec2(uT.x,-uT.y)).a,sw=texture(tS,uv+vec2(-uT.x,uT.y)).a;vec2 d=vec2(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se));float rd=max((nw+ne+sw+se)*.03125,.0078),rc=1./(min(abs(d.x),abs(d.y))+rd);d=clamp(d*rc,-8.,8.)*uT;vec3 a=.5*(texture(tS,uv+d*(1./3.-.5)).rgb+texture(tS,uv+d*(2./3.-.5)).rgb);vec4 b4=texture(tS,uv-d*.5),b5=texture(tS,uv+d*.5);vec3 b=a*.5+.25*(b4.rgb+b5.rgb);float lb=dot(b,vec3(.3,.59,.11));o=vec4(lb<mn||lb>mx?a:b,1.);}`;
