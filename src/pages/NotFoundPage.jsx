import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <section className="message">
      <h2>404</h2>
      <p>Такой страницы не существует.</p>

      <Link to="/">
        Вернуться на главную
      </Link>
    </section>
  );
}

export default NotFoundPage;