import { Note } from "../models/Note";
import { storage, StorageKeys } from "./storage";

function generateId(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export class NoteService {
  static async getAll(): Promise<Note[]> {
    const raw = await storage.getItem(StorageKeys.NOTES);
    if (!raw) return [];
    try {
      return JSON.parse(raw) as Note[];
    } catch {
      return [];
    }
  }

  static async getById(id: string): Promise<Note | undefined> {
    const notes = await this.getAll();
    return notes.find((n) => n.id === id);
  }

  static async create(
    data: Omit<Note, "id" | "criadoEm" | "atualizadoEm">,
  ): Promise<Note> {
    const now = new Date().toISOString();
    const note: Note = {
      ...data,
      id: generateId(),
      criadoEm: now,
      atualizadoEm: now,
    };
    const notes = await this.getAll();
    notes.unshift(note);
    await storage.setItem(StorageKeys.NOTES, JSON.stringify(notes));
    return note;
  }

  static async update(
    id: string,
    data: Partial<Omit<Note, "id" | "criadoEm">>,
  ): Promise<Note | undefined> {
    const notes = await this.getAll();
    const index = notes.findIndex((n) => n.id === id);
    if (index === -1) return undefined;

    notes[index] = {
      ...notes[index],
      ...data,
      atualizadoEm: new Date().toISOString(),
    };
    await storage.setItem(StorageKeys.NOTES, JSON.stringify(notes));
    return notes[index];
  }

  static async delete(id: string): Promise<boolean> {
    const notes = await this.getAll();
    const filtered = notes.filter((n) => n.id !== id);
    if (filtered.length === notes.length) return false;
    await storage.setItem(StorageKeys.NOTES, JSON.stringify(filtered));
    return true;
  }

  static async deleteAll(): Promise<void> {
    await storage.setItem(StorageKeys.NOTES, JSON.stringify([]));
  }

  static async exportAllAsJson(): Promise<string> {
    const notes = await this.getAll();
    return JSON.stringify(notes, null, 2);
  }

  /**
   * Importa notas a partir de um JSON exportado pelo app.
   * Notas com IDs já existentes são ignoradas (evita duplicatas).
   * Retorna o número de notas efetivamente importadas.
   */
  static async importFromJson(json: string): Promise<number> {
    const parsed = JSON.parse(json);
    if (!Array.isArray(parsed)) throw new Error("Formato inválido");

    const existing = await this.getAll();
    const existingIds = new Set(existing.map((n) => n.id));

    const toImport = parsed.filter(
      (n) =>
        n &&
        typeof n.id === "string" &&
        typeof n.titulo === "string" &&
        !existingIds.has(n.id),
    );

    if (toImport.length === 0) return 0;

    const merged = [...existing, ...toImport];
    await storage.setItem(StorageKeys.NOTES, JSON.stringify(merged));
    return toImport.length;
  }
}
