/**
 * L'API des ateliers (Express).
 *
 *   GET  /api/workshops             200 [atelier, ...]
 *   GET  /api/workshops/:id         200 atelier
 *                                   404 { error }
 *   POST /api/workshops/:id/seats   réserve une place
 *                                   201 atelier (à jour)
 *                                   404 { error }
 *                                   409 { error } : l'atelier est complet
 *
 * Un atelier : { id, title, room, capacity, taken }.
 */
import express from 'express';
import * as repository from './repository.js';
import { broadcastWorkshop } from './realtime.js';

export const app = express();
app.use(express.json());

app.get('/api/workshops', async (req, res) => {
  res.json(await repository.listWorkshops());
});

app.get('/api/workshops/:id', async (req, res) => {
  const workshop = await repository.findWorkshop(Number(req.params.id));
  if (!workshop) return res.status(404).json({ error: 'Atelier introuvable.' });
  res.json(workshop);
});

app.post('/api/workshops/:id/seats', async (req, res) => {
  const workshop = await repository.findWorkshop(Number(req.params.id));
  if (!workshop) return res.status(404).json({ error: 'Atelier introuvable.' });

  if (workshop.taken >= workshop.capacity) {
    return res.status(409).json({ error: 'Cet atelier est complet.' });
  }

  const response = await repository.reserveSeat(workshop.id);
  if (!response) {
    return res.status(409).json({ error : 'Cet atelier est complet.' })
  }

  res.status(201).json(await repository.findWorkshop(workshop.id));
  broadcastWorkshop(workshop.id)
});

// Une erreur inattendue : 500, en JSON comme le reste de l'API.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erreur du serveur.' });
});
