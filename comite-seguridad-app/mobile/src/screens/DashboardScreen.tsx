import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl
} from 'react-native';
import {
  Title,
  Card,
  Button,
  Text,
  Chip,
  ActivityIndicator,
  FAB
} from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import { meetingService } from '../services/meetingService';
import { agreementService } from '../services/agreementService';

const DashboardScreen = ({ navigation }: any) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    upcomingMeetings: 0,
    pendingAgreements: 0,
    overdueActivities: 0
  });
  const [upcomingMeetings, setUpcomingMeetings] = useState<any[]>([]);
  const [myPendingAgreements, setMyPendingAgreements] = useState<any[]>([]);

  const loadData = async () => {
    try {
      const today = new Date();
      const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);

      // Load upcoming meetings
      const meetingsResponse = await meetingService.getMeetings({
        fecha_desde: today.toISOString(),
        fecha_hasta: nextWeek.toISOString()
      });

      // Load my pending agreements
      const agreementsResponse = await agreementService.getAgreements({
        estado: 'pendiente',
        responsable_id: user?.id
      });

      // Load overdue activities
      const overdueResponse = await agreementService.getAgreements({
        estado: 'pendiente',
        fecha_limite_hasta: today.toISOString()
      });

      setUpcomingMeetings(meetingsResponse.meetings.slice(0, 3));
      setMyPendingAgreements(agreementsResponse.agreements.slice(0, 5));

      setStats({
        upcomingMeetings: meetingsResponse.meetings.length,
        pendingAgreements: agreementsResponse.agreements.length,
        overdueActivities: overdueResponse.agreements.length
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const getStatusColor = (estado: string) => {
    switch (estado) {
      case 'pendiente': return '#FFA000';
      case 'en_progreso': return '#2196F3';
      case 'cumplido': return '#4CAF50';
      case 'cancelado': return '#F44336';
      default: return '#757575';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Cargando dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Welcome Section */}
        <Card style={styles.welcomeCard}>
          <Card.Content>
            <Title>Bienvenido, {user?.nombre_completo}</Title>
            <Text style={styles.roleText}>{user?.cargo}</Text>
            <Text style={styles.dateText}>
              {new Date().toLocaleDateString('es-ES', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </Text>
          </Card.Content>
        </Card>

        {/* Stats Section */}
        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Text style={styles.statNumber}>{stats.upcomingMeetings}</Text>
              <Text style={styles.statLabel}>Reuniones Próximas</Text>
            </Card.Content>
          </Card>

          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Text style={styles.statNumber}>{stats.pendingAgreements}</Text>
              <Text style={styles.statLabel}>Acuerdos Pendientes</Text>
            </Card.Content>
          </Card>

          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Text style={[styles.statNumber, styles.overdueStat]}>
                {stats.overdueActivities}
              </Text>
              <Text style={styles.statLabel}>Vencidos</Text>
            </Card.Content>
          </Card>
        </View>

        {/* Quick Actions */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Acciones Rápidas</Title>
            <View style={styles.actionsContainer}>
              <Button
                mode="contained"
                icon="plus"
                onPress={() => navigation.navigate('CreateMeeting')}
                style={styles.actionButton}
                disabled={user?.role !== 'ADMIN'}
              >
                Nueva Reunión
              </Button>
              <Button
                mode="outlined"
                icon="clipboard-list"
                onPress={() => navigation.navigate('Meetings')}
                style={styles.actionButton}
              >
                Ver Reuniones
              </Button>
              <Button
                mode="outlined"
                icon="chart-bar"
                onPress={() => navigation.navigate('Reports')}
                style={styles.actionButton}
              >
                Reportes
              </Button>
            </View>
          </Card.Content>
        </Card>

        {/* Upcoming Meetings */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <View style={styles.sectionHeader}>
              <Title style={styles.sectionTitle}>Próximas Reuniones</Title>
              <Button
                mode="text"
                onPress={() => navigation.navigate('Meetings')}
              >
                Ver Todas
              </Button>
            </View>
            
            {upcomingMeetings.length === 0 ? (
              <Text style={styles.emptyText}>No hay reuniones programadas</Text>
            ) : (
              upcomingMeetings.map((meeting) => (
                <Card key={meeting.id} style={styles.meetingCard}>
                  <Card.Content>
                    <View style={styles.meetingHeader}>
                      <Text style={styles.meetingTitle}>
                        Reunión {meeting.tipo}
                      </Text>
                      <Chip
                        mode="outlined"
                        textStyle={styles.chipText}
                      >
                        {formatDate(meeting.fecha)}
                      </Chip>
                    </View>
                    <Text style={styles.meetingDescription}>
                      {meeting.descripcion}
                    </Text>
                    <Text style={styles.meetingInfo}>
                      {meeting.participantes_count} participantes • 
                      {meeting.acuerdos_count} acuerdos
                    </Text>
                  </Card.Content>
                </Card>
              ))
            )}
          </Card.Content>
        </Card>

        {/* My Pending Agreements */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <View style={styles.sectionHeader}>
              <Title style={styles.sectionTitle}>Mis Acuerdos Pendientes</Title>
              <Button
                mode="text"
                onPress={() => navigation.navigate('Agreements')}
              >
                Ver Todos
              </Button>
            </View>
            
            {myPendingAgreements.length === 0 ? (
              <Text style={styles.emptyText}>No tienes acuerdos pendientes</Text>
            ) : (
              myPendingAgreements.map((agreement) => (
                <Card key={agreement.id} style={styles.agreementCard}>
                  <Card.Content>
                    <View style={styles.agreementHeader}>
                      <Text style={styles.agreementTitle}>
                        {agreement.descripcion.length > 60 
                          ? agreement.descripcion.substring(0, 60) + '...'
                          : agreement.descripcion
                        }
                      </Text>
                      <Chip
                        mode="outlined"
                        textStyle={[styles.chipText, { color: getStatusColor(agreement.estado) }]}
                      >
                        {agreement.estado.replace('_', ' ')}
                      </Chip>
                    </View>
                    <Text style={styles.agreementDate}>
                      Vence: {formatDate(agreement.fecha_limite)}
                    </Text>
                    {agreement.dias_restantes < 0 && (
                      <Text style={styles.overdueText}>
                        ⚠ Vencido hace {Math.abs(agreement.dias_restantes)} días
                      </Text>
                    )}
                  </Card.Content>
                </Card>
              ))
            )}
          </Card.Content>
        </Card>
      </ScrollView>

      <FAB
        style={styles.fab}
        icon="plus"
        onPress={() => navigation.navigate('CreateMeeting')}
        disabled={user?.role !== 'ADMIN'}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5'
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666'
  },
  welcomeCard: {
    margin: 16,
    backgroundColor: '#2196F3'
  },
  roleText: {
    color: 'white',
    opacity: 0.9,
    fontSize: 16
  },
  dateText: {
    color: 'white',
    opacity: 0.8,
    fontSize: 14,
    marginTop: 4
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16
  },
  statCard: {
    flex: 1,
    marginHorizontal: 4
  },
  statContent: {
    alignItems: 'center',
    paddingVertical: 16
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3'
  },
  overdueStat: {
    color: '#F44336'
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 4
  },
  sectionCard: {
    marginHorizontal: 16,
    marginBottom: 16
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  sectionTitle: {
    fontSize: 18
  },
  actionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  actionButton: {
    flex: 1,
    minWidth: 120,
    margin: 2
  },
  meetingCard: {
    marginBottom: 8
  },
  meetingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8
  },
  meetingTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 8
  },
  meetingDescription: {
    color: '#666',
    marginBottom: 4
  },
  meetingInfo: {
    fontSize: 12,
    color: '#999'
  },
  agreementCard: {
    marginBottom: 8
  },
  agreementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8
  },
  agreementTitle: {
    flex: 1,
    marginRight: 8,
    fontSize: 14
  },
  agreementDate: {
    fontSize: 12,
    color: '#666'
  },
  chipText: {
    fontSize: 10
  },
  overdueText: {
    color: '#F44336',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 4
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontStyle: 'italic',
    padding: 16
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#2196F3'
  }
});

export default DashboardScreen;