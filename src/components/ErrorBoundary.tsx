import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'
import { ServerCrash } from 'lucide-react'

import { Button } from './ui/Button'

type State = { error: Error | null }

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('MONETRIX view error', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-[12px] border border-alert/25 bg-alert/10 text-alert-soft">
          <ServerCrash className="size-5" aria-hidden />
        </span>
        <h1 className="mt-5 text-[24px] font-semibold text-paper">This view could not be rendered</h1>
        <p className="mt-2 text-[13px] leading-6 text-mute">
          The interface hit an unexpected error. No data was changed. Reload the view, or return to the command centre.
        </p>
        <p className="mx-auto mt-4 max-w-md overflow-hidden rounded-[8px] border border-line bg-ink/60 px-3 py-2 font-mono text-[10.5px] text-faint">
          {this.state.error.message}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button
            variant="primary"
            onClick={() => {
              this.setState({ error: null })
              window.location.reload()
            }}
          >
            Reload view
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              this.setState({ error: null })
              window.location.assign('/app')
            }}
          >
            Command Centre
          </Button>
        </div>
      </div>
    )
  }
}
