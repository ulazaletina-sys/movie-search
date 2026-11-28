import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';

const HomePage = lazy(() => import('./pages/HomePage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const MovieDetailsPage = lazy(() => import('./pages/MovieDetailsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function App() {
  return (
    <main className="app">
      <header className="header">
        <div className="brand-mark">▶</div>

        <div>
          <p className="eyebrow">КИНОТЕКА</p>
          <h1>Поиск фильмов</h1>
        </div>
      </header>

      <Navbar />

      <Suspense
        fallback={
          <div className="message">
            <span className="spinner"></span>
            <p>Загрузка страницы...</p>
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/movie/:id" element={<MovieDetailsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>

      <footer>
        Учебное приложение React + OMDb API
      </footer>
    </main>
  );
}

export default App;