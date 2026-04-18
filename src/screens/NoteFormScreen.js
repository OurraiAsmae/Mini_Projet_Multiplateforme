import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { addNote, updateNote } from '../database/db';

export default function NoteFormScreen({ navigation, route }) {
  const existingNote = route.params?.note;

  const [title, setTitle] = useState(existingNote?.title || '');
  const [content, setContent] = useState(existingNote?.content || '');
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState('');
  const [noteId, setNoteId] = useState(existingNote?.id || null);

  const saveTimeout = useRef(null);

  // Fonction de sauvegarde
  const saveNote = async (isExiting = false) => {
    if (!title.trim() && !content.trim()) return;

    try {
      setIsSaving(true);

      if (noteId) {
        // === MODIFICATION ===
        await updateNote(noteId, title.trim(), content.trim());
      } else {
        // === CRÉATION ===
        const newId = await addNote(title.trim(), content.trim());
        setNoteId(newId);
      }

      if (!isExiting) {
        setLastSaved(new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }));
      }
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // Sauvegarde automatique pendant la saisie (debounce)
  useEffect(() => {
    if (saveTimeout.current) {
      clearTimeout(saveTimeout.current);
    }

    saveTimeout.current = setTimeout(() => {
      saveNote(false);
    }, 700);

    return () => {
      if (saveTimeout.current) clearTimeout(saveTimeout.current);
    };
  }, [title, content]);

  // Sauvegarde forcée quand on quitte l'écran (flèche ←)
  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', () => {
      if (saveTimeout.current) clearTimeout(saveTimeout.current);
      saveNote(true);        // sauvegarde immédiate en sortant
    });

    return unsubscribe;
  }, [navigation, title, content, noteId]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Indicateur de sauvegarde */}
        <View style={styles.header}>
          {isSaving ? (
            <View style={styles.savingIndicator}>
              <ActivityIndicator size="small" color="#007AFF" />
              <Text style={styles.savingText}>Enregistrement...</Text>
            </View>
          ) : lastSaved ? (
            <Text style={styles.savedText}>Enregistré à {lastSaved}</Text>
          ) : null}
        </View>

        <TextInput
          style={styles.titleInput}
          placeholder="Titre de la note"
          value={title}
          onChangeText={setTitle}
          maxLength={100}
        />

        <TextInput
          style={styles.contentInput}
          placeholder="Écrivez ou modifiez votre note ici..."
          value={content}
          onChangeText={setContent}
          multiline
          textAlignVertical="top"
          autoFocus={true}
        />

        <View style={styles.extraSpace} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 160,
  },
  header: {
    marginBottom: 20,
    height: 30,
  },
  savingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  savingText: {
    color: '#007AFF',
    fontSize: 14,
  },
  savedText: {
    color: '#666',
    fontSize: 13,
  },
  titleInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 16,
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 15,
  },
  contentInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 16,
    fontSize: 17,
    lineHeight: 26,
    minHeight: 420,
  },
  extraSpace: {
    height: 120,
  },
});