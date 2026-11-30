import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, ArrowUpRight, FileText } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import rehypeKatex from 'rehype-katex'
import rehypeSlug from 'rehype-slug'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import 'katex/dist/katex.min.css'
import paperSource from '../../README.md?raw'
import { CivicLaunchLink } from '@/components/civic/CivicLaunch'
import { CivicWordmark } from '@/components/civic/CivicWordmark'

const paperBody = paperSource.replace(/^# .+\r?\n/, '')

export const Route = createFileRoute('/paper')({
  head: () => ({
    meta: [
      { title: 'Civic Twin — Group 29 research paper' },
      {
        name: 'description',
        content: 'Scientific report for Group 29 at Hi!ckathon #7: emotionality modelling, multi-view validation, HACE and Civic Twin.',
      },
    ],
  }),
  component: PaperPage,
})

function publicAsset(path?: string) {
  if (!path) return path
  return path.startsWith('public/') ? `/${path.slice('public/'.length)}` : path
}

function PaperPage() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/92 backdrop-blur-md">
        <div className="flex h-16 items-center justify-between gap-4 px-5 sm:px-8">
          <Link to="/" className="flex items-center gap-4" aria-label="Back to Civic Twin">
            <CivicWordmark height={24} />
            <span className="hidden border-l border-border pl-4 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground sm:block">
              Group 29 research
            </span>
          </Link>
          <div className="flex items-center gap-5">
            <Link to="/" className="eyebrow flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground">
              <ArrowLeft className="size-3.5" /> <span className="hidden sm:inline">Research site</span>
            </Link>
            <Link to="/conclusion" className="eyebrow flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground">
              <span className="hidden min-[480px]:inline">Conclusion</span> <ArrowRight className="size-3.5" />
            </Link>
            <CivicLaunchLink className="eyebrow flex items-center gap-2 border-b border-foreground pb-1 text-foreground transition-colors hover:border-signal hover:text-signal">
              Launch demo <ArrowUpRight className="size-3.5" />
            </CivicLaunchLink>
          </div>
        </div>
      </header>

      <section className="border-b border-border px-5 py-16 sm:px-8 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end">
          <div>
            <p className="eyebrow text-signal">Scientific report · Hi!ckathon #7</p>
            <h1 className="mt-6 max-w-5xl text-5xl font-semibold leading-[.98] tracking-[-0.055em] sm:text-7xl">
              From parliamentary speech to democratic intelligence.
            </h1>
          </div>
          <div className="border-t border-border pt-5">
            <div className="flex items-center gap-3">
              <FileText className="size-4 text-signal" />
              <span className="eyebrow">Complete paper</span>
            </div>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              All empirical claims, caveats, cited figures and architecture diagrams remain together in one reviewable document.
            </p>
          </div>
        </div>
      </section>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_260px]">
        <article className="paper-prose min-w-0 px-5 py-14 sm:px-8 lg:px-14 lg:py-20">
          <ReactMarkdown
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[rehypeSlug, rehypeKatex]}
            components={{
              img: ({ src, alt, ...props }) => (
                <img src={publicAsset(src)} alt={alt ?? ''} loading="lazy" {...props} />
              ),
              a: ({ href, children, ...props }) => (
                <a href={publicAsset(href)} {...props}>{children}</a>
              ),
            }}
          >
            {paperBody}
          </ReactMarkdown>
        </article>

        <aside className="hidden border-l border-border bg-card px-7 py-20 lg:block">
          <div className="sticky top-24">
            <p className="eyebrow text-muted-foreground">Reading guide</p>
            <nav className="mt-6 divide-y divide-border border-y border-border text-sm" aria-label="Paper sections">
              {[
                ['Problem', '#1-problème-et-principe-directeur'],
                ['Data audit', '#3-audit-des-données'],
                ['Geometry', '#5-géométrie-des-représentations'],
                ['Multi-view', '#8-expériences-multi-vues'],
                ['HACE', '#9-hace'],
                ['HACE-Deep', '#10-hace-deep'],
                ['Civic Twin', '#12-innovation--civic-twin'],
                ['Limits', '#13-reproductibilité-et-limites'],
              ].map(([label, href], index) => (
                <a key={href} href={href} className="flex items-center justify-between gap-4 py-3.5 transition-colors hover:text-signal">
                  <span>{label}</span>
                  <span className="font-mono text-[9px] text-muted-foreground">{String(index + 1).padStart(2, '0')}</span>
                </a>
              ))}
            </nav>
            <p className="mt-6 font-mono text-[9px] uppercase leading-4 tracking-[0.12em] text-muted-foreground">
              Figures are recovered research exports. Missing evidence bundles remain explicitly identified in the paper.
            </p>
          </div>
        </aside>
      </div>
    </main>
  )
}
