import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { findLibraryResources, libraryQuery, librarySearchLinks } from './libraryResources'
import type { LibraryResource } from './libraryResources'
import { durationHours, localDay, minimumDailyHours, splitDailyBlocks } from './schedule'

const paths = {
  mark: 'M5 4v16M19 4 9 12l10 8M12 9l7 3-7 3',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  back: 'M20 12H5m6-6-6 6 6 6',
  lock: 'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5z',
  diagonal: 'M6 18 18 6M8 6h10v10',
  sun: 'M12 4V2m0 20v-2M4 12H2m20 0h-2M6.3 6.3 4.9 4.9m14.2 14.2-1.4-1.4m0-11.4 1.4-1.4M4.9 19.1l1.4-1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  moon: 'M20.5 15A8.5 8.5 0 0 1 9 3.5 8.5 8.5 0 1 0 20.5 15Z',
  plan: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  layers: 'm12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5',
  pulse: 'M2 12h5l3-8 4 16 3-8h5',
  audit: 'M20 8a8 8 0 1 0 0 8m0-12v4h-4m-7 4 2 2 4-4',
  book: 'M12 6c-3-2-6-3-10-2v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-4-1-7 0-10 2Zm0 0v15',
  search: 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-1.5 4.5L21 21',
  build: 'm8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18',
  chat: 'M20 15a2 2 0 0 1-2 2H9l-5 4V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10ZM8 8h8m-8 4h5',
  down: 'm6 9 6 6 6-6',
  close: 'm6 6 12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  upload: 'M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5',
  play: 'm8 5 12 7-12 7V5Z',
  pause: 'M9 5v14m6-14v14',
  check: 'm5 12 4 4L19 6',
  mic: 'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0V6Zm-3 5a6 6 0 0 0 12 0m-6 6v4m-3 0h6',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-5v5l3 2',
  export: 'M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4',
}

type IconName = keyof typeof paths
const Icon = ({ name, size = 18 }: { name: IconName; size?: number }) => <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d={paths[name]} /></svg>
const frame = 'mx-auto w-full max-w-[1168px] px-3 min-[380px]:px-5 sm:px-8'
const micro = 'font-mono text-[12px] font-medium uppercase tracking-[.11em]'
const btn = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-[5px] border px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-55'
const primary = `${btn} border-ink bg-ink text-page hover:bg-muted hover:border-muted`
const secondary = `${btn} border-line bg-page text-ink hover:border-muted hover:bg-panel`
const iconBtn = 'inline-flex size-11 shrink-0 items-center justify-center rounded-[5px] hover:bg-panel'
const field = 'min-h-11 w-full min-w-0 rounded-[5px] border border-line bg-page px-3 py-2 text-sm'

const sections = [
  { name: 'Plan', icon: 'plan', copy: 'Turn a broad goal into a clear sequence of milestones.' },
  { name: 'Gather & Synthesize', icon: 'layers', copy: 'Collect the right inputs and distill what matters.' },
  { name: 'Stress-Test', icon: 'pulse', copy: 'Put what you know to work before it counts.' },
  { name: 'Audit & Adjust', icon: 'audit', copy: 'Review what worked and decide what to do next.' },
] as const
const cases = [
  { mode: 'Study', name: 'Study & Mastery', icon: 'book', copy: 'Turn a syllabus or a skill into a learning plan with focused recall and regular checkpoints.', goal: 'Master the fundamentals', topics: 'Core concepts, worked examples, active recall', focus: ['Map the core concepts', 'Work through a representative example', 'Write a closed-book explanation', 'Revisit low-confidence concepts'] },
  { mode: 'Research', name: 'Research & Literature', icon: 'search', copy: 'Go from a research question to a reading list, a synthesis brief, and a defensible point of view.', goal: 'Build a literature review', topics: 'Research question, evidence quality, limitations', focus: ['Define the research question', 'Compare two relevant sources', 'Challenge the strength of the evidence', 'Record open questions and follow-ups'] },
  { mode: 'Build', name: 'Build & Execution', icon: 'build', copy: 'Move from a rough idea to scoped milestones, testable deliverables, and a record of decisions.', goal: 'Ship a project prototype', topics: 'Scope, implementation, validation', focus: ['Define a testable deliverable', 'Prototype the smallest useful version', 'Run a realistic acceptance check', 'Prioritize fixes for the next iteration'] },
  { mode: 'Interview', name: 'Interview & Career', icon: 'chat', copy: 'Prepare for a role with targeted practice, realistic mocks, and feedback you can act on.', goal: 'Prepare for a role interview', topics: 'Role requirements, examples, follow-up questions', focus: ['Map requirements to your experience', 'Outline two concrete stories', 'Practice an answer with a follow-up', 'Rewrite the weakest answer'] },
] as const
const tabs = ['Plan', 'Library', 'Practice', 'Progress'] as const
const filters = ['All', 'Courses', 'YouTube', 'Docs', 'My Notes'] as const
type Mode = typeof cases[number]['mode']
type Tab = typeof tabs[number]
type Filter = typeof filters[number]
type Context = { mode: Mode; goal: string; topics: string; tools: string; verification: 'Written' | 'Oral Mock'; hours: string; estimatedHours?: number }
type Task = { id: string; title: string; phase: number; minutes: number; done: boolean; tomorrow?: boolean; depth?: boolean; weak?: string; scheduledFor?: string; plannedFor?: string }
type Note = { id: string; title: string; text: string; pdf?: string }
type Grade = { value: number; weak: string[]; goal: string }
type State = { context: Context; tasks: Task[]; active: string; notes: Note[]; grades: Grade[]; seconds: number }

const intake: Record<Mode, { title: string; description: string; question: string; example: string; detail: string; detailExample: string }> = {
  Study: { title: 'Learn something', description: 'Study a subject or learn a new skill.', question: 'What do you want to learn?', example: 'Learn Spanish for an upcoming trip', detail: 'Which topics should you focus on?', detailExample: 'Greetings, ordering food, asking for directions' },
  Research: { title: 'Research a topic', description: 'Explore a question and organize the evidence.', question: 'What question do you want to answer?', example: 'What makes a four-day workweek effective?', detail: 'Which angles do you want to explore?', detailExample: 'Productivity, employee retention, study limitations' },
  Build: { title: 'Build a project', description: 'Make progress on an idea or a deliverable.', question: 'What do you want to build?', example: 'Launch a small portfolio site', detail: 'What needs to go into it?', detailExample: 'Project gallery, about page, contact form' },
  Interview: { title: 'Prep for an interview', description: 'Practice for a role and get more comfortable answering out loud.', question: 'What role are you interviewing for?', example: 'Product designer at an early-stage startup', detail: 'What do you want to practice?', detailExample: 'Portfolio walkthrough, design critique, behavioral questions' },
}

function preset(mode: Mode): Context {
  const item = cases.find(c => c.mode === mode) ?? cases[0]
  return { mode, goal: item.goal, topics: item.topics, tools: '', verification: mode === 'Interview' ? 'Oral Mock' : 'Written', hours: '2' }
}
function makeTasks(context: Context): Task[] {
  const total = Math.round((context.estimatedHours ?? Math.min(12, Math.max(.5, Number(context.hours) || 2))) * 60)
  const minutes = [Math.round(total * .2), Math.round(total * .35), Math.round(total * .3)]
  return planModes[context.mode].steps.map((step, phase) => {
    const topic = planTopic(context, phase)
    return { id: `${Date.now()}-${phase}`, title: topic ? `${step.title}: ${topic}` : step.title, phase, minutes: minutes[phase] ?? total - minutes.reduce((sum, time) => sum + time, 0), done: false }
  })
}
function schedulePlan(tasks: Task[], context: Context): Task[] {
  if (context.estimatedHours === undefined) return tasks
  const pace = Math.max(minimumDailyHours(context.estimatedHours), Math.min(24, Number(context.hours) || 2))
  return splitDailyBlocks(tasks, pace)
}
function initial(): State {
  const context = preset('Study')
  return { context, tasks: [], active: '', notes: [], grades: [], seconds: 0 }
}
function readLocal<T,>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback } catch { return fallback }
}
function download(name: string, value: string, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([value], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
function locationState() {
  const params = new URLSearchParams(location.search)
  const topic = params.get('topic')
  const topicPhase = topic !== null && /^[0-3]$/.test(topic) ? Number(topic) : undefined
  return { workspace: location.pathname.replace(/\/$/, '') === '/workspace', setup: params.has('setup') || params.has('mode'), tab: tabs.find(x => x.toLowerCase() === params.get('view')) ?? 'Plan', mode: cases.find(x => x.mode.toLowerCase() === params.get('mode'))?.mode, topicPhase }
}
const setupUrl = '/workspace?setup=1'
function workspaceUrl(tab: Tab = 'Plan', mode?: Mode) {
  const params = new URLSearchParams()
  if (tab !== 'Plan') params.set('view', tab.toLowerCase())
  if (mode) params.set('mode', mode.toLowerCase())
  return `/workspace${params.size ? `?${params}` : ''}`
}

function Logo() {
  return <a href="/" className="inline-flex min-h-11 items-center gap-[9px]" aria-label="KODA home"><span className="grid size-7 place-items-center rounded-[5px] bg-ink text-page"><Icon name="mark" size={17} /></span><span className="text-[20px] font-bold tracking-[-.075em]">KODA</span></a>
}
function ThemeButton({ dark, toggle }: { dark: boolean; toggle: () => void }) {
  return <button type="button" className={iconBtn} onClick={toggle} aria-label="Dark theme" aria-pressed={dark}><Icon name={dark ? 'sun' : 'moon'} size={17} /></button>
}
function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const node = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    if (!node.current || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setShown(true); observer.disconnect() }
    }, { threshold: .12 })
    observer.observe(node.current)
    return () => observer.disconnect()
  }, [])
  return <div ref={node} className={`${className} ${shown ? 'motion-safe:animate-enter' : ''}`}>{children}</div>
}
function Landing({ dark, toggle, exportData, hasPlan }: { dark: boolean; toggle: () => void; exportData: () => void; hasPlan: boolean }) {
  return <>
    <header className="sticky top-0 z-30 border-b border-line bg-page/90 backdrop-blur-md">
      <div className={`${frame} grid h-14 grid-cols-[1fr_auto] items-center md:grid-cols-[1fr_auto_1fr]`}>
        <Logo />
        <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
          {[['How It Works', '#how-it-works'], ['Use Cases', '#use-cases'], ['Modules', '#modules']].map(([text, to]) => <a key={to} className="inline-flex min-h-11 items-center text-sm font-medium text-muted hover:text-ink" href={to}>{text}</a>)}
        </nav>
        <div className="flex items-center justify-end gap-1 sm:gap-3"><ThemeButton dark={dark} toggle={toggle} /><a className={`${primary} px-3 sm:px-4`} href={setupUrl}>Get Started <Icon name="arrow" size={15} /></a></div>
      </div>
    </header>
    <main>
      <section className="relative isolate border-b border-line">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle,var(--muted)_0.7px,transparent_0.8px)] [background-size:20px_20px] opacity-[.22] [mask-image:radial-gradient(ellipse_at_center,black_10%,transparent_78%)]" />
        <div className={`${frame} relative flex flex-col items-center py-[68px] text-center sm:pt-[76px] sm:pb-[65px]`}>
          <div aria-hidden="true" className="absolute inset-x-8 top-9 bottom-9 hidden text-muted lg:block"><span className="absolute top-0 left-0">+</span><span className="absolute top-0 right-0">+</span><span className="absolute bottom-0 left-0">+</span><span className="absolute bottom-0 right-0">+</span></div>
          <div className="motion-safe:animate-enter">
            <div className={`${micro} mx-auto inline-flex items-center gap-2 rounded-full border border-line bg-page px-3 py-[7px]`}><span className="size-[6px] rounded-full bg-ink" /> The local-first workspace</div>
            <h1 className="mx-auto mt-6 max-w-[1060px] text-[clamp(2.65rem,5.95vw,5.125rem)] leading-[1.01] font-semibold tracking-[-.075em]">Organize any complex<br className="hidden md:block" /> goal into one automated loop.</h1>
            <p className="mx-auto mt-6 max-w-[570px] text-[16px] leading-[1.65] text-muted sm:text-[17px]">One workspace to plan your next move, synthesize what matters,<br className="hidden sm:block" /> stress-test what you know, and adjust as you go.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3"><a href={setupUrl} className={`${primary} px-5`}>Launch Workspace <Icon name="arrow" size={16} /></a>{hasPlan ? <a href="/workspace" className={`${secondary} px-5`}>Resume Your Plan <Icon name="arrow" size={15} /></a> : <a href="#how-it-works" className={`${secondary} px-5`}>See How It Works <Icon name="down" size={15} /></a>}</div>
            <p className={`${micro} mt-7 text-muted`}>Study · Research · Build · Interview · Local-first</p>
          </div>
        </div>
      </section>
      <section id="how-it-works" className="border-b border-line bg-panel">
        <Reveal className={`${frame} py-8 sm:py-[35px]`}>
          <div className="mb-[17px] flex items-center gap-3"><span className={micro}>The Operating Loop</span><span aria-hidden="true" className="h-px flex-1 bg-line" /><span className={`${micro} text-muted`}>01 — 04</span></div>
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-[7px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {sections.map((step, i) => <div key={step.name} className="relative min-w-0 bg-page px-5 py-[17px]"><div className="mb-[11px] flex items-center gap-2"><Icon name={step.icon} size={17} /><span className={`${micro} text-muted`}>0{i + 1}</span>{i < 3 && <span aria-hidden="true" className="ml-auto flex origin-left items-center gap-1 text-muted motion-safe:animate-line"><span className="h-px w-6 bg-line"/><Icon name="arrow" size={13} /></span>}</div><h2 className="text-[15px] font-semibold tracking-[-.025em]">{step.name}</h2><p className="mt-1.5 text-sm leading-[1.45] text-muted">{step.copy}</p></div>)}
          </div>
        </Reveal>
      </section>
      <section id="use-cases" className={frame}>
        <Reveal className="py-14 sm:py-[61px]">
          <p className={`${micro} flex items-center gap-2 text-muted`}><span className="size-[5px] bg-ink" /> Use Cases</p>
          <h2 className="mt-3 text-[36px] leading-[1.05] font-semibold tracking-[-.065em] sm:text-[48px]">Four ways in. One loop.</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">Different goals, same workflow. Start with a preset and make it yours.</p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            {cases.map((item, i) => <a href={workspaceUrl('Plan', item.mode)} key={item.mode} className="group min-w-0 rounded-[7px] border border-line bg-panel p-5 transition-[transform,border-color] hover:border-muted motion-safe:hover:-translate-y-0.5 sm:p-6"><div className="flex items-center justify-between"><span className="grid size-10 place-items-center rounded-[5px] border border-line bg-page"><Icon name={item.icon} size={19} /></span><span className={`${micro} flex items-center gap-2 text-muted group-hover:text-ink`}>0{i + 1} <Icon name="diagonal" size={15} /></span></div><h3 className="mt-4 text-xl font-semibold tracking-[-.04em]">{item.name}</h3><p className="mt-2 max-w-[390px] text-sm leading-relaxed text-muted">{item.copy}</p></a>)}
          </div>
        </Reveal>
      </section>
      <section className="border-y border-line bg-panel"><Reveal className={`${frame} py-12 text-center`}><p aria-hidden="true" className="font-serif text-5xl leading-8">“</p><blockquote className="mx-auto max-w-xl font-serif text-[clamp(1.55rem,3.7vw,2.35rem)] leading-tight italic">Mastery is not a single breakthrough. It’s a loop you learn to close.</blockquote><p className={`${micro} mt-5 text-muted`}>The KODA principle</p></Reveal></section>
    </main>
    <footer id="modules" className={`${frame} grid grid-cols-2 gap-x-4 gap-y-8 pt-10 pb-8 md:grid-cols-[1.5fr_1fr_1fr_1fr]`}>
      <div className="col-span-2 md:col-span-1"><Logo /><p className="mt-1 text-sm text-muted">A workspace for complex goals.</p><p className={`${micro} mt-4 text-muted`}>v1.0 · Local-first</p></div>
      <FooterGroup name="Modules">{tabs.map(tab => <a key={tab} href={workspaceUrl(tab)}>{tab}</a>)}</FooterGroup>
      <FooterGroup name="Use cases">{cases.map(item => <a key={item.mode} href={workspaceUrl('Plan', item.mode)}>{item.mode}</a>)}</FooterGroup>
      <FooterGroup name="Platform"><a href="/">Home</a><a href={setupUrl}>Launch App</a><button onClick={exportData}>Export Data</button><a href="#privacy">Privacy</a></FooterGroup>
      <div id="privacy" className="col-span-full border-t border-line pt-5 text-sm text-muted">Your workspace data is stored in this browser. Export it any time to keep a copy.</div>
    </footer>
  </>
}
function FooterGroup({ name, children }: { name: string; children: ReactNode }) {
  return <div><h2 className={`${micro} mb-1 mt-3`}>{name}</h2><div className="flex flex-col items-start text-sm text-muted [&>*]:inline-flex [&>*]:min-h-11 [&>*]:items-center [&>*:hover]:text-ink">{children}</div></div>
}

function Segments<T extends string>({ options, value, onChange, label, solid = false }: { options: readonly T[]; value: T; onChange: (v: T) => void; label: string; solid?: boolean }) {
  const wraps = options.length > 4
  return <div role="group" aria-label={label} style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }} className={`relative isolate min-w-0 rounded-[6px] border border-line bg-panel p-[3px] ${wraps ? 'flex flex-wrap min-[430px]:grid' : 'grid'}`}>
    <span aria-hidden="true" className={`pointer-events-none absolute top-[3px] bottom-[3px] left-[3px] -z-10 rounded-[4px] border border-line transition-transform duration-200 ${solid ? 'bg-ink' : 'bg-page'} ${wraps ? 'hidden min-[430px]:block' : ''}`} style={{ width: `calc((100% - 6px) / ${options.length})`, transform: `translateX(${options.indexOf(value) * 100}%)` }} />
    {options.map(option => <button type="button" key={option} aria-pressed={value === option} className={`min-h-11 px-1 text-center text-sm leading-tight sm:px-2 ${solid ? 'py-1.5' : ''} ${wraps ? 'max-[429px]:flex-1 max-[429px]:basis-16' : ''} ${value === option ? `font-semibold ${solid ? 'text-white [[data-theme=dark]_&]:text-black focus-visible:outline-muted' : 'text-ink'} ${wraps ? 'max-[429px]:rounded max-[429px]:bg-page' : ''}` : 'text-muted hover:text-ink'}`} onClick={() => onChange(option)}>{option}</button>)}
  </div>
}
function heading(kicker: string, title: string, copy: string) {
  return <div><p className={`${micro} text-muted`}>{kicker}</p><h1 className="mt-2 text-4xl font-semibold tracking-[-.065em] sm:text-[50px] sm:leading-[1.05]">{title}</h1><p className="mt-3 text-sm leading-relaxed text-muted">{copy}</p></div>
}
const box = 'min-w-0 rounded-[7px] border border-line bg-page'
const label = 'grid min-w-0 gap-1.5 text-sm font-medium'

const setupSteps = [
  { name: 'Activity', detail: 'Choose what you want to do.' },
  { name: 'Goal', detail: 'Tell us what you’re working on.' },
  { name: 'Schedule', detail: 'Choose a time and practice format.' },
]
const buildFormats = ['Present / Pitch the Idea', 'Project Spec / README Review'] as const
const durationMarkers = [[0, '30 min'], [5, '6 hrs'], [10, '1 day'], [13, '3 days'], [17, '1 week']] as const
function ScheduleFields({ draft, update }: { draft: Context; update: (patch: Partial<Context>) => void }) {
  const hours = draft.estimatedHours ?? 1
  const minimum = minimumDailyHours(hours)
  const pace = Number(draft.hours)
  const valid = pace >= minimum && pace <= 24
  const days = valid ? Math.ceil(hours / pace) : 0
  const hoursLabel = hours < 1 ? '30 min' : `${hours} ${hours === 1 ? 'hr' : 'hrs'}`
  const readout = hours === 168 ? '1 week' : days > 1 ? `${hoursLabel} across ${days} days` : hoursLabel
  const index = durationHours.indexOf(hours)
  const pitch = draft.verification === 'Oral Mock'
  return <>
    <div className="rounded-[6px] border border-line bg-page px-3 py-3 sm:px-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><label htmlFor="setup-duration" className="text-sm font-semibold">Estimated duration</label><output htmlFor="setup-duration setup-pace" className="rounded-[4px] border border-line bg-panel px-2.5 py-1 font-mono text-sm font-medium">{readout}</output></div>
      <p id="setup-duration-help" className="mt-1.5 text-sm leading-relaxed text-muted">Drag to set how much time you plan to spend—from a quick session up to a full week.</p>
      <div className="relative mt-2">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[19px] h-[6px] overflow-hidden rounded-full border border-line bg-panel"><span className="block h-full rounded-full bg-ink" style={{ width: `${index / (durationHours.length - 1) * 100}%` }} /></div>
        <input id="setup-duration" type="range" min={0} max={durationHours.length - 1} step={1} value={index} aria-valuetext={readout} aria-describedby="setup-duration-help" onChange={event => {
          const estimatedHours = durationHours[Number(event.currentTarget.value)]
          update({ estimatedHours, hours: String(Math.max(minimumDailyHours(estimatedHours), Math.min(24, pace || 2))) })
        }} className="relative block h-11 w-full cursor-pointer appearance-none rounded-[5px] bg-transparent [&::-webkit-slider-runnable-track]:h-5 [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-line [&::-webkit-slider-thumb]:bg-ink [&::-moz-range-track]:h-5 [&::-moz-range-track]:bg-transparent [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-line [&::-moz-range-thumb]:bg-ink" />
        <div aria-hidden="true" className="relative h-5 font-mono text-[12px] text-muted">{durationMarkers.map(([at, text], i) => <span key={at} className={`absolute whitespace-nowrap ${i === 0 ? '' : i === durationMarkers.length - 1 ? '-translate-x-full' : '-translate-x-1/2'}`} style={{ left: `${at / (durationHours.length - 1) * 100}%` }}>{text}</span>)}</div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-line pt-3">
        <div><label htmlFor="setup-pace" className="text-sm font-semibold">Daily pace</label><p id="setup-pace-help" className="mt-0.5 text-sm text-muted">{valid ? `${days} ${days === 1 ? 'day' : 'days'} at this pace` : `Enter ${minimum}–24 hrs/day to finish within a week.`}</p></div>
        <div className="flex items-center gap-2"><input id="setup-pace" type="number" min={minimum} max={24} step=".5" required value={draft.hours} aria-describedby="setup-pace-help" onChange={event => update({ hours: event.currentTarget.value })} className={`${field} w-20 font-mono`} /><span className="text-sm text-muted">hrs/day</span></div>
      </div>
    </div>
    {draft.mode === 'Build' ? <div><p className="mb-2 text-sm font-semibold">Presentation &amp; feedback format</p><Segments solid label="Presentation & feedback format" options={buildFormats} value={pitch ? buildFormats[0] : buildFormats[1]} onChange={choice => update({ verification: choice === buildFormats[0] ? 'Oral Mock' : 'Written' })} /><p className="mt-2 text-sm text-muted">{pitch ? 'Rehearse a structured demo or pitch, then answer follow-up questions.' : 'Write a breakdown of the architecture, features, and tradeoffs.'}</p></div>
      : <div><p className="mb-2 text-sm font-semibold">Practice format</p><Segments solid label="Practice format" options={['Written', 'Oral Mock'] as const} value={draft.verification} onChange={verification => update({ verification })} /></div>}
  </>
}

function LoopDiagram() {
  return <svg aria-hidden="true" viewBox="0 0 240 130" fill="none" className="h-auto w-full">
    <defs><pattern id="setup-dot" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="0.65" fill="currentColor" opacity=".2" /></pattern></defs>
    <path d="M0 0H240V130H0z" fill="url(#setup-dot)" />
    <g stroke="currentColor" strokeWidth="1">
      <rect x="53" y="30" width="134" height="70" rx="35" strokeDasharray="3 4" />
      <path d="M88 30h64a35 35 0 0 1 35 35M152 100H88a35 35 0 0 1-35-35" />
      <path d="m116 26 5 4-5 4m8 62-5 4 5 4M183 60l4 5 4-5M49 70l4-5 4 5" />
      <rect x="105" y="50" width="30" height="30" rx="5" fill="var(--ink)" />
      <path d="M115 57v16m11-16-7 8 7 8" stroke="var(--page)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="80" cy="31" r="4" fill="var(--page)" /><circle cx="160" cy="31" r="4" fill="var(--page)" />
      <circle cx="80" cy="99" r="4" fill="var(--page)" /><circle cx="160" cy="99" r="4" fill="var(--page)" />
    </g>
  </svg>
}

function Setup({ mode, dark, toggle, hasPlan, onFinish }: { mode?: Mode; dark: boolean; toggle: () => void; hasPlan: boolean; onFinish: (context: Context) => void }) {
  const [step, setStep] = useState(0)
  const [drafts, setDrafts] = useState<Partial<Record<Mode, Context>>>({})
  const [selected, setSelected] = useState<Mode | undefined>(mode)
  const [replace, setReplace] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  const draft = selected ? drafts[selected] ?? { ...preset(selected), goal: '', topics: '', hours: '2', estimatedHours: 1, verification: selected === 'Build' ? 'Oral Mock' : preset(selected).verification } : undefined
  const details = selected ? intake[selected] : undefined
  const headings = ['What do you want to do today?', details?.question ?? 'What’s your goal?', 'How much time can you spend?']
  const descriptions = ['Pick an activity to start. We’ll ask a couple of questions and turn your answers into a plan.', 'Give your plan a clear goal. Add focus areas if you already know what you want to work on.', selected === 'Build' ? "Set your build duration and choose how you'd like to present or review your project." : 'Set your duration and choose how you’d like to check your understanding.']
  const validPace = !!draft && Number(draft.hours) >= minimumDailyHours(draft.estimatedHours ?? 1) && Number(draft.hours) <= 24
  const canContinue = step === 0 ? !!draft : step === 1 ? !!draft?.goal.trim() : !!draft?.goal.trim() && validPace && (!hasPlan || replace)
  useEffect(() => { title.current?.focus({ preventScroll: true }) }, [step])
  function update(patch: Partial<Context>) {
    if (selected && draft) setDrafts(current => ({ ...current, [selected]: { ...draft, ...patch } }))
  }
  function move(next: number) {
    setStep(next)
    setReplace(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  return <div className="min-h-dvh bg-panel">
    <header className="border-b border-line bg-page"><div className={`${frame} flex h-16 items-center justify-between gap-2`}><Logo /><div className="flex items-center gap-2"><a href={hasPlan ? '/workspace' : '/'} className={`${secondary} px-3`}>{hasPlan ? 'Resume plan' : 'Exit setup'}</a><ThemeButton dark={dark} toggle={toggle} /></div></div></header>
    <main className="relative isolate px-3 py-7 min-[380px]:px-5 sm:px-8 sm:py-12">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[440px] bg-[radial-gradient(circle,var(--muted)_0.7px,transparent_0.8px)] [background-size:18px_18px] opacity-[.19] [mask-image:linear-gradient(black,transparent)]" />
      <div className="mx-auto grid max-w-[1072px] overflow-hidden rounded-[12px] border border-line bg-page md:grid-cols-[236px_minmax(0,1fr)] lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="hidden flex-col justify-between border-r border-line bg-panel p-6 md:flex lg:p-7">
          <div><p className={`${micro} flex items-center gap-2`}><span className="size-[6px] rounded-full bg-ink" /> Workspace setup</p>
          <ol aria-label="Setup steps" className="mt-8 space-y-5">
            {setupSteps.map((item, i) => <li key={item.name} aria-current={step === i ? 'step' : undefined} className="flex gap-3"><span className={`grid size-8 shrink-0 place-items-center rounded-full border font-mono text-[12px] ${step === i ? 'border-ink bg-ink text-page' : 'border-line bg-page text-muted'}`}>{step > i ? <Icon name="check" size={14} /> : `0${i + 1}`}</span><div><p className={`text-sm ${step === i ? 'font-semibold' : 'font-medium'}`}>{item.name}</p><p className="mt-1 text-sm leading-snug text-muted">{item.detail}</p></div></li>)}
          </ol></div>
          <div className="mt-10 border-t border-line pt-3"><LoopDiagram /><p className="font-mono text-sm text-muted">Plan → Practice → Adjust</p></div>
        </aside>
        <form className="flex min-w-0 flex-col p-4 sm:p-7 lg:p-10" onSubmit={event => { event.preventDefault(); if (!canContinue || !draft) return; if (step < 2) move(step + 1); else onFinish({ ...draft, goal: draft.goal.trim(), topics: draft.topics.trim() }) }}>
          <div className="flex items-center justify-between gap-2"><p className={`${micro} text-muted`}>Step 0{step + 1} of 03</p><p className={`${micro} text-muted`}>{setupSteps[step].name}</p></div>
          <div role="progressbar" aria-label="Setup progress" aria-valuemin={0} aria-valuemax={3} aria-valuenow={step + 1} className="mt-3 h-[3px] rounded-full bg-line"><div className="h-full rounded-full bg-ink transition-[width] duration-300" style={{ width: `${((step + 1) / 3) * 100}%` }} /></div>
          <div key={step} className="mt-6 flex-1 motion-safe:animate-enter sm:mt-8">
            <h1 ref={title} tabIndex={-1} className="text-[clamp(2rem,4.4vw,3.6rem)] leading-[1.04] font-semibold tracking-[-.065em] focus:outline-none">{headings[step]}</h1>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">{descriptions[step]}</p>
            {step === 0 && <fieldset className="mt-6 grid gap-2.5 sm:grid-cols-2"><legend className="sr-only">Choose an activity</legend>
              {cases.map((item, i) => <label key={item.mode} style={{ '--card-delay': `${i * 55}ms` } as CSSProperties} className="group relative flex min-w-0 cursor-pointer flex-col gap-2 rounded-[8px] border border-line bg-panel p-3 transition-[transform,border-color,background-color] has-checked:border-ink has-checked:bg-page has-focus-visible:outline-2 has-focus-visible:outline-offset-2 hover:border-muted motion-safe:animate-enter motion-safe:[animation-delay:var(--card-delay)] motion-safe:hover:-translate-y-0.5 sm:p-4">
                <input type="radio" name="mode" value={item.mode} checked={selected === item.mode} onChange={() => setSelected(item.mode)} className="peer sr-only" />
                <span className="flex items-center justify-between"><span className="grid size-9 place-items-center rounded-[6px] border border-line bg-page group-has-checked:border-ink group-has-checked:bg-ink group-has-checked:text-page"><Icon name={item.icon} size={18} /></span><span aria-hidden="true" className="grid size-[19px] place-items-center rounded-full border border-muted group-has-checked:border-ink group-has-checked:bg-ink group-has-checked:text-page"><span className="invisible group-has-checked:visible"><Icon name="check" size={13} /></span></span></span>
                <span className="block text-base font-semibold tracking-tight">{intake[item.mode].title}</span><span className="text-sm leading-snug text-muted">{intake[item.mode].description}</span>
              </label>)}
            </fieldset>}
            {step === 1 && draft && details && <div className="mt-6 grid gap-5">
              <label className={label}>{draft.mode === 'Interview' ? 'Target role' : 'Your goal'}<input className={field} required maxLength={160} value={draft.goal} onChange={e => update({ goal: e.target.value })} placeholder={`e.g. ${details.example}`} /></label>
              <label className={label}><span>{details.detail} <span className="font-normal text-muted">(optional)</span></span><textarea className={`${field} min-h-20 resize-y`} maxLength={400} value={draft.topics} onChange={e => update({ topics: e.target.value })} placeholder={details.detailExample} /><span className="font-normal text-muted">Separate focus areas with commas.</span></label>
            </div>}
            {step === 2 && draft && <div className="mt-6 grid gap-5">
              <div className="rounded-[6px] border border-line bg-panel px-3 py-2.5"><p className={`${micro} text-muted`}>Your {draft.mode.toLowerCase()} goal</p><p className="mt-1 text-sm font-medium [overflow-wrap:anywhere]">{draft.goal.trim()}</p></div>
              <ScheduleFields draft={draft} update={update} />
              {hasPlan && <label className="flex min-h-11 items-start gap-3 text-sm leading-relaxed"><input className="mt-0.5 size-5 shrink-0 accent-ink" type="checkbox" checked={replace} onChange={e => setReplace(e.target.checked)} />Replace my current schedule. My notes, practice scores, and logged time will stay.</label>}
            </div>}
          </div>
          <div className="mt-7 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
            {step > 0 ? <button type="button" className={secondary} onClick={() => move(step - 1)}><Icon name="back" size={16} /> Back</button> : <span className="flex items-center gap-2 text-sm text-muted"><Icon name="lock" size={14} /> Saved on this device</span>}
            <button type="submit" className={`${primary} ml-auto`} disabled={!canContinue}>{step === 2 ? 'Create My Plan' : 'Next'} <Icon name="arrow" size={16} /></button>
          </div>
        </form>
      </div>
    </main>
  </div>
}

function Empty({ title, text, action, onAction }: { title: string; text: string; action: string; onAction: () => void }) {
  return <div className={`${box} px-5 py-11 text-center`}><h2 className="text-lg font-semibold tracking-tight">{title}</h2><p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">{text}</p><button onClick={onAction} className={`${primary} mt-5`}>{action}<Icon name="arrow" size={15} /></button></div>
}
function formatTime(total: number) {
  return [Math.floor(total / 3600), Math.floor(total / 60) % 60, total % 60].map(n => String(n).padStart(2, '0')).join(':')
}
function dateFor(tomorrow = false) {
  const date = new Date()
  if (tomorrow) date.setDate(date.getDate() + 1)
  return date.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })
}
function taskDay(task: Task) {
  return task.scheduledFor ?? localDay(task.tomorrow ? 1 : 0)
}
function dayLabel(day: string) {
  return new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}
type PlanStep = { name: string; title: string; type: 'READ' | 'BUILD' | 'RECALL' | 'REVIEW'; detail: string }
const planModes: Record<Mode, { outcome: string; steps: [PlanStep, PlanStep, PlanStep, PlanStep] }> = {
  Study: { outcome: 'Explain the key idea from memory and solve one representative problem without notes.', steps: [
    { name: 'Core concepts', title: 'Map the foundations', type: 'READ', detail: 'List the key ideas and sketch how they connect.' },
    { name: 'Worked examples', title: 'Solve a worked example', type: 'BUILD', detail: 'Try an example yourself before looking at the solution.' },
    { name: 'Active recall', title: 'Explain it without notes', type: 'RECALL', detail: 'Close your notes and teach the idea back in your own words.' },
    { name: 'Knowledge gaps', title: 'Review what didn’t stick', type: 'REVIEW', detail: 'Correct one misconception and write a question to revisit.' },
  ] },
  Research: { outcome: 'Produce a short synthesis that separates what the evidence supports from what remains uncertain.', steps: [
    { name: 'Research scope', title: 'Narrow the research question', type: 'READ', detail: 'Define what evidence would count as an answer.' },
    { name: 'Source comparison', title: 'Compare two relevant sources', type: 'READ', detail: 'Record each source’s claim, methods, and limitations.' },
    { name: 'Evidence synthesis', title: 'Draft an evidence brief', type: 'BUILD', detail: 'Write where the findings agree, conflict, or leave a gap.' },
    { name: 'Open questions', title: 'Check your strongest claim', type: 'REVIEW', detail: 'Name a competing explanation and a source that could test it.' },
  ] },
  Build: { outcome: 'Produce a working slice of the project and verify it against one acceptance criterion.', steps: [
    { name: 'Scope & specs', title: 'Define the smallest useful slice', type: 'READ', detail: 'State the deliverable and one observable acceptance criterion.' },
    { name: 'Working prototype', title: 'Build the smallest prototype', type: 'BUILD', detail: 'Implement the main path before handling edge cases.' },
    { name: 'Acceptance checks', title: 'Run a realistic test', type: 'REVIEW', detail: 'Try a representative input and compare the result with your criterion.' },
    { name: 'Next iteration', title: 'Prioritize the next fix', type: 'REVIEW', detail: 'Record the main failure, its impact, and the next change to try.' },
  ] },
  Interview: { outcome: 'Practice a role-specific answer and explain a tradeoff clearly under a follow-up question.', steps: [
    { name: 'Role requirements', title: 'Map skills to the role', type: 'READ', detail: 'Match one role requirement to a real example from your experience.' },
    { name: 'Story bank', title: 'Outline two concrete stories', type: 'BUILD', detail: 'Capture the situation, your actions, and a measurable result.' },
    { name: 'Mock drills', title: 'Answer a timed follow-up', type: 'RECALL', detail: 'Say or write your answer, then explain why you chose that approach.' },
    { name: 'Tradeoffs & feedback', title: 'Refine the weakest answer', type: 'REVIEW', detail: 'Add one missing detail and name a tradeoff you would handle differently.' },
  ] },
}
function planTopic(context: Context, phase: number) {
  const topics = context.topics.split(',').map(topic => topic.trim()).filter(Boolean)
  return phase === 3 ? topics.slice(3).join(', ') : topics[phase] || ''
}
function duration(minutes: number) {
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)}h${minutes % 60 ? ` ${minutes % 60}m` : ''}`
}
function planWeaknesses(state: State) {
  return [...state.grades].reverse().find(grade => grade.goal === state.context.goal)?.weak ?? []
}
type RebuildOptions = { keep: boolean; depth: boolean; target: boolean }
function rebuildTasks(state: State, options: RebuildOptions) {
  const weak = options.target ? planWeaknesses(state) : []
  const weakMap = new Map(weak.map(item => [item === 'Clarity' ? 2 : item === 'Concrete evidence' ? 1 : 3, item]))
  const fresh = makeTasks(state.context)
  if (state.context.estimatedHours !== undefined && state.tasks.some(task => (options.keep && task.done) || task.scheduledFor !== task.plannedFor)) {
    return state.tasks.map(task => (options.keep && task.done) || task.scheduledFor !== task.plannedFor ? task : {
      ...task, title: fresh[task.phase].title, done: false, depth: options.depth && (task.phase === 1 || task.phase === 2), weak: weakMap.get(task.phase),
    })
  }
  const targetBudget = fresh.reduce((sum, item) => sum + item.minutes, 0)
  const retained = new Map(state.tasks.filter(task => (options.keep && task.done) || task.tomorrow).map(task => [task.phase, task]))
  const open = fresh.filter(task => !retained.has(task.phase))
  const used = [...retained.values()].filter(task => !task.tomorrow).reduce((sum, task) => sum + task.minutes, 0)
  const budget = Math.max(open.length, targetBudget - used)
  const weights = open.map(task => (options.depth ? [1, 4, 4, 1][task.phase] : [2, 3.5, 3, 1.5][task.phase]) + (weakMap.has(task.phase) ? 2 : 0))
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0)
  let assigned = 0
  let weightSoFar = 0
  const rebuilt = fresh.map(task => {
    const saved = retained.get(task.phase)
    if (saved) return saved
    const index = open.indexOf(task)
    weightSoFar += weights[index]
    const through = Math.round((budget - open.length) * weightSoFar / weightSum)
    const minutes = 1 + through - assigned
    assigned = through
    return { ...task, minutes, depth: options.depth && (task.phase === 1 || task.phase === 2), weak: weakMap.get(task.phase) }
  })
  return schedulePlan(rebuilt, state.context)
}
const planChip = 'inline-flex items-center gap-1.5 rounded border border-line px-2 py-1 font-mono text-[12px] font-medium uppercase tracking-[.07em]'
function PlanUtilities({ state, regenerate, reset }: { state: State; regenerate: (options: RebuildOptions) => boolean; reset: () => void }) {
  const disclosure = useRef<HTMLDetailsElement>(null)
  const trigger = useRef<HTMLElement>(null)
  const [options, setOptions] = useState<RebuildOptions>({ keep: true, depth: false, target: false })
  const weak = planWeaknesses(state)
  useEffect(() => {
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && disclosure.current && !disclosure.current.contains(event.target)) disclosure.current.open = false
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [])
  function close() {
    if (disclosure.current) disclosure.current.open = false
    trigger.current?.focus()
  }
  const settings = [
    { key: 'keep', label: 'Keep completed', help: 'Preserve finished blocks and their time.' },
    { key: 'depth', label: 'Adjust depth', help: 'Move more time into hands-on work and add a second pass.' },
    { key: 'target', label: 'Target weak spots', help: weak.length ? `Spend more time on ${weak.join(', ').toLowerCase()}.` : 'Complete a practice round with flagged areas for this goal first.' },
  ] as const
  const utility = 'inline-flex min-h-11 items-center gap-2 rounded px-2 text-sm font-medium text-muted hover:bg-panel hover:text-ink'
  return <footer className="mt-5 flex flex-wrap items-center justify-between gap-x-4 border-t border-line pt-2">
    <details ref={disclosure} className="relative" onKeyDown={event => { if (event.key === 'Escape' && disclosure.current?.open) { event.preventDefault(); close() } }}>
      <summary ref={trigger} className={`${utility} list-none [&::-webkit-details-marker]:hidden`}><Icon name="audit" size={16} /> Regenerate Plan <Icon name="down" size={14} /></summary>
      <form className="absolute bottom-full left-0 z-10 mb-2 w-[min(350px,calc(100vw-32px))] rounded-[7px] border border-ink bg-page p-4" onSubmit={event => { event.preventDefault(); if (regenerate(options)) close() }}>
        <h2 className="font-semibold tracking-tight">Regenerate plan</h2>
        <div className="mt-2 divide-y divide-line">{settings.map(setting => <label key={setting.key} className="flex min-h-11 cursor-pointer items-center justify-between gap-3 py-2.5 text-sm"><span><span className="block font-medium">{setting.label}</span><span className="mt-0.5 block text-muted">{setting.help}</span></span><input type="checkbox" className="peer sr-only" disabled={setting.key === 'target' && !weak.length} checked={options[setting.key] && (setting.key !== 'target' || !!weak.length)} onChange={event => setOptions(previous => ({ ...previous, [setting.key]: event.target.checked }))} /><span aria-hidden="true" className="relative h-5 w-9 shrink-0 rounded-full border border-muted bg-panel after:absolute after:top-[2px] after:left-[2px] after:size-3.5 after:rounded-full after:bg-muted after:transition-transform peer-checked:border-ink peer-checked:bg-ink peer-checked:after:translate-x-4 peer-checked:after:bg-page peer-disabled:opacity-50 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2" /></label>)}</div>
        <div className="mt-2 flex justify-end gap-2"><button type="button" className={secondary} onClick={close}>Cancel</button><button type="submit" className={primary}>Apply changes</button></div>
      </form>
    </details>
    <div className="flex items-center gap-2"><button className={utility} onClick={() => download('koda-plan.json', JSON.stringify({ context: state.context, tasks: state.tasks }, null, 2), 'application/json')}><Icon name="export" size={16} /> Export</button><button className={utility} onClick={reset}>Reset</button></div>
  </footer>
}
function Plan({ state, start, running, pause, setActive, complete, regenerate, reset, go }: {
  state: State; start: (id: string) => void; running: boolean; pause: () => void; setActive: (id: string) => void;
  complete: (id: string) => void; regenerate: (options: RebuildOptions) => boolean; reset: () => void; go: (tab: Tab, topicPhase?: number) => void;
}) {
  const [opened, setOpened] = useState<number | null | undefined>(undefined)
  const [chosenDay, setChosenDay] = useState('')
  const mode = planModes[state.context.mode]
  const todayKey = localDay()
  const today = state.tasks.filter(task => taskDay(task) === todayKey || (!task.done && taskDay(task) < todayKey))
  const days = [todayKey, ...new Set(state.tasks.map(taskDay).filter(day => day > todayKey).sort())]
  const selectedDay = days.includes(chosenDay) ? chosenDay : todayKey
  const showToday = selectedDay === todayKey
  const queue = showToday ? today : state.tasks.filter(task => taskDay(task) === selectedDay)
  const current = today.find(task => task.id === state.active && !task.done)
  const next = current ?? today.find(task => !task.done)
  const done = state.tasks.filter(task => task.done).length
  const percentage = state.tasks.length ? Math.round(done / state.tasks.length * 100) : 0
  const minutes = today.reduce((sum, task) => sum + task.minutes, 0)
  const expanded = opened === undefined ? next?.phase : opened
  return <div className="space-y-5">
    <section aria-labelledby="plan-goal" className={`${box} overflow-hidden`}>
      <div className="grid md:grid-cols-[minmax(0,1fr)_254px]">
        <div className="min-w-0 px-4 py-6 sm:px-7 sm:py-8">
          <p className={`${micro} flex flex-wrap items-center gap-2 text-muted`}><span className="size-1.5 rounded-full bg-ink" /> {dateFor()}</p>
          <h1 id="plan-goal" className="mt-3 text-[clamp(2.15rem,4.8vw,3.75rem)] leading-[1.04] font-semibold tracking-[-.065em] [overflow-wrap:anywhere]">{state.context.goal || 'Your plan'}</h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">{mode.outcome}</p>
        </div>
        <div className="flex min-w-0 flex-col justify-center gap-3 border-t border-line bg-panel px-4 py-4 sm:px-7 md:border-t-0 md:border-l md:px-5">
          <div><p className={micro}>Today’s pace</p><p className={`${planChip} mt-2 bg-page`}><Icon name="clock" size={14} /> {duration(minutes)} budget</p></div>
          <button className={`${primary} w-full justify-between px-3 text-left`} disabled={!next} onClick={() => { if (next) { start(next.id); setOpened(next.phase); setChosenDay(todayKey); requestAnimationFrame(() => document.getElementById(`queue-${next.id}`)?.focus()) } }}>Continue Active Task <Icon name="arrow" size={16} /></button>
        </div>
      </div>
      <div className="grid gap-x-4 gap-y-2 border-t border-line px-4 py-3 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:px-7">
        <p className={`${micro} text-muted`}>Plan completion</p><div role="progressbar" aria-label="Plan completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentage} className="h-1 overflow-hidden rounded-full bg-line"><div className="h-full bg-ink transition-[width] duration-500" style={{ width: `${percentage}%` }} /></div><p className="font-mono text-sm"><span className="font-semibold">{percentage}%</span> <span className="text-muted">· {done}/{state.tasks.length} done</span></p>
      </div>
    </section>
    <div className="grid items-start gap-4 lg:grid-cols-[.85fr_1.15fr]">
      <section className={box} aria-labelledby="milestones-heading">
        <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-4 sm:px-5"><h2 id="milestones-heading" className="text-xl font-semibold tracking-[-.045em]">Topic Milestones</h2><span className={`${planChip} text-muted`}>{mode.steps.length} topics</span></div>
        <ol className="divide-y divide-line">
          {mode.steps.map((step, phase) => {
            const blocks = state.tasks.filter(task => task.phase === phase)
            const task = today.find(task => task.phase === phase && !task.done)
            const future = blocks.find(block => !block.done && taskDay(block) > todayKey)
            const completePhase = blocks.every(block => block.done)
            const topic = planTopic(state.context, phase)
            const show = expanded === phase
            const active = current?.phase === phase
            return <li key={step.name} className={`group min-w-0 px-4 sm:px-5 ${active ? 'bg-panel' : ''}`}>
              <div className="flex min-w-0 items-center gap-1.5">
                <button className="flex min-h-14 min-w-0 flex-1 items-center gap-2.5 py-2 text-left" aria-expanded={show} aria-controls={`milestone-${phase}`} onClick={() => setOpened(show ? null : phase)}>
                  <span className={`grid size-7 shrink-0 place-items-center rounded-full border font-mono text-[12px] ${active || completePhase ? 'border-ink bg-ink text-page' : 'border-line text-muted'}`}>{completePhase ? <Icon name="check" size={14} /> : `0${phase + 1}`}</span>
                  <span className="min-w-0 flex-1 text-sm font-semibold [overflow-wrap:anywhere]">{topic || step.name}{active && <span className="sr-only">, active</span>}{completePhase && <span className="sr-only">, complete</span>}</span>
                  <span className="shrink-0 font-mono text-[12px] text-muted">{duration(blocks.reduce((sum, block) => sum + block.minutes, 0))}</span><span className={`shrink-0 transition-transform ${show ? 'rotate-180' : ''}`}><Icon name="down" size={14} /></span>
                </button>
              </div>
              <div hidden={!show} id={`milestone-${phase}`} className="pb-2 pl-[38px]">
                <p className="text-sm leading-relaxed text-muted">{step.detail}</p>
                {task && !active ? <button className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold transition-opacity [@media(hover:hover)]:opacity-0 group-focus-within:opacity-100 group-hover:opacity-100" onClick={() => { setActive(task.id); setChosenDay(todayKey) }}>Set Active <Icon name="arrow" size={14} /></button> : !task && future && <p className="py-2 text-sm text-muted">Next block: {dayLabel(taskDay(future))}</p>}
              </div>
            </li>
          })}
        </ol>
      </section>
      <section className={box} aria-labelledby="queue-heading">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-4 sm:px-5"><h2 id="queue-heading" className="text-xl font-semibold tracking-[-.045em]">{showToday ? 'Today’s Queue' : 'Upcoming Queue'}</h2>{state.context.estimatedHours !== undefined && days.length > 1 ? <select aria-label="Schedule day" value={selectedDay} className={`${field} w-auto max-w-full`} onChange={event => setChosenDay(event.target.value)}>{days.map(day => <option key={day} value={day}>{day === todayKey ? 'Today' : dayLabel(day)}</option>)}</select> : <span className={`${planChip} text-muted`}>{queue.length} blocks</span>}</div>
        {queue.length ? <ol className="divide-y divide-line">{queue.map(task => {
          const step = mode.steps[task.phase]
          const active = current?.id === task.id
          const route = step.type === 'READ' || step.type === 'BUILD' ? 'Library' : 'Practice'
          return <li key={task.id} id={`queue-${task.id}`} tabIndex={-1} className={`grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-start gap-x-2 px-3 py-2 sm:gap-x-3 sm:px-4 xl:grid-cols-[auto_minmax(0,1fr)_auto] xl:items-center ${active ? 'bg-panel' : ''}`}>
            <label className="grid size-11 cursor-pointer place-items-center"><input type="checkbox" disabled={!showToday} className="size-4 accent-ink" aria-label={`Mark ${task.title} ${task.done ? 'incomplete' : 'complete'}`} checked={task.done} onChange={() => complete(task.id)} /></label>
            <div className="min-w-0 py-1">
              <div className="flex flex-wrap items-center gap-1.5"><span className={`${planChip} bg-page`}>{step.type}</span><span className="font-mono text-sm text-muted">{duration(task.minutes)}</span>{active && <span className={`${planChip} border-ink bg-ink text-page`}>Active</span>}</div>
              <h3 className={`mt-1.5 text-sm font-semibold [overflow-wrap:anywhere] ${task.done ? 'text-muted line-through' : ''}`}>{task.title}</h3>
              {(task.depth || task.weak) && <p className="mt-1 text-sm text-muted">{[task.depth && 'Add a second example or test case.', task.weak && `Focus on ${task.weak.toLowerCase()}.`].filter(Boolean).join(' ')}</p>}
            </div>
            <div className="col-start-2 flex flex-wrap items-center gap-1.5 xl:col-start-auto">
              <button className={`${secondary} px-2.5`} onClick={() => go(route, route === 'Library' ? task.phase : undefined)}>{route} <Icon name="diagonal" size={12} /></button>
              {showToday && <button className={`${active && running ? primary : secondary} px-2.5`} disabled={task.done} onClick={() => active && running ? pause() : start(task.id)} aria-label={`${active && running ? 'Pause' : 'Start'} ${task.title}`}><Icon name={active && running ? 'pause' : 'play'} size={14} />{task.done ? 'Done' : active && running ? 'Pause' : 'Start'}</button>}
            </div>
          </li>
        })}</ol> : <div className="p-5"><p className="text-sm text-muted">No blocks scheduled today.</p><button className={`${secondary} mt-3`} onClick={() => go('Progress')}>Open tomorrow’s priorities <Icon name="arrow" size={15} /></button></div>}
      </section>
    </div>
    <PlanUtilities state={state} regenerate={regenerate} reset={reset} />
  </div>
}

const courseQuickFilters = ['All', 'Free Only', 'freeCodeCamp', 'Kaggle Learn', 'Simplilearn', 'Docs', 'YouTube'] as const
function resourceSource(resource: LibraryResource) {
  if (resource.type === 'Courses') return resource.price === 'FREE' ? 'FREE COURSE' : 'COURSE'
  if (resource.type === 'Papers') return 'PAPER'
  return resource.type.toUpperCase()
}
function ResourceCard({ resource }: { resource: LibraryResource }) {
  return <a href={resource.link} target="_blank" rel="noreferrer" className={`${box} flex min-h-36 flex-col p-4 hover:border-muted motion-safe:transition-transform motion-safe:hover:-translate-y-0.5`}>
    <span className="flex items-start justify-between gap-2 text-muted"><span className={planChip}>{resourceSource(resource)}</span><Icon name="diagonal" size={15} /></span>
    <h2 className="mt-3 text-base font-semibold tracking-tight">{resource.title}</h2><p className="mt-2 text-sm leading-relaxed text-muted">{resource.text}</p>
    <span className="mt-auto flex flex-wrap items-center gap-1.5 pt-3 text-muted"><span className={`${planChip} normal-case tracking-normal`}>{resource.platform}</span>{resource.price && <span className={planChip}>{resource.price}</span>}</span>
  </a>
}
function LibraryFallback({ topic, query, research, filtered }: { topic: string; query: string; research: boolean; filtered: boolean }) {
  return <div className={`${box} col-span-full p-5`}>
    <h2 className="text-base font-semibold [overflow-wrap:anywhere]">{topic ? `${filtered ? 'No matches in this filter' : 'No direct matches'} for “${topic}”` : 'Add a topic to find resources'}</h2>
    <p className="mt-2 text-sm leading-relaxed text-muted">{topic ? 'Search these sources using your topic and goal.' : 'Add a goal or topic in Edit details, then return here for relevant links.'}</p>
    {query && <div className="mt-4 flex flex-wrap gap-2">{librarySearchLinks(query, research).map(result => <a key={result.label} href={result.link} target="_blank" rel="noreferrer" className={`${secondary} px-3`}>{result.label}<Icon name="diagonal" size={14} /></a>)}</div>}
  </div>
}
function Library({ state, openUpload, topicPhase }: { state: State; openUpload: () => void; topicPhase?: number }) {
  const [filter, setFilter] = useState<Filter>('All')
  const [courseFilter, setCourseFilter] = useState<string>('All')
  const [selected, setSelected] = useState<string | null>(null)
  const phase = topicPhase ?? state.tasks.find(task => task.id === state.active)?.phase
  const activeTopic = phase === undefined ? state.context.topics.split(',').find(topic => topic.trim()) ?? '' : planTopic(state.context, phase)
  const { topic, query, goal } = libraryQuery(activeTopic, state.context.goal)
  const research = state.context.mode === 'Research'
  const resources = findLibraryResources(topic, goal, research)
  const platforms: string[] = [...courseQuickFilters]
  for (const item of resources) if (item.type === 'Courses' && !platforms.includes(item.platform)) platforms.push(item.platform)
  const courseSelection = platforms.includes(courseFilter) ? courseFilter : 'All'
  const visible = resources.filter(item => {
    const doc = item.type === 'Docs' || item.type === 'Papers'
    if (filter === 'All') return true
    if (filter === 'Docs') return doc
    if (filter === 'YouTube') return item.type === 'YouTube'
    if (filter !== 'Courses') return false
    if (courseSelection === 'Docs') return doc
    if (courseSelection === 'YouTube') return item.type === 'YouTube'
    return item.type === 'Courses' && (courseSelection === 'All' || (courseSelection === 'Free Only' ? item.price === 'FREE' : item.platform === courseSelection))
  })
  const note = state.notes.find(n => n.id === selected)
  const excerpts = state.notes.flatMap(n => n.text.split(/\n+/).map(line => line.trim()).filter(Boolean))
  const model = excerpts[0] ?? `Work backward from “${state.context.goal || 'your goal'}”: choose an observable result, collect inputs, then verify what you can do without help.`
  const pitfalls = excerpts.find(line => /limit|risk|pitfall|avoid|mistake/i.test(line)) ?? 'Collecting material is not the same as learning it. Test an example before moving on.'
  const checklist = ['State the intended outcome in one sentence.', 'Choose one reference you can verify.', 'Summarize the key idea in your own words.', 'Test it on a contrasting example.', 'Record one gap and schedule a follow-up.']
  const brief = `# ${state.context.goal || 'KODA synthesis brief'}\n\n## Mental Model\n${model}\n\n## Pitfalls\n${pitfalls}\n\n## 5-Point Cheat Sheet\n${checklist.map((t, i) => `${i + 1}. ${t}`).join('\n')}`
  return <div className="space-y-7"><div className="flex flex-wrap items-end justify-between gap-4"><div className="min-w-0">{heading('02 / Gather & Synthesize', 'Library & Brief', 'Collect references and turn what you find into a brief you can revisit.')}<p className="mt-2 text-sm text-muted [overflow-wrap:anywhere]">Showing resources for: <strong className="font-semibold text-ink">{topic || 'No topic selected'}</strong></p>{query && query !== topic && <p className="mt-1 text-sm text-muted [overflow-wrap:anywhere]">Search query: {query}</p>}</div><button onClick={openUpload} className={primary}><Icon name="plus" size={16} /> Upload Notes</button></div>
    <div className="grid gap-5 lg:grid-cols-[1.25fr_.75fr]"><div className="min-w-0 space-y-4"><Segments label="Resource filters" options={filters} value={filter} onChange={setFilter} />
      {filter === 'Courses' && <div role="group" aria-label="Platform and price filters" className="flex flex-wrap gap-1.5 border-b border-line pb-3"><p className="w-full text-sm font-medium text-muted">Platform / Price</p>{platforms.map(platform => <button type="button" key={platform} aria-pressed={courseSelection === platform} onClick={() => setCourseFilter(platform)} className={`${courseSelection === platform ? primary : secondary} px-2.5`}>{platform}</button>)}</div>}
      {filter === 'My Notes' && !state.notes.length ? <Empty title="No notes yet" text="Upload notes or paste an excerpt to start your own collection." action="Upload Notes" onAction={openUpload} /> : <div className="grid gap-3 sm:grid-cols-2">
      {visible.map(resource => <ResourceCard key={resource.link} resource={resource} />)}
      {filter !== 'My Notes' && !visible.length && <LibraryFallback topic={topic} query={query} research={research} filtered={resources.length > 0} />}
      {(filter === 'All' || filter === 'My Notes') && state.notes.map(n => <button key={n.id} className={`${box} p-4 text-left hover:border-muted`} aria-pressed={selected === n.id} onClick={() => setSelected(selected === n.id ? null : n.id)}><span className={`${planChip} text-muted`}>My Notes</span><span className="mt-3 block break-words text-base font-semibold">{n.title}</span><span className="mt-2 block line-clamp-2 text-sm text-muted">{n.text || 'PDF attachment'}</span></button>)}
      </div>}
      {note && (filter === 'All' || filter === 'My Notes') && <section className={`${box} p-5`}><h2 className="break-words text-lg font-semibold">{note.title}</h2>{note.pdf && <object aria-label="PDF note preview" data={note.pdf} type="application/pdf" className="mt-3 h-80 w-full"><p className="text-sm text-muted">PDF preview is unavailable in this browser.</p></object>}<p className="mt-3 whitespace-pre-wrap break-words text-sm text-muted">{note.text}</p></section>}
    </div><section className={`${box} self-start p-5`}><p className={`${micro} text-muted`}>Synthesis Brief</p><h2 className="mt-2 break-words text-xl font-semibold tracking-tight">{state.context.goal || 'Working brief'}</h2><p className="mt-2 text-sm text-muted">{excerpts.length ? 'Uses excerpts from your uploaded text.' : 'Starter brief. Add written notes to bring in your own findings.'}</p>
      {[['Mental Model', model], ['Pitfalls', pitfalls]].map(([title, text]) => <div key={title} className="mt-4 border-t border-line pt-4"><h3 className="text-sm font-semibold">{title}</h3><p className="mt-1 break-words text-sm leading-relaxed text-muted">{text}</p></div>)}<div className="mt-4 border-t border-line pt-4"><h3 className="text-sm font-semibold">5-Point Cheat Sheet</h3><ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted">{checklist.map(t => <li key={t}>{t}</li>)}</ol></div><button className={`${secondary} mt-5`} onClick={() => download('koda-brief.md', brief)}>Download .md <Icon name="down" size={15} /></button></section></div>
  </div>
}

function UploadDrawer({ onClose, onSave }: { onClose: () => void; onSave: (n: Note) => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [pdf, setPdf] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  useEffect(() => { dialog.current?.showModal() }, [])
  async function load(file?: File) {
    if (!file) return
    if (!/\.(md|txt|pdf)$/i.test(file.name)) { setMessage('Choose a .md, .txt, or .pdf file.'); return }
    if (file.size > 1_500_000) { setMessage('Choose a file smaller than 1.5 MB for browser storage.'); return }
    setMessage('')
    setLoading(true)
    try {
      if (/\.pdf$/i.test(file.name)) {
        const data = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = reject; reader.readAsDataURL(file) })
        setPdf(data.replace(/^data:[^;]*;/, 'data:application/pdf;'))
        setMessage('PDF attached. Paste any key excerpts below to include them in the brief.')
      } else { setText(await file.text()); setPdf('') }
      setTitle(file.name)
    } catch { setMessage('The file could not be read. Try again or paste the text.') }
    finally { setLoading(false) }
  }
  return <dialog ref={dialog} aria-labelledby="upload-heading" onCancel={onClose} onClick={e => { if (e.target === e.currentTarget) onClose() }} className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[460px] border-l border-line bg-page text-ink backdrop:bg-black/40 motion-safe:animate-drawer">
    <form className="min-h-full space-y-4 p-5 sm:p-7" onSubmit={e => { e.preventDefault(); if (loading || (!text.trim() && !pdf)) return; onSave({ id: String(Date.now()), title: title.trim() || 'Pasted notes', text: text.trim(), pdf: pdf || undefined }); onClose() }}>
      <div className="flex items-center justify-between"><h2 id="upload-heading" className="text-2xl font-semibold tracking-tight">Upload notes</h2><button className={iconBtn} type="button" onClick={onClose} aria-label="Close upload"><Icon name="close" /></button></div>
      <label className="relative grid min-h-28 cursor-pointer place-items-center gap-2 rounded border border-dashed border-muted bg-panel p-4 text-center text-sm focus-within:outline-2" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); if (!loading) void load(e.dataTransfer.files[0]) }}><Icon name="upload" /><span>Drop a file or browse <span className="block text-muted">.md, .txt, or .pdf</span></span><input type="file" disabled={loading} accept=".md,.txt,.pdf" onChange={e => void load(e.currentTarget.files?.[0])} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" /></label>
      {loading && <div role="status" className="rounded border border-line bg-[linear-gradient(90deg,var(--panel),var(--line),var(--panel))] bg-[length:200%_100%] p-3 text-sm motion-safe:animate-shimmer">Reading file…</div>}
      {message && <p role="status" className="text-sm text-muted">{message}</p>}
      <label className={label}>Note title<input value={title} onChange={e => setTitle(e.target.value)} className={field} placeholder="Reading notes" /></label>
      <label className={label}>Paste notes<textarea value={text} onChange={e => setText(e.target.value)} className={`${field} min-h-40 resize-y`} placeholder="Paste the text you want to keep…" /></label>
      <button className={`${primary} w-full`} disabled={loading || (!text.trim() && !pdf)}>Save Notes <Icon name="arrow" size={16} /></button>
    </form>
  </dialog>
}

type SpeechResult = { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }>> }
type SpeechInstance = { lang: string; continuous: boolean; onresult: ((e: SpeechResult) => void) | null; onend: (() => void) | null; onerror: (() => void) | null; start: () => void; stop: () => void; abort: () => void }
function Practice({ context, saveGrade }: { context: Context; saveGrade: (grade: Grade) => void }) {
  const [oral, setOral] = useState(context.verification === 'Oral Mock')
  const [answers, setAnswers] = useState(['', '', ''])
  const [grade, setGrade] = useState<Grade | null>(null)
  const [listening, setListening] = useState(false)
  const [voiceNotice, setVoiceNotice] = useState('')
  const recognition = useRef<SpeechInstance | null>(null)
  useEffect(() => () => recognition.current?.abort(), [])
  const topic = context.topics.split(',')[0].trim() || 'the main topic'
  const rubric = ['Clarity', 'Concrete evidence', 'Reflection']
  const build = context.mode === 'Build'
  const prompts = build ? (oral
    ? [`Pitch “${context.goal || 'your project'}” in one minute. Who is it for, and what problem does it solve?`, 'Walk through one feature as if you were giving a live demo. What should the audience notice?', 'Follow-up: What tradeoff did you make, and how would you validate that choice?']
    : [`Write the opening of a README for “${context.goal || 'your project'}”. Explain what it does and who it serves.`, 'Describe the architecture and key features. How do the main parts work together?', 'Document one tradeoff, a known limitation, and what you would improve next.'])
    : context.mode === 'Interview'
    ? [`Tell me about a time you demonstrated ${topic.toLowerCase()}.`, 'What did you personally do, and what was the measurable result?', 'What would you do differently if you faced the same situation again?']
    : [`Explain ${topic} in your own words.`, 'Give a concrete example and show how it works.', 'What is a limitation, and how would you check it?']
  const activePrompt = Math.max(0, answers.findIndex(a => !a.trim()))
  const [oralIndex, setOralIndex] = useState<number | null>(null)
  const index = oralIndex ?? activePrompt
  function mic() {
    if (listening) { recognition.current?.stop(); return }
    const speech = window as Window & { SpeechRecognition?: new () => SpeechInstance; webkitSpeechRecognition?: new () => SpeechInstance }
    const Speech = speech.SpeechRecognition ?? speech.webkitSpeechRecognition
    if (!Speech) { setVoiceNotice('Voice input is unavailable in this browser. You can type your reply instead.'); return }
    try {
      const session = new Speech()
      recognition.current = session
      session.lang = navigator.language
      session.continuous = true
      session.onresult = e => {
        const words = Array.from(e.results).slice(e.resultIndex).map(r => r[0].transcript).join(' ')
        setAnswers(old => old.map((a, i) => i === index ? `${a} ${words}`.trim() : a))
      }
      session.onend = () => setListening(false)
      session.onerror = () => { setListening(false); setVoiceNotice('Voice input stopped. You can type your reply instead.') }
      session.start()
      setListening(true)
      setVoiceNotice('')
    } catch { setVoiceNotice('The microphone could not start. You can type your reply instead.') }
  }
  function submit() {
    recognition.current?.abort()
    const scores = answers.map(a => Math.min(100, (a.trim().match(/\S+/g)?.length ?? 0) * 5))
    const result = { value: Math.round(scores.reduce((a, b) => a + b, 0) / 3), weak: rubric.filter((_, i) => scores[i] < 70), goal: context.goal }
    setGrade(result)
    saveGrade(result)
  }
  return <div className="space-y-7">{heading('03 / Stress-Test', 'Practice', 'Explain your thinking, try a concrete example, and find what needs work.')}
    <div className="max-w-sm">{build ? <Segments label="Presentation & feedback format" options={buildFormats} value={oral ? buildFormats[0] : buildFormats[1]} onChange={v => { recognition.current?.abort(); setOral(v === buildFormats[0]); setAnswers(['', '', '']); setGrade(null); setOralIndex(null) }} /> : <Segments label="Practice format" options={['Written', 'Oral Mock'] as const} value={oral ? 'Oral Mock' : 'Written'} onChange={v => { recognition.current?.abort(); setOral(v === 'Oral Mock') }} />}</div>
    <section className={box}><div className="border-b border-line p-5"><h2 className="text-lg font-semibold tracking-tight">{build ? (oral ? 'Pitch rehearsal' : 'Project spec / README review') : oral ? 'Mock interview' : 'Written rubric'}</h2><p className="mt-1 text-sm text-muted">This local rubric checks answer detail, not factual accuracy. Aim for about 20 words per answer.</p></div>
    {oral ? <div className="space-y-4 p-5"><Segments label={build ? 'Pitch prompt' : 'Mock question'} options={['Question 1', 'Question 2', 'Question 3']} value={`Question ${index + 1}`} onChange={v => { recognition.current?.abort(); setOralIndex(Number(v.slice(-1)) - 1) }} /><div className="rounded border border-line bg-panel p-4"><p className={`${micro} text-muted`}>{build ? 'Pitch prompt' : 'Interviewer'}</p><p className="mt-2 text-sm">{prompts[index]}</p></div><label className={label}>Your reply<textarea className={`${field} min-h-24`} value={answers[index]} onChange={e => setAnswers(a => a.map((text, i) => i === index ? e.target.value : text))} /></label><button onClick={mic} className={secondary} aria-pressed={listening} disabled={!!grade}><Icon name="mic" size={16} />{listening ? 'Listening · Stop' : 'Use microphone'}</button><p className="text-sm text-muted">{voiceNotice || 'Optional voice input uses your browser’s speech service. Type to keep your practice local.'}</p></div>
    : prompts.map((p, i) => <label key={p} className="block border-b border-line p-5 text-sm font-medium"><span className={`${micro} text-muted`}>0{i + 1} / {rubric[i]}</span><span className="mt-2 mb-3 block">{p}</span><textarea disabled={!!grade} className={`${field} min-h-24`} value={answers[i]} placeholder="Write your response…" onChange={e => setAnswers(a => a.map((text, j) => j === i ? e.target.value : text))} /></label>)}
    <div className="p-5">{grade ? <div role="status" className="space-y-3"><p className="font-mono text-2xl">{grade.value}/100</p><p className="text-sm text-muted">{grade.weak.length ? `Add more detail: ${grade.weak.join(', ')}.` : 'All three answers met the detail target.'}</p><button className={secondary} onClick={() => { setGrade(null); setAnswers(['', '', '']); setOralIndex(null) }}>Start another practice</button></div> : <button disabled={!answers.some(a => a.trim())} className={primary} onClick={submit}>{oral ? 'End & Grade' : 'Grade Answers'}<Icon name="arrow" size={16} /></button>}</div></section>
  </div>
}

function Progress({ state, update, go }: { state: State; update: (fn: (s: State) => State) => void; go: (t: Tab) => void }) {
  const done = state.tasks.filter(t => t.done)
  const todayKey = localDay()
  const tomorrowKey = localDay(1)
  const queue = state.tasks.filter(t => !t.done && taskDay(t) <= todayKey)
  const next = state.tasks.filter(t => !t.done && taskDay(t) === tomorrowKey)
  const weak = [...new Set(state.grades.at(-1)?.weak ?? [])]
  const average = state.grades.length ? `${Math.round(state.grades.reduce((n, grade) => n + grade.value, 0) / state.grades.length)}%` : '—'
  return <div className="space-y-7">{heading('04 / Audit & Adjust', 'Progress', 'Review what you finished and decide what to carry into your next session.')}
    <div className="grid grid-cols-2 gap-px rounded-[7px] border border-line bg-line lg:grid-cols-4">{[['Hours', (state.seconds / 3600).toFixed(2)], ['Items Done', `${done.length}/${state.tasks.length}`], ['Avg Score', average], ['Weak Areas', String(weak.length)]].map(([name, value]) => <div key={name} className="min-w-0 bg-page p-4 sm:p-5"><h2 className={`${micro} text-muted`}>{name}</h2><p className="mt-2 font-mono text-2xl sm:text-3xl">{value}</p></div>)}</div>
    {!state.tasks.length && !state.grades.length && !state.seconds ? <Empty title="Nothing to review yet" text="Start a plan, log a session, or grade a practice answer to see progress here." action="Go to Plan" onAction={() => go('Plan')} /> : <div className="grid gap-4 md:grid-cols-2">
      <section className={`${box} p-5`}><h2 className="text-lg font-semibold tracking-tight">Reschedule queue</h2>{queue.length ? <ul className="mt-2 divide-y divide-line">{queue.map(task => <li key={task.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"><span className="min-w-0 break-words">{task.title}</span><button className={secondary} onClick={() => update(s => ({ ...s, active: s.active === task.id ? '' : s.active, tasks: s.tasks.map(t => t.id === task.id ? { ...t, tomorrow: !t.plannedFor, scheduledFor: t.plannedFor ? tomorrowKey : undefined } : t) }))}>Reschedule to Tomorrow →</button></li>)}</ul> : <p className="mt-2 text-sm text-muted">Nothing left to reschedule today.</p>}</section>
      <section className={`${box} p-5`}><p className={`${micro} text-muted`}>{dateFor(true)}</p><h2 className="mt-1 text-lg font-semibold tracking-tight">Next-day priorities</h2>{!next.length && !weak.length ? <p className="mt-2 text-sm text-muted">Reschedule an item or finish a practice round to set priorities.</p> : <ul className="mt-2 list-disc space-y-2 pl-5 text-sm">{next.map(t => <li className="break-words" key={t.id}>{t.title}</li>)}{weak.map(w => <li key={w}>Revisit practice: {w.toLowerCase()}</li>)}</ul>}{next.length > 0 && <button className={`${secondary} mt-4`} onClick={() => update(s => ({ ...s, tasks: s.tasks.map(t => !t.done && taskDay(t) === tomorrowKey ? { ...t, tomorrow: false, scheduledFor: t.plannedFor ? todayKey : undefined } : t) }))}>Move back to today</button>}</section>
    </div>}
  </div>
}

function Workspace({ state, update, tab, go, dark, toggle, storageError, topicPhase }: { state: State; update: (fn: (s: State) => State) => void; tab: Tab; go: (tab: Tab, topicPhase?: number) => void; dark: boolean; toggle: () => void; storageError: boolean; topicPhase?: number }) {
  const [contextOpen, setContextOpen] = useState(false)
  const [upload, setUpload] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [started, setStarted] = useState<number | null>(null)
  const [tick, setTick] = useState(Date.now())
  const [status, setStatus] = useState('')
  const context = state.context
  useEffect(() => {
    if (started === null) return
    const timer = setInterval(() => setTick(Date.now()), 250)
    return () => clearInterval(timer)
  }, [started])
  const total = elapsed + (started === null ? 0 : Math.max(0, Math.floor((tick - started) / 1000)))
  const active = state.tasks.find(t => t.id === state.active)
  const setContext = (patch: Partial<Context>) => update(s => ({ ...s, context: { ...s.context, ...patch } }))
  function pausePlanTimer() {
    if (started === null) return
    setElapsed(value => value + Math.floor((Date.now() - started) / 1000))
    setStarted(null)
  }
  function startPlanTask(id: string) {
    update(s => ({ ...s, active: id }))
    if (started === null) {
      const now = Date.now()
      setTick(now)
      setStarted(now)
    }
  }
  function selectPlanTask(id: string) {
    if (state.active !== id) pausePlanTimer()
    update(s => ({ ...s, active: id }))
  }
  function completePlanTask(id: string) {
    if (state.active === id) pausePlanTimer()
    update(s => ({ ...s, active: s.active === id ? '' : s.active, tasks: s.tasks.map(task => task.id === id ? { ...task, done: !task.done } : task) }))
  }
  function regeneratePlan(options: RebuildOptions) {
    if (!context.goal.trim()) { setContextOpen(true); setStatus('Enter a goal or role to regenerate your plan.'); return false }
    pausePlanTimer()
    update(s => ({ ...s, tasks: rebuildTasks(s, options), active: '' }))
    setStatus('Plan updated.')
    return true
  }
  function resetPlan() {
    if (!confirm('Reset task completion, active selection, and rescheduling? Your goal, notes, and logged time will stay.')) return
    pausePlanTimer()
    update(s => ({ ...s, active: '', tasks: s.tasks.map(task => ({ ...task, done: false, tomorrow: false, scheduledFor: task.plannedFor })) }))
    setStatus('Plan progress reset.')
  }
  return <>
    <header className="sticky top-0 z-20 border-b border-line bg-page/95 backdrop-blur-md"><div className={`${frame} grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 lg:h-14 lg:grid-cols-[minmax(0,1fr)_minmax(320px,390px)_minmax(0,1fr)]`}>
      <div className="flex min-w-0 items-center gap-3 py-1"><Logo /><span title={context.goal} className="hidden min-w-0 truncate rounded-full border border-line bg-panel px-3 py-1 text-sm sm:block">{context.goal || 'No active goal'}</span></div>
      <div className="col-span-2 row-start-2 pb-2 lg:col-span-1 lg:row-start-auto lg:pb-0"><Segments options={tabs} value={tab} onChange={go} label="Workspace views" /></div>
      <div className="flex items-center justify-end gap-0.5 sm:gap-1"><span className="font-mono text-sm tabular-nums" aria-label="Session timer">{formatTime(total)}</span><button className={`${iconBtn} max-sm:w-11`} aria-label={started === null ? 'Start timer' : 'Pause timer'} onClick={() => { if (started === null) { const now = Date.now(); setTick(now); setStarted(now) } else { setElapsed(elapsed + Math.floor((Date.now() - started) / 1000)); setStarted(null) } }}><Icon name={started === null ? 'play' : 'pause'} size={15} /></button><button className="min-h-11 min-w-11 rounded border border-line px-1 text-sm font-semibold disabled:text-muted" disabled={!total} onClick={() => { const seconds = elapsed + (started === null ? 0 : Math.floor((Date.now() - started) / 1000)); update(s => ({ ...s, seconds: s.seconds + seconds })); setElapsed(0); setStarted(null); setStatus(`Logged ${formatTime(seconds)}.`) }}>Log</button><ThemeButton dark={dark} toggle={toggle} /></div>
    </div></header>
    <div className="border-b border-line bg-panel"><div className={frame}>
      {tab === 'Plan' ? <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4">
        <div className="flex min-w-0 max-w-full items-center gap-2 py-2 sm:gap-3"><span className={`${micro} shrink-0 text-muted`}>Activity</span><span className="shrink-0 text-sm font-semibold">{context.mode}</span><span aria-hidden="true" className="h-4 w-px shrink-0 bg-line" /><span className="shrink-0 text-sm text-muted">Active topic</span><span className="min-w-0 truncate text-sm font-medium" title={active?.title}>{active ? planTopic(context, active.phase) || planModes[context.mode].steps[active.phase].name : 'None yet'}</span></div>
        <div className="flex shrink-0 items-center gap-3"><button className="flex min-h-11 items-center gap-1.5 text-sm font-medium" aria-expanded={contextOpen} aria-controls="workspace-context" onClick={() => setContextOpen(!contextOpen)}>{contextOpen ? 'Hide details' : 'Edit details'} <span className={`transition-transform ${contextOpen ? 'rotate-180' : ''}`}><Icon name="down" size={15} /></span></button><a href={setupUrl} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold"><Icon name="plus" size={15} /> New plan</a></div>
      </div> : <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-3"><div className="flex min-w-0 flex-wrap items-center gap-x-3 py-1"><span className={`${micro} text-muted`}>Activity</span><span className="text-sm font-semibold">{context.mode}</span>{active && <span className="max-w-full truncate text-sm text-muted" title={active.title}>/ Active: {active.title}</span>}</div><div className="flex flex-wrap items-center gap-x-3"><button className="flex min-h-11 items-center gap-2 text-sm font-medium" aria-expanded={contextOpen} aria-controls="workspace-context" onClick={() => setContextOpen(!contextOpen)}>{contextOpen ? 'Hide details' : 'Edit details'} <span className={`transition-transform ${contextOpen ? 'rotate-180' : ''}`}><Icon name="down" size={16} /></span></button><a href={setupUrl} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold"><Icon name="plus" size={15} /> New plan</a></div></div>}
      {contextOpen && <div id="workspace-context" className="space-y-4 border-t border-line py-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <label className={label}>{context.mode === 'Interview' ? 'Role' : 'Goal'}<input className={field} value={context.goal} onChange={e => setContext({ goal: e.target.value })} /></label>
        <label className={label}>Topics<input className={field} value={context.topics} onChange={e => setContext({ topics: e.target.value })} /></label>
        <label className={label}>Tools<input className={field} placeholder="Optional" value={context.tools} onChange={e => setContext({ tools: e.target.value })} /></label>
        <label className={label}>{context.mode === 'Build' ? 'Presentation format' : 'Verification'}<select className={field} value={context.verification} onChange={e => setContext({ verification: e.target.value as Context['verification'] })}><option value="Written">{context.mode === 'Build' ? buildFormats[1] : 'Written'}</option><option value="Oral Mock">{context.mode === 'Build' ? buildFormats[0] : 'Oral Mock'}</option></select></label>
        <label className={label}>Daily hours<input className={field} type="number" min={context.estimatedHours ? minimumDailyHours(context.estimatedHours) : .5} max={context.estimatedHours ? 24 : 12} step=".5" value={context.hours} onChange={e => setContext({ hours: e.target.value })} /></label>
      </div></div>}
    </div></div>
    <main id="workspace-main" tabIndex={-1} className={`${frame} pb-16 focus:outline-none ${tab === 'Plan' ? 'pt-5 sm:pt-7' : 'pt-8 sm:pt-12'}`}>
      {storageError && <p role="alert" className="mb-4 rounded border border-line p-3 text-sm">Browser storage is full or unavailable. Export your data from the home page before leaving.</p>}
      {status && <p role="status" className="mb-4 text-sm text-muted">{status}</p>}
      <div key={tab} className="motion-safe:animate-enter">
      {tab === 'Plan' && <Plan state={state} start={startPlanTask} running={started !== null} pause={pausePlanTimer} setActive={selectPlanTask} complete={completePlanTask} regenerate={regeneratePlan} reset={resetPlan} go={go} />}
      {tab === 'Library' && <Library key={topicPhase ?? 'active'} state={state} topicPhase={topicPhase} openUpload={() => setUpload(true)} />}
      {tab === 'Practice' && <Practice key={`${context.mode}-${context.verification}`} context={context} saveGrade={grade => update(s => ({ ...s, grades: [...s.grades, grade] }))} />}
      {tab === 'Progress' && <Progress state={state} update={update} go={go} />}
      </div>
    </main>
    {upload && <UploadDrawer onClose={() => setUpload(false)} onSave={note => { update(s => ({ ...s, notes: [...s.notes, note] })); setStatus('Note saved to your library.') }} />}
  </>
}

export default function App() {
  const [route, setRoute] = useState(locationState)
  const [dark, setDark] = useState(() => readLocal('koda-theme', false))
  const [storageError, setStorageError] = useState(false)
  const [state, setState] = useState(() => readLocal('koda-workspace', initial()))
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    try { localStorage.setItem('koda-theme', JSON.stringify(dark)) } catch { /* Theme still works in this tab. */ }
  }, [dark])
  useEffect(() => {
    try { localStorage.setItem('koda-workspace', JSON.stringify(state)); setStorageError(false) } catch { setStorageError(true) }
  }, [state])
  useEffect(() => {
    const change = () => setRoute(locationState())
    window.addEventListener('popstate', change)
    return () => window.removeEventListener('popstate', change)
  }, [])
  function go(tab: Tab, topicPhase?: number) {
    if (route.tab === tab && route.topicPhase === topicPhase) return
    const url = workspaceUrl(tab)
    history.pushState(null, '', tab === 'Library' && topicPhase !== undefined ? `${url}&topic=${topicPhase}` : url)
    setRoute(locationState())
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function finish(context: Context) {
    setState(current => ({ ...current, context, tasks: schedulePlan(makeTasks(context), context), active: '' }))
    history.replaceState(null, '', workspaceUrl())
    setRoute(locationState())
    window.scrollTo({ top: 0, behavior: 'instant' })
    requestAnimationFrame(() => document.getElementById('workspace-main')?.focus({ preventScroll: true }))
  }
  const toggle = () => setDark(v => !v)
  if (route.workspace && (route.setup || (route.tab === 'Plan' && !state.tasks.length))) {
    return <Setup key={route.mode ?? 'setup'} mode={route.mode} hasPlan={state.tasks.length > 0} dark={dark} toggle={toggle} onFinish={finish} />
  }
  return route.workspace ? <Workspace state={state} update={setState} tab={route.tab} go={go} dark={dark} toggle={toggle} storageError={storageError} topicPhase={route.topicPhase} />
    : <Landing dark={dark} toggle={toggle} hasPlan={state.tasks.length > 0} exportData={() => download('koda-workspace.json', JSON.stringify(state, null, 2), 'application/json')} />
}
