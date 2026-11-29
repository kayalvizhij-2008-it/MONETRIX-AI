import { MotionConfig } from 'motion/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from './App'
import { ToastProvider } from './components/ui/Toast'
import './styles.css'

// reducedMotion="user" keeps transform/layout animation out of the way for
// people who ask their OS to reduce motion; fades remain.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <App />
      </ToastProvider>
    </MotionConfig>
  </StrictMode>,
)
