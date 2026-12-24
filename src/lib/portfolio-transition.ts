/** Shared-element transition between the home stack and the case-study grid.
 *  Measure actual rendered geometry so the same movement adapts to viewport,
 *  font and content changes, including when clicked partway through hover. */
type View = 'home' | 'work';
type Card = {
  slug: string; element: HTMLElement; cx: number; cy: number;
  width: number; height: number; rotation: number; radius: string; shadow: string; opacity: string;
};

export function initPortfolioTransition() {
  const stage = document.querySelector<HTMLElement>('.portfolio-stage');
  if (!stage || stage.dataset.initialized) return;
  const hero = stage.querySelector<HTMLElement>('.home-hero');
  const stack = stage.querySelector<HTMLAnchorElement>('.case-stack');
  const intro = stage.querySelector<HTMLElement>('.intro');
  const panel = stage.querySelector<HTMLElement>('.case-studies-panel');
  const heading = stage.querySelector<HTMLElement>('.case-studies-heading');
  const close = stage.querySelector<HTMLButtonElement>('.case-studies-close');
  if (!hero || !stack || !intro || !panel || !heading || !close) return;
  stage.dataset.initialized = 'true';
  const captions = [...panel.querySelectorAll<HTMLElement>('.case-study-caption-inner')];
  const workCards = [...panel.querySelectorAll<HTMLElement>('.work-thumbnail')];
  let current: View = 'home';
  let desired: View = 'home';
  let busy = false;
  let pointerOpen = false;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const compact = window.matchMedia('(max-width: 720px)');
  const spring = 'cubic-bezier(.2,.8,.24,1.025)';
  const easing = 'cubic-bezier(.2,.75,.25,1)';
  const animations = new Set<Animation>();

  function cards(view: View): Card[] {
    const root = view === 'home' ? stack! : panel!;
    return [...root.querySelectorAll<HTMLElement>('.stack-card')].map(element => {
      const rect = element.getBoundingClientRect();
      const css = getComputedStyle(element);
      const matrix = css.transform === 'none' ? new DOMMatrix() : new DOMMatrix(css.transform);
      return {
        slug: element.dataset.project!, element, cx: rect.left + rect.width / 2,
        cy: rect.top + rect.height / 2,
        // The expanded card can be scaled by its link wrapper during hover.
        // Its unrotated bounding box includes that scale; the stack needs
        // its original layout dimensions because its cards are rotated.
        width: view === 'work' ? rect.width : parseFloat(css.width),
        height: view === 'work' ? rect.height : parseFloat(css.height),
        rotation: Math.atan2(matrix.b, matrix.a) * 180 / Math.PI,
        radius: css.borderRadius, shadow: css.boxShadow, opacity: css.opacity
      };
    });
  }
  function setView(view: View) {
    stage!.dataset.view = view;
    hero!.hidden = view !== 'home';
    hero!.inert = view !== 'home';
    panel!.hidden = view !== 'work';
    panel!.inert = true;
    stack!.setAttribute('aria-expanded', String(view === 'work'));
  }
  function animate(element: HTMLElement, keyframes: Keyframe[], options: KeyframeAnimationOptions) {
    const animation = element.animate(keyframes, {fill:'both', ...options});
    animations.add(animation);
    return animation.finished.catch(()=>{});
  }
  function makeCardGhost(from: Card) {
    const ghost = from.element.cloneNode(true) as HTMLElement;
    ghost.classList.remove('work-thumbnail','is-revealed');
    ghost.classList.add('portfolio-ghost','portfolio-ghost--card');
    ghost.setAttribute('aria-hidden','true');
    Object.assign(ghost.style,{
      left:`${from.cx-from.width/2}px`, top:`${from.cy-from.height/2}px`,
      width:`${from.width}px`, height:`${from.height}px`, aspectRatio:'auto',
      visibility:'visible', borderRadius:from.radius, boxShadow:from.shadow, opacity:from.opacity,
      transform:`rotate(${from.rotation}deg)`, zIndex:String(60+(['struxhub','fieldwire','backlog'].indexOf(from.slug)))
    });
    document.body.append(ghost);
    return ghost;
  }
  function makeIntroGhost() {
    const rect = intro!.getBoundingClientRect();
    const ghost = intro!.cloneNode(true) as HTMLElement;
    ghost.classList.add('portfolio-ghost','portfolio-ghost--intro');
    ghost.setAttribute('aria-hidden','true');
    ghost.inert = true;
    Object.assign(ghost.style,{left:`${rect.left}px`,top:`${rect.top}px`,width:`${rect.width}px`,height:`${rect.height}px`});
    document.body.append(ghost);
    return ghost;
  }
  function finish(view: View) {
    for (const anim of animations) anim.cancel();
    animations.clear();
    document.querySelectorAll('.portfolio-ghost').forEach(e=>e.remove());
    delete stage!.dataset.animating;
    for(const e of [heading!,...workCards,...captions]) e.classList.remove('is-revealed');
    panel!.inert = view !== 'work';
    intro!.style.removeProperty('visibility');
    stack!.style.removeProperty('visibility');
    current = view;
    delete stage!.dataset.scrollUp;
    if(view === 'home') delete stage!.dataset.hoverSuspended;
    if(view === 'work') {
      if (!pointerOpen) close!.focus({preventScroll:true});
    }
    else stack!.focus({preventScroll:true});
  }
  async function transition(view: View, immediate = false) {
    desired = view;
    if(busy || current === view) return;
    busy = true;
    const opening = view === 'work';
    try {
      if (motion.matches || immediate || !Element.prototype.animate) {
        setView(view);
        if(!immediate && compact.matches) window.scrollTo({top:0,behavior:'instant'});
        finish(view);
        return;
      }
      const from = cards(current);
      const ghosts = from.map(makeCardGhost);
      const oldIntro = opening ? makeIntroGhost() : null;
      stage!.dataset.animating = 'true';
      if (opening) stage!.dataset.hoverSuspended = 'true';
      if (!opening) {
        // Remove captions first. The cards remain in place as the ghosts take over.
        heading!.classList.add('is-revealed');
        captions.forEach(e=>e.classList.add('is-revealed'));
        await Promise.all([
          animate(heading!,[{opacity:1},{opacity:0}],{duration:120,easing:'ease-out'}),
          ...captions.map(e=>animate(e,[{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-14px)'}],{duration:130,easing:'ease-out'}))
        ]);
      }
      setView(view);
      if(!opening || compact.matches) window.scrollTo({top:0,behavior:'instant'});
      const to = cards(view);
      if (!opening) {
        intro!.style.visibility='hidden';
        stack!.style.visibility='hidden';
      }
      const landing = from.map((start,i)=>{
        const end = to.find(c=>c.slug===start.slug);
        if(!end) return Promise.resolve();
        const delay = (opening ? ['backlog','fieldwire','struxhub'] : ['struxhub','fieldwire','backlog']).indexOf(start.slug)*32;
        // Resize the actual box rather than stretching it. This keeps the
        // image's object-fit crop and internal geometry identical at handoff.
        const frame = (card: Card): Keyframe => ({
          left: `${card.cx-card.width/2}px`, top: `${card.cy-card.height/2}px`,
          width: `${card.width}px`, height: `${card.height}px`,
          transform: `rotate(${card.rotation}deg)`,
          borderRadius:card.radius, boxShadow:card.shadow, opacity:card.opacity
        });
        return animate(ghosts[i],[frame(start),frame(end)],{duration:660,delay:Math.max(0,delay),easing:spring});
      });
      if(opening) {
        if(oldIntro) void animate(oldIntro,[{opacity:1},{opacity:0}],{duration:250,delay:95,easing:'ease-out'});
        heading!.classList.add('is-revealed');
        void animate(heading!,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:260,delay:260,easing});
        await Promise.all(landing);
        workCards.forEach(e=>e.classList.add('is-revealed'));
        ghosts.forEach(e=>e.remove());
        await Promise.all(captions.map((e,i)=>{
          e.classList.add('is-revealed');
          return animate(e,[{opacity:0,transform:'translateY(-22px)'},{opacity:1,transform:'translateY(0)'}],{duration:320,delay:i*115,easing});
        }));
      } else {
        intro!.style.removeProperty('visibility');
        void animate(intro!,[{opacity:0},{opacity:1}],{duration:270,delay:365,easing:'ease-out'});
        await Promise.all(landing);
        stack!.style.removeProperty('visibility');
      }
      finish(view);
    } catch (error) {
      console.error('Portfolio transition:',error);
      setView(view);
      finish(view);
    } finally {
      busy = false;
      if (desired !== current) void transition(desired);
    }
  }

  let lastScroll = Math.max(0, window.scrollY);
  window.addEventListener('scroll', () => {
    const y = Math.max(0, window.scrollY);
    if (!compact.matches || current !== 'work' || busy || y <= 0) {
      delete stage.dataset.scrollUp;
    } else if (Math.abs(y - lastScroll) >= 3) {
      if (y > lastScroll) stage.dataset.scrollUp = 'true';
      else delete stage.dataset.scrollUp;
    }
    lastScroll = y;
  }, {passive:true});

  function open() {
    if (desired === 'work') return;
    history.pushState({...history.state,portfolioCaseStudies:true},'', '#case-studies');
    void transition('work');
  }
  function dismiss() {
    if (desired === 'home') return;
    if(history.state?.portfolioCaseStudies) history.back();
    else {
      history.replaceState(history.state,'',location.pathname+location.search);
      void transition('home');
    }
  }
  stack.addEventListener('click',e=>{
    if(e.button!==0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); pointerOpen = e.detail > 0; open();
  });
  close.addEventListener('click',dismiss);
  // The opening click often leaves the pointer over the last thumbnail.
  // Do not apply hover styling until the user deliberately moves again.
  document.addEventListener('pointermove',()=>{
    if(!busy && current === 'work') delete stage.dataset.hoverSuspended;
  },{passive:true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && desired==='work') dismiss();});
  window.addEventListener('popstate',()=>void transition(location.hash==='#case-studies'?'work':'home'));
  if(location.hash==='#case-studies') void transition('work',true);
}
