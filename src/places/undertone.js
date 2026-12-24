// Undertone: what lies below the Tower. A sea of mist as thick as wool, the drowned foundry in it, a dark without any light, and the water-cave at night
const NC = 8, base = { wind: .25, gale: .05, fogB: .05, mistY: -200, stars: 0, cloud: .3 };
export default { id: 'undertone', camp: 'solo', rec: 'undertone', name: 'Undertone', live: true, waves: 12, vista: { p: [-24, 21, 19], look: [46, -2, 2], zone: 16 },
  // uClear: holes in the mist (centre, radius). uMist: height of its surface, how far one sees in it, how dark it is, how high its swell. uPing: sounds that run out into the dark (centre, how far the front is), uPingR: how far each one carries
  uniforms: T => ({ uClear: { value: Array.from({ length: NC }, () => new T.Vector4()) }, uNC: { value: 0 }, uMist: { value: new T.Vector4(0, 9.5, 0, 2.4) }, uMistA: { value: new T.Vector3(.60, .68, .74) }, uMistB: { value: new T.Vector3(.16, .22, .27) }, uPing: { value: Array.from({ length: 6 }, () => new T.Vector4(0, 0, 0, -1)) }, uPingR: { value: new Float32Array(6) } }),
  air: /* glsl */`
uniform vec4 uClear[${NC}]; uniform int uNC; uniform vec4 uMist; uniform vec3 uMistA, uMistB; uniform vec4 uPing[6]; uniform float uPingR[6];
float swell(vec2 p){float t=uTime*.010;return texture(uNoise,p*.009+vec2(t,t*.6)).r*.62+texture(uNoise,p*.031-vec2(t*1.6,t*.5)).g*.38-.5;}
// how much of the ray from the eye to p runs through mist: the part below the surface, less the holes that sound has pushed into it
vec3 air(vec3 col,vec3 p){vec3 v=p-uCam;float d=length(v);vec3 n=v/max(d,1e-3);vec3 back=mix(col,hazeCol(n),1.-exp(-uFog.x*d));float lv=uMist.x,a=0.,b=d,over=uCam.y-lv,s0=0.;
 if(over>0.){back=mix(back,mix(uMistA,hazeCol(n),.35),exp(p.y>lv?(lv-p.y)*.62:(p.y-lv)*.34)*(1.-exp(-d*.014))*.9); // its breath, on whatever stands in it far away
 if(n.y>-1e-3)return back;float t=over/-n.y;s0=swell(uCam.xz+n.xz*min(t,1400.));t=(over-s0*uMist.w*smoothstep(0.,2.5,over))/-n.y;if(t>=d)return back;a=max(t,0.);}else if(n.y>1e-3)b=min(d,-over/n.y);
 float A[${NC}],B[${NC}];for(int i=0;i<${NC};i++){A[i]=1e6;B[i]=-1e6;if(i<uNC){vec3 o=uCam-uClear[i].xyz;float h=dot(o,n),q=h*h-dot(o,o)+uClear[i].w*uClear[i].w;if(q>0.){q=sqrt(q);A[i]=-h-q;B[i]=-h+q;}}}
 float t=a,L=0.,f=-1.;for(int k=0;k<5;k++){for(int j=0;j<2;j++)for(int i=0;i<${NC};i++)if(A[i]<=t+.002&&B[i]>t)t=B[i];if(t>=b)break;float e=b;for(int i=0;i<${NC};i++)if(A[i]>t)e=min(e,A[i]);if(f<0.)f=t;L+=max(e-t,0.);t=e;}
 if(f<0.)return back;
 // its wall is not smooth: it billows, and the light falls on it from the side of the sun
 vec3 q=uCam+n*(f+1.);float z=texture(uNoise,q.xz*.047+vec2(q.y*.041,uTime*.006)).r,z2=texture(uNoise,vec2(q.x*.7+q.z*.7,q.y*1.2-uTime*.12)*.071).g,bil=z*.6+z2*.4,edge=smoothstep(.4,3.5,f)*step(over,0.);float m=max(0.,L-(.85-bil)*3.4*edge),k=1.-exp(-sq(m/uMist.y));
 float dep=max(0.,lv-uCam.y-n.y*(f+min(L,uMist.y)*.6)),s=max(dot(n,uSun),0.);vec3 c=mix(uMistA,uMistB,1.-exp(-dep*.085));c*=1.+.34*n.y*step(over,0.);c*=mix(1.,.62+.80*bil,edge);
 if(over>0.){float w=swell(uCam.xz+n.xz*min(a,1400.)+uSun.xz*4.);c*=1.+(s0-w)*1.9+s0*.55;c+=uSunCol*.05*smoothstep(-.1,.3,s0-w+s0*.3);}
 c+=uHazeSun*(pow(s,6.)*.30+pow(s,30.)*.35)*exp(-dep*.10);return mix(back,mix(c,hazeCol(n),(1.-exp(-uFog.x*a))*.8),k);}
#define skyAir(c,n) air(c,uCam+(n)*2400.)
float pit(vec3 p){float q=0.;for(int i=0;i<${NC};i++)if(i<uNC)q=max(q,smoothstep(0.,2.5,uClear[i].w-distance(p,uClear[i].xyz)));return q;}
`,
  // wet stone, no moss
  surf: 'if(stone){vec3 b=pow(A.rgb,vec3(2.2))*(.50+.45*nz.r)*vec3(.86,.95,1.04);float dr=smoothstep(.45,.75,nz2.g*.7+nz.b*.4);float up=smoothstep(.6,.95,N.y);float li=smoothstep(.55,.75,nz.g*.7+texture(uNoise,vP.xz*.13).r*.4)*(.35+.65*up);b=mix(b,vec3(.16,.22,.18)*(.7+.6*nz.b),li*.45*(1.-uMist.z));alb=b*(1.-.35*dr);rough=mix(rough,.34,.35+.4*dr*(1.-li));}',
  // no sun gets through the mist, but it falls into the holes
  shade: '{float dep=uMist.x-vP.y;if(dep>0.){float o=max(pit(vP),0.);sh*=mix(exp(-dep*.30),1.,o*exp(-dep*.02));}}',
  // the dark: a sound lights what it touches, like a flash that fades, and bronze answers longest
  lit: 'if(uMist.z>.01){vec3 g=vec3(0.);bool br=vL==4.||vL==5.;for(int i=0;i<6;i++){vec4 w=uPing[i];if(w.w>0.){vec3 l=w.xyz+vec3(0.,.8,0.)-vP;float dd=length(l),ag=(w.w-dd)/26.;if(ag>0.&&dd<uPingR[i]){l/=dd;float nl=max(dot(N,l),0.)*.85+.15,fa=smoothstep(uPingR[i],uPingR[i]*.45,dd);float e=exp(-ag*(br?.40:.55))*.95+exp(-ag*ag*90.)*1.1;g+=(br?vec3(.80,.48,.20):vec3(.46,.76,1.))*e*nl*fa;}}}float fr=pow(1.-max(dot(N,V),0.),2.5);c+=g*(alb*2.6+.030+fr*.16)*uMist.z;vec3 h=uHero.xyz+vec3(0.,1.25,0.)-vP;float hd=dot(h,h);c+=alb*vec3(1.,.66,.34)*uMist.z*max(dot(N,normalize(h)),0.)*2.0/(1.+hd*.24);}',
  load: () => import('../solo/undertonegame.js'),
  zones: {
    16: { ...base, loop: ['z16', 64, 0.6], mist: 0, see: 9.5, dark: 0, key: [0, 0, 0], swell: 2.4, mistA: [.60, .68, .74], mistB: [.16, .22, .27], az: 62, el: 24, sun: [1.0, .84, .66], sunI: 4.4, zen: [.16, .27, .42], hor: [.62, .66, .68], haze: [.56, .63, .68], hazeSun: [.70, .54, .36], gnd: [.20, .24, .27], fog: .0016, exp: .98, sat: 1.0, bloom: 1.0 },
    17: { ...base, loop: ['z17', 56.84, 0.6], mist: 0, see: 10, dark: 0, key: [0, 0, 0], swell: 2.0, mistA: [.52, .62, .60], mistB: [.10, .17, .18], az: 128, el: 36, sun: [1.0, .76, .46], sunI: 6.4, zen: [.12, .19, .24], hor: [.42, .46, .42], haze: [.34, .40, .37], hazeSun: [1.0, .70, .36], gnd: [.12, .16, .16], fog: .0030, exp: 1.02, sat: 1.05, bloom: 1.2 },
    18: { ...base, loop: ['z18', 53.33, 0.55], mist: -60, see: 40, dark: 1, key: [.44, .33, .22], swell: 0, mistA: [.01, .014, .02], mistB: [.004, .006, .010], az: 90, el: 60, sun: [.3, .5, .8], sunI: .0, zen: [.0016, .0026, .0045], hor: [.0024, .0036, .006], haze: [.0016, .0024, .0040], hazeSun: [0, 0, 0], gnd: [.0014, .0022, .0036], fog: .0100, exp: 1.55, sat: 1.05, bloom: 1.5, cloud: 0 },
    19: { ...base, loop: ['z19', 65.45, 0.6], mist: -21.6, see: 9, dark: .12, key: [.17, .20, .25], swell: 1.7, mistA: [.105, .17, .27], mistB: [.02, .04, .085], az: 40, el: 47, sun: [.60, .76, 1.0], sunI: 2.3, zen: [.010, .022, .055], hor: [.05, .085, .15], haze: [.036, .062, .115], hazeSun: [.16, .22, .34], gnd: [.02, .035, .06], fog: .0020, exp: 2.0, sat: 1.05, bloom: 1.4, stars: 1, cloud: .28 },
    20: { ...base, loop: null, mist: -21.6, see: 9, dark: 0, key: [.17, .20, .25], swell: 1.7, mistA: [.12, .18, .28], mistB: [.02, .04, .085], az: 40, el: 47, sun: [.60, .76, 1.0], sunI: 2.3, zen: [.010, .022, .055], hor: [.06, .10, .17], haze: [.040, .066, .12], hazeSun: [.16, .22, .34], gnd: [.03, .045, .07], fog: .0010, exp: 2.0, sat: 1.05, bloom: 1.4, stars: 1, cloud: .3 },
  } };
