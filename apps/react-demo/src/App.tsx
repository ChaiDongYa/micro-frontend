import { Routes, Route, Link } from 'react-router-dom'
import Home from './pages/Home'

export default function App() {
  return (
    <div className="react-demo-app">
      <header className="react-demo-header">
        <strong>React 18 子应用</strong>
        <nav>
          <Link to="/">首页</Link>
        </nav>
      </header>
      <main className="react-demo-main">
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </main>
    </div>
  )
}
