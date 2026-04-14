export type RootStackParamList = {
  Home: undefined;
  CreateNote: { noteId?: string } | undefined;
  NoteDetail: { noteId: string };
  Settings: undefined;
};
