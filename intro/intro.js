/* 燈塔開場動畫「萬家燈火」：塔燈亮起，光掃過海岸，窗戶一盞盞亮。約 7 秒，點「跳過」或按任意鍵結束 */
(function(){"use strict";
var D=document,VS="attribute vec2 a;varying vec2 q;void main(){q=a*.5+.5;gl_Position=vec4(a,0.,1.);}",
FS=["precision highp float;varying vec2 q;uniform sampler2D A,B;uniform vec2 R,S,L;uniform float T,I,W,N,F,H;",
"float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}",
// 圖片座標 u（左上為原點），畫面依比例裁切
"void main(){vec2 p=vec2(q.x,1.-q.y),u=(p-.5)*S+L;vec2 w=u;float sea=smoothstep(H,H+.05,u.y);",
"w.x+=sea*(sin(u.y*210.-T*2.1)+sin(u.y*93.+T*1.5+u.x*9.))*.0011;w.y+=sea*sin(u.x*60.+T*1.8)*.0006;",
"vec3 d=texture2D(A,w).rgb,l=texture2D(B,w).rgb;float ar=R.x/R.y*S.y/S.x;vec2 v=(u-vec2(LX,LY))*vec2(IA,1.);",
"float r=length(v),an=atan(v.y,v.x);",
// 被光掃過的地方才亮，每一小塊有自己的先後
"float ht=smoothstep(.05,.22,l.r-d.r-(l.b-d.b)),c=h(floor(u*vec2(IA,1.)*78.))*ht,rv=smoothstep(0.,mix(.26,.07,ht),W-u.x-.09*c-.06*n(u*5.));float fl=1.-.12*step(.9,c)*sin(T*9.+c*90.);",
"vec3 col=mix(d,l*fl,rv*I);",
// 星光閃爍
"float st=smoothstep(.34,.0,u.y)*smoothstep(.45,.8,max(l.r,max(l.g,l.b)));col*=1.+st*.5*sin(T*3.+h(floor(u*200.))*40.);",
// 光束：從燈室射向掃描線，帶薄霧
"vec2 to=(vec2(W,BY)-vec2(LX,LY))*vec2(IA,1.);float ba=atan(to.y,to.x),da=abs(an-ba);da=min(da,6.2832-da);float wd=.032+.016*r;float beam=exp(-da*da/(wd*wd))*exp(-r*.85)*(.72+.45*n(v*6.-vec2(T*.35,0.)));col+=vec3(1.,.80,.46)*beam*N*.85;",
"float hz=exp(-pow((u.x-W)/.13,2.))*smoothstep(H+.25,H-.12,u.y)*smoothstep(.12,.42,u.y);col+=vec3(.95,.66,.32)*hz*N*.16;",
// 燈室
"float gr=r*GS;float g=exp(-gr*gr*900.)*1.4+.0055/(gr+.012)*.9;g+=exp(-abs(v.y)*220.)*exp(-abs(v.x)*9.*GS)*.5;col+=vec3(1.,.83,.52)*g*I*(.94+.06*sin(T*17.));",
"vec2 vg=q-.5;col*=1.-dot(vg,vg)*.62;col+=(h(q*R+T)-.5)*.014;gl_FragColor=vec4(col*F,1.);}"].join("\n");
var SC={w:{W:1600,H:900,lamp:[.1717,.273],sea:.485,by:.40,gs:1.05,focus:[.45,.5]},t:{W:900,H:1600,lamp:[.232,.38],sea:.48,by:.45,gs:1.8,focus:[.5,.45]}};
function img(s){return new Promise(function(r,j){var i=new Image;i.onload=function(){r(i)};i.onerror=j;i.src=s})}
var sm=function(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
function state(t){return{I:sm(.9,1.15,t)*(t<1.5?.55+.45*Math.abs(Math.sin(t*23)):1),W:.30+1.05*sm(1.6,4.5,t),N:sm(1.35,2.1,t)*(1-.8*sm(4.3,5.2,t)),F:sm(0,.8,t),title:sm(3.9,5.2,t),sub:sm(4.9,5.8,t)}}
function play(o){
 var base=o.base||"intro/",END=7,por=innerHeight>innerWidth*1.05,k=por?"t":"w",C=SC[k],box=D.createElement("div"),done=false,raf=0,t0=0,af=D.activeElement,R=D.documentElement,ov=R.style.overflow;
 box.id="lhIntro";box.setAttribute("role","img");box.setAttribute("aria-label","燈塔，開場動畫");
 box.innerHTML='<style>#lhIntro{position:fixed;inset:0;z-index:2147483600;background:#040b18;overflow:hidden;visibility:visible!important;transition:opacity .7s;touch-action:none}#lhIntro *{visibility:visible}#lhIntro canvas,#lhIntro .st{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#lhIntro .ti{position:absolute;left:'+(por?50:56)+'%;top:'+(por?"74%":"72%")+';width:min('+(por?"62vw":"34vw")+',460px);transform:translate(-50%,-50%);opacity:0;will-change:opacity,transform}#lhIntro .ti img{display:block;width:100%;filter:drop-shadow(0 4px 18px #000b)}#lhIntro .su{margin:.5em 0 0;text-align:center;color:#ffe9bd;font:500 clamp(15px,1.5vw,20px)/1.5 "PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif;letter-spacing:.22em;text-indent:.22em;text-shadow:0 2px 8px #000,0 0 2px #000;opacity:0;white-space:nowrap}#lhIntro .sh{position:absolute;inset:0;background:linear-gradient(100deg,transparent 42%,#fff9 50%,transparent 58%);background-size:260% 100%;-webkit-mask:var(--m) center/100% 100%;mask:var(--m) center/100% 100%;mix-blend-mode:screen}#lhIntro button{position:absolute;right:calc(16px + env(safe-area-inset-right));top:calc(16px + env(safe-area-inset-top));min-width:76px;min-height:46px;border:1px solid #ffe3a866;border-radius:24px;background:#04102499;color:#ffeccb;font:600 16px "PingFang TC","Noto Sans TC",sans-serif;cursor:pointer}</style><canvas></canvas><div class="ti"><div style="position:relative"><img alt="" src="'+base+'title.webp?v=1"><div class="sh" style="--m:url('+base+'title.webp?v=1)"></div></div><p class="su">一盞燈，照亮每個家</p></div><button type="button">跳過</button>';
 var cv=box.querySelector("canvas"),ti=box.querySelector(".ti"),su=box.querySelector(".su"),sh=box.querySelector(".sh"),bt=box.querySelector("button");
 function key(e){if(e.key==="Tab")return;e.preventDefault();e.stopPropagation();fin()}
 function fin(){if(done)return;done=true;removeEventListener("keydown",key,true);box.style.opacity=0;setTimeout(function(){cancelAnimationFrame(raf);var x=gl&&gl.getExtension("WEBGL_lose_context");x&&x.loseContext();box.remove();R.style.overflow=ov;if(af&&af.focus&&af!==D.body)try{af.focus()}catch(e){}o.end&&o.end()},700)}
 bt.onclick=fin;addEventListener("keydown",key,true);R.appendChild(box);R.style.overflow="hidden";
 var gl=null,U={};
 function title(s){ti.style.opacity=s.title;ti.style.transform="translate(-50%,-50%) translateY("+(1-s.title)*14+"px) scale("+(.965+.035*s.title)+")";su.style.opacity=s.sub}
 function still(){cv.remove();var i=new Image;i.className="st";i.alt="";i.src=base+k+"_lit.webp?v=1";box.insertBefore(i,box.firstChild);ti.style.transition=su.style.transition="opacity 1.2s";setTimeout(function(){title({title:1,sub:1})},500);setTimeout(fin,3200)}
 function setup(a,b){gl=cv.getContext("webgl",{antialias:false,powerPreference:"high-performance"});if(!gl)return false;
  var P=gl.createProgram(),hi=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT),f=FS.replace(/LX/g,C.lamp[0].toFixed(4)).replace(/LY/g,C.lamp[1].toFixed(4)).replace(/IA/g,(C.W/C.H).toFixed(4)).replace(/BY/g,C.by.toFixed(4)).replace(/GS/g,C.gs.toFixed(2));if(!hi||!hi.precision)return false;
  [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,f]].forEach(function(z){var s=gl.createShader(z[0]);gl.shaderSource(s,z[1]);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost())console.warn(gl.getShaderInfoLog(s));gl.attachShader(P,s)});gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))return false;gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);var l=gl.getAttribLocation(P,"a");gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  [a,b].forEach(function(m,i){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,m);[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(function(z){gl.texParameteri(gl.TEXTURE_2D,z[0],z[1])})});
  "A B R S L T I W N F H".split(" ").forEach(function(n){U[n]=gl.getUniformLocation(P,n)});gl.uniform1i(U.A,0);gl.uniform1i(U.B,1);return true}
 var q=Math.min(1.5,devicePixelRatio||1),slow=0,last=0;
 function frame(t){var w=Math.round(innerWidth*q),h=Math.round(innerHeight*q),s=state(t);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h)}
  var va=w/h,ia=C.W/C.H,zm=1.06-.05*sm(0,END,t),sx=(va>ia?1:va/ia)/zm,sy=(va>ia?ia/va:1)/zm,cl=function(f,z){return Math.max(z/2,Math.min(1-z/2,f))};
  gl.uniform2f(U.R,w,h);gl.uniform2f(U.S,sx,sy);gl.uniform2f(U.L,cl(C.focus[0],sx),cl(C.focus[1],sy));gl.uniform1f(U.T,t);gl.uniform1f(U.I,s.I);gl.uniform1f(U.W,s.W);gl.uniform1f(U.N,s.N);gl.uniform1f(U.F,s.F);gl.uniform1f(U.H,C.sea);gl.drawArrays(gl.TRIANGLES,0,3);title(s);sh.style.backgroundPosition=(130-160*sm(5,6.3,t))+"% 0"}
 var boot=Promise.all([img(base+k+"_dark.webp?v=1"),img(base+k+"_lit.webp?v=1")]),late=setTimeout(function(){if(!t0)fin()},5000);
 boot.then(function(m){if(done)return;if(!setup(m[0],m[1])){clearTimeout(late);t0=1;return still()}
  cv.addEventListener("webglcontextlost",function(e){e.preventDefault();fin()});if(o.manual){t0=1;clearTimeout(late);o.manual(frame,cv);return}
  (o.ready||function(f){f()})(function(){if(done)return;clearTimeout(late);t0=last=performance.now();setTimeout(fin,END*1000+6000);(function lp(n){if(!box.isConnected)return;raf=requestAnimationFrame(lp);if(n-last>42&&++slow>10&&q>.7){q*=.75;slow=0}last=n;var t=(n-t0)/1000;if(t<0)t=0;frame(t);if(t>=END)fin()})(performance.now())})
 }).catch(function(){fin()});
 return{end:fin}}
window.LHIntro={play:play}})();
