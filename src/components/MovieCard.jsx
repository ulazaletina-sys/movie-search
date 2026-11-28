
import { Link } from 'react-router-dom';

function MovieCard({ movie }) {
  return (
    <article className="movie-card">
      <Link
        to={`/movie/${movie.imdbID}`}
        state={{ movie }}
        className="movie-link"
      >
        <img
          src={
            movie.Poster && movie.Poster !== 'N/A'
              ? movie.Poster
              : '/no-poster.svg'
          }
          alt={movie.Title}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/no-poster.svg';
          }}
        />

        <h3>{movie.Title}</h3>
        <p>{movie.Year}</p>
      </Link>
    </article>
  );
}

export default MovieCard;
