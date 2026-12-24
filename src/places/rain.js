// Duet: the rain
const NL = 8, NF = 6;
export default {
  id: 'rain', camp: 'duet', rec: 'duet', name: 'The Rain', live: true, lanterns: ['h0', 'h1', 'h2', 'h3', 'h4', 'h5'],
  zones: { 11: { loop: ['z11', 96 * 60 / 84, .5], az: 96, el: 11, sun: [.34, .46, .72], sunI: 1.5, zen: [.022, .046, .105], hor: [.115, .185, .27], haze: [.064, .108, .155], hazeSun: [.30, .38, .46], gnd: [.045, .062, .085], fog: .0050, fogB: .09, mistY: -6, exp: 1.30, cloud: .97, stars: 0, sat: 1.12, bloom: 1.25 } },
  slots: ['paper', 'lacquer', 'bamboo'], tiles: [[3, 3], [3, 3], [1.8, .55]], waves: 14,
  // uLamp: the nearest paper lanterns (centre, how far they carry), uLampI: how bright. uRain, uWet: how hard it rains, and how wet everything still is
  // uCut: the rolling drum (x, y, radius, how far to look through its near side)
  // uRoofA, uRoofB: what keeps the rain off (centre x z, half sizes or radius; height, round or not). uDry: the dry circle under the open scarf
  uniforms: T => ({ uLamp: { value: Array.from({ length: NL }, () => new T.Vector4()) }, uLampI: { value: new Float32Array(NL) }, uRain: { value: 1 }, uWet: { value: 1 }, uRoofA: { value: Array.from({ length: NF }, () => new T.Vector4()) }, uRoofB: { value: Array.from({ length: NF }, () => new T.Vector4()) }, uDry: { value: new T.Vector4() }, uCut: { value: new T.Vector4() } }),
  common: /* glsl */`
uniform vec4 uLamp[${NL}]; uniform float uLampI[${NL}]; uniform float uRain, uWet; uniform vec4 uRoofA[${NF}], uRoofB[${NF}]; uniform vec4 uDry, uCut;
const vec3 LAMP=vec3(1.0,.47,.15);
float roofOver(vec3 p){for(int i=0;i<${NF};i++){vec4 a=uRoofA[i],b=uRoofB[i];if(p.y<b.x&&p.y>b.x-9.){vec2 q=abs(p.xz-a.xy);if(b.y>.5?length(q)<a.z:(q.x<a.z&&q.y<a.w))return 1.;}}return 0.;}
float lampAt(int i,vec3 p,out vec3 l){l=uLamp[i].xyz-p;float d=length(l);l/=max(d,.05);return uLampI[i]*smoothstep(uLamp[i].w,uLamp[i].w*.2,d)*3.2/(1.+d*d*.30);}
vec3 lampSum(vec3 p){float s=0.;vec3 l;for(int i=0;i<${NL};i++)if(uLampI[i]>0.)s+=lampAt(i,p,l);return LAMP*s;}
`,
  // wet: darker, smoother, puddles where it lies, and rings in them where drops fall
  surf: /* glsl */`if(uCut.w>0.&&abs(vP.z)<3.&&abs(length(vP.xy-uCut.xy)-uCut.z)<.5){vec3 h=uHero.xyz+vec3(0.,.9,0.)-uCam;float hd=length(h);if(dist<hd-.4&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<uCut.w*smoothstep(4.8,3.7,length(cross(h,V))))discard;}
 {float up=smoothstep(.55,.95,Ng.y),sky=uRain,wt=uWet;if(Ng.y>.5){float r=1.-roofOver(vP+vec3(0.,.06,0.));if(uDry.w>0.&&abs(vP.y-uDry.y)<1.8)r*=smoothstep(uDry.w-.30,uDry.w+.04,length(vP.xz-uDry.xz)+(texture(uNoise,vP.xz*.35).r-.5)*.3);sky*=r;wt*=.35+.65*r;}
 float pud=smoothstep(.40,.60,texture(uNoise,vP.xz*.075).r)*up;alb*=1.-.40*wt;rough=mix(rough,mix(.30,.06,pud),wt*(.35+.60*up));if(pud*wt>.1)N=normalize(mix(N,Ng,pud*wt*.85));
 if(sky>.05&&up>.4&&dist<30.){vec2 g=vec2(0.);for(int k=0;k<3;k++){float f=1.5+float(k)*.8;vec2 q=vP.xz*f+float(k)*7.37;vec2 c=floor(q);float h=hash(c+float(k)*3.7),t=fract(uTime*(.75+h*.6)+h*9.);vec2 e=fract(q)-.5-(vec2(hash(c+3.1),hash(c+9.7))-.5)*.5;float r=length(e),x=r-t*.42;g+=e/max(r,.02)*sin(x*46.)*exp(-sq(x*15.))*(1.-t)*(1.-t);}N=normalize(N+vec3(g.x,0.,g.y)*.8*sky*smoothstep(30.,14.,dist));}}`,
  // the light of the paper lanterns; paper lets it through, wet boards throw it back, and a skin glows where there is sound
  lit: /* glsl */`{vec3 l;float df=0.,sc=0.,th=0.,ex=mix(420.,5.,sqrt(clamp(rough,0.,1.)));for(int i=0;i<${NL};i++){if(uLampI[i]<=0.)continue;float a=lampAt(i,vP,l);if(a<.002)continue;float nl=max(dot(N,l),0.);df+=a*(nl*.86+.14);th+=a;sc+=a*pow(max(dot(N,normalize(l+V)),0.),ex)*(ex+6.)*.020*smoothstep(0.,.2,nl);}
 float fre=pow(1.-max(dot(N,V),0.),4.);c+=LAMP*(alb*(1.-metal*.9)*df*mix(ao,1.,.4)+(mix(vec3(.05),alb,metal)+fre*.35*(1.-rough))*sc+alb*metal*df*.35);
 if(vL==13.){c+=alb*alb*LAMP*(th*1.5+1.15*smoothstep(70.,96.,dist));c+=alb*vec3(1.,.48,.14)*S.x*.5*smoothstep(.7,.95,Ng.y);}}`,
  load: () => import('../duo/rain/index.js'),
};
