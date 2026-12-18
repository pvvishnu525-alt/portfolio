'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowRight, ArrowUpRight, Clapperboard, Film, Instagram, Linkedin, Menu, Play, Sparkles, X } from 'lucide-react';
import { categories, projects } from '@/data/projects';
import { editSkills, marketingSkills, productionSkills, services, software } from '@/data/portfolio';

const links = { instagram: 'https://www.instagram.com/vishnupv_in_dm/?hl=en', linkedin: 'https://www.linkedin.com/in/vishnu-pv-8216b1450/', whatsapp: 'https://wa.me/919495969285' };
function WhatsAppIcon({ size = 16 }: { size?: number }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.87 11.87 0 0 0 12.07 0C5.48 0 .12 5.36.12 11.95c0 2.1.55 4.15 1.6 5.96L0 24l6.24-1.64a11.9 11.9 0 0 0 5.82 1.48h.01c6.59 0 11.95-5.36 11.95-11.95 0-3.19-1.24-6.19-3.5-8.41ZM12.07 21.8a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.7.97.99-3.6-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.44 4.43-9.87 9.88-9.87a9.8 9.8 0 0 1 6.98 2.9 9.8 9.8 0 0 1 2.89 6.98c0 5.45-4.43 9.88-9.88 9.88Zm5.42-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.48-1.75-1.65-2.05-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.38-.03-.53-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.79.38-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.5 1.69.64.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35Z"/></svg>; }
const waveformHeights = Array.from({ length: 90 }, (_, i) => Math.round(12 + Math.abs(Math.sin(i * .77) * 65 + Math.cos(i * .23) * 20)));
type Project = (typeof projects)[number];
function Reveal({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) { const reduce = useReducedMotion(); return <motion.div className={className} initial={reduce ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .14 }} transition={{ duration: .7, delay, ease: [.22, 1, .36, 1] }}>{children}</motion.div>; }
function VideoFrame({ project, featured = false }: { project: Project; featured?: boolean }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [previewLoaded, setPreviewLoaded] = useState(false);
  const [thumbnailFailed, setThumbnailFailed] = useState(false);
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || !project.previewEnabled || !project.youtubeVideoId) return;
    if (!('IntersectionObserver' in window)) { setInView(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        observer.disconnect();
      }
    }, { rootMargin: '160px 0px', threshold: 0.01 });
    observer.observe(frame);
    return () => observer.disconnect();
  }, [project.previewEnabled, project.youtubeVideoId]);
  useEffect(() => {
    if (!inView || previewFailed || previewLoaded) return;
    const timeout = window.setTimeout(() => setPreviewFailed(true), 10000);
    return () => window.clearTimeout(timeout);
  }, [inView, previewFailed, previewLoaded]);
  const hasThumbnail = project.previewEnabled && project.youtubeVideoId && !thumbnailFailed;
  const previewUrl = project.youtubeVideoId
    ? `https://www.youtube-nocookie.com/embed/${project.youtubeVideoId}?autoplay=1&mute=1&loop=1&playlist=${project.youtubeVideoId}&controls=0&modestbranding=1&playsinline=1&rel=0&iv_load_policy=3&disablekb=1`
    : '';
  return <div ref={frameRef} className={`video-frame ${featured ? 'featured-frame' : ''}`}>
    {hasThumbnail && <img className="video-cover" src={`https://i.ytimg.com/vi/${project.youtubeVideoId}/hqdefault.jpg`} alt="" loading="lazy" onError={() => setThumbnailFailed(true)}/>}
    {project.previewEnabled && inView && !previewFailed && previewUrl && <iframe src={previewUrl} title={`${project.title} video preview`} allow="autoplay; encrypted-media; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" onLoad={() => setPreviewLoaded(true)} onError={() => setPreviewFailed(true)}/>}
    {(!project.previewEnabled || previewFailed || !project.youtubeVideoId) && <div className="video-fallback"><span>{project.category.toUpperCase()}</span><Film size={27}/></div>}
    <span className="video-play" aria-hidden="true"><Play size={20} fill="currentColor"/></span>
  </div>;
}
export default function Home() {
  const [time, setTime] = useState(''); const [filter, setFilter] = useState('All Projects'); const [modal, setModal] = useState<'about' | 'contact' | null>(null); const [menu, setMenu] = useState(false); const [progress, setProgress] = useState(0); const [intro, setIntro] = useState(true); const [formError, setFormError] = useState('');
  const visible = useMemo(() => projects.filter(p => filter === 'All Projects' || p.category === filter), [filter]);
  useEffect(() => { const update = () => { setTime(new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date())); const d = document.documentElement; setProgress(d.scrollHeight <= innerHeight ? 0 : scrollY / (d.scrollHeight - innerHeight) * 100); }; update(); const t = setInterval(update, 1000); addEventListener('scroll', update, { passive: true }); const finish = setTimeout(() => setIntro(false), 1200); return () => { clearInterval(t); removeEventListener('scroll', update); clearTimeout(finish); }; }, []);
  function submit(e: React.FormEvent<HTMLFormElement>) { e.preventDefault(); const data = new FormData(e.currentTarget); const message = `Hello Vishnu! 👋\n\nMy name is: ${data.get('name')}\nMy WhatsApp: ${data.get('phone')}\nProject Type: ${data.get('project')}\n\nProject Details:\n${data.get('details')}\n\nI'd like to discuss a project with you.`; window.open(`${links.whatsapp}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer'); }
  return <>
    <div className="progress-line" style={{ transform: `scaleX(${progress / 100})` }} />
    <AnimatePresence>{intro && <motion.div className="intro" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .45 }}><span className="intro-kicker">INDEPENDENT CREATIVE</span><strong>VISHNU <i>PV</i></strong><span className="intro-bottom">CREATIVE PORTFOLIO <span className="mini-pulse"/></span></motion.div>}</AnimatePresence>
    <div className="site-shell">
      <header className="nav"><a className="wordmark" href="#home"><span>VISHNU <b>PV</b></span><small>VIDEO EDITOR & DIGITAL MARKETER</small></a><nav className={menu ? 'nav-links open' : 'nav-links'}><a href="#work" onClick={()=>setMenu(false)}>WORK</a><a href="#about" onClick={()=>setMenu(false)}>ABOUT</a><a href="#services" onClick={()=>setMenu(false)}>SERVICES</a><a href="#contact" onClick={()=>setMenu(false)}>CONTACT</a></nav><div className="nav-meta"><span className="location">INDIA <span className="clock">{time || '—:—'} IST</span></span><span className="availability"><i/> AVAILABLE FOR PROJECTS</span></div><button className="menu-toggle" onClick={()=>setMenu(!menu)} aria-label="Toggle navigation">{menu ? <X/> : <Menu/>}</button></header>
      <main id="home">
        <section className="hero section-pad"><div className="hero-grain"/><div className="timeline-art" aria-hidden="true"><div className="time-ruler">{['00:00','00:08','00:16','00:24','00:32','00:40','00:48'].map(x=><span key={x}>{x}</span>)}</div><div className="track track-a"><i/><i/><i/></div><div className="track track-b"><i/><i/></div><div className="track track-c"><i/><i/><i/></div><div className="waveform">{waveformHeights.map((height, i) => <i key={i} style={{ height: `${height}%` }} />)}</div><span className="playhead"/></div>
          <div className="hero-copy"><div className="hero-eyebrow"><span className="eyebrow-line"/> PORTFOLIO / 2025—26 <span className="eyebrow-right">INDEPENDENT CREATIVE <Sparkles size={13}/></span></div><div className="hero-name"><h1><span>VISHNU</span><span className="hero-pv">PV<span className="hero-period">.</span></span></h1><div className="hero-role"><span>VIDEO EDITOR</span><b>&</b><span>DIGITAL MARKETER</span></div></div><div className="hero-foot"><p>Transforming raw footage and creative ideas into <em>powerful visual experiences.</em></p><div className="hero-actions"><a className="button button-bright" href="#work">EXPLORE MY WORK <ArrowDown size={16}/></a><a className="button button-outline" href="#contact">LET’S COLLABORATE <ArrowUpRight size={16}/></a></div></div></div><div className="hero-index"><span>01 / 06</span><span>SCROLL TO EXPLORE ↓</span></div>
        </section>

        <section className="bento section-pad"><div className="section-top"><span className="label">A LITTLE BIT OF EVERYTHING</span><span className="label muted">CREATIVE, WITH INTENTION.</span></div><div className="bento-grid">
          <Reveal className="bento-card about-card"><div className="card-top"><span className="card-label"><i className="dot blue"/> THE PERSON BEHIND THE PIXELS</span><button className="icon-button" onClick={()=>setModal('about')} aria-label="Read about Vishnu"><ArrowUpRight size={17}/></button></div><h2>IDEAS IN.<br/><span>STORIES OUT.</span></h2><p>Editor, marketer, and visual thinker. I turn good ideas into things people want to watch.</p><a href="#about" className="text-link">GET TO KNOW ME <ArrowRight size={14}/></a><div className="bento-orbit"/></Reveal>
          <Reveal className="bento-card work-card" delay={.06}><div className="card-top"><span className="card-label"><i className="dot purple"/> SELECTED WORK</span><a className="icon-button" href="#work"><ArrowUpRight size={17}/></a></div><div className="mini-preview"><VideoFrame project={projects[0]}/><div className="mini-caption"><span>01 — CHEETTU</span><span>CINEMATIC / 2025</span></div></div><div className="work-card-bottom"><span>CRAFTED FRAME BY FRAME</span><Film size={15}/></div></Reveal>
          <Reveal className="bento-card contact-card" delay={.12}><div className="card-top"><span className="card-label"><i className="dot green"/> OPEN TO THE RIGHT PROJECT</span><ArrowUpRight size={17}/></div><h3>LET’S MAKE<br/>SOMETHING <em>MATTER.</em></h3><a className="button button-bright" href="#contact">START A CONVERSATION <ArrowUpRight size={15}/></a><div className="contact-mini"><a href={links.whatsapp} target="_blank" rel="noreferrer">WHATSAPP · +91 94959 69285</a><a href={links.instagram} target="_blank" rel="noreferrer">INSTAGRAM ↗</a></div></Reveal>
          <Reveal className="bento-card identity-card" delay={.04}><div className="portrait-placeholder"><span className="portrait-kicker">FRAME 001 / SELF PORTRAIT</span><div className="portrait-monogram">V<span>P</span></div><div className="portrait-caption"><span>VISHNU PV</span><span>CREATIVE PRACTICE · INDIA</span></div><span className="portrait-light"/></div></Reveal>
          <Reveal className="bento-card software-card" delay={.08}><div className="card-top"><span className="card-label"><i className="dot pink"/> MY EDITING DESK</span><span className="label muted">TOOLS OF THE TRADE</span></div><div className="software-list">{software.map(s=><div className="software-item" key={s.name}><span className={`app-icon ${s.tone}`}>{s.short}</span><span>{s.name}</span><ArrowUpRight size={13}/></div>)}</div></Reveal>
          <Reveal className="bento-card what-card" delay={.12}><div className="card-top"><span className="card-label"><i className="dot cyan"/> WHAT I BRING</span><span className="label muted">01—05</span></div><div className="what-list">{['VIDEO EDITING','MOTION & COLOR','STORYTELLING','CONTENT CREATION','DIGITAL MARKETING'].map((x,i)=><div key={x}><span>0{i+1}</span>{x}<ArrowUpRight size={13}/></div>)}</div></Reveal>
          <Reveal className="bento-card together-card" delay={.04}><span className="card-label"><i className="dot green"/> CURRENTLY BOOKING</span><p>Have a brief<br/>worth <em>bringing to life?</em></p><a href="#contact" className="round-arrow"><ArrowUpRight/></a><span className="available-label">FREELANCE / INDIA & REMOTE</span></Reveal>
          <Reveal className="bento-card tagline-card" delay={.1}><span className="tagline-small">THE WAY I LIKE TO WORK</span><p>PASSION<span>.</span> CREATIVITY<span>.</span><br/>PRECISION<span>.</span></p><span className="tagline-mark">VP®</span></Reveal>
        </div></section>

        <section className="about-section section-pad" id="about"><div className="section-head"><div><span className="section-index">01 — THE INTRODUCTION</span><h2>BEHIND THE<br/><em>CREATIVITY.</em></h2></div><span className="section-side-note">A CREATIVE PRACTICE<br/>ROOTED IN STORY.</span></div><div className="about-content"><Reveal className="about-lead"><span className="lead-mark">“</span><p>I’m Vishnu PV, a creative professional passionate about video editing, cinematic production and digital marketing.</p></Reveal><Reveal className="about-detail" delay={.12}><p>I enjoy transforming ideas into engaging visual content through storytelling, editing, camera work and creative marketing strategies.</p><p>My goal is to combine visual creativity with marketing strategy to help brands, creators and businesses communicate better and grow online.</p><a className="button button-outline" href={links.linkedin} target="_blank" rel="noreferrer"><Linkedin size={16}/> CONNECT ON LINKEDIN <ArrowUpRight size={14}/></a></Reveal></div><div className="about-marquee" aria-hidden="true"><div>CURIOUS BY NATURE <span>✳</span> PRECISE BY CRAFT <span>✳</span> CREATIVE BY DESIGN <span>✳</span> CURIOUS BY NATURE <span>✳</span> PRECISE BY CRAFT <span>✳</span></div></div></section>

        <section className="skills-section section-pad" id="skills">
          <div className="section-head">
            <div>
              <span className="section-index">02 — THE TOOLKIT</span>
              <h2>SKILLS WITH<br/><em>SUBSTANCE.</em></h2>
            </div>
            <p className="section-summary">A mix of craft, curiosity and practical tools — built to make good ideas work harder.</p>
          </div>
          <div className="skill-columns">
            <Reveal className="skill-panel editing-panel">
              <div className="panel-heading">
                <span className="panel-icon"><Clapperboard size={17}/></span>
                <div><span>01 / POST PRODUCTION</span><h3>VIDEO EDITING</h3></div>
                <ArrowUpRight size={17}/>
              </div>
              <div className="skill-chips">{editSkills.map((s, i) => <div key={s}><span>0{i + 1}</span>{s}<ArrowUpRight size={13}/></div>)}</div>
              <div className="software-row">{software.map(s => <span key={s.name} className={`app-icon ${s.tone}`} title={s.name}>{s.short}</span>)}</div>
            </Reveal>
            <Reveal className="skill-panel production-panel" delay={.1}>
              <div className="production-art">
                <div className="production-crosshair">+</div>
                <span className="production-caption">ON SET / IN THE MOMENT</span>
                <div className="production-play"><Play size={18} fill="currentColor"/></div>
                <div className="production-bars"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div>
              </div>
              <div className="panel-heading">
                <span className="panel-icon warm"><Film size={17}/></span>
                <div><span>02 / ON SET</span><h3>VIDEO PRODUCTION</h3></div>
                <ArrowUpRight size={17}/>
              </div>
              <div className="production-skills">{productionSkills.map((s, i) => <span key={s}><b>0{i + 1}</b>{s}</span>)}</div>
            </Reveal>
          </div>
          <Reveal className="marketing-panel">
            <div className="marketing-copy">
              <span className="section-index">03 — GROW WITH PURPOSE</span>
              <h3>DIGITAL<br/><em>MARKETING.</em></h3>
              <p>Creative that earns attention. Strategy that gives it somewhere to go.</p>
              <a href="#contact" className="text-link">LET’S TALK STRATEGY <ArrowRight size={14}/></a>
            </div>
            <div className="marketing-dash">
              <div className="dash-top"><span><i className="dot green"/> MARKETING TOOLKIT</span><span>11 SPECIALTIES</span></div>
              <div className="dash-bars"><div><i style={{height:'45%'}}/><i style={{height:'76%'}}/><i style={{height:'56%'}}/><i style={{height:'90%'}}/><i style={{height:'67%'}}/><i style={{height:'100%'}}/><i style={{height:'79%'}}/><i style={{height:'94%'}}/><i style={{height:'69%'}}/><i style={{height:'86%'}}/><i style={{height:'59%'}}/><i style={{height:'82%'}}/></div></div>
              <div className="dash-labels"><span>PLAN</span><span>CREATE</span><span>CONNECT</span><span>GROW</span></div>
              <div className="marketing-tags">{marketingSkills.map((s, i) => <span key={s}><i>{String(i + 1).padStart(2, '0')}</i>{s}</span>)}</div>
            </div>
          </Reveal>
        </section>

        <section className="work-section section-pad" id="work"><div className="section-head"><div><span className="section-index">03 — SELECTED WORK / 2025—26</span><h2>MADE TO<br/><em>MAKE YOU LOOK.</em></h2></div><p className="section-summary">A selection of video work and creative projects. More in the works.</p></div><div className="filter-row">{categories.map(c=><button key={c} onClick={()=>setFilter(c)} className={filter===c?'filter active':'filter'}>{c.toUpperCase()}<span>{c==='All Projects'?String(projects.length).padStart(2,'0'):String(projects.filter(p=>p.category===c).length).padStart(2,'0')}</span></button>)}</div><AnimatePresence mode="wait"><motion.div className="project-grid" key={filter} initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:.25}}>{visible.map((p,i)=><motion.a className={`project-card ${p.featured?'project-featured':''}`} key={p.id} href={p.youtubeUrl} target="_blank" rel="noreferrer" aria-label={`Watch ${p.title} on YouTube`} initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.45,delay:i*.07,ease:[.22,1,.36,1]}}><div className="project-media"><VideoFrame project={p} featured={p.featured}/><div className="project-overlay"><span>{p.number} / PROJECT</span><span className="project-play-link"><Play size={17} fill="currentColor"/></span></div></div><div className="project-details"><div><span className="project-type">{p.category.toUpperCase()}</span><h3>{p.title}</h3></div><p>{p.description}</p><span className="text-link">WATCH PROJECT <ArrowUpRight size={14}/></span></div></motion.a>)}</motion.div></AnimatePresence></section>

        <section className="services-section section-pad" id="services"><div className="section-head"><div><span className="section-index">04 — HOW I CAN HELP</span><h2>GOOD WORK.<br/><em>GOOD ENERGY.</em></h2></div><p className="section-summary">From the first idea to the final export — thoughtful creative, made to move.</p></div><div className="services-list">{services.map(([n,title,desc])=><Reveal key={n} className="service-row"><span className="service-number">{n}</span><h3>{title}</h3><p>{desc}</p><a href="#contact" aria-label={`Ask about ${title}`}><ArrowUpRight size={19}/></a></Reveal>)}</div></section>

        <section className="contact-section section-pad" id="contact"><div className="contact-noise"/><div className="contact-heading"><span className="section-index">05 — YOUR MOVE</span><h2>HAVE A PROJECT<br/>IN MIND<span>?</span><br/><em>LET’S CREATE<br/>SOMETHING AMAZING.</em></h2><p>Good projects start with a conversation. Tell me what you’re thinking.</p></div><div className="contact-bottom"><div className="contact-buttons"><a className="button button-whatsapp" href={links.whatsapp} target="_blank" rel="noreferrer"><WhatsAppIcon/> MESSAGE ON WHATSAPP <ArrowUpRight size={15}/></a><a className="button button-outline" href={links.instagram} target="_blank" rel="noreferrer"><Instagram size={16}/> INSTAGRAM</a><a className="button button-outline" href={links.linkedin} target="_blank" rel="noreferrer"><Linkedin size={16}/> LINKEDIN</a></div><form className="inquiry-form" onSubmit={submit} onInvalidCapture={() => setFormError('Please complete all required fields before sending your WhatsApp message.')} onChange={() => setFormError('')}>
          <div className="form-title"><span>PROJECT INQUIRY</span><span>FIELDS MARKED REQUIRED</span></div>
          <div className="form-row"><label>YOUR NAME<input name="name" required minLength={2} placeholder="How should I address you?" onInvalid={e => e.currentTarget.setCustomValidity('Please enter your name.')} onInput={e => e.currentTarget.setCustomValidity('')}/></label><label>WHATSAPP NUMBER<input name="phone" type="tel" required placeholder="e.g. +91 98765 43210" onInvalid={e => e.currentTarget.setCustomValidity('Please enter your WhatsApp number.')} onInput={e => e.currentTarget.setCustomValidity('')}/></label></div>
          <label>PROJECT TYPE<select name="project" required defaultValue="" onInvalid={e => e.currentTarget.setCustomValidity('Please select a project type.')} onChange={e => { e.currentTarget.setCustomValidity(''); setFormError(''); }}><option value="" disabled>Select a service</option><option>Video Editing</option><option>Video Production</option><option>Content Creation</option><option>Digital Marketing</option><option>Social Media Marketing</option><option>Other / Let’s discuss</option></select></label>
          <label>PROJECT DETAILS<textarea name="details" required minLength={10} rows={3} placeholder="Tell me about the project, timeline, or idea…" onInvalid={e => e.currentTarget.setCustomValidity('Please add a few details about your project.')} onInput={e => e.currentTarget.setCustomValidity('')}/></label>
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <div className="form-footer"><span>OPENS A WHATSAPP MESSAGE IN A NEW TAB</span><button className="button button-bright" type="submit"><WhatsAppIcon/> SEND VIA WHATSAPP</button></div>
        </form></div></section>
      </main>
      <footer className="footer"><a className="footer-mark" href="#home">VISHNU <em>PV.</em></a><span>VIDEO EDITOR & DIGITAL MARKETER · INDIA</span><a href="#home" className="back-top">BACK TO TOP ↑</a><span className="copyright">© 2025—26 / MADE WITH INTENTION</span></footer>
      <div className="floating-side"><span>AVAILABLE FOR SELECT PROJECTS</span><i className="dot green"/></div>
      <AnimatePresence>{modal && <motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setModal(null)}><motion.div className="modal-card" initial={{opacity:0,y:22,scale:.97}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:14}} transition={{duration:.25}} onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setModal(null)} aria-label="Close modal"><X/></button>{modal==='about'?<><span className="section-index">A LITTLE MORE ABOUT ME</span><h2>CREATIVE BY<br/><em>DEFAULT.</em></h2><p>I’m Vishnu PV, a creative professional passionate about video editing, cinematic production and digital marketing. I enjoy transforming ideas into engaging visual content through storytelling, editing, camera work and creative marketing strategies.</p><a className="button button-bright" href={links.linkedin} target="_blank" rel="noreferrer">CONNECT ON LINKEDIN <ArrowUpRight size={15}/></a></>:<><span className="section-index">LET’S TALK</span><h2>HAVE A PROJECT<br/><em>IN MIND?</em></h2><a className="button button-whatsapp" href={links.whatsapp} target="_blank" rel="noreferrer"><WhatsAppIcon/> MESSAGE ON WHATSAPP <ArrowUpRight size={15}/></a></>}</motion.div></motion.div>}</AnimatePresence>
      <div className="mobile-availability"><i className="dot green"/> AVAILABLE FOR PROJECTS <a href="#contact"><ArrowUpRight size={15}/></a></div>
    </div>
  </>;
}
