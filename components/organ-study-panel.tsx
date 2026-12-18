'use client'

import Image from 'next/image'
import { Bookmark, Check, Heart, MapPin, Activity, ArrowUpRight, BookOpen, Stethoscope, Brain, Wind, Scan, Droplets } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { type Organ } from '@/lib/anatomy-data'

const icons = { cardiovascular: Heart, respiratory: Wind, nervous: Brain, digestive: Scan, urinary: Droplets }
export function OrganStudyPanel({ organ, saved, studied, onSave, onStudy, onQuiz }: { organ: Organ; saved: boolean; studied: boolean; onSave: () => void; onStudy: () => void; onQuiz: () => void }) {
  const Icon = icons[organ.system]
  return <aside className="study-panel" aria-label={`${organ.name} study notes`}>
    <div className="study-heading"><span className="eyebrow">STRUCTURE SPOTLIGHT</span><Button variant="ghost" size="icon-sm" aria-label={saved ? `Unsave ${organ.name}` : `Save ${organ.name}`} aria-pressed={saved} onClick={onSave}><Bookmark fill={saved ? 'currentColor' : 'none'} /></Button></div>
    <div className="organ-title"><div><h2>{organ.name}</h2><p>{organ.latin} <span>·</span> {organ.system} system</p></div><div className="organ-icon"><Icon size={21} /></div></div>
    <div className="organ-illustration">
      {organ.id === 'heart' ? <Image src="/images/heart-study.png" alt="Illustrative anterior view of a human heart and its great vessels; not a clinical reference" fill sizes="(max-width: 900px) 90vw, 320px" loading="eager" /> : <div className="organ-symbol" style={{ color: organ.color }}><Icon size={76} strokeWidth={0.8} /><span>{organ.latin}</span></div>}
      <div className="illustration-caption"><span className="tiny-dot" />{organ.id === 'heart' ? 'Illustrative rendering' : 'System study guide'}</div>
      <Badge variant="outline" className="illustration-badge">MACRO ANATOMY</Badge>
    </div>
    <Tabs defaultValue="overview" className="study-tabs" key={organ.id}>
      <TabsList variant="line" className="w-full"><TabsTrigger value="overview">Overview</TabsTrigger><TabsTrigger value="anatomy">Anatomy</TabsTrigger><TabsTrigger value="clinical">Clinical</TabsTrigger></TabsList>
      <TabsContent value="overview"><p className="organ-overview">{organ.overview}</p><div className="organ-facts">{organ.facts.map(([value, label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div><section className="study-section"><h3><MapPin size={14} /> Anatomical location</h3><p>{organ.location}</p></section><section className="study-section"><h3><Activity size={14} /> Primary function</h3><p>{organ.function}</p></section></TabsContent>
      <TabsContent value="anatomy"><section className="study-section"><h3><BookOpen size={14} /> Key structures</h3><dl className="structure-list">{organ.structures.map(([title, description], index) => <div key={title}><span>{String(index + 1).padStart(2, '0')}</span><div><dt>{title}</dt><dd>{description}</dd></div></div>)}</dl><p className="anatomy-note">Left and right always refer to the subject, not the viewer. Some structures are omitted or simplified in the model.</p></section></TabsContent>
      <TabsContent value="clinical"><section className="study-section"><h3><Stethoscope size={15} /> Clinical connection</h3><p>{organ.clinical}</p><div className="clinical-note">For educational study only. This illustration does not represent diagnostic imaging, and these notes are not medical advice.</div></section></TabsContent>
    </Tabs>
    <a href={organ.source} target="_blank" rel="noopener noreferrer" className="source-link">Read more in OpenStax A&P 2e <ArrowUpRight size={13} /></a>
    <div className="study-actions"><Button variant={studied ? 'secondary' : 'outline'} className="w-full" onClick={onStudy} aria-pressed={studied}><Check data-icon="inline-start" />{studied ? 'Marked as studied' : 'Mark as studied'}</Button><button type="button" onClick={onQuiz} className="text-link">Put your knowledge to the test <ArrowUpRight size={13} /></button></div>
  </aside>
}