import { useEffect, useState } from 'react';
import MovieCard from '../components/MovieCard';

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;

function HomePage() {
  const [movies, setMovies] = useState([]);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    const controller = new AbortController();

    async function getMovies() {
      try {
        const response = await fetch(
          `https://www.omdbapi.com/?s=Marvel&type=movie&apikey=${API_KEY}`,
          { signal: controller.signal }
        );

        const data = await response.json();

        if (data.Response === 'True') {
          setMovies(data.Search);
          setStatus('success');
        } else {
          setStatus('error');
        }
      } catch (error) {
        if (error.name !== 'AbortError') {
          setStatus('error');
        }
      }
    }

    getMovies();

    return () => controller.abort();
  }, []);

  return (
    <section className="results-section">
      <p className="eyebrow">КИНОТЕКА</p>
      <h2>Популярные фильмы Marvel</h2>

      {status === 'loading' && (
        <div className="message">
          <span className="spinner"></span>
          <p>Загружаем фильмы...</p>
        </div>
      )}

      {status === 'error' && (
        <div className="message error-message">
          Не удалось загрузить фильмы.
        </div>
      )}

      {status === 'success' && (
        <div className="movie-grid">
          {movies.map(movie => (
            <MovieCard
  key={movie.imdbID}
  movie={movie}
/>
          ))}
        </div>
      )}
    </section>
  );
}

export default HomePage;