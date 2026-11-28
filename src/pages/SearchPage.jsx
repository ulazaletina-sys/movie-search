
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import MovieCard from '../components/MovieCard';

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;
const HISTORY_KEY = 'movie-search-history';

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const currentQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(currentQuery);
  const [movies, setMovies] = useState([]);
  const [status, setStatus] = useState(
    currentQuery.trim() ? 'loading' : 'idle'
  );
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

  useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    if (!currentQuery.trim()) {
      return;
    }

    const controller = new AbortController();

    async function searchMovies() {
      if (!API_KEY) {
        setStatus('error');
        setError('Не указан API-ключ OMDb.');
        return;
      }

      setStatus('loading');
      setError('');

      try {
        const response = await fetch(
          `https://www.omdbapi.com/?s=${encodeURIComponent(currentQuery)}&type=movie&page=${page}&apikey=${API_KEY}`,
          { signal: controller.signal }
        );

        const data = await response.json();

        if (data.Response === 'False') {
          setMovies([]);
          setTotalResults(0);
          setStatus('error');
          setError(data.Error);
          return;
        }

        setMovies(data.Search || []);
        setTotalResults(Number(data.totalResults) || 0);
        setStatus('success');

        setHistory(previous => [
          currentQuery,
          ...previous.filter(
            item => item.toLowerCase() !== currentQuery.toLowerCase()
          )
        ].slice(0, 5));

      } catch (error) {
        if (error.name !== 'AbortError') {
          setStatus('error');
          setError('Ошибка сети. Попробуйте ещё раз.');
        }
      }
    }

    searchMovies();

    return () => controller.abort();
  }, [currentQuery, page]);

  const handleSubmit = (event) => {
    event.preventDefault();

    const value = query.trim();

    if (value.length < 3) {
      setError('Введите не менее трёх символов.');
      setStatus('error');
      return;
    }

    setPage(1);
    setMovies([]);
    setTotalResults(0);
    setYearFrom('');
    setYearTo('');
    setStatus('loading');
    setError('');

    setSearchParams({ q: value });
  };

  const handleHistoryClick = (item) => {
    setQuery(item);
    setPage(1);
    setMovies([]);
    setTotalResults(0);
    setYearFrom('');
    setYearTo('');
    setStatus('loading');
    setError('');
    setSearchParams({ q: item });
  };

  const filteredMovies = movies.filter(movie => {
    const year = parseInt(movie.Year, 10);

    if (Number.isNaN(year)) return false;
    if (yearFrom && year < Number(yearFrom)) return false;
    if (yearTo && year > Number(yearTo)) return false;

    return true;
  });

  const totalPages = Math.ceil(totalResults / 10);

  return (
    <section className="results-section">
      <div className="search-panel">
        <h2>Найдите свой следующий фильм</h2>

        <p className="muted">
          Введите название фильма на русском или английском языке
        </p>

        <form className="search-form" onSubmit={handleSubmit}>
          <input
            type="text"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Например, Interstellar"
          />

          <button type="submit">
            Найти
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
              >
                {item}
              </button>
            ))}
          </div>
        )}
      </div>

      {currentQuery && (
        <>
          <div className="results-heading">
            <h2>Результаты поиска: {currentQuery}</h2>

            {status === 'success' && (
              <div className="filters">
                <label>
                  Год от
                  <input
                    type="number"
                    value={yearFrom}
                    onChange={event => setYearFrom(event.target.value)}
                  />
                </label>

                <label>
                  Год до
                  <input
                    type="number"
                    value={yearTo}
                    onChange={event => setYearTo(event.target.value)}
                  />
                </label>
              </div>
            )}
          </div>

          {status === 'loading' && (
            <div className="message">
              <span className="spinner"></span>
              <p>Загрузка...</p>
            </div>
          )}

          {status === 'error' && (
            <div className="message error-message">
              {error === 'Movie not found!'
                ? 'Фильмы не найдены.'
                : error}
            </div>
          )}

          {status === 'success' && (
            <>
              {filteredMovies.length > 0 ? (
                <div className="movie-grid">
                  {filteredMovies.map(movie => (
                    <MovieCard
                      key={movie.imdbID}
                      movie={movie}
                    />
                  ))}
                </div>
              ) : (
                <div className="message">
                  Фильмов за выбранный период не найдено.
                </div>
              )}

              {totalPages > 1 && (
                <nav className="pagination">
                  <button
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                  >
                    ← Назад
                  </button>

                  <span>
                    Страница {page} из {totalPages}
                  </span>

                  <button
                    onClick={() => setPage(page + 1)}
                    disabled={page === totalPages}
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
        </>
      )}
    </section>
  );
}

export default SearchPage;
