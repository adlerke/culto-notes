import { useState, useCallback } from "react";
import { Note } from "../models/Note";
import { NoteService } from "../services/NoteService";

interface NoteFormData {
  titulo: string;
  data: string;
  passagemBiblica: string;
  conteudo: string;
}

interface FormErrors {
  titulo?: string;
  data?: string;
}

export function useNoteFormViewModel(existingNote?: Note) {
  const [formData, setFormData] = useState<NoteFormData>({
    titulo: existingNote?.titulo ?? "",
    data: existingNote?.data ?? new Date().toISOString().split("T")[0],
    passagemBiblica: existingNote?.passagemBiblica ?? "",
    conteudo: existingNote?.conteudo ?? "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);

  const updateField = useCallback(
    <K extends keyof NoteFormData>(field: K, value: NoteFormData[K]) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      if (errors[field as keyof FormErrors]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    },
    [errors],
  );

  const validate = useCallback((): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.titulo.trim()) {
      newErrors.titulo = "O título é obrigatório";
    }

    if (!formData.data.trim()) {
      newErrors.data = "A data é obrigatória";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const saveNote = useCallback(async (): Promise<Note | undefined> => {
    if (!validate()) return undefined;

    setSaving(true);
    try {
      if (existingNote) {
        return await NoteService.update(existingNote.id, {
          titulo: formData.titulo.trim(),
          data: formData.data,
          passagemBiblica: formData.passagemBiblica.trim(),
          conteudo: formData.conteudo,
        });
      } else {
        return await NoteService.create({
          titulo: formData.titulo.trim(),
          data: formData.data,
          passagemBiblica: formData.passagemBiblica.trim(),
          conteudo: formData.conteudo,
        });
      }
    } finally {
      setSaving(false);
    }
  }, [formData, existingNote, validate]);

  return {
    formData,
    errors,
    saving,
    updateField,
    saveNote,
  };
}
