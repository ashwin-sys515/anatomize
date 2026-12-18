'use client'

import { useEffect, useState } from 'react'
import { ArrowRight, Check, RotateCcw, GraduationCap } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { questions } from '@/lib/anatomy-data'
import { cn } from '@/lib/utils'

export function AnatomyQuiz({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const question = questions[index]
  const selected = answers[index]
  const score = answers.filter((answer, i) => answer === questions[i].correct).length
  const restart = () => { setAnswers([]); setIndex(0) }
  useEffect(() => {
    if (!open) {
      setAnswers([])
      setIndex(0)
    }
  }, [open])
  useEffect(() => {
    if (!open) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        onOpenChange(false)
      }
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [open, onOpenChange])
  const progressValue = question
    ? ((index + (selected !== undefined ? 1 : 0)) / questions.length) * 100
    : 100
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="sm:max-w-lg max-h-[90dvh] overflow-y-auto p-6"><DialogHeader><div className="dialog-kicker"><GraduationCap size={18} /> ACTIVE RECALL</div><DialogTitle>{question ? 'A little practice. A deeper understanding.' : 'Session complete.'}</DialogTitle><DialogDescription>{question ? 'Five questions across the body’s major systems. Choose the best answer.' : 'Keep connecting anatomy with function. Revisit any organ in the explorer.'}</DialogDescription></DialogHeader>
    {question ? <div className="quiz-content"><div className="quiz-progress-label"><span>Question {index + 1} of {questions.length}</span><span>{score} correct</span></div><Progress aria-label="Quiz progress" value={progressValue} /><h3>{question.question}</h3><div className="quiz-options">{question.options.map((option, i) => <button type="button" key={option} disabled={selected !== undefined} className={cn('quiz-option', selected !== undefined && i === question.correct && 'correct', selected === i && i !== question.correct && 'incorrect')} onClick={() => setAnswers([...answers, i])}><span>{String.fromCharCode(65 + i)}</span>{option}{selected !== undefined && i === question.correct && <Check size={16} />}</button>)}</div>{selected !== undefined && <div role="status" className="quiz-feedback"><strong>{selected === question.correct ? 'Exactly right.' : 'Not quite — here’s the connection.'}</strong><p>{question.explanation}</p></div>}<Button disabled={selected === undefined} onClick={() => setIndex(index + 1)} className="w-full">{index === questions.length - 1 ? 'See my results' : 'Next question'}<ArrowRight data-icon="inline-end" /></Button></div> : <div className="quiz-results"><div className="score-circle">{score}<span> / {questions.length}</span></div><h3>{score === questions.length ? 'Excellent connections.' : 'Every question is a step forward.'}</h3><p>You answered {score} of {questions.length} questions correctly. Results are for this practice session only.</p><Button onClick={restart}><RotateCcw data-icon="inline-start" /> Practice again</Button></div>}
  </DialogContent></Dialog>
}
