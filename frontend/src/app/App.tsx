import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Route, Routes } from 'react-router'
import { CalculatorPage } from '../features/calculator/CalculatorPage.tsx'
import { HomePage } from '../features/home/HomePage.tsx'
import { Footer } from '../shared/Footer.tsx'
import { TopBar } from '../shared/TopBar.tsx'
import { NotFoundPage } from './NotFoundPage.tsx'

// Remembers what the backend sent. It's outside App so there's only ever one.
const queryClient = new QueryClient()

/**
 * Shows the whole app: the top bar, the current page and the footer. The address
 * decides which page is shown.
 */
function App() {
  return (
    // Lets every page inside use TanStack Query to get data.
    <QueryClientProvider client={queryClient}>
      <div className="flex min-h-screen flex-col">
        <TopBar />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-4">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/calculator" element={<CalculatorPage />} />
            {/* "*" matches every address that isn't listed above. */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </QueryClientProvider>
  )
}

export default App
