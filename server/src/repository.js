/**
 * Tout le SQL de l'application. Les valeurs passent toujours par des
 * paramètres ($1, $2, etc.), jamais par une chaîne construite.
 *
 * Un atelier : { id, title, room, capacity, taken }.
 */
import { pool } from './db.js';

/** Tous les ateliers. */
export async function listWorkshops() {
  const { rows } = await pool.query(
    'SELECT id, title, room, capacity, taken FROM workshop ORDER BY id',
  );
  return rows;
}

/** Un atelier, ou null s'il n'existe pas. */
export async function findWorkshop(id) {
  if (!Number.isInteger(id)) return null;
  const { rows } = await pool.query(
    'SELECT id, title, room, capacity, taken FROM workshop WHERE id = $1',
    [id],
  );
  return rows[0] ?? null;
}

/** Crée un atelier et le retourne. Sert aux tests. */
export async function createWorkshop({ title, room, capacity, taken = 0 }) {
  const { rows } = await pool.query(
    `INSERT INTO workshop (title, room, capacity, taken)
     VALUES ($1, $2, $3, $4)
     RETURNING id, title, room, capacity, taken`,
    [title, room, capacity, taken],
  );
  return rows[0];
}

// Partie C
export async function reserveSeat(id) {
  const { rowCount } = await pool.query(`UPDATE workshop SET taken = taken + 1 WHERE id = $1 AND taken < capacity `, [id]);
  return rowCount === 1
}