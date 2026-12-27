import { HomePage } from '../features/home/HomePage.tsx'
import { Footer } from '../shared/Footer.tsx'
import { TopBar } from '../shared/TopBar.tsx'

/** Shows the whole app: the top bar, the current page and the footer. */
function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <TopBar activeHref="/" />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-4">
        <HomePage />
      </main>

      <Footer />
    </div>
  )
}

export default App
