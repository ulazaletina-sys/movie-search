
import { useEffect, useState } from 'react';

const PLACEHOLDER =
  'https://placehold.co/300x450/20283a/ffffff?text=No+Poster';

export default function MovieCard({ movie, apiKey }) {
  const [plot, setPlot] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function getDetails() {
      try {
        const response = await fetch(
          `https://www.omdbapi.com/?i=${movie.imdbID}&plot=short&apikey=${apiKey}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('Ошибка загрузки');
        }

        const data = await response.json();

        setPlot(
          data.Response === 'True' && data.Plot !== 'N/A'
            ? data.Plot
            : 'Описание отсутствует.'
        );
      } catch (error) {
        if (error.name !== 'AbortError') {
          setPlot('Не удалось загрузить описание.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    getDetails();

    return () => controller.abort();
  }, [movie.imdbID, apiKey]);

  const poster =
    movie.Poster !== 'N/A' && movie.Poster
      ? movie.Poster
      : PLACEHOLDER;

  return (
    <article className="movie-card">
      <img
        className="movie-poster"
        src={poster}
        alt={movie.Title}
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = PLACEHOLDER;
        }}
      />

      <div className="movie-info">
        <h3>{movie.Title}</h3>
        <p className="movie-year">Год: {movie.Year}</p>

        <strong>Описание:</strong>

        <p>
          {loading ? 'Загрузка описания...' : plot}
        </p>
      </div>
    </article>
  );
}
