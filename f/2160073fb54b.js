/* Motor 3D propriu, WebGL2, fara biblioteci externe. Citeste GLB standard (inclusiv exportat din Blender, fara Draco). */
const Motor3D = (() => {
const M = {
  mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
  persp(f,a,n,d){const t=1/Math.tan(f/2),o=new Float32Array(16);o[0]=t/a;o[5]=t;o[10]=(d+n)/(n-d);o[11]=-1;o[14]=2*d*n/(n-d);return o},
  orto(w,h,n,d){const o=new Float32Array(16);o[0]=1/w;o[5]=1/h;o[10]=-2/(d-n);o[14]=-(d+n)/(d-n);o[15]=1;return o},
  priv(e,c,u){let z=V.nrm(V.sub(e,c)),x=V.nrm(V.crs(u,z)),y=V.crs(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1])},
  trs(t=[0,0,0],q=[0,0,0,1],s=[1,1,1]){const [x,y,z,w]=q;return new Float32Array([(1-2*(y*y+z*z))*s[0],2*(x*y+z*w)*s[0],2*(x*z-y*w)*s[0],0,2*(x*y-z*w)*s[1],(1-2*(x*x+z*z))*s[1],2*(y*z+x*w)*s[1],0,2*(x*z+y*w)*s[2],2*(y*z-x*w)*s[2],(1-2*(x*x+y*y))*s[2],0,t[0],t[1],t[2],1])},
  loc(x,y,z,r){const c=Math.cos(r),s=Math.sin(r);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,x,y,z,1])}
};
const V={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crs:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm:a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}};

const VS=`#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec2 t;layout(location=3) in vec4 k;
uniform mat4 VP,W,L1,L2;out float K;out vec3 P,N;out vec2 T;out vec4 S1,S2;
void main(){vec4 w=W*vec4(p,1.);P=w.xyz;N=mat3(W)*n;T=t;K=k.r;S1=L1*w;S2=L2*w;gl_Position=VP*w;}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 P,N;in float K;in vec2 T;in vec4 S1,S2;out vec4 C;
uniform vec3 ochi,dirL,fundal;uniform vec4 baza;uniform float asp,met,relief,podea,alfa,strans;uniform bool aA,aN;
uniform sampler2D tA,tN;uniform sampler2DShadow u1,u2;
float zg(vec2 v){return fract(52.9829189*fract(dot(v,vec2(.06711056,.00583715))));}
float umb(sampler2DShadow m,vec4 s,float r,float b,int k){vec3 q=s.xyz/s.w*.5+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||q.z>1.)return 1.;
 float a=zg(gl_FragCoord.xy)*6.2832,o=0.;for(int i=0;i<k;i++){float f=sqrt((float(i)+.5)/float(k)),g=float(i)*2.39996+a;o+=texture(m,vec3(q.xy+r*f*vec2(cos(g),sin(g)),q.z-b));}return o/float(k);}
/* studio: cer difuz, o fereastra mare in stanga, o banda de lumina in dreapta, podea care reflecta */
float cut(float x,float a,float b,float m){return smoothstep(a-m,a+m,x)-smoothstep(b-m,b+m,x);}
vec3 studio(vec3 d,float r){float m=.06+r*.75;vec3 c=mix(vec3(.30,.30,.29),vec3(.86,.89,.92),smoothstep(-.35-r*.4,.7+r*.3,d.y));
 float az=atan(d.x,d.z);c+=vec3(3.1,3.0,2.8)*cut(az,-1.55,-.55,m)*cut(d.y,.12,.78,m*.6)*(1.-.45*r);
 c+=vec3(1.25,1.35,1.5)*cut(az,1.35,1.9,m)*cut(d.y,-.1,.85,m*.6)*(1.-.45*r);return c;}
vec3 aces(vec3 x){x*=.82;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
 float l=umb(u1,S1,podea>.5?.022:.0075,.0016,podea>.5?28:20),ao=umb(u2,S2,podea>.5?.045:.03,.004,20);
 if(podea>.5){float d=length(P.xz)*strans;float s=(1.-l)*.17+(1.-ao)*.40;float f=1.-smoothstep(.55,1.25,d);C=vec4(vec3(.045,.05,.055),clamp(s,0.,.85)*f*alfa);return;}
 vec3 n=normalize(N);vec4 b=baza;if(aA){vec4 x=texture(tA,T);b*=vec4(pow(x.rgb,vec3(2.2)),x.a);}
 if(aN){vec3 dx=dFdx(P),dy=dFdy(P);vec2 ux=dFdx(T),uy=dFdy(T);vec3 r1=cross(dy,n),r2=cross(n,dx);vec3 t=r1*ux.x+r2*uy.x,bt=r1*ux.y+r2*uy.y;float k=max(dot(t,t),dot(bt,bt));
  if(k>0.){k=inversesqrt(k);vec3 m=texture(tN,T).xyz*2.-1.;m.xy*=relief;n=normalize(t*k*m.x-bt*k*m.y+n*m.z);}}
 vec3 v=normalize(ochi-P),h=normalize(v+dirL),r=reflect(-v,n);float nv=max(dot(n,v),.001),nl=max(dot(n,dirL),0.),nh=max(dot(n,h),0.),vh=max(dot(v,h),0.);
 vec3 f0=mix(vec3(.04),b.rgb,met),df=b.rgb*(1.-met);float a=asp*asp,a2=a*a,q=nh*nh*(a2-1.)+1.,D=a2/(3.14159*q*q),k=(asp+1.)*(asp+1.)/8.;
 float G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);vec3 F=f0+(1.-f0)*pow(1.-vh,5.);
 vec3 c=(df/3.14159+F*D*G*K)*nl*l*mix(.45,1.,K)*vec3(3.4,3.25,3.0);
 float occ=mix(.42,1.,ao)*mix(1.,.72,clamp(-n.y,0.,1.))*K*mix(.8,1.,K);
 c+=df*studio(n,1.)*.62*occ;
 vec2 ab=vec2(-1.04,1.04)*(min((1.-asp)*(1.-asp),exp2(-9.28*nv))*(1.-asp)+asp*-.0275+.0425)+vec2(asp*-.572+1.04,asp*.022-.04);
 vec4 rr=asp*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a4=min(rr.x*rr.x,exp2(-9.28*nv))*rr.x+rr.y;ab=vec2(-1.04,1.04)*a4+rr.zw;
 c+=studio(r,asp)*(f0*ab.x+ab.y)*occ;
 if(asp>.85)c+=df*.35*pow(1.-nv,3.)*occ;
 C=vec4(pow(aces(c),vec3(1./2.2)),alfa);}`;
const VU=`#version 300 es
layout(location=0) in vec3 p;uniform mat4 VP,W;void main(){gl_Position=VP*W*vec4(p,1.);}`;
const FU=`#version 300 es
precision mediump float;void main(){}`;

function prog(g,v,f){const p=g.createProgram();for(const [t,s] of [[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));g.attachShader(p,o)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));
 const u={};for(let i=0,k=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i<k;i++){const n=g.getActiveUniform(p,i).name;u[n]=g.getUniformLocation(p,n)}return{p,u}}

class Motor{
 constructor(cv){this.cv=cv;const g=this.g=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:false,powerPreference:'high-performance'});if(!g)throw Error('fara WebGL2');
  g.vertexAttrib4f(3,1,1,1,1);this.a=prog(g,VS,FS);this.b=prog(g,VU,FU);this.obiecte=[];this.modele={};this.cam={az:.62,el:.30,d:4.2,t:[0,.42,0]};this.fov=.52;
  this.h1=this.harta(2048);this.h2=this.harta(1024);const q=g.createVertexArray();g.bindVertexArray(q);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);const s=6;g.bufferData(g.ARRAY_BUFFER,new Float32Array([-s,0,-s,0,1,0,0,0,-s,0,s,0,1,0,0,0,s,0,-s,0,1,0,0,0,s,0,s,0,1,0,0,0]),g.STATIC_DRAW);[[0,3,0],[1,3,12],[2,2,24]].forEach(([i,n,o])=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,32,o)});g.bindVertexArray(null);this.podea=q;
  this.alb=this.tex1();this.cerut=false;new ResizeObserver(()=>this.cere()).observe(cv)}
 tex1(){const g=this.g,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));return t}
 harta(n){const g=this.g,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,n,n);for(const [k,v] of [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE],[g.TEXTURE_COMPARE_FUNC,g.LEQUAL]])g.texParameteri(g.TEXTURE_2D,k,v);
  const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,t,0);g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);g.bindFramebuffer(g.FRAMEBUFFER,null);return{t,f,n}}
 async incarca(nume,ab){const g=this.g,dv=new DataView(ab);if(dv.getUint32(0,true)!==0x46546C67)throw Error('nu e GLB');let o=12,js,bin;while(o<ab.byteLength){const l=dv.getUint32(o,true),t=dv.getUint32(o+4,true);if(t===0x4E4F534A)js=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,o+8,l)));else if(t===0x004E4942)bin=o+8;o+=8+l}
  if((js.extensionsRequired||[]).length)throw Error('extensii GLB nesuportate: '+js.extensionsRequired);
  const texs=await Promise.all((js.textures||[]).map(async t=>{const im=js.images[t.source],bv=js.bufferViews[im.bufferView],bmp=await createImageBitmap(new Blob([new Uint8Array(ab,bin+(bv.byteOffset||0),bv.byteLength)],{type:im.mimeType}),{colorSpaceConversion:'none',premultiplyAlpha:'none'});
   const x=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,bmp);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);const e=g.getExtension('EXT_texture_filter_anisotropic');if(e)g.texParameterf(g.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return x}));
  const CT={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4},parti=[];
  const vb={};const buf=(i,t)=>{const k=i+'/'+t;if(!vb[k]){const v=js.bufferViews[i],b=g.createBuffer();g.bindBuffer(t,b);g.bufferData(t,new Uint8Array(ab,bin+(v.byteOffset||0),v.byteLength),g.STATIC_DRAW);vb[k]=b}return vb[k]};
  const nod=(i,par)=>{const n=js.nodes[i],w=M.mul(par,n.matrix?new Float32Array(n.matrix):M.trs(n.translation,n.rotation,n.scale));
   if(n.mesh!=null)for(const p of js.meshes[n.mesh].primitives){const va=g.createVertexArray();g.bindVertexArray(va);
    [['POSITION',0],['NORMAL',1],['TEXCOORD_0',2],['COLOR_0',3]].forEach(([s,l])=>{const k=p.attributes[s];if(k==null)return;const a=js.accessors[k];g.bindBuffer(g.ARRAY_BUFFER,buf(a.bufferView,g.ARRAY_BUFFER));g.enableVertexAttribArray(l);g.vertexAttribPointer(l,NC[a.type],a.componentType,!!a.normalized,js.bufferViews[a.bufferView].byteStride||0,a.byteOffset||0)});
    const ia=js.accessors[p.indices];g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,buf(ia.bufferView,g.ELEMENT_ARRAY_BUFFER));g.bindVertexArray(null);
    const m=(js.materials||[])[p.material]||{},r=m.pbrMetallicRoughness||{};
    parti.push({nume:n.name||'',w,va,nr:ia.count,tip:ia.componentType,of:ia.byteOffset||0,baza:r.baseColorFactor||[1,1,1,1],asp:r.roughnessFactor??1,met:r.metallicFactor??1,tA:r.baseColorTexture&&texs[r.baseColorTexture.index],tN:m.normalTexture&&texs[m.normalTexture.index],rel:m.normalTexture?.scale??1})}
   (n.children||[]).forEach(c=>nod(c,w))};
  js.scenes[js.scene||0].nodes.forEach(i=>nod(i,M.trs()));this.modele[nume]=parti;return parti}
 cere(){if(!this.cerut){this.cerut=true;requestAnimationFrame(t=>{this.cerut=false;this.inainte?.(t);this.deseneaza()})}}
 fiecare(f){for(const o of this.obiecte){if(o.ascuns)continue;for(const p of this.modele[o.model]||[]){if(o.parti&&!o.parti(p.nume))continue;let w=o.w;const d=o.dep?.(p.nume);if(d)w=M.mul(o.w,M.loc(d[0],d[1],d[2],0));f(p,M.mul(w,p.w))}}}
 ochi(){const c=this.cam;return[c.t[0]+c.d*Math.cos(c.el)*Math.sin(c.az),c.t[1]+c.d*Math.sin(c.el),c.t[2]+c.d*Math.cos(c.el)*Math.cos(c.az)]}
 deseneaza(){const g=this.g,cv=this.cv,dpr=Math.min(devicePixelRatio||1,2),w=Math.round(cv.clientWidth*dpr),h=Math.round(cv.clientHeight*dpr);if(!w||!h)return;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const dl=V.nrm([-.62,1.15,.55]),R=2.4,L1=M.mul(M.orto(R,R,.1,9),M.priv(dl.map(v=>v*4.5),[0,0,0],[0,1,0])),L2=M.mul(M.orto(R,R,.1,4),M.priv([0,3,0],[0,0,0],[0,0,-1]));
  g.enable(g.DEPTH_TEST);g.disable(g.BLEND);g.useProgram(this.b.p);
  for(const [m,L] of [[this.h1,L1],[this.h2,L2]]){g.bindFramebuffer(g.FRAMEBUFFER,m.f);g.viewport(0,0,m.n,m.n);g.clear(g.DEPTH_BUFFER_BIT);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(2,3);g.uniformMatrix4fv(this.b.u.VP,false,L);this.fiecare((p,W)=>{g.uniformMatrix4fv(this.b.u.W,false,W);g.bindVertexArray(p.va);g.drawElements(g.TRIANGLES,p.nr,p.tip,p.of)})}
  g.disable(g.POLYGON_OFFSET_FILL);g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  const e=this.ochi(),asp=w/h,VP=this.VP=M.mul(M.persp(asp<1?2*Math.atan(Math.tan(this.fov/2)/Math.pow(asp,.55)):this.fov,asp,.1,40),M.priv(e,this.cam.t,[0,1,0])),u=this.a.u;g.useProgram(this.a.p);
  g.uniformMatrix4fv(u.VP,false,VP);g.uniformMatrix4fv(u.L1,false,L1);g.uniformMatrix4fv(u.L2,false,L2);g.uniform3fv(u.ochi,e);g.uniform3fv(u.dirL,dl);g.uniform1f(u.alfa,1);
  [[u.tA,0],[u.tN,1],[u.u1,2],[u.u2,3]].forEach(([l,i])=>g.uniform1i(l,i));g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,this.h1.t);g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,this.h2.t);
  g.uniform1f(u.podea,0);this.fiecare((p,W)=>{g.uniformMatrix4fv(u.W,false,W);g.uniform4fv(u.baza,p.baza);g.uniform1f(u.asp,Math.max(p.asp,.08));g.uniform1f(u.met,p.met);g.uniform1f(u.relief,p.rel);g.uniform1i(u.aA,p.tA?1:0);g.uniform1i(u.aN,p.tN?1:0);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,p.tA||this.alb);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,p.tN||this.alb);g.bindVertexArray(p.va);g.drawElements(g.TRIANGLES,p.nr,p.tip,p.of)});
  g.enable(g.BLEND);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA);g.uniform1f(u.podea,1);g.uniform1f(u.strans,this.strans||.30);g.uniformMatrix4fv(u.W,false,M.loc(0,.001,0,0));g.uniform1i(u.aA,0);g.uniform1i(u.aN,0);g.bindVertexArray(this.podea);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.bindVertexArray(null);this.dupa?.()}
 /* cea mai mica distanta de la care toate punctele incap in cadru */
 incadreaza(c,pct,marg=.90,jos=0){const w=this.cv.clientWidth||1,h=this.cv.clientHeight||1,a=w/h,f=a<1?2*Math.atan(Math.tan(this.fov/2)/Math.pow(a,.55)):this.fov,ty=Math.tan(f/2),tx=ty*a,z=[Math.cos(c.el)*Math.sin(c.az),Math.sin(c.el),Math.cos(c.el)*Math.cos(c.az)],x=V.nrm(V.crs([0,1,0],z)),y=V.crs(z,x);let d=1;
  for(const p of pct){const q=V.sub(p,c.t);d=Math.max(d,V.dot(q,z)+Math.abs(V.dot(q,x))/(tx*marg),V.dot(q,z)+V.dot(q,y)/(ty*marg),V.dot(q,z)-V.dot(q,y)/(ty*(marg-2*jos/h)))}return{...c,d}}
 proiecteaza(p){const v=this.VP,w=v[3]*p[0]+v[7]*p[1]+v[11]*p[2]+v[15];return[(.5+.5*(v[0]*p[0]+v[4]*p[1]+v[8]*p[2]+v[12])/w)*this.cv.clientWidth,(.5-.5*(v[1]*p[0]+v[5]*p[1]+v[9]*p[2]+v[13])/w)*this.cv.clientHeight]}
}
Motor.M=M;return Motor})();
