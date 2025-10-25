import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { Card, Title, Paragraph, Chip, ActivityIndicator } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { attendanceAPI } from '../api/attendance';
import { format, parseISO } from 'date-fns';

const AttendanceScreen = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const data = await attendanceAPI.getMyRecords();
      setRecords(data.records);
    } catch (error) {
      console.error('Error fetching records:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchRecords();
    setRefreshing(false);
  };

  const getSessionColor = (sessionType) => {
    switch (sessionType) {
      case 'breakfast':
        return '#f97316';
      case 'lunch':
        return '#eab308';
      case 'dinner':
        return '#a855f7';
      default:
        return '#6b7280';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'inside':
        return '#10b981';
      case 'exited':
        return '#6b7280';
      default:
        return '#6b7280';
    }
  };

  const formatTime = (dateString) => {
    return format(parseISO(dateString), 'HH:mm');
  };

  const formatDate = (dateString) => {
    return format(parseISO(dateString), 'MMM dd, yyyy');
  };

  const getSessionStats = () => {
    const stats = {
      breakfast: 0,
      lunch: 0,
      dinner: 0,
      total: 0,
    };

    records.forEach(record => {
      stats[record.sessionType]++;
      stats.total++;
    });

    return stats;
  };

  const stats = getSessionStats();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={styles.loadingText}>Loading attendance records...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Title style={styles.title}>Attendance Records</Title>
        <Paragraph style={styles.subtitle}>
          Your mess attendance history
        </Paragraph>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <MaterialIcons name="restaurant" size={24} color="#3b82f6" />
            <Text style={styles.statNumber}>{stats.total}</Text>
            <Text style={styles.statLabel}>Total Meals</Text>
          </Card.Content>
        </Card>

        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <MaterialIcons name="free-breakfast" size={24} color="#f97316" />
            <Text style={styles.statNumber}>{stats.breakfast}</Text>
            <Text style={styles.statLabel}>Breakfast</Text>
          </Card.Content>
        </Card>

        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <MaterialIcons name="lunch-dining" size={24} color="#eab308" />
            <Text style={styles.statNumber}>{stats.lunch}</Text>
            <Text style={styles.statLabel}>Lunch</Text>
          </Card.Content>
        </Card>

        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <MaterialIcons name="dinner-dining" size={24} color="#a855f7" />
            <Text style={styles.statNumber}>{stats.dinner}</Text>
            <Text style={styles.statLabel}>Dinner</Text>
          </Card.Content>
        </Card>
      </View>

      {/* Records List */}
      <Card style={styles.recordsCard}>
        <Card.Content>
          <Title style={styles.recordsTitle}>Recent Records</Title>
          
          {records.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialIcons name="history" size={48} color="#d1d5db" />
              <Text style={styles.emptyText}>No attendance records yet</Text>
              <Text style={styles.emptySubtext}>
                Your attendance will appear here after you visit the mess
              </Text>
            </View>
          ) : (
            <View style={styles.recordsList}>
              {records.map((record, index) => (
                <View key={record._id || index} style={styles.recordItem}>
                  <View style={styles.recordHeader}>
                    <View style={styles.recordInfo}>
                      <Text style={styles.recordDate}>
                        {formatDate(record.timeIn)}
                      </Text>
                      <Text style={styles.recordTime}>
                        {formatTime(record.timeIn)}
                        {record.timeOut && ` - ${formatTime(record.timeOut)}`}
                      </Text>
                    </View>
                    <View style={styles.recordBadges}>
                      <Chip
                        style={[
                          styles.sessionChip,
                          { backgroundColor: getSessionColor(record.sessionType) + '20' },
                        ]}
                        textStyle={{ color: getSessionColor(record.sessionType) }}
                      >
                        {record.sessionType}
                      </Chip>
                      <Chip
                        style={[
                          styles.statusChip,
                          { backgroundColor: getStatusColor(record.status) + '20' },
                        ]}
                        textStyle={{ color: getStatusColor(record.status) }}
                      >
                        {record.status}
                      </Chip>
                    </View>
                  </View>
                  
                  {record.exitType && (
                    <View style={styles.exitInfo}>
                      <MaterialIcons 
                        name={
                          record.exitType === 'gate_scan' ? 'qr-code-scanner' :
                          record.exitType === 'geolocation' ? 'location-on' :
                          'schedule'
                        } 
                        size={16} 
                        color="#6b7280" 
                      />
                      <Text style={styles.exitType}>
                        Exited via {record.exitType.replace('_', ' ')}
                      </Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          )}
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6b7280',
  },
  header: {
    padding: 20,
    backgroundColor: '#3b82f6',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#dbeafe',
    textAlign: 'center',
    marginTop: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 8,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    elevation: 2,
    borderRadius: 12,
  },
  statContent: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  recordsCard: {
    margin: 16,
    elevation: 2,
    borderRadius: 12,
  },
  recordsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6b7280',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 8,
    textAlign: 'center',
  },
  recordsList: {
    gap: 12,
  },
  recordItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  recordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  recordInfo: {
    flex: 1,
  },
  recordDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  recordTime: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  recordBadges: {
    flexDirection: 'row',
    gap: 8,
  },
  sessionChip: {
    height: 28,
  },
  statusChip: {
    height: 28,
  },
  exitInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  exitType: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 4,
    textTransform: 'capitalize',
  },
});

export default AttendanceScreen;

