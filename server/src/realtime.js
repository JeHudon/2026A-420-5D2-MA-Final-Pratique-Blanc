/**
 * Le temps réel, avec Socket.IO : greffé au serveur HTTP d'Express (même
 * port, chemin /socket.io).
 *
 * Chaque atelier a son salon. Une page qui affiche un atelier entre dans
 * son salon, puis reçoit l'atelier à jour à chaque réservation.
 *
 * Les événements :
 *
 *   navigateur → serveur   'workshop:join', id, ack   suivre cet atelier
 *                                                     ack({ workshop }) ou ack({ error })
 *   serveur → navigateur   'workshop:update', workshop
 *                                                     l'atelier à jour, à tout son salon
 */
import { Server } from "socket.io";
import * as repository from "./repository.js";

/** Le serveur Socket.IO ; null tant que attachRealtime n'a pas été appelé. */
let io = null;

/** Le nom du salon d'un atelier. */
function roomOf(id) {
	return `workshop:${id}`;
}

/** Greffe Socket.IO au serveur HTTP. Retourne le serveur Socket.IO. */
export function attachRealtime(server) {
	io = new Server(server);

	io.on("connection", (socket) => {
		socket.on("workshop:join", async (id, ack) => {
			if (typeof ack !== "function") return;
			try {
				if (!Number.isInteger(id)) {
					return ack({ error: "L'id de l'atelier doit être un entier" });
				}

				const workshop = await repository.findWorkshop(id);

				if (!workshop) {
					return ack({ error: "Atelier introuvable." });
				}

				for (const room of socket.rooms) {
					if (room !== socket.id) socket.leave(room);
				}

				await socket.join(roomOf(id));
				return ack({ workshop });
			} catch (error) {
				console.error(error);
				ack({ error: "Erreur du serveur." });
			}
		});
	});

	return io;
}

// Partie B, question 3
export async function broadcastWorkshop(id) {
	if (!Number.isInteger(id)) {
		return ack({ error: "L'id de l'atelier doit être un entier" });
	}

	const workshop = await repository.findWorkshop(id);

	io.to(roomOf(id)).emit("workshop:update", workshop);
}
