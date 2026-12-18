'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight, BookOpen, Bookmark, Box, Brain, Check, ChevronRight, CircleHelp, Crosshair, Droplets, GraduationCap, Heart, Layers, Maximize2, Minimize2, Minus, MousePointer2, Pause, PersonStanding, Play, Plus, RotateCcw, RotateCw, Scan, Search, SlidersHorizontal, Wind, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { OrganStudyPanel } from '@/components/organ-study-panel'
import { AnatomyQuiz } from '@/components/anatomy-quiz'
import { organs, systems, type OrganId, type SystemId } from '@/lib/anatomy-data'
import { cameraPresets, type AnatomyPreset } from '@/lib/anatomy-models'
import { EMPTY_STUDY_STATE, parseStudyState, toggleStudiedOrgan, type StudyState } from '@/lib/study-state'
import { cn } from '@/lib/utils'

const AnatomyScene = dynamic(() => import('@/components/anatomy-scene'), { ssr: false, loading: () => <div className="scene-fallback"><Box size={24} /><span>Preparing the 3D model…</span></div> })
const systemIcons = { all: Layers, cardiovascular: Heart, respiratory: Wind, nervous: Brain, digestive: Scan, urinary: Droplets }
export const STORE_KEY = 'anatomica-study-v1'

export function AnatomyExplorer() {
  const [selected, setSelected] = useState<OrganId>('heart')
  const [system, setSystem] = useState<SystemId>('all')
  const [query, setQuery] = useState('')
  const [labels, setLabels] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [reset, setReset] = useState(0)
  const [rotate, setRotate] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [preset, setPreset] = useState<AnatomyPreset>('anterior')
  const [showBody, setShowBody] = useState(true)
  const [showVessels, setShowVessels] = useState(true)
  const [expanded, setExpanded] = useState(false)
  const [quiz, setQuiz] = useState(false)
  const [library, setLibrary] = useState(false)
  const [help, setHelp] = useState(false)
  const [librarySavedOnly, setLibrarySavedOnly] = useState(false)
  const [progress, setProgress] = useState<StudyState>(EMPTY_STUDY_STATE)
  const [storageReady, setStorageReady] = useState(false)
  const [storageWarning, setStorageWarning] = useState(false)
  const organ = organs.find(o => o.id === selected)!
  const visibleOrgans = organs.filter(o => (system === 'all' || o.system === system) && `${o.name} ${o.latin} ${o.system}`.toLowerCase().includes(query.toLowerCase()))
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPlaying(!motion.matches)
    const motionChange = () => { if (motion.matches) setPlaying(false) }
    motion.addEventListener('change', motionChange)
    try {
      const raw = window.localStorage.getItem(STORE_KEY)
      setProgress(parseStudyState(raw))
    } catch { setStorageWarning(true) }
    setStorageReady(true)
    return () => motion.removeEventListener('change', motionChange)
  }, [])
  useEffect(() => {
    if (!expanded) return
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') setExpanded(false) }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [expanded])
  function toggleProgress(key: keyof StudyState) {
    if (!storageReady) return
    const next = toggleStudiedOrgan(progress, key, selected)
    setProgress(next)
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(next)); setStorageWarning(false) } catch { setStorageWarning(true) }
  }
  function selectOrgan(id: OrganId) { setSelected(id) }
  function filterSystem(id: SystemId) {
    setSystem(id)
    setQuery('')
    if (id !== 'all' && organ.system !== id) setSelected(organs.find(o => o.system === id)!.id)
  }
  function resetView() { setReset(n => n + 1); setZoom(1); setRotate(0); setPreset('anterior') }
  const studiedCount = progress.studied.length
  return <div className="anatomy-app">
    <a href="#organ-browser" className="skip-link">Skip to organ browser</a>
    <header className="app-header"><a className="brand" href="/" aria-label="Anatomica home"><div className="brand-mark"><PersonStanding size={24} strokeWidth={1.6} /></div><span>anatomica<span className="brand-period">.</span></span></a><div className="header-divider" /><nav aria-label="Main navigation" className="main-nav"><button type="button" className="nav-item active" onClick={() => { setLibrary(false); setQuiz(false) }}><Box size={15} />Explore</button><button type="button" className="nav-item" onClick={() => { setLibrarySavedOnly(false); setLibrary(true) }}><BookOpen size={15} />Study library</button><button type="button" className="nav-item" onClick={() => setQuiz(true)}><GraduationCap size={17} />Practice</button></nav><div className="header-end"><span className="workspace-label"><span className="tiny-dot" />Your learning workspace</span><Button variant="ghost" size="icon" aria-label="Help and references" onClick={() => setHelp(true)}><CircleHelp /></Button><div className="student-avatar" aria-label="College-level study workspace">S</div></div></header>
    <section className="page-heading"><div><div className="breadcrumb">THE HUMAN BODY <ChevronRight size={11} /> INTERACTIVE ATLAS</div><h1>Small details. <span>Extraordinary systems.</span></h1><p>Explore the structures that make us human. One connection at a time.</p></div><Button variant="outline" onClick={() => { setLibrarySavedOnly(true); setLibrary(true) }}><Bookmark data-icon="inline-start" />Saved structures<Badge variant="secondary">{progress.saved.length}</Badge></Button></section>
    <main className={cn('workspace', expanded && 'viewer-expanded')}>
      <aside className="system-sidebar" aria-label="Body system navigation"><div className="sidebar-heading"><h2>Body systems</h2><SlidersHorizontal size={14} /></div><div className="system-list">{systems.map(item => { const Icon = systemIcons[item.id]; return <button type="button" key={item.id} className={cn('system-button', system === item.id && 'active')} aria-pressed={system === item.id} onClick={() => filterSystem(item.id)}><span className={cn('system-icon', item.id === 'cardiovascular' && 'heart-system')}><Icon size={18} strokeWidth={1.5} /></span><span><strong>{item.name}</strong><small>{item.description}</small></span>{system === item.id && <ChevronRight size={13} className="system-chevron" />}</button> })}</div>
        <section className="organ-browser" id="organ-browser"><div className="sidebar-heading"><h2>Structures</h2><span>{visibleOrgans.length.toString().padStart(2, '0')}</span></div><div className="organ-list">{visibleOrgans.map(o => <button type="button" key={o.id} className={cn('organ-list-item', selected === o.id && 'active')} aria-pressed={selected === o.id} onClick={() => selectOrgan(o.id)}><span className="structure-dot" style={{ background: o.color }} />{o.name}{progress.studied.includes(o.id) ? <Check size={12} /> : selected === o.id ? <span className="selected-word">SELECTED</span> : null}</button>)}{visibleOrgans.length === 0 && <p className="no-results">No matching structures. Try another search or system.</p>}</div></section>
        <section className="learning-progress"><div className="progress-heading"><BookOpen size={15} /><span>Your exploration</span><span>{Math.round(studiedCount / 7 * 100)}%</span></div><Progress value={studiedCount / 7 * 100} aria-label="Studied organs" /><p>{studiedCount} of 7 structures studied</p><button type="button" onClick={() => { setLibrarySavedOnly(false); setLibrary(true) }}>Keep your curiosity going <ArrowUpRight size={13} /></button><small>{storageWarning ? 'Storage unavailable. Progress lasts this session.' : 'Progress saved on this browser.'}</small></section>
      </aside>
      <section className="anatomy-viewer" aria-label="Anatomy explorer"><div className="viewer-toolbar"><div className="model-selector"><PersonStanding size={16} /><span>Human body</span><Badge variant="outline">3D</Badge></div><div className="view-preset-bar" aria-label="Camera views">{(Object.keys(cameraPresets) as AnatomyPreset[]).map(id => <button type="button" key={id} className={cn(preset === id && 'active')} aria-pressed={preset === id} onClick={() => setPreset(id)}>{cameraPresets[id].label}</button>)}</div><div className="viewer-search"><Search size={14} /><input aria-label="Search structures" placeholder="Find a structure…" value={query} onChange={e => setQuery(e.target.value)} />{query && <button aria-label="Clear search" onClick={() => setQuery('')}><X size={12} /></button>}</div></div>
        <div className="scene-area"><div className="scene-status"><span className="tiny-dot" />INTERACTIVE MODEL<span className="view-subtitle">Simplified anatomical view</span></div><div className="orientation-note"><span>SUPERIOR</span><span className="orientation-rule" /></div>
          <AnatomyScene selected={selected} system={system} onSelect={selectOrgan} labels={labels} playing={playing} reset={reset} zoom={zoom} rotate={rotate} preset={preset} showBody={showBody} showVessels={showVessels} realModelsReady={false} />
          <div className="scene-controls"><Button variant="ghost" size="icon" aria-label="Zoom in" disabled={zoom >= 1.8} onClick={() => setZoom(z => Math.min(1.8, z + 0.2))}><Plus /></Button><Button variant="ghost" size="icon" aria-label="Zoom out" disabled={zoom <= 0.8} onClick={() => setZoom(z => Math.max(0.8, z - 0.2))}><Minus /></Button><span className="control-divider" /><Button variant="ghost" size="icon" aria-label="Rotate model 45 degrees" onClick={() => setRotate(n => n + 1)}><RotateCw /></Button><Button variant="ghost" size="icon" aria-label="Reset view" onClick={resetView}><RotateCcw /></Button><span className="control-divider" /><Button variant="ghost" size="icon" aria-label={expanded ? 'Exit expanded view' : 'Expand viewer'} aria-pressed={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? <Minimize2 /> : <Maximize2 />}</Button></div>
          <div className="scene-bottom-left"><div className="orientation-compass"><Crosshair size={25} strokeWidth={1} /><span>R</span><span>L</span></div><small>SUBJECT ORIENTATION</small></div><div className="model-counter"><strong>{String(organs.findIndex(o => o.id === selected) + 1).padStart(2, '0')}</strong><span>/ 07 STRUCTURES</span></div>
        </div>
        <div className="viewer-bottom"><div className="interaction-hints"><span><MousePointer2 size={12} />Drag to rotate</span><span><Scan size={12} />Scroll to zoom</span></div><div className="viewer-toggles"><button type="button" className="layer-toggle" onClick={() => setShowBody(!showBody)} aria-pressed={showBody}>Body</button><button type="button" className="layer-toggle" onClick={() => setShowVessels(!showVessels)} aria-pressed={showVessels}>Vessels</button><span className="control-divider" /><button type="button" className="label-toggle" onClick={() => setLabels(!labels)} aria-pressed={labels}><span className={cn('toggle-track', labels && 'on')}><span /></span>Labels</button><span className="control-divider" /><Button variant="ghost" size="icon-sm" aria-label={playing ? 'Pause animation' : 'Play animation'} onClick={() => setPlaying(!playing)}>{playing ? <Pause /> : <Play />}</Button><span className="motion-caption">{playing ? 'Motion on' : 'Paused'}</span></div></div>
      </section>
      <OrganStudyPanel organ={organ} saved={progress.saved.includes(selected)} studied={progress.studied.includes(selected)} onSave={() => toggleProgress('saved')} onStudy={() => toggleProgress('studied')} onQuiz={() => setQuiz(true)} />
    </main>
    <footer className="app-footer"><span><Box size={11} />Built for understanding, not just memorizing.</span><button type="button" onClick={() => setHelp(true)}>Illustrative model · Not for clinical use <ArrowUpRight size={11} /></button><span className="footer-version">ANATOMICA ATLAS / 01</span></footer>
    <AnatomyQuiz open={quiz} onOpenChange={setQuiz} />
    <Dialog open={library} onOpenChange={setLibrary}><DialogContent className="sm:max-w-xl max-h-[85dvh] overflow-y-auto p-6"><DialogHeader><div className="dialog-kicker"><BookOpen size={17} /> YOUR STUDY SPACE</div><DialogTitle>{librarySavedOnly ? 'Saved structures' : 'Study library'}</DialogTitle><DialogDescription>Seven structures. Five systems. Revisit a topic and build your understanding. Progress is stored only in this browser.</DialogDescription></DialogHeader><div className="library-summary"><span>{progress.studied.length} / 7 studied</span><Button variant="outline" size="sm" onClick={() => setLibrarySavedOnly(!librarySavedOnly)}>{librarySavedOnly ? 'Show all structures' : 'Show saved only'}</Button></div><div className="library-list">{organs.filter(o => !librarySavedOnly || progress.saved.includes(o.id)).map(o => { const Icon = systemIcons[o.system]; return <button type="button" key={o.id} onClick={() => { setSelected(o.id); setSystem('all'); setQuery(''); setLibrary(false) }}><span className="library-organ-icon"><Icon size={21} /></span><span><strong>{o.name}</strong><small>{o.system} system · {o.latin}</small></span>{progress.studied.includes(o.id) && <Check size={16} />}<ArrowRight size={16} /></button> })}{librarySavedOnly && progress.saved.length === 0 && <div className="library-empty"><Bookmark size={30} strokeWidth={1} /><h3>A home for your next discovery.</h3><p>Use the bookmark icon in any structure spotlight to save it here.</p><Button variant="outline" onClick={() => setLibrary(false)}>Back to exploring</Button></div>}</div></DialogContent></Dialog>
    <Dialog open={help} onOpenChange={setHelp}><DialogContent className="sm:max-w-xl max-h-[85dvh] overflow-y-auto p-6"><DialogHeader><div className="dialog-kicker"><CircleHelp size={17} /> A FIELD GUIDE TO ANATOMICA</div><DialogTitle>Explore with context.</DialogTitle><DialogDescription>A visual study companion for college and medical students, not a replacement for a detailed anatomical atlas.</DialogDescription></DialogHeader><div className="help-content"><h3>Move around the model</h3><p>Drag to orbit and scroll to zoom, or use the on-screen zoom and rotate buttons. Reset returns to the anterior view. Select organs in the model or the keyboard-accessible structure list.</p><h3>Know what you are looking at</h3><p>The anatomically detailed model is based on open BodyParts3D and Z-Anatomy meshes. It is simplified and illustrative, not diagnostic imaging. Left/right always refer to the subject.</p><h3>Motion and accessibility</h3><p>Heartbeat and breathing motion are illustrative, not measured physiological simulations. Motion begins paused when your device requests reduced motion. Use the pause control at any time. Press Escape to leave an expanded viewer or close a dialog.</p><h3>Reading & references</h3><p>Study notes summarize established anatomy concepts. Continue in OpenStax, <em>Anatomy and Physiology 2e</em>, by J. Gordon Betts and colleagues:</p><div className="reference-links">{organs.map(o => <a key={o.id} href={o.source} target="_blank" rel="noopener noreferrer">{o.name}<ArrowUpRight size={13} /></a>)}</div><p className="anatomy-note">Model attribution: “Body Journey 3D anatomy models, Store Play Studio,” derived from BodyParts3D and Z-Anatomy, licensed CC BY-SA 4.0. Neither imagery nor clinical correlations should be used for diagnosis or treatment.</p></div></DialogContent></Dialog>
  </div>
}
