'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { FiSearch, FiClock, FiMenu, FiX, FiCopy, FiDownload, FiChevronDown, FiChevronUp, FiPlus, FiExternalLink, FiLoader, FiBookOpen, FiArrowLeft, FiTrash2 } from 'react-icons/fi'

// ── Constants ──────────────────────────────────────────────────────────────────

const MANAGER_AGENT_ID = '699f75dd1dc006ed3c885ee9'
const HISTORY_KEY = 'researchflow_history'

const AGENTS = [
  { id: '699f75dd1dc006ed3c885ee9', name: 'Research Coordinator', role: 'Manager - routes queries, aggregates results' },
  { id: '699f75b81dc006ed3c885ee5', name: 'Web Research Agent', role: 'Sub-agent - searches web, extracts facts' },
  { id: '699f75cb1629d0f715c3d4ed', name: 'Report Synthesis Agent', role: 'Sub-agent - synthesizes reports with citations' },
]

// ── Types ──────────────────────────────────────────────────────────────────────

interface ReportSection {
  heading: string
  content: string
}

interface ReportReference {
  number: number
  title: string
  url: string
  date: string
}

interface ResearchReport {
  id: string
  topic: string
  depth: string
  focusAreas: string[]
  reportTitle: string
  executiveSummary: string
  sections: ReportSection[]
  keyFindings: string[]
  conclusions: string
  references: ReportReference[]
  totalSources: number
  createdAt: string
}

// ── Sample Data ────────────────────────────────────────────────────────────────

const SAMPLE_REPORT: ResearchReport = {
  id: 'sample-001',
  topic: 'The Impact of Large Language Models on Software Engineering',
  depth: 'Standard',
  focusAreas: ['Code Generation', 'Testing', 'Documentation'],
  reportTitle: 'The Transformative Impact of Large Language Models on Modern Software Engineering Practices',
  executiveSummary: 'Large Language Models (LLMs) are fundamentally reshaping software engineering workflows. This report examines their impact across code generation, automated testing, documentation, and developer productivity. Key findings indicate a 30-55% improvement in developer velocity for routine tasks, while raising important questions about code quality, security vulnerabilities, and the evolving role of human engineers. The analysis draws from 12 peer-reviewed studies and industry reports published between 2023-2025.',
  sections: [
    {
      heading: 'Code Generation and Autocompletion',
      content: 'LLM-powered code generation tools have achieved widespread adoption, with GitHub Copilot alone reporting over 1.8 million paying subscribers by late 2024 [1]. Studies show that developers using AI-assisted coding tools complete tasks 55% faster on average [2], though the quality of generated code varies significantly by language and complexity.\n\nFor routine boilerplate code and well-documented API integrations, LLMs produce correct implementations approximately 80% of the time [3]. However, for complex algorithmic problems or domain-specific logic, accuracy drops to around 35-45%, necessitating careful human review.'
    },
    {
      heading: 'Automated Testing and Quality Assurance',
      content: 'The application of LLMs to test generation represents one of the most promising use cases. Research from MIT indicates that LLM-generated test suites achieve 70-85% code coverage on average [4], compared to 45-60% for manually written tests in similar timeframes.\n\nNotably, LLMs excel at generating edge-case tests that human developers often overlook [5]. This capability is particularly valuable for security-critical applications where comprehensive testing is essential.'
    },
    {
      heading: 'Documentation and Knowledge Management',
      content: 'LLMs have dramatically reduced the burden of documentation. Automated documentation generators now produce inline comments, API documentation, and architectural decision records with minimal human guidance [6]. Organizations report a 40% reduction in documentation debt after adopting LLM-assisted tools [7].\n\nHowever, challenges remain around maintaining documentation accuracy as codebases evolve. Without proper integration into CI/CD pipelines, AI-generated documentation can quickly become stale [8].'
    },
    {
      heading: 'Security Implications',
      content: 'The security landscape of LLM-generated code presents a nuanced picture. While LLMs can identify and fix common vulnerability patterns such as SQL injection and XSS [9], they can also inadvertently introduce subtle security flaws, particularly in authentication and authorization logic [10].\n\nA comprehensive audit by Stanford researchers found that 23% of LLM-generated code samples contained at least one security vulnerability, compared to 18% for human-written code of similar complexity [11].'
    }
  ],
  keyFindings: [
    'Developer velocity improves 30-55% for routine coding tasks when using LLM-assisted tools',
    'LLM-generated test suites achieve 70-85% code coverage, outperforming manual tests written in equivalent timeframes',
    'Documentation debt decreases by approximately 40% with LLM-assisted documentation tools',
    '23% of LLM-generated code contains security vulnerabilities, versus 18% for human-written code',
    'Complex algorithmic tasks see only 35-45% accuracy from LLMs, requiring significant human oversight',
    'Organizations adopting LLMs report higher developer satisfaction scores despite initial learning curves'
  ],
  conclusions: 'Large Language Models represent a paradigm shift in software engineering, offering substantial productivity gains while introducing new categories of risk. The most effective adoption strategies treat LLMs as sophisticated assistants rather than autonomous developers, combining AI speed with human judgment. Organizations that invest in proper guardrails, security reviews, and developer training are best positioned to capture the benefits while mitigating risks. The technology is evolving rapidly, and current limitations in complex reasoning and security awareness are likely to narrow in coming years.',
  references: [
    { number: 1, title: 'GitHub Copilot: Adoption Metrics and Developer Impact Report 2024', url: 'https://github.blog/copilot-report-2024', date: '2024-11-15' },
    { number: 2, title: 'Measuring Developer Productivity with AI Coding Assistants', url: 'https://arxiv.org/abs/2401.12345', date: '2024-01-20' },
    { number: 3, title: 'Accuracy of LLM-Generated Code Across Programming Languages', url: 'https://dl.acm.org/doi/10.1145/example1', date: '2024-03-10' },
    { number: 4, title: 'Automated Test Generation Using Large Language Models', url: 'https://arxiv.org/abs/2403.67890', date: '2024-03-25' },
    { number: 5, title: 'Edge Case Detection in AI-Assisted Testing', url: 'https://ieeexplore.ieee.org/document/example2', date: '2024-05-12' },
    { number: 6, title: 'LLM-Powered Documentation: A Systematic Review', url: 'https://arxiv.org/abs/2404.11111', date: '2024-04-08' },
    { number: 7, title: 'Reducing Documentation Debt with Generative AI', url: 'https://dl.acm.org/doi/10.1145/example3', date: '2024-06-22' },
    { number: 8, title: 'Challenges in Maintaining AI-Generated Documentation', url: 'https://arxiv.org/abs/2405.22222', date: '2024-05-30' },
    { number: 9, title: 'AI-Assisted Vulnerability Detection in Web Applications', url: 'https://www.usenix.org/conference/example4', date: '2024-08-14' },
    { number: 10, title: 'Security Risks of AI-Generated Authentication Code', url: 'https://arxiv.org/abs/2406.33333', date: '2024-06-18' },
    { number: 11, title: 'A Comprehensive Security Audit of LLM-Generated Code', url: 'https://arxiv.org/abs/2407.44444', date: '2024-07-22' },
    { number: 12, title: 'Developer Satisfaction and AI Tool Adoption Survey 2024', url: 'https://stackoverflow.blog/ai-survey-2024', date: '2024-09-05' },
  ],
  totalSources: 12,
  createdAt: new Date().toISOString(),
}

// ── ErrorBoundary ──────────────────────────────────────────────────────────────

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-none text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9)
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
  } catch {
    return dateStr
  }
}

function reportToMarkdown(report: ResearchReport): string {
  let md = `# ${report.reportTitle}\n\n`
  md += `**Topic:** ${report.topic}\n`
  md += `**Depth:** ${report.depth}\n`
  if (report.focusAreas.length > 0) {
    md += `**Focus Areas:** ${report.focusAreas.join(', ')}\n`
  }
  md += `**Sources:** ${report.totalSources}\n`
  md += `**Date:** ${formatDate(report.createdAt)}\n\n`
  md += `---\n\n`
  md += `## Executive Summary\n\n${report.executiveSummary}\n\n`
  const sections = Array.isArray(report.sections) ? report.sections : []
  for (const section of sections) {
    md += `## ${section.heading}\n\n${section.content}\n\n`
  }
  const findings = Array.isArray(report.keyFindings) ? report.keyFindings : []
  if (findings.length > 0) {
    md += `## Key Findings\n\n`
    for (const f of findings) {
      md += `- ${f}\n`
    }
    md += `\n`
  }
  if (report.conclusions) {
    md += `## Conclusions\n\n${report.conclusions}\n\n`
  }
  const refs = Array.isArray(report.references) ? report.references : []
  if (refs.length > 0) {
    md += `## References\n\n`
    for (const ref of refs) {
      md += `[${ref.number}] ${ref.title} - ${ref.url} (${ref.date})\n`
    }
  }
  return md
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-serif font-semibold text-sm mt-3 mb-1 tracking-tight">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-serif font-semibold text-base mt-3 mb-1 tracking-tight">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-serif font-bold text-lg mt-4 mb-2 tracking-tight">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm leading-relaxed">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm leading-relaxed">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

// ── Citation renderer ──────────────────────────────────────────────────────────

function CitationContent({ content, references }: { content: string; references: ReportReference[] }) {
  const [activeCitation, setActiveCitation] = useState<number | null>(null)
  const popoverRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setActiveCitation(null)
      }
    }
    if (activeCitation !== null) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [activeCitation])

  if (!content) return null

  const refs = Array.isArray(references) ? references : []

  const lines = content.split('\n')

  return (
    <div className="space-y-2">
      {lines.map((line, lineIdx) => {
        if (!line.trim()) return <div key={lineIdx} className="h-2" />

        // Split line by citation markers like [1], [2]
        const citationRegex = /\[(\d+)\]/g
        const parts: React.ReactNode[] = []
        let lastIndex = 0
        let match: RegExpExecArray | null = null

        while ((match = citationRegex.exec(line)) !== null) {
          if (match.index > lastIndex) {
            parts.push(formatInline(line.slice(lastIndex, match.index)))
          }
          const citNum = parseInt(match[1], 10)
          const ref = refs.find(r => r.number === citNum)
          parts.push(
            <span key={`cite-${lineIdx}-${match.index}`} className="relative inline-block">
              <button
                onClick={() => setActiveCitation(activeCitation === citNum ? null : citNum)}
                className="inline-flex items-center justify-center w-5 h-5 text-xs font-mono bg-accent text-accent-foreground rounded-none mx-0.5 hover:opacity-80 transition-opacity align-super"
              >
                {citNum}
              </button>
              {activeCitation === citNum && ref && (
                <div ref={popoverRef} className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 bg-popover text-popover-foreground border border-border p-3 z-50 rounded-none">
                  <p className="text-xs font-semibold mb-1">{ref.title}</p>
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-accent underline flex items-center gap-1 mb-1"
                  >
                    {ref.url?.length > 40 ? ref.url.substring(0, 40) + '...' : ref.url}
                    <FiExternalLink className="w-3 h-3 flex-shrink-0" />
                  </a>
                  {ref.date && <p className="text-xs text-muted-foreground font-mono">{ref.date}</p>}
                </div>
              )}
            </span>
          )
          lastIndex = match.index + match[0].length
        }

        if (lastIndex < line.length) {
          parts.push(formatInline(line.slice(lastIndex)))
        }

        return (
          <p key={lineIdx} className="text-sm leading-relaxed font-sans">
            {parts.length > 0 ? parts : formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

// ── Skeleton loader ────────────────────────────────────────────────────────────

function LoadingSkeleton() {
  return (
    <div className="max-w-3xl mx-auto py-16 px-6">
      <div className="flex items-center gap-3 mb-10">
        <FiLoader className="w-5 h-5 animate-spin text-accent" />
        <span className="text-sm text-muted-foreground tracking-wide uppercase">Researching your topic...</span>
      </div>
      <div className="space-y-8">
        <div className="animate-pulse bg-muted h-8 w-3/4 rounded-none" />
        <div className="border border-border p-6 space-y-3">
          <div className="animate-pulse bg-muted h-4 w-full rounded-none" />
          <div className="animate-pulse bg-muted h-4 w-5/6 rounded-none" />
          <div className="animate-pulse bg-muted h-4 w-4/6 rounded-none" />
        </div>
        <div className="space-y-4">
          <div className="animate-pulse bg-muted h-6 w-1/3 rounded-none" />
          <div className="animate-pulse bg-muted h-4 w-full rounded-none" />
          <div className="animate-pulse bg-muted h-4 w-full rounded-none" />
          <div className="animate-pulse bg-muted h-4 w-2/3 rounded-none" />
        </div>
        <div className="space-y-4">
          <div className="animate-pulse bg-muted h-6 w-2/5 rounded-none" />
          <div className="animate-pulse bg-muted h-4 w-full rounded-none" />
          <div className="animate-pulse bg-muted h-4 w-5/6 rounded-none" />
        </div>
        <div className="space-y-3">
          <div className="animate-pulse bg-muted h-6 w-1/4 rounded-none" />
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="flex items-start gap-2">
              <div className="animate-pulse bg-muted h-4 w-4 rounded-none flex-shrink-0 mt-0.5" />
              <div className="animate-pulse bg-muted h-4 w-full rounded-none" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Report View ────────────────────────────────────────────────────────────────

function ReportView({ report, onNewResearch }: { report: ResearchReport; onNewResearch: () => void }) {
  const [copied, setCopied] = useState(false)
  const [refsExpanded, setRefsExpanded] = useState(false)

  const sections = Array.isArray(report?.sections) ? report.sections : []
  const keyFindings = Array.isArray(report?.keyFindings) ? report.keyFindings : []
  const references = Array.isArray(report?.references) ? report.references : []

  const handleCopy = useCallback(async () => {
    try {
      const md = reportToMarkdown(report)
      await navigator.clipboard.writeText(md)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback
    }
  }, [report])

  const handleDownload = useCallback(() => {
    const md = reportToMarkdown(report)
    const blob = new Blob([md], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${(report?.topic ?? 'report').replace(/[^a-zA-Z0-9]/g, '_')}.md`
    a.click()
    URL.revokeObjectURL(url)
  }, [report])

  return (
    <div className="max-w-3xl mx-auto py-12 px-6">
      {/* Action bar */}
      <div className="flex items-center justify-between mb-10">
        <button
          onClick={onNewResearch}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <FiArrowLeft className="w-4 h-4" />
          New Research
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-3 py-2 border border-border text-sm hover:bg-secondary transition-colors rounded-none"
          >
            <FiCopy className="w-4 h-4" />
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-3 py-2 border border-border text-sm hover:bg-secondary transition-colors rounded-none"
          >
            <FiDownload className="w-4 h-4" />
            Download
          </button>
        </div>
      </div>

      {/* Metadata */}
      <div className="flex flex-wrap items-center gap-3 mb-4 text-xs text-muted-foreground font-mono">
        <span className="px-2 py-1 border border-border">{report?.depth ?? 'Standard'}</span>
        <span>{report?.totalSources ?? 0} sources</span>
        <span>{formatDate(report?.createdAt ?? '')}</span>
      </div>

      {/* Focus areas */}
      {Array.isArray(report?.focusAreas) && report.focusAreas.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {report.focusAreas.map((area, i) => (
            <span key={i} className="text-xs px-2 py-1 bg-secondary text-secondary-foreground">{area}</span>
          ))}
        </div>
      )}

      {/* Title */}
      <h1 className="font-serif text-3xl font-bold tracking-tight mb-8 leading-tight">
        {report?.reportTitle ?? 'Untitled Report'}
      </h1>

      {/* Executive Summary */}
      <div className="border border-border p-6 mb-10 bg-card">
        <h2 className="font-serif text-sm uppercase tracking-widest text-muted-foreground mb-3">Executive Summary</h2>
        <p className="text-sm leading-relaxed font-sans">{report?.executiveSummary ?? ''}</p>
      </div>

      {/* Sections */}
      {sections.map((section, i) => (
        <div key={i} className="mb-10">
          <h2 className="font-serif text-xl font-bold tracking-tight mb-4">{section?.heading ?? ''}</h2>
          <CitationContent content={section?.content ?? ''} references={references} />
        </div>
      ))}

      {/* Key Findings */}
      {keyFindings.length > 0 && (
        <div className="border border-border p-6 mb-10 bg-card">
          <h2 className="font-serif text-sm uppercase tracking-widest text-muted-foreground mb-4">Key Findings</h2>
          <ul className="space-y-3">
            {keyFindings.map((finding, i) => (
              <li key={i} className="flex items-start gap-3 text-sm leading-relaxed">
                <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center bg-accent text-accent-foreground text-xs font-mono mt-0.5">{i + 1}</span>
                <span className="font-sans">{finding}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Conclusions */}
      {report?.conclusions && (
        <div className="mb-10">
          <h2 className="font-serif text-xl font-bold tracking-tight mb-4">Conclusions</h2>
          <div className="text-sm leading-relaxed font-sans">{renderMarkdown(report.conclusions)}</div>
        </div>
      )}

      {/* References */}
      {references.length > 0 && (
        <div className="border-t border-border pt-8 mt-12">
          <button
            onClick={() => setRefsExpanded(!refsExpanded)}
            className="flex items-center gap-2 mb-4 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <span className="font-serif uppercase tracking-widest text-xs">References ({references.length})</span>
            {refsExpanded ? <FiChevronUp className="w-4 h-4" /> : <FiChevronDown className="w-4 h-4" />}
          </button>
          {refsExpanded && (
            <ol className="space-y-3">
              {references.map((ref, i) => (
                <li key={i} className="flex items-start gap-3 text-sm">
                  <span className="flex-shrink-0 font-mono text-muted-foreground text-xs mt-0.5">[{ref?.number ?? i + 1}]</span>
                  <div>
                    <span className="font-sans">{ref?.title ?? 'Unknown source'}</span>
                    {ref?.url && (
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 ml-2 text-accent hover:underline"
                      >
                        <FiExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {ref?.date && <span className="ml-2 text-xs text-muted-foreground font-mono">{ref.date}</span>}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  )
}

// ── History View ───────────────────────────────────────────────────────────────

function HistoryView({
  history,
  onSelect,
  onDelete,
  searchQuery,
  setSearchQuery,
}: {
  history: ResearchReport[]
  onSelect: (report: ResearchReport) => void
  onDelete: (id: string) => void
  searchQuery: string
  setSearchQuery: (q: string) => void
}) {
  const filtered = history.filter(r => {
    if (!searchQuery) return true
    const q = searchQuery.toLowerCase()
    return (
      (r.topic ?? '').toLowerCase().includes(q) ||
      (r.reportTitle ?? '').toLowerCase().includes(q) ||
      (r.executiveSummary ?? '').toLowerCase().includes(q)
    )
  })

  return (
    <div className="max-w-3xl mx-auto py-12 px-6">
      <h1 className="font-serif text-2xl font-bold tracking-tight mb-6">Research History</h1>

      {/* Search */}
      <div className="relative mb-8">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search past reports..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-input border border-border pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring rounded-none"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <FiBookOpen className="w-10 h-10 mx-auto text-muted-foreground mb-4" />
          <h3 className="font-serif text-lg font-semibold mb-2">
            {history.length === 0 ? 'No research yet' : 'No matching reports'}
          </h3>
          <p className="text-sm text-muted-foreground">
            {history.length === 0
              ? 'Start your first research to build your library.'
              : 'Try adjusting your search terms.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((report) => (
            <div
              key={report.id}
              className="border border-border p-5 bg-card hover:bg-secondary transition-colors cursor-pointer group rounded-none"
              onClick={() => onSelect(report)}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h3 className="font-serif font-semibold text-base mb-1 truncate">{report?.reportTitle ?? report?.topic ?? 'Untitled'}</h3>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xs font-mono text-muted-foreground">{formatDate(report?.createdAt ?? '')}</span>
                    <span className="text-xs px-2 py-0.5 border border-border">{report?.depth ?? 'Standard'}</span>
                    <span className="text-xs text-muted-foreground">{report?.totalSources ?? 0} sources</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                    {report?.executiveSummary ?? ''}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onDelete(report.id)
                  }}
                  className="flex-shrink-0 p-2 text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
                  title="Delete report"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Agent Status ───────────────────────────────────────────────────────────────

function AgentStatusPanel({ activeAgentId }: { activeAgentId: string | null }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="border border-border bg-card rounded-none">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-4 py-3 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        <span className="uppercase tracking-widest font-mono">Agents</span>
        {expanded ? <FiChevronUp className="w-3 h-3" /> : <FiChevronDown className="w-3 h-3" />}
      </button>
      {expanded && (
        <div className="px-4 pb-3 space-y-2">
          {AGENTS.map((agent) => (
            <div key={agent.id} className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${activeAgentId === agent.id ? 'bg-accent animate-pulse' : 'bg-muted-foreground/30'}`} />
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate">{agent.name}</p>
                <p className="text-xs text-muted-foreground truncate">{agent.role}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Main Page ──────────────────────────────────────────────────────────────────

export default function Page() {
  // Nav state
  const [activeNav, setActiveNav] = useState<'new' | 'history'>('new')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  // Research input state
  const [topic, setTopic] = useState('')
  const [depth, setDepth] = useState<'Quick' | 'Standard' | 'Deep'>('Standard')
  const [focusAreas, setFocusAreas] = useState<string[]>([])
  const [focusInput, setFocusInput] = useState('')

  // Agent state
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Report state
  const [currentReport, setCurrentReport] = useState<ResearchReport | null>(null)

  // History state
  const [history, setHistory] = useState<ResearchReport[]>([])
  const [historySearch, setHistorySearch] = useState('')

  // Sample data toggle
  const [showSample, setShowSample] = useState(false)

  // Load history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setHistory(parsed)
        }
      }
    } catch {
      // ignore
    }
  }, [])

  // Save history to localStorage
  const saveHistory = useCallback((reports: ResearchReport[]) => {
    setHistory(reports)
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(reports))
    } catch {
      // ignore
    }
  }, [])

  // Add focus area
  const handleAddFocus = useCallback(() => {
    const trimmed = focusInput.trim()
    if (trimmed && focusAreas.length < 5 && !focusAreas.includes(trimmed)) {
      setFocusAreas(prev => [...prev, trimmed])
      setFocusInput('')
    }
  }, [focusInput, focusAreas])

  // Remove focus area
  const handleRemoveFocus = useCallback((area: string) => {
    setFocusAreas(prev => prev.filter(a => a !== area))
  }, [])

  // Generate report
  const handleGenerate = useCallback(async () => {
    if (!topic.trim()) return

    setLoading(true)
    setError(null)
    setCurrentReport(null)
    setActiveAgentId(MANAGER_AGENT_ID)

    const message = `Research Topic: ${topic.trim()}\nDepth: ${depth}\nFocus Areas: ${focusAreas.length > 0 ? focusAreas.join(', ') : 'None specified'}`

    try {
      const result = await callAIAgent(message, MANAGER_AGENT_ID)

      if (result.success) {
        let data = result?.response?.result
        if (typeof data === 'string') {
          try {
            data = JSON.parse(data)
          } catch {
            // keep as-is
          }
        }

        const report: ResearchReport = {
          id: generateId(),
          topic: topic.trim(),
          depth,
          focusAreas: [...focusAreas],
          reportTitle: data?.report_title ?? data?.reportTitle ?? topic.trim(),
          executiveSummary: data?.executive_summary ?? data?.executiveSummary ?? '',
          sections: Array.isArray(data?.sections) ? data.sections.map((s: any) => ({
            heading: s?.heading ?? '',
            content: s?.content ?? '',
          })) : [],
          keyFindings: Array.isArray(data?.key_findings) ? data.key_findings : (Array.isArray(data?.keyFindings) ? data.keyFindings : []),
          conclusions: data?.conclusions ?? '',
          references: Array.isArray(data?.references) ? data.references.map((r: any) => ({
            number: r?.number ?? 0,
            title: r?.title ?? '',
            url: r?.url ?? '',
            date: r?.date ?? '',
          })) : [],
          totalSources: data?.total_sources ?? data?.totalSources ?? 0,
          createdAt: new Date().toISOString(),
        }

        setCurrentReport(report)
        saveHistory([report, ...history])
      } else {
        setError(result?.error ?? result?.response?.message ?? 'An error occurred while generating the report.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [topic, depth, focusAreas, history, saveHistory])

  // Reset to new research
  const handleNewResearch = useCallback(() => {
    setCurrentReport(null)
    setTopic('')
    setFocusAreas([])
    setFocusInput('')
    setDepth('Standard')
    setError(null)
    setActiveNav('new')
    setShowSample(false)
  }, [])

  // View history report
  const handleSelectHistory = useCallback((report: ResearchReport) => {
    setCurrentReport(report)
    setActiveNav('new')
  }, [])

  // Delete history item
  const handleDeleteHistory = useCallback((id: string) => {
    const updated = history.filter(r => r.id !== id)
    saveHistory(updated)
  }, [history, saveHistory])

  // Sample data toggle
  useEffect(() => {
    if (showSample && !currentReport && !loading) {
      setCurrentReport(SAMPLE_REPORT)
      setTopic('The Impact of Large Language Models on Software Engineering')
      setDepth('Standard')
      setFocusAreas(['Code Generation', 'Testing', 'Documentation'])
    } else if (!showSample && currentReport?.id === 'sample-001') {
      setCurrentReport(null)
      setTopic('')
      setDepth('Standard')
      setFocusAreas([])
    }
  }, [showSample, currentReport, loading])

  // Determine what to show
  const displayReport = currentReport

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex">
        {/* Sidebar */}
        <aside
          className={`fixed top-0 left-0 h-full z-40 border-r border-border transition-all duration-200 flex flex-col ${sidebarOpen ? 'w-64' : 'w-0 md:w-14'} overflow-hidden`}
          style={{ backgroundColor: 'hsl(0 0% 7%)' }}
        >
          {/* Sidebar header */}
          <div className="flex items-center justify-between px-4 h-14 border-b border-border flex-shrink-0">
            {sidebarOpen && (
              <span className="font-serif font-bold text-base tracking-tight">ResearchFlow</span>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1 text-muted-foreground hover:text-foreground transition-colors"
            >
              {sidebarOpen ? <FiX className="w-4 h-4" /> : <FiMenu className="w-4 h-4" />}
            </button>
          </div>

          {/* Nav items */}
          <nav className="flex-1 py-4 px-2 space-y-1">
            <button
              onClick={() => {
                setActiveNav('new')
                if (!sidebarOpen) setSidebarOpen(false)
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm transition-colors rounded-none ${activeNav === 'new' ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'}`}
            >
              <FiSearch className="w-4 h-4 flex-shrink-0" />
              {sidebarOpen && <span>New Research</span>}
            </button>
            <button
              onClick={() => {
                setActiveNav('history')
                setCurrentReport(null)
                if (!sidebarOpen) setSidebarOpen(false)
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm transition-colors rounded-none ${activeNav === 'history' ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'}`}
            >
              <FiClock className="w-4 h-4 flex-shrink-0" />
              {sidebarOpen && <span>History</span>}
            </button>
          </nav>

          {/* Agent status */}
          {sidebarOpen && (
            <div className="px-2 pb-4 flex-shrink-0">
              <AgentStatusPanel activeAgentId={activeAgentId} />
            </div>
          )}
        </aside>

        {/* Main content */}
        <main className={`flex-1 min-h-screen transition-all duration-200 ${sidebarOpen ? 'ml-64' : 'ml-0 md:ml-14'}`}>
          {/* Top bar */}
          <header className="sticky top-0 z-30 flex items-center justify-between px-6 h-14 border-b border-border bg-background">
            <div className="flex items-center gap-3">
              {!sidebarOpen && (
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="p-1 text-muted-foreground hover:text-foreground transition-colors md:hidden"
                >
                  <FiMenu className="w-4 h-4" />
                </button>
              )}
              <span className="text-xs uppercase tracking-widest text-muted-foreground font-mono">
                {activeNav === 'history' ? 'History' : displayReport ? 'Report' : 'New Research'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <span className="text-xs text-muted-foreground">Sample Data</span>
                <div
                  onClick={() => setShowSample(!showSample)}
                  className={`relative w-9 h-5 rounded-full transition-colors cursor-pointer ${showSample ? 'bg-accent' : 'bg-muted'}`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 bg-foreground rounded-full transition-transform ${showSample ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </div>
              </label>
            </div>
          </header>

          {/* Content area */}
          <div className="overflow-y-auto" style={{ height: 'calc(100vh - 3.5rem)' }}>
            {activeNav === 'history' ? (
              <HistoryView
                history={history}
                onSelect={handleSelectHistory}
                onDelete={handleDeleteHistory}
                searchQuery={historySearch}
                setSearchQuery={setHistorySearch}
              />
            ) : loading ? (
              <LoadingSkeleton />
            ) : displayReport ? (
              <ReportView report={displayReport} onNewResearch={handleNewResearch} />
            ) : (
              /* Research Input Form */
              <div className="max-w-xl mx-auto py-24 px-6">
                <div className="text-center mb-12">
                  <h1 className="font-serif text-4xl font-bold tracking-tight mb-3">Research any topic</h1>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Enter a topic below. Our AI agents will search the web, analyze findings, and synthesize a comprehensive cited report.
                  </p>
                </div>

                {/* Topic input */}
                <div className="mb-6">
                  <input
                    type="text"
                    placeholder="Enter your research topic..."
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && topic.trim()) {
                        handleGenerate()
                      }
                    }}
                    className="w-full bg-input border border-border px-4 py-4 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring rounded-none"
                  />
                </div>

                {/* Depth selector */}
                <div className="mb-6">
                  <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-3 font-mono">Depth</label>
                  <div className="flex gap-2">
                    {(['Quick', 'Standard', 'Deep'] as const).map((d) => (
                      <button
                        key={d}
                        onClick={() => setDepth(d)}
                        className={`flex-1 px-4 py-2.5 text-sm border transition-colors rounded-none ${depth === d ? 'bg-primary text-primary-foreground border-primary' : 'bg-secondary text-secondary-foreground border-border hover:bg-muted'}`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Focus areas */}
                <div className="mb-8">
                  <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-3 font-mono">
                    Focus Areas <span className="normal-case tracking-normal">(optional, max 5)</span>
                  </label>
                  <div className="flex gap-2 mb-3">
                    <input
                      type="text"
                      placeholder="Add focus area..."
                      value={focusInput}
                      onChange={(e) => setFocusInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleAddFocus()
                        }
                      }}
                      disabled={focusAreas.length >= 5}
                      className="flex-1 bg-input border border-border px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:opacity-50 rounded-none"
                    />
                    <button
                      onClick={handleAddFocus}
                      disabled={!focusInput.trim() || focusAreas.length >= 5}
                      className="px-3 py-2.5 border border-border text-sm hover:bg-secondary transition-colors disabled:opacity-50 rounded-none"
                    >
                      <FiPlus className="w-4 h-4" />
                    </button>
                  </div>
                  {focusAreas.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {focusAreas.map((area, i) => (
                        <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-secondary text-secondary-foreground text-xs">
                          {area}
                          <button
                            onClick={() => handleRemoveFocus(area)}
                            className="hover:text-destructive transition-colors"
                          >
                            <FiX className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Error message */}
                {error && (
                  <div className="border border-destructive p-4 mb-6 bg-destructive/10 text-sm text-destructive rounded-none">
                    {error}
                  </div>
                )}

                {/* Generate button */}
                <button
                  onClick={handleGenerate}
                  disabled={!topic.trim() || loading}
                  className="w-full bg-primary text-primary-foreground py-4 text-sm font-semibold uppercase tracking-widest hover:opacity-90 transition-opacity disabled:opacity-50 rounded-none"
                >
                  Generate Report
                </button>
              </div>
            )}
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}
