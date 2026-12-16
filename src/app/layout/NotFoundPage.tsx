import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <div className="async-state">
      <h1>There is no page at this address</h1>
      <Link to="/">Open the schedule</Link>
    </div>
  );
}
