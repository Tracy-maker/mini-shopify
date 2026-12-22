import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
type Pet = 'all' | 'dog' | 'cat';
type Routine = 'everyday' | 'play' | 'rest' | 'walk';
const pets: Pet[] = ['all','dog','cat'];
const routines: Routine[] = ['everyday','play','rest','walk'];
const petLabel: Record<Pet,string> = {all:'All pets',dog:'Dogs',cat:'Cats'};
const routineLabel: Record<Routine,string> = {everyday:'Everyday essentials',play:'Play & enrichment',rest:'Rest & comfort',walk:'Walk & adventure'};
const searchWord: Record<Routine,string> = {everyday:'',play:'toy',rest:'bed',walk:'leash'};

class YixCinema extends HTMLElement {
  private pet: Pet = 'all';
  private routine: Routine = 'everyday';
  private abort?: AbortController;
  private motion?: gsap.MatchMedia;
  private resize?: ResizeObserver;
  connectedCallback() {
    this.disconnectedCallback();
    this.abort = new AbortController();
    const signal = this.abort.signal;
    this.querySelectorAll<HTMLElement>('[data-controls]').forEach(el => el.hidden=false);
    this.addEventListener('click', this.onClick, {signal});
    const rail=this.querySelector<HTMLElement>('[data-rail]');
    if(rail){
      rail.addEventListener('scroll',this.updateRail,{signal,passive:true});
      this.resize=new ResizeObserver(this.updateRail);this.resize.observe(rail);
      this.updateRail();
    }
    this.sync();
    this.motion=gsap.matchMedia();
    this.motion.add('(prefers-reduced-motion: no-preference) and (min-width: 900px)',()=>{
      if(window.Shopify?.designMode) return;
      const hero=this.querySelector('[data-motion-hero]');
      const media=this.querySelector('[data-hero-media]');
      const copy=this.querySelector('[data-hero-copy]');
      if(hero && media && copy) {
        gsap.fromTo(copy,{y:24,opacity:0.4},{y:0,opacity:1,duration:0.85,ease:'power3.out'});
        gsap.to(media,{scale:1.20,yPercent:9,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}});
        gsap.to(copy,{yPercent:-12,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}});
      }
      const scene=this.querySelector('[data-motion-scene]');
      if(scene){
        const picture=scene.querySelector('.yc-scene__media .yc-cover');
        if(picture)gsap.fromTo(picture,{scale:1.24},{scale:1,ease:'none',scrollTrigger:{trigger:scene,start:'top bottom',end:'center center',scrub:true}});
        const sceneCopy=scene.querySelector('[data-scene-copy]');
        if(sceneCopy) gsap.fromTo(sceneCopy,{y:36,opacity:0.6},{y:0,opacity:1,duration:.8,ease:'power2.out',scrollTrigger:{trigger:sceneCopy,start:'top 88%',once:true}});
      }
      this.querySelectorAll('[data-reveal]').forEach(el => {
        gsap.fromTo(el,{y:32,opacity:0.65},{y:0,opacity:1,duration:.75,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 90%',once:true}});
      });
    });
  }
  disconnectedCallback(){
    this.abort?.abort();this.motion?.revert();this.resize?.disconnect();
  }
  private onClick=(event:MouseEvent)=>{
    if(!(event.target instanceof Element))return;
    const button=event.target.closest<HTMLButtonElement>('button');
    if(!button || !this.contains(button))return;
    const pet=button.dataset.pet as Pet | undefined;
    const routine=button.dataset.routine as Routine | undefined;
    if(pet && pets.includes(pet)){this.pet=pet;this.sync();}
    if(routine && routines.includes(routine)){this.routine=routine;this.sync();}
    if(button.hasAttribute('data-rail-prev') || button.hasAttribute('data-rail-next')){
      const rail=this.querySelector<HTMLElement>('[data-rail]');
      const card=rail?.querySelector<HTMLElement>('.yc-category');
      if(rail && card)rail.scrollBy({left:(card.offsetWidth+12)*(button.hasAttribute('data-rail-prev')?-1:1),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }
  };
  private updateRail=()=>{
    const rail=this.querySelector<HTMLElement>('[data-rail]');
    const controls=this.querySelector<HTMLElement>('[data-rail-controls]');
    if(!rail || !controls)return;
    const max=rail.scrollWidth-rail.clientWidth;
    controls.hidden=max<3;
    const prev=this.querySelector<HTMLButtonElement>('[data-rail-prev]');
    const next=this.querySelector<HTMLButtonElement>('[data-rail-next]');
    if(prev)prev.disabled=rail.scrollLeft<3;
    if(next)next.disabled=rail.scrollLeft>=max-3;
  };
  private sync(){
    this.querySelectorAll<HTMLButtonElement>('[data-pet]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.pet===this.pet)));
    this.querySelectorAll<HTMLButtonElement>('[data-routine]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.routine===this.routine)));
    this.querySelectorAll<HTMLImageElement>('[data-portrait]').forEach(img=>{
      const active=img.dataset.portrait===this.pet;
      img.classList.toggle('is-current',active);img.setAttribute('aria-hidden',String(!active));
    });
    const summary=this.querySelector('[data-summary]');
    if(summary)summary.textContent= `${routineLabel[this.routine]} · ${petLabel[this.pet]}`;
    const result=this.querySelector<HTMLAnchorElement>('[data-result]');
    const q=[this.pet==='all'?'':this.pet,searchWord[this.routine]].filter(Boolean).join(' ');
    if(result) result.href=q?(this.dataset.searchUrl||'/search')+'?'+new URLSearchParams({type:'product',q}):(this.dataset.catalogUrl||'/collections/all');
  }
}
declare global { interface Window {Shopify?: {designMode?: boolean}} }
if(!customElements.get('yix-cinema'))customElements.define('yix-cinema',YixCinema);
