
import { useCallback, useEffect, useRef, useState } from 'react';
import MovieCard from './MovieCard';

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;
const HISTORY_KEY = 'movie-search-history';

function App() {
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [movies, setMovies] = useState([]);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  const [yearFrom, setYearFrom] = useState('');
  const [yearTo, setYearTo] = useState('');

  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
    } catch {
      return [];
    }
  });

  const controllerRef = useRef(null);
  const requestId = useRef(0);

  const isLoading = status === 'loading';

  // Сохранение истории поиска
  useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }, [history]);


const addToHistory = useCallback((value) => {
  setHistory(previous => [
    value,
    ...previous.filter(
      item => item.toLowerCase() !== value.toLowerCase()
    )
  ].slice(0, 5));
}, []);


  // Поиск фильмов через OMDb API
  const fetchMovies = useCallback(async (searchQuery, requestedPage = 1) => {
    const cleanQuery = searchQuery.trim();

    if (!cleanQuery) {
      setMovies([]);
      setStatus('idle');
      setError('');
      setSubmittedQuery('');
      return;
    }

    if (!API_KEY) {
      setStatus('error');
      setError('Не указан API-ключ OMDb.');
      return;
    }

    if (controllerRef.current) {
      controllerRef.current.abort();
    }

    const controller = new AbortController();
    controllerRef.current = controller;

    const currentId = ++requestId.current;

    setStatus('loading');
    setError('');
    setSubmittedQuery(cleanQuery);

    try {
      const response = await fetch(
        `https://www.omdbapi.com/?s=${encodeURIComponent(cleanQuery)}&type=movie&page=${requestedPage}&apikey=${API_KEY}`,
        { signal: controller.signal }
      );

      if (!response.ok) {
        throw new Error('Ошибка сети');
      }

      const data = await response.json();

      if (currentId !== requestId.current) return;

      if (data.Response === 'False') {
        setMovies([]);
        setTotalResults(0);
        setStatus('error');
        setError(
          data.Error === 'Movie not found!'
            ? 'Ничего не найдено по вашему запросу.'
            : data.Error
        );
        return;
      }

      setMovies(data.Search || []);
      setTotalResults(Number(data.totalResults) || 0);
      setPage(requestedPage);
      setStatus('success');

      addToHistory(cleanQuery);

    } catch (err) {
      if (err.name === 'AbortError') return;

      if (currentId === requestId.current) {
        setMovies([]);
        setStatus('error');
        setError(err.message);
      }
    }
  }, [addToHistory]);

  // Автопоиск с задержкой debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.trim().length >= 3) {
        fetchMovies(query, 1);
      } else if (!query.trim()) {
        if (controllerRef.current) {
          controllerRef.current.abort();
        }

        setMovies([]);
        setTotalResults(0);
        setSubmittedQuery('');
        setStatus('idle');
        setError('');
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [query, fetchMovies]);

  // Отмена запроса при закрытии компонента
  useEffect(() => {
    return () => {
      if (controllerRef.current) {
        controllerRef.current.abort();
      }
    };
  }, []);

  // Обработчик кнопки поиска
  const handleSubmit = (event) => {
    event.preventDefault();

    if (!isLoading) {
      fetchMovies(query, 1);
    }
  };

  // Выбор запроса из истории
  const handleHistoryClick = (item) => {
    setQuery(item);
    fetchMovies(item, 1);
  };

  // Фильтрация по году
  const filteredMovies = movies.filter(movie => {
    const year = parseInt(movie.Year, 10);

    if (Number.isNaN(year)) return false;
    if (yearFrom && year < Number(yearFrom)) return false;
    if (yearTo && year > Number(yearTo)) return false;

    return true;
  });

  // Пагинация
  const totalPages = Math.ceil(totalResults / 10);

  const changePage = (newPage) => {
    if (
      isLoading ||
      newPage < 1 ||
      newPage > totalPages
    ) return;

    fetchMovies(submittedQuery, newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main className="app">

      <header className="header">
        <div className="brand-mark">▶</div>
        <div>
          <p className="eyebrow">КИНОТЕКА</p>
          <h1>Поиск фильмов</h1>
        </div>
      </header>

      <section className="search-panel">
        <h2>Найдите свой следующий фильм</h2>

        <p className="muted">
          Введите название фильма на русском или английском языке
        </p>

        <form className="search-form" onSubmit={handleSubmit}>
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Например, Interstellar"
          />

          <button
            type="submit"
            disabled={isLoading || !query.trim()}
          >
            {isLoading ? 'Поиск...' : 'Найти'}
          </button>
        </form>

        {history.length > 0 && (
          <div className="history">
            <span>Последние запросы:</span>

            {history.map(item => (
              <button
                className="history-chip"
                key={item}
                type="button"
                onClick={() => handleHistoryClick(item)}
                disabled={isLoading}
              >
                {item}
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="results-section">

        <div className="results-heading">
          <div>
            <p className="eyebrow">РЕЗУЛЬТАТЫ</p>
            <h2>
              {submittedQuery
                ? `По запросу «${submittedQuery}»`
                : 'Фильмы'}
            </h2>
          </div>

          {status === 'success' && movies.length > 0 && (
            <div className="filters">
              <label>
                Год от
                <input
                  type="number"
                  value={yearFrom}
                  onChange={e => setYearFrom(e.target.value)}
                  placeholder="2000"
                />
              </label>

              <label>
                Год до
                <input
                  type="number"
                  value={yearTo}
                  onChange={e => setYearTo(e.target.value)}
                  placeholder="2025"
                />
              </label>
            </div>
          )}
        </div>

        {status === 'idle' && (
          <div className="message">
            <p>Введите название фильма и нажмите «Найти».</p>
          </div>
        )}

        {status === 'loading' && (
          <div className="message">
            <span className="spinner"></span>
            <p>Загрузка...</p>
          </div>
        )}

        {status === 'error' && (
          <div className="message error-message">
            <p>{error}</p>
          </div>
        )}

        {status === 'success' && (
          <>
            {filteredMovies.length === 0 ? (
              <div className="message">
                {movies.length === 0
                  ? 'Ничего не найдено по вашему запросу.'
                  : 'Фильмов за выбранный период не найдено.'}
              </div>
            ) : (
              <div className="movie-grid">
                {filteredMovies.map(movie => (
                  <MovieCard
                    key={movie.imdbID}
                    movie={movie}
                    apiKey={API_KEY}
                  />
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <nav className="pagination">
                <button
                  onClick={() => changePage(page - 1)}
                  disabled={isLoading || page === 1}
                >
                  ← Назад
                </button>

                <span>
                  Страница {page} из {totalPages}
                </span>

                <button
                  onClick={() => changePage(page + 1)}
                  disabled={isLoading || page === totalPages}
                >
                  Вперёд →
                </button>
              </nav>
            )}

            <p className="results-count">
              Найдено фильмов: {totalResults}
            </p>
          </>
        )}

      </section>

      <footer>
        Учебное приложение React + OMDb API
      </footer>

    </main>
  );
}

export default App;
