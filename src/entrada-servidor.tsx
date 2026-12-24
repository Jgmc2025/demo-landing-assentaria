import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.tsx'

export const desenhar = () =>
  renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )
