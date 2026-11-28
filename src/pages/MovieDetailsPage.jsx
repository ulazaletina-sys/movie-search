import { useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;

function MovieDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [movie, setMovie] = useState(location.state?.movie || null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function getMovie() {
      setStatus('loading');
      setError('');

      try {
        const response = await fetch(
          `https://www.omdbapi.com/?i=${id}&plot=full&apikey=${API_KEY}`,
          { signal: controller.signal }
        );

        const data = await response.json();

        if (data.Response === 'False') {
          setError(data.Error || 'Фильм не найден.');
          setStatus('error');
          return;
        }

        setMovie(data);
        setStatus('success');
      } catch (error) {
        if (error.name !== 'AbortError') {
          setError('Не удалось загрузить информацию о фильме.');
          setStatus('error');
        }
      }
    }

    getMovie();

    return () => controller.abort();
  }, [id]);

  return (
    <section className="results-section">
      <button className="back-button" onClick={() => navigate(-1)}>
        ← Назад
      </button>

      {status === 'loading' && (
        <div className="message">
          <span className="spinner"></span>
          <p>Загрузка информации...</p>
        </div>
      )}

      {status === 'error' && (
        <div className="message error-message">{error}</div>
      )}

      {status === 'success' && movie && (
        <div className="details-card">
          <img
            src={
              movie.Poster && movie.Poster !== 'N/A'
                ? movie.Poster
                : '/no-poster.svg'
            }
            alt={movie.Title}
          />

          <div className="details-info">
            <p className="eyebrow">ИНФОРМАЦИЯ О ФИЛЬМЕ</p>
            <h2>{movie.Title}</h2>

            <p><strong>Год:</strong> {movie.Year}</p>
            <p><strong>Жанр:</strong> {movie.Genre || 'Не указан'}</p>
            <p><strong>Режиссёр:</strong> {movie.Director || 'Не указан'}</p>
            <p><strong>Актёры:</strong> {movie.Actors || 'Не указаны'}</p>
            <p><strong>Страна:</strong> {movie.Country || 'Не указана'}</p>
            <p><strong>Продолжительность:</strong> {movie.Runtime || 'Не указана'}</p>
            <p><strong>Рейтинг IMDb:</strong> {movie.imdbRating || 'Нет данных'}</p>

            <h3>Описание</h3>
            <p>{movie.Plot || 'Описание отсутствует.'}</p>
          </div>
        </div>
      )}
    </section>
  );
}

export default MovieDetailsPage;