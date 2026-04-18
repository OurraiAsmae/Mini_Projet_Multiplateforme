import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from '../screens/HomeScreen';
import NoteFormScreen from '../screens/NoteFormScreen';
import NoteDetailScreen from '../screens/NoteDetailScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ title: 'Mes Notes' }} 
        />
        <Stack.Screen 
          name="NoteForm" 
          component={NoteFormScreen} 
          options={({ route }) => ({ 
            title: route.params?.note ? 'Modifier la note' : 'Nouvelle note' 
          })} 
        />
        <Stack.Screen 
          name="NoteDetail" 
          component={NoteDetailScreen} 
          options={{ title: 'Détail de la note' }} 
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}