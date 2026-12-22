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
  private film?: HTMLElement;
  private stage?: HTMLElement;
  private filmFrame = 0;
  private motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  private screenPreference = matchMedia('(min-height: 500px)');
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
    this.film=this.querySelector<HTMLElement>('[data-film]') ?? undefined;
    this.stage=this.querySelector<HTMLElement>('[data-stage]') ?? undefined;
    window.addEventListener('scroll',this.queueFilm,{signal,passive:true});
    window.addEventListener('resize',this.configureFilm,{signal,passive:true});
    this.motionPreference.addEventListener('change',this.configureFilm,{signal});
    this.screenPreference.addEventListener('change',this.configureFilm,{signal});
    this.configureFilm();
    this.motion=gsap.matchMedia();
    this.motion.add('(prefers-reduced-motion: no-preference) and (min-width: 900px)',()=>{
      if(window.Shopify?.designMode) return;
      this.querySelectorAll('[data-reveal]').forEach(el => {
        gsap.fromTo(el,{y:32,opacity:0.65},{y:0,opacity:1,duration:.75,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 90%',once:true}});
      });
    });
  }
  disconnectedCallback(){
    this.abort?.abort();this.motion?.revert();this.resize?.disconnect();cancelAnimationFrame(this.filmFrame);this.filmFrame=0;this.resetFilm();
  }
  private resetFilm(){
    this.film?.classList.remove('yc-film--active');
    this.querySelectorAll<HTMLElement>('[data-chapter]').forEach(el=>{
      el.style.removeProperty('opacity');el.style.removeProperty('pointer-events');el.removeAttribute('inert');el.removeAttribute('aria-hidden');
      el.querySelector<HTMLElement>('.yc-film__image')?.style.removeProperty('transform');
      const copy=el.querySelector<HTMLElement>('[data-chapter-copy]');copy?.style.removeProperty('transform');copy?.style.removeProperty('opacity');
    });
    const controls=this.querySelector<HTMLElement>('[data-film-controls]');if(controls) controls.hidden=true;
  }
  private configureFilm=()=>{
    if(!this.film||!this.stage)return;
    if(this.film.dataset.enabled==='false'||this.motionPreference.matches||!this.screenPreference.matches||window.Shopify?.designMode){this.resetFilm();return;}
    this.film.classList.add('yc-film--active');
    const controls=this.querySelector<HTMLElement>('[data-film-controls]');if(controls) controls.hidden=false;
    this.queueFilm();
  };
  private queueFilm=()=>{
    if(!this.film?.classList.contains('yc-film--active')||this.filmFrame)return;
    this.filmFrame=requestAnimationFrame(this.drawFilm);
  };
  private drawFilm=()=>{
    this.filmFrame=0;
    if(!this.film||!this.stage||!this.film.classList.contains('yc-film--active'))return;
    const clamp=(v:number)=>Math.min(1,Math.max(0,v));
    const top=parseFloat(getComputedStyle(this.stage).top)||0;
    const travel=Math.max(1,this.film.offsetHeight-this.stage.offsetHeight);
    const progress=clamp((top-this.film.getBoundingClientRect().top)/travel);
    const t=progress*2.5;
    const active=Math.min(2,Math.floor(t+.2));
    this.querySelectorAll<HTMLElement>('[data-chapter]').forEach((el,i)=>{
      const local=t-i;
      const opacity=i===0?1-clamp((local-.75)/.25):clamp((local+.25)/.25)*(i===2?1:1-clamp((local-.75)/.25));
      el.style.opacity=String(opacity);
      el.style.pointerEvents=i===active?'auto':'none';
      el.toggleAttribute('inert',i!==active);el.setAttribute('aria-hidden',String(i!==active));
      const image=el.querySelector<HTMLElement>('.yc-film__image');
      const copy=el.querySelector<HTMLElement>('[data-chapter-copy]');
      if(image)image.style.transform=`scale(${1.01+clamp(local+.25)*.19}) translateY(${clamp(local+.25)*1.8}%)`;
      if(copy){copy.style.transform=`translateY(${-clamp(local)*55+(1-opacity)*24}px)`;copy.style.opacity=String(clamp(opacity*1.6));}
    });
    this.querySelectorAll<HTMLButtonElement>('[data-chapter-index]').forEach((btn,i)=>btn.setAttribute('aria-current',String(i===active)));
    const bar=this.querySelector<HTMLElement>('[data-film-progress]');if(bar)bar.style.width=`${progress*100}%`;
  };
  private onClick=(event:MouseEvent)=>{
    if(!(event.target instanceof Element))return;
    const button=event.target.closest<HTMLButtonElement>('button');
    if(!button || !this.contains(button))return;
    if(button.hasAttribute('data-chapter-index')&&this.film&&this.stage){
      const i=Number(button.dataset.chapterIndex);
      if(Number.isInteger(i)&&i>=0&&i<=2){
        const top=parseFloat(getComputedStyle(this.stage).top)||0;
        const travel=Math.max(1,this.film.offsetHeight-this.stage.offsetHeight);
        window.scrollTo({top:window.scrollY+this.film.getBoundingClientRect().top-top+travel*i/2.5,behavior:'smooth'});
      }
    }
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
