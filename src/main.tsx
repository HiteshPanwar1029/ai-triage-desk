import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import { Layout } from './ui/Layout'
import { Home } from './ui/screens/Home'
import { IntakeScreen } from './ui/screens/Intake'
import { ResultRoute } from './ui/screens/Result'
import { MemoRoute } from './ui/screens/Memo'
import { RegisterScreen } from './ui/screens/Register'
import { About } from './ui/screens/About'
import { NotFound } from './ui/screens/NotFound'

const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <Layout />,
      children: [
        { index: true, element: <Home /> },
        { path: 'new', element: <IntakeScreen /> },
        { path: 'result', element: <ResultRoute source="draft" /> },
        { path: 'case/:caseId', element: <ResultRoute source="case" /> },
        { path: 'saved/:savedId', element: <ResultRoute source="saved" /> },
        { path: 'memo', element: <MemoRoute /> },
        { path: 'register', element: <RegisterScreen /> },
        { path: 'about', element: <About /> },
        { path: '*', element: <NotFound /> },
      ],
    },
  ],
  { basename },
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
