import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import ChangePasswordScreen from '../screens/ChangePasswordScreen';
import DashboardScreen from '../screens/DashboardScreen';
import MeetingsScreen from '../screens/MeetingsScreen';
import MeetingDetailScreen from '../screens/MeetingDetailScreen';
import CreateMeetingScreen from '../screens/CreateMeetingScreen';
import AgreementsScreen from '../screens/AgreementsScreen';
import ReportsScreen from '../screens/ReportsScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return null; // Or loading screen
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: true }}>
      {!user ? (
        // Auth screens
        <Stack.Screen 
          name="Login" 
          component={LoginScreen}
          options={{ headerShown: false }}
        />
      ) : user.must_change_password ? (
        // Force password change
        <Stack.Screen 
          name="ChangePassword" 
          component={ChangePasswordScreen}
          options={{ 
            title: 'Cambiar Contraseña',
            headerLeft: () => null // Prevent going back
          }}
        />
      ) : (
        // Main app screens
        <>
          <Stack.Screen 
            name="Dashboard" 
            component={DashboardScreen}
            options={{ title: 'Inicio' }}
          />
          <Stack.Screen 
            name="Meetings" 
            component={MeetingsScreen}
            options={{ title: 'Reuniones' }}
          />
          <Stack.Screen 
            name="MeetingDetail" 
            component={MeetingDetailScreen}
            options={{ title: 'Detalle Reunión' }}
          />
          <Stack.Screen 
            name="CreateMeeting" 
            component={CreateMeetingScreen}
            options={{ title: 'Nueva Reunión' }}
          />
          <Stack.Screen 
            name="Agreements" 
            component={AgreementsScreen}
            options={{ title: 'Acuerdos' }}
          />
          <Stack.Screen 
            name="Reports" 
            component={ReportsScreen}
            options={{ title: 'Reportes' }}
          />
          <Stack.Screen 
            name="Profile" 
            component={ProfileScreen}
            options={{ title: 'Mi Perfil' }}
          />
        </>
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;