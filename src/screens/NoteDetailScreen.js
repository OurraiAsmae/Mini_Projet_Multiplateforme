import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { formatDate } from '../utils/formatDate';

export default function NoteDetailScreen({ route, navigation }) {
  const { note } = route.params;

  // Partage simplifié : seulement Titre + Contenu
  const handleShareAsFile = async () => {
    try {
      const fileContent = `${note.title}\n\n${note.content}`;

      // Nom du fichier propre
      const sanitizedTitle = note.title
        .replace(/[^a-zA-Z0-9\s]/g, '_')
        .trim() || 'ma_note';

      const fileName = `${sanitizedTitle}.txt`;

      // Création et écriture du fichier
      const file = new File(Paths.cache, fileName);
      await file.write(fileContent);

      // Partage via Intent (menu natif de partage)
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert('Erreur', 'Le partage n’est pas disponible sur cet appareil');
        return;
      }

      await Sharing.shareAsync(file.uri, {
        mimeType: 'text/plain',
        dialogTitle: `Partager ${fileName}`,
        UTI: 'public.plain-text',
      });

    } catch (error) {
      console.error('Erreur partage:', error);
      Alert.alert('Erreur', 'Impossible de partager la note');
    }
  };

  const handleEdit = () => {
    navigation.navigate('NoteForm', { note });
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={styles.title}>{note.title}</Text>
          
          <View style={styles.dateContainer}>
            <Text style={styles.date}>
              Modifiée le {formatDate(note.updated_at)}
            </Text>
          </View>
        </View>

        <View style={styles.contentContainer}>
          <Text style={styles.content}>{note.content}</Text>
        </View>
      </ScrollView>

      {/* Barre d'actions */}
      <View style={styles.actionBar}>
        <TouchableOpacity style={styles.actionButton} onPress={handleEdit}>
          <Ionicons name="create-outline" size={26} color="#007AFF" />
          <Text style={styles.actionText}>Modifier</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={handleShareAsFile}>
          <Ionicons name="share-outline" size={26} color="#007AFF" />
          <Text style={styles.actionText}>Partager (.txt)</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: '#ff4444' }]} 
          onPress={() => {
            Alert.alert('Supprimer', 'Voulez-vous supprimer cette note ?', [
              { text: 'Annuler', style: 'cancel' },
              { text: 'Supprimer', style: 'destructive', onPress: () => navigation.goBack() },
            ]);
          }}
        >
          <Ionicons name="trash-outline" size={26} color="#fff" />
          <Text style={[styles.actionText, { color: '#fff' }]}>Supprimer</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  scroll: { padding: 20 },
  header: { marginBottom: 25 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  dateContainer: { marginTop: 5 },
  date: { fontSize: 13, color: '#666' },
  contentContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  content: { fontSize: 17, lineHeight: 26, color: '#333' },
  actionBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingVertical: 12,
    paddingHorizontal: 15,
    justifyContent: 'space-around',
  },
  actionButton: {
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    minWidth: 80,
  },
  actionText: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: '500',
    color: '#007AFF',
  },
});