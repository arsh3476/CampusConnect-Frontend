import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyRsvps } from '../api';
export default function MyRsvps() {
  const [items, setItems] = useState([]); const [error, setError] = useState(''); const [loading, setLoading] = useState(true);
  useEffect(() => { getMyRsvps().then(setItems).catch((e) => setError(e.message)).finally(() => setLoading(false)); }, []);
  return <main className="container"><h1>My RSVPs</h1>{loading && <p>Loading your registrations...</p>}{error && <p className="error" role="alert">{error}</p>}
    {!loading && !error && items.length === 0 && <p>You have not registered for any events yet.</p>}
    <section className="grid">{items.map((event) => <article className="card" key={event.id}><span className="badge">{event.category}</span><h2>{event.title}</h2><p>{event.club}</p><p>Date: {event.date}</p><Link to={`/events/${event.id}`}>View event</Link></article>)}</section>
  </main>;
}
