// Ribbon Glow 3 — Originkit. Field and dark-ground finish combined in one pass.
const hero=document.querySelector('.edition-hero');
const canvas=hero.querySelector('canvas');
const gl=canvas.getContext('webgl2',{alpha:false,antialias:false});
if(gl) start();
function start(){
  const program=gl.createProgram();
  function attach(type,src){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,src);gl.compileShader(shader);
    gl.attachShader(program,shader);
  }
  attach(gl.VERTEX_SHADER,`#version 300 es
  const vec2 P[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3));
  void main(){gl_Position=vec4(P[gl_VertexID],0,1);}`);
  attach(gl.FRAGMENT_SHADER,`#version 300 es
  precision highp float;
  uniform vec2 res,mouse,vel;uniform float time,hover;out vec4 o;
  void main(){
    vec2 pos=(gl_FragCoord.xy-.5*res)/res.y,d=pos-mouse;
    float w=hover*exp(-dot(d,d)/.09),a=w*1.25;
    pos=mouse+mat2(cos(a),sin(a),-sin(a),cos(a))*d*(1.-.3*w)-vel*w*.18;
    // Slow drift across the banner continues while the pointer is at rest.
    pos-=vec2(.15*sin(time*.22),.065*sin(time*.29));
    float tilt=.13*sin(time*.18);
    pos=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*pos/1.15;
    float t=time*.49+12.,breath=(-sin(time*.735)+sin(time*.49+1.))*.15+.85;
    vec3 col=vec3(0.);
    for(int i=1;i<=84;i++){
      float n=float(i),q=n/84.*6.2831853,s=sin(q);
      vec2 heart=vec2(16.*s*s*s,13.*cos(q)-5.*cos(2.*q)-2.*cos(3.*q)-cos(4.*q))*.022*breath;
      vec2 u=pos-heart-.04*vec2(sin(q*1.2+t),sin(q*1.2-t));
      float k=sin(n*.16+t*1.2+q*2.)*.5+.5;
      col+=.0035/(dot(u,u)+.0015)*mix(vec3(.012,.06,.78),vec3(.09,.65,1.),k)*(.62+.5*k)*exp2(-length(u)*.8);
    }
    vec3 x=col*.62;
    col=pow(clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.),vec3(.85,.92,.98));
    col*=1.-smoothstep(.5,1.6,length(pos))*.07;
    vec3 bg=vec3(.012,.03,.085);o=vec4(bg+col*(1.-bg),1.);
  }`);
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS)){canvas.hidden=true;return}
  gl.useProgram(program);
  const loc=Object.fromEntries(['res','time','hover','mouse','vel'].map(k=>[k,gl.getUniformLocation(program,k)]));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia("(pointer: coarse), (max-width: 720px)");
  let inside=false,visible=false,frame=0,x=0,y=0,vx=0,vy=0,on=0;
  hero.onpointermove=e=>{const b=hero.getBoundingClientRect(),nx=(e.clientX-b.left-b.width/2)/b.height,ny=(b.height/2-e.clientY+b.top)/b.height;vx=nx-x;vy=ny-y;x=nx;y=ny;inside=true};
  hero.onpointerleave=()=>inside=false;
  function draw(ms){
    frame=0;if(!visible||document.hidden)return;
    const scale=Math.min(devicePixelRatio,1,1100/hero.clientWidth);
    const width=Math.round(hero.clientWidth*scale),height=Math.round(hero.clientHeight*scale);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    gl.viewport(0,0,width,height);gl.uniform2f(loc.res,width,height);
    const seconds = reduced.matches ? 0 : ms / 1000;
    gl.uniform1f(loc.time, seconds);
    if (mobile.matches && !reduced.matches) {
      // Sweep through the ribbon with a virtual pointer, including directional drag.
      const reachX = Math.min(.34, .42 * width / height);
      const phase = seconds * 1.65;
      gl.uniform2f(loc.mouse, reachX * Math.sin(phase), .25 * Math.sin(1.7 * phase + .5));
      gl.uniform2f(loc.vel, reachX * 1.45 * Math.cos(phase), .52 * Math.cos(1.7 * phase + .5));
      gl.uniform1f(loc.hover, 1.55);
    } else {
      on += ((inside ? 1 : 0) - on) * .12;
      gl.uniform1f(loc.hover, reduced.matches ? 0 : on);
      gl.uniform2f(loc.mouse, x, y);
      gl.uniform2f(loc.vel, vx, vy);
      vx *= .9;
      vy *= .9;
    }
    gl.drawArrays(gl.TRIANGLES,0,3);if(!reduced.matches)schedule()
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()}).observe(hero);
  new ResizeObserver(schedule).observe(hero);reduced.addEventListener('change',schedule);document.addEventListener('visibilitychange',schedule)
}
