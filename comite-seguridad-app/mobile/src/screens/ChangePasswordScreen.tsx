import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert
} from 'react-native';
import {
  TextInput,
  Button,
  Text,
  Title,
  Surface
} from 'react-native-paper';
import { useAuth } from '../context/AuthContext';

const ChangePasswordScreen = ({ navigation }: any) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { changePassword, user } = useAuth();

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Error', 'Todos los campos son requeridos');
      return;
    }

    if (newPassword.length < 8) {
      Alert.alert('Error', 'La nueva contraseña debe tener al menos 8 caracteres');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return;
    }

    if (newPassword === currentPassword) {
      Alert.alert('Error', 'La nueva contraseña debe ser diferente a la actual');
      return;
    }

    setLoading(true);
    try {
      await changePassword(currentPassword, newPassword);
      Alert.alert(
        'Éxito',
        'Contraseña cambiada exitosamente',
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('Main')
          }
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Surface style={styles.surface} elevation={4}>
        <Title style={styles.title}>
          Cambiar Contraseña
        </Title>
        
        <Text style={styles.subtitle}>
          Hola, {user?.nombre_completo}
        </Text>
        
        <Text style={styles.warningText}>
          Por seguridad, debes cambiar tu contraseña temporal antes de continuar.
        </Text>

        <TextInput
          label="Contraseña Actual"
          value={currentPassword}
          onChangeText={setCurrentPassword}
          mode="outlined"
          style={styles.input}
          secureTextEntry
          autoComplete="password"
        />

        <TextInput
          label="Nueva Contraseña"
          value={newPassword}
          onChangeText={setNewPassword}
          mode="outlined"
          style={styles.input}
          secureTextEntry
          autoComplete="password-new"
          helperText="Mínimo 8 caracteres"
        />

        <TextInput
          label="Confirmar Nueva Contraseña"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          mode="outlined"
          style={styles.input}
          secureTextEntry
          autoComplete="password-new"
        />

        <Button
          mode="contained"
          onPress={handleChangePassword}
          loading={loading}
          disabled={loading}
          style={styles.button}
        >
          Cambiar Contraseña
        </Button>

        <Text style={styles.securityTips}>
          💡 Consejos de seguridad:{'\n'}
          • Usa una combinación de letras, números y símbolos{'\n'}
          • No uses información personal fácil de adivinar{'\n'}
          • Cambia tu contraseña regularmente
        </Text>
      </Surface>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5'
  },
  surface: {
    margin: 16,
    padding: 24,
    borderRadius: 12,
    backgroundColor: 'white'
  },
  title: {
    textAlign: 'center',
    fontSize: 24,
    marginBottom: 8,
    color: '#2196F3'
  },
  subtitle: {
    textAlign: 'center',
    fontSize: 16,
    marginBottom: 16,
    color: '#666'
  },
  warningText: {
    textAlign: 'center',
    marginBottom: 24,
    padding: 12,
    backgroundColor: '#FFF3CD',
    color: '#856404',
    borderRadius: 8,
    fontSize: 14
  },
  input: {
    marginBottom: 16
  },
  button: {
    marginTop: 8,
    paddingVertical: 8
  },
  securityTips: {
    marginTop: 24,
    fontSize: 12,
    color: '#666',
    lineHeight: 18
  }
});

export default ChangePasswordScreen;