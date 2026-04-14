import { useState, useEffect, useCallback } from "react";
import { Note } from "../models/Note";
import { NoteService } from "../services/NoteService";

export function useNotesViewModel() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const loadNotes = useCallback(async () => {
    setLoading(true);
    const allNotes = await NoteService.getAll();
    setNotes(allNotes);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  const filteredNotes = notes.filter((note) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      note.titulo.toLowerCase().includes(query) ||
      note.passagemBiblica.toLowerCase().includes(query) ||
      note.conteudo.toLowerCase().includes(query)
    );
  });

  const deleteNote = useCallback(async (id: string) => {
    await NoteService.delete(id);
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  return {
    notes: filteredNotes,
    loading,
    searchQuery,
    setSearchQuery,
    loadNotes,
    deleteNote,
    isEmpty: notes.length === 0,
  };
}
