(()=>{
'use strict'
const root=document.documentElement, canvas=document.getElementById('motion-art')
const host=canvas.parentElement,ctx=canvas.getContext('2d'),page=document.currentScript.dataset.page
const btn=document.querySelector('.motion'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
const home=page==='index', PI=Math.PI, {sin,cos}=Math
let paused=reduce.matches,visible=true,frame=0,last=0,t=0,w=0,h=0,px=0,py=0,dx=0,dy=0,seed=17
try{paused=paused||localStorage.getItem('funa-motion')==='off'}catch{}
function rng(){return (seed=seed*16807%2147483647)/2147483647}
const gold='255,207,116',ice='145,255,240',blue='72,135,255',jade='15,246,194',violet='152,90,255'
const hues=({about:[gold,jade],awards:[gold,gold],gallery:[violet,blue],books:[gold,violet],synapse:[ice,jade],danao:[blue,ice],talas:[violet,ice],news:[violet,blue],research:[blue,jade],contact:[jade,violet]})[page]||[jade,violet]
const rgba=(c,a)=>'rgba('+c+','+a+')'
const stars=Array.from({length:home?150:55},()=>[rng(),rng(),rng(),rng()*6])
const sparks=Array.from({length:home?43:18},()=>[rng(),rng(),rng(),rng()*6])
const branches=[]
function grow(x,y,a,r,n){
 const X=x+r*cos(a),Y=y+r*sin(a)
 branches.push([x,y,X,Y,n,rng()*5])
 if(n>0){grow(X,Y,a-.18-rng()*.62,r*(.57+rng()*.23),n-1);grow(X,Y,a+.16+rng()*.62,r*(.56+rng()*.24),n-1)}
}
grow(1.03,.06,2.62,.134,5);grow(.51,1.04,-1.12,.12,5);grow(-.02,.31,-.8,.085,4);grow(.98,.96,-2.48,.115,4)
const sprites={}
function glow(x,y,r,c,a){
 if(!sprites[c]){
 const s=document.createElement('canvas');s.width=s.height=96
 const k=s.getContext('2d'),g=k.createRadialGradient(48,48,0,48,48,48)
 for(const [at,f] of [[0,1],[.07,.85],[.21,.33],[.48,.09],[1,0]])g.addColorStop(at,rgba(c,f))
 k.fillStyle=g;k.fillRect(0,0,96,96);sprites[c]=s
 }
 ctx.globalAlpha=Math.min(1,a);ctx.drawImage(sprites[c],x-r,y-r,2*r,2*r);ctx.globalAlpha=1
}
function ribbon(k,color){
 const lines=home?48:28
 const grad=ctx.createLinearGradient(0,0,w,0)
 for(const [x,v] of [[0,.32],[.18,.045],[.35,.08],[.55,.9],[.72,.74],[.93,1],[1,.85]])grad.addColorStop(x,rgba(color,v))
 ctx.strokeStyle=grad
 const phase=t*.46+k*1.3,base=home&&w<690?.72:.5
 for(let i=0;i<lines;i++){
 const n=i/(lines-1),wobble=n*.64
 ctx.beginPath()
 for(let j=0;j<=84;j++){
 const x=j/84
 const wave=.17*sin(6.7*x+phase+wobble)+.066*cos(12*x-t*.38+k+n*.96)
 const y=base+wave+(k-1)*.145+.17*cos(4*x+phase*.45)*n+py*.048+(n-.5)*.08
 const Y=h*(home&&w<690?base+(y-base)*.64:y)
 if(j===0)ctx.moveTo(0,Y);else ctx.lineTo(x*w,Y)
 }
 ctx.lineWidth=i%6===0?1.1:.56
 ctx.globalAlpha=.10+.32*(1-n)**3;ctx.stroke()
 ctx.lineWidth=home?16:8;ctx.globalAlpha=.012+.035*(1-n)**4;ctx.stroke()
 }
 ctx.globalAlpha=1
}
function draw(){
 ctx.clearRect(0,0,w,h)
 ctx.globalCompositeOperation='lighter'
 glow(w*(.74+.11*cos(t*.37)),h*(.45+.17*sin(t*.45)),w*.56,hues[0],.32)
 glow(w*(.89+.12*sin(t*.3)),h*.45,w*.46,hues[1],.43)
 ribbon(0,hues[1]);ribbon(1,hues[0]);ribbon(2,blue)
 for(const [u,v,r,s] of stars){
 const x=u*w+px*r*9,y=v*h+py*r*8
 ctx.fillStyle=rgba('218,244,255',.44+.32*sin(t*(.8+r)+s));ctx.beginPath();ctx.arc(x,y,.25+r*.8,0,2*PI);ctx.fill()
 }
 const point=(x,y)=>[x*w+sin(6*y+t*.62)*8+px*17,y*h+cos(5*x+t*.57)*8+py*15]
 for(const [u,v,U,V,n,s] of branches){
 const [x,y]=point(u,v),[X,Y]=point(U,V),q=(t*.56+s)%1
 const col=u<.4?gold:ice
 ctx.lineWidth=.45+n*.23;ctx.strokeStyle=rgba(col,.15+.036*n);ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((x+X)/2+5*sin(s+t*.5),(y+Y)/2,X,Y);ctx.stroke()
 if(n>1){glow(X,Y,6+n*3,col,.48+.35*sin(t*1.6+s));glow(x+(X-x)*q+10*q*(1-q)*sin(s+t*.5),y+(Y-y)*q,5+n,col,.95)}
 }
 for(const [u,v,r,s] of sparks){
 const x=u*w+19*sin(t*.48+s)+px*22*r,y=((v+1-(t*(.012+.019*r))%1)%1)*h+10*cos(t*.6+s)
 const power=.58+.39*sin(t*(1.7+r)+s)
 glow(x,y,5+13*r,gold,power);glow(x,y,2+r*3,'255,242,192',power)
 }
 ctx.globalCompositeOperation='source-over'
}
function resize(){
 w=host.clientWidth;h=host.clientHeight
 const d=Math.min(devicePixelRatio||1,1.45,1800/Math.max(1,w))
 canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);draw()
}
function tick(now){
 if(now-last>=32){t+=Math.min(.065,(now-last)/1000);last=now;px+=(dx-px)*.09;py+=(dy-py)*.09;draw()}
 frame=requestAnimationFrame(tick)
}
function run(){
 cancelAnimationFrame(frame);frame=0
 if(!paused&&visible&&!document.hidden){last=performance.now();frame=requestAnimationFrame(tick)}
}
function sync(){
 root.classList.toggle('quiet',paused);document.body.classList.toggle('still',paused)
 btn.textContent=paused?'▷  Play':'Ⅱ  Pause';btn.setAttribute('aria-label',paused?'Play animation':'Pause animation')
 run()
}
btn.onclick=()=>{paused=!paused;try{localStorage.setItem('funa-motion',paused?'off':'on')}catch{}sync()}
reduce.addEventListener('change',ev=>{paused=ev.matches;sync()})
host.addEventListener('pointermove',e=>{const r=host.getBoundingClientRect();dx=(e.clientX-r.left)/w-.5;dy=(e.clientY-r.top)/h-.5},{passive:true})
host.addEventListener('pointerleave',()=>{dx=dy=0})
new ResizeObserver(resize).observe(host)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;run()}).observe(host)
document.addEventListener('visibilitychange',run)
resize();sync()
const reel=document.querySelector('.selected-work')
if(reel){
 const items=[...reel.querySelectorAll('.headline')];let current=0,manual=false
 const show=dir=>{items[current].hidden=true;current=(current+items.length+dir)%items.length;items[current].hidden=false}
 for(const b of reel.querySelectorAll('button'))b.onclick=()=>{manual=true;show(Number(b.dataset.dir))}
 setInterval(()=>{if(!manual&&!paused&&visible&&!document.hidden&&!reel.matches(':hover,:focus-within'))show(1)},9500)
}
if(!paused)for(const el of document.querySelectorAll('.hero h1,.hero-intro,.portrait,.band h1')){const a=el.animate([{opacity:.15,transform:'translateY(9px)',filter:'blur(4px)'},{opacity:1,transform:'none',filter:'blur(0px)'}],{duration:850,easing:'ease-out'});btn.addEventListener('click',()=>a.finish(),{once:true})}
})()