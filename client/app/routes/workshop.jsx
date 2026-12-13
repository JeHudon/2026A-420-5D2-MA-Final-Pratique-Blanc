import { useLoaderData } from 'react-router';
import { useParams } from 'react-router';
import WorkshopCard from '../components/WorkshopCard.jsx';
import { API_URL } from '../api-url.js';

/**
 * La page d'un atelier.
 *
 * Partie A
 */

export async function loader({ params }) {
  const response = await fetch(`${API_URL}/api/workshops/${params.id}`);
  if (!response.ok) {
    throw new Response(`Atelier introuvable.`, {status: response.status});
  }
  return response.json();
}

export default function Workshop() {
  const workshop = useLoaderData();

  if (!workshop) {
    return (
      <main className="screen">
        <p>Chargement…</p>
      </main>
    );
  }

  return (
    <main className="screen">
      <WorkshopCard key={workshop.id} initial={workshop} />
    </main>
  );
}
