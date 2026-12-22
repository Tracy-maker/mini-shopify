/*!
The MIT License

Copyright © 2010-2026 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

*/
import {
  AmbientLight, CanvasTexture, DirectionalLight, Group, HemisphereLight,
  LatheGeometry, Mesh, MeshStandardMaterial, MeshBasicMaterial, PerspectiveCamera,
  PlaneGeometry, Scene, SphereGeometry, TorusGeometry, Vector2, WebGLRenderer, ACESFilmicToneMapping,
  SRGBColorSpace
} from 'three';

const finishes = { sage: '#8b9a79', oat: '#d6c2a5', charcoal: '#495650' } as const;
type Finish = keyof typeof finishes;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v:number,min:number,max:number)=>Math.min(max,Math.max(min,v));

function ceramicProfile(points:number[][], fluted=false) {
  const geo = new LatheGeometry(points.map(([x,y])=>new Vector2(x,y)),96);
  if(fluted) {
    const p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i), y=p.getY(i), z=p.getZ(i), r=Math.hypot(x,z);
      if(r>.8 && y>.09 && y<.68 && r>1.10){
        const theta=Math.atan2(z,x);
        const amount=.028*Math.sin(theta*36)*Math.sin(Math.PI*clamp((y-.09)/.59,0,1));
        p.setXYZ(i,x*(1+amount/r),y,z*(1+amount/r));
      }
    }
    geo.computeVertexNormals();
  }
  return geo;
}

class YixProduct3D extends HTMLElement {
  private renderer?: WebGLRenderer;
  private scene?: Scene;
  private camera?: PerspectiveCamera;
  private root?: Group;
  private parts: Group[]=[];
  private ceramic?: MeshStandardMaterial;
  private observer?: IntersectionObserver;
  private resize?: ResizeObserver;
  private abort?: AbortController;
  private frame=0;
  private active=false;
  private failed=false;
  private angle=-.38;
  private pitch=0;
  private targetAngle=-.38;
  private targetPitch=0;
  private separation=0;
  private targetSeparation=0;
  private dragging?: {x:number,y:number,id:number};
  private hero=false;
  private viewport?: HTMLElement;
  private shadowTexture?: CanvasTexture;
  private finish:Finish='sage';

  connectedCallback(){
    if(this.abort)return;
    this.hero=this.hasAttribute('data-hero-model');
    this.viewport=this.querySelector<HTMLElement>('[data-model-viewport]')??undefined;
    if(!this.viewport)return;
    if(this.hero && innerHeight<600)return;
    this.abort=new AbortController();
    const signal=this.abort.signal;
    this.observer=new IntersectionObserver(entries=>{
      this.active=entries[0].isIntersecting;
      if(this.active && !this.renderer && !this.failed)this.setup();
      if(this.active)this.requestDraw();
      else {cancelAnimationFrame(this.frame);this.frame=0;}
    },{rootMargin:'0px',threshold:0.05});
    this.observer.observe(this);
    this.addEventListener('click',this.onClick,{signal});
    if(!this.hero){
      this.viewport.addEventListener('pointerdown',this.pointerDown,{signal});
      this.viewport.addEventListener('pointermove',this.pointerMove,{signal});
      this.viewport.addEventListener('pointerup',this.pointerEnd,{signal});
      this.viewport.addEventListener('pointercancel',this.pointerEnd,{signal});
      this.viewport.addEventListener('lostpointercapture',this.pointerEnd,{signal});
      this.viewport.addEventListener('keydown',this.onKey,{signal});
    }else{
      window.addEventListener('scroll',this.onScroll,{signal,passive:true});
      this.viewport.addEventListener('pointermove',e=>{
        if(e.pointerType!=='mouse'||reduced.matches)return;
        const r=this.viewport!.getBoundingClientRect();
        this.targetAngle=-.38+clamp((e.clientX-r.left)/r.width-.5,-.5,.5)*1.4;
        this.targetPitch=clamp((e.clientY-r.top)/r.height-.5,-.5,.5)*.18;
        this.requestDraw();
      },{signal,passive:true});
    }
    reduced.addEventListener('change',()=>{this.targetPitch=0;this.requestDraw();},{signal});
  }

  private setup(){
    try{
      const viewport=this.viewport!;
      const renderer=new WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
      this.renderer=renderer;
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
      renderer.outputColorSpace=SRGBColorSpace;
      renderer.toneMapping=ACESFilmicToneMapping;
      renderer.toneMappingExposure=1.18;
      renderer.setClearColor(0x000000,0);
      renderer.domElement.setAttribute('aria-hidden','true');
      renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();this.fail();},{signal:this.abort!.signal});
      const scene=new Scene();this.scene=scene;
      const camera=new PerspectiveCamera(35,1,.1,50);this.camera=camera;
      camera.position.set(4.6,3.25,5.6);camera.lookAt(0,.64,0);
      scene.add(new HemisphereLight(0xfff7e6,0xa2a999,2.1),new AmbientLight(0xffffff,.55));
      const key=new DirectionalLight(0xffedd3,3.1);key.position.set(-3,5,4);scene.add(key);
      const fill=new DirectionalLight(0xd9e9ff,1.4);fill.position.set(4,2,-3);scene.add(fill);
      const rim=new DirectionalLight(0xffffff,1.5);rim.position.set(0,5,-4);scene.add(rim);
      const root=new Group();this.root=root;scene.add(root);
      this.ceramic=new MeshStandardMaterial({color:finishes[this.finish],roughness:.32,metalness:.03});
      const rubber=new MeshStandardMaterial({color:'#3e443c',roughness:.9});
      const steel=new MeshStandardMaterial({color:'#d9d8ce',roughness:.23,metalness:.56});
      const outer=new Group(), insert=new Group(), base=new Group();this.parts=[outer,insert,base];root.add(outer,insert,base);
      const shell=ceramicProfile([[0,.13],[.83,.13],[1.02,.14],[1.12,.19],[1.17,.28],[1.22,.44],[1.27,.63],[1.31,.76],[1.32,.84],[1.29,.89],[1.24,.89],[1.19,.85],[1.16,.71],[1.12,.54],[1.03,.33],[.9,.24],[0,.24]],true);
      outer.add(new Mesh(shell,this.ceramic));
      // Three small embossed accents make the orientation legible during rotation.
      const accent = new MeshStandardMaterial({color:'#b9a77b',roughness:.38,metalness:.4});
      for(let i=-1;i<=1;i++){
        const dot=new Mesh(new SphereGeometry(.046,12,8),accent);
        const theta=i*.09;
        dot.scale.set(1,1,.42);dot.position.set(Math.sin(theta)*1.205,.44+(i===0?.062:0),Math.cos(theta)*1.205);
        dot.rotation.y=theta;outer.add(dot);
      }
      const bowl=ceramicProfile([[0,.25],[.75,.25],[.88,.27],[1.01,.37],[1.08,.51],[1.16,.72],[1.21,.81],[1.25,.84],[1.25,.88],[1.21,.90],[1.17,.86],[1.12,.73],[1.04,.52],[.96,.39],[.84,.33],[0,.33]]);
      insert.add(new Mesh(bowl,steel));
      const lip=new Mesh(new TorusGeometry(1.23,.032,12,96),steel);lip.rotation.x=Math.PI/2;lip.position.y=.866;insert.add(lip);
      const ring=new Mesh(new TorusGeometry(.96,.075,16,96),rubber);ring.rotation.x=Math.PI/2;ring.position.y=.095;base.add(ring);
      // A soft contact shadow is generated locally, with no image or network requests.
      const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;
      const ctx=canvas.getContext('2d');
      if(ctx){
        const g=ctx.createRadialGradient(64,64,8,64,64,64);g.addColorStop(0,'rgba(24,30,24,.36)');g.addColorStop(.5,'rgba(24,30,24,.21)');g.addColorStop(1,'rgba(24,30,24,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
        this.shadowTexture=new CanvasTexture(canvas);
        const shadow=new Mesh(new PlaneGeometry(4.1,4.1),new MeshBasicMaterial({map:this.shadowTexture,transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=-.08;scene.add(shadow);
      }
      viewport.append(renderer.domElement);
      this.resize=new ResizeObserver(this.size);this.resize.observe(viewport);
      this.size();this.render();
      this.classList.add('is-3d-ready');
      this.querySelectorAll<HTMLElement>('[data-model-controls]').forEach(e=>e.hidden=false);
      if(!this.hero){viewport.tabIndex=0;viewport.setAttribute('aria-label','Interactive 3D bowl. Drag or use arrow keys to rotate.');}
      this.requestDraw();
    }catch{this.fail();}
  }

  private size=()=>{
    if(!this.renderer||!this.camera||!this.viewport)return;
    const w=this.viewport.clientWidth,h=this.viewport.clientHeight;
    if(!w||!h)return;
    this.renderer.setSize(w,h,false);this.camera.aspect=w/h;
    this.camera.fov=w/h<.9?41:(this.hero?30:35);this.camera.updateProjectionMatrix();this.requestDraw();
  };
  private onScroll=()=>{
    if(!this.active||reduced.matches)return;
    const section=this.closest('[data-film]'),stage=this.closest('[data-stage]');
    if(!section||!stage)return;
    const travel=Math.max(1,(section as HTMLElement).offsetHeight-(stage as HTMLElement).offsetHeight);
    const progress=clamp(-section.getBoundingClientRect().top/travel,0,1);
    this.targetAngle=-.38+progress*3.2;this.targetPitch=progress*.18;this.requestDraw();
  };
  private pointerDown=(e:PointerEvent)=>{
    if(!this.renderer||e.button!==0)return;
    this.dragging={x:e.clientX,y:e.clientY,id:e.pointerId};this.viewport?.setPointerCapture(e.pointerId);
  };
  private pointerMove=(e:PointerEvent)=>{
    if(!this.dragging||this.dragging.id!==e.pointerId)return;
    this.targetAngle+=(e.clientX-this.dragging.x)*.012;
    this.targetPitch=clamp(this.targetPitch+(e.clientY-this.dragging.y)*.006,-.35,.35);
    this.dragging={x:e.clientX,y:e.clientY,id:e.pointerId};this.requestDraw();
  };
  private pointerEnd=()=>{this.dragging=undefined;};
  private onKey=(e:KeyboardEvent)=>{
    const directions:Record<string,number>={ArrowLeft:-1,ArrowRight:1};
    if(e.key in directions){e.preventDefault();this.targetAngle+=directions[e.key]*.45;this.requestDraw();}
  };
  private onClick=(e:MouseEvent)=>{
    if(!(e.target instanceof Element)||this.hero||!this.renderer)return;
    const btn=e.target.closest<HTMLButtonElement>('button');if(!btn||!this.contains(btn))return;
    if(btn.dataset.finish && btn.dataset.finish in finishes){
      this.finish=btn.dataset.finish as Finish;this.ceramic?.color.set(finishes[this.finish]);
      this.querySelectorAll<HTMLButtonElement>('[data-finish]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
      const label=this.querySelector('[data-finish-name]');if(label)label.textContent=btn.getAttribute('aria-label')||this.finish;
    }
    if(btn.hasAttribute('data-model-explode')){
      this.targetSeparation=this.targetSeparation?0:1;
      btn.setAttribute('aria-pressed',String(!!this.targetSeparation));
      btn.textContent=this.targetSeparation?'Reassemble':'Explore construction';
    }
    if(btn.hasAttribute('data-model-turn'))this.targetAngle+=Number(btn.dataset.modelTurn)*Math.PI/3;
    if(btn.hasAttribute('data-model-reset')){
      this.targetAngle=-.38;this.targetPitch=0;this.targetSeparation=0;
      const explode=this.querySelector('[data-model-explode]');explode?.setAttribute('aria-pressed','false');if(explode)explode.textContent='Explore construction';
    }
    this.requestDraw();
  };
  private requestDraw=()=>{if(this.active&&this.renderer&&!this.frame)this.frame=requestAnimationFrame(this.draw);};
  private draw=()=>{
    this.frame=0;if(!this.active||!this.renderer)return;
    const factor=reduced.matches?1:.16;
    this.angle+=(this.targetAngle-this.angle)*factor;
    this.pitch+=(this.targetPitch-this.pitch)*factor;
    this.separation+=(this.targetSeparation-this.separation)*factor;
    this.render();
    if(Math.abs(this.targetAngle-this.angle)+Math.abs(this.targetPitch-this.pitch)+Math.abs(this.targetSeparation-this.separation)>.003)this.requestDraw();
  };
  private render(){
    if(!this.renderer||!this.scene||!this.camera||!this.root)return;
    this.root.rotation.y=this.angle;this.root.rotation.x=this.pitch;
    this.parts[0].position.y=.30*this.separation;
    this.parts[1].position.y=1.05*this.separation;
    this.parts[2].position.y=-.1*this.separation;
    this.camera.lookAt(0,.61+this.separation*.33,0);
    this.renderer.render(this.scene,this.camera);
  }
  private fail(){
    this.failed=true;this.classList.remove('is-3d-ready');this.querySelectorAll<HTMLElement>('[data-model-controls]').forEach(e=>e.hidden=true);
    this.viewport?.removeAttribute('tabindex');this.viewport?.removeAttribute('aria-label');
    this.dispose();
  }
  private dispose(){
    cancelAnimationFrame(this.frame);this.frame=0;this.resize?.disconnect();
    this.scene?.traverse(o=>{if(o instanceof Mesh){o.geometry.dispose();const m=Array.isArray(o.material)?o.material:[o.material];m.forEach(x=>x.dispose());}});
    this.shadowTexture?.dispose();this.renderer?.domElement.remove();this.renderer?.dispose();this.renderer=undefined;this.scene=undefined;this.root=undefined;
  }
  disconnectedCallback(){
    this.abort?.abort();this.abort=undefined;this.observer?.disconnect();this.dispose();this.active=false;this.failed=false;this.classList.remove('is-3d-ready');
  }
}
if(!customElements.get('yix-product-3d'))customElements.define('yix-product-3d',YixProduct3D);
