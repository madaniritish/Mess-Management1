import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { Card, Title, Paragraph, Button, Chip } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { attendanceAPI } from '../api/attendance';

const HomeScreen = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchRecentRecords();
  }, []);

  const fetchRecentRecords = async () => {
    try {
      setLoading(true);
      const data = await attendanceAPI.getMyRecords();
      setRecords(data.records.slice(0, 5)); // Get last 5 records
    } catch (error) {
      console.error('Error fetching records:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchRecentRecords();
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
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Welcome back,</Text>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.studentId}>ID: {user?.studentId}</Text>
      </View>

      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Quick Actions</Title>
          <View style={styles.actions}>
            <Button
              mode="contained"
              icon="qr-code"
              style={styles.actionButton}
              onPress={() => {
                // Navigation will be handled by tab navigator
              }}
            >
              Generate QR
            </Button>
            <Button
              mode="outlined"
              icon="history"
              style={styles.actionButton}
              onPress={() => {
                // Navigation will be handled by tab navigator
              }}
            >
              View Records
            </Button>
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Recent Attendance</Title>
          {loading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Loading...</Text>
            </View>
          ) : records.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialIcons name="history" size={48} color="#d1d5db" />
              <Text style={styles.emptyText}>No attendance records yet</Text>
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
                  {record.timeOut && (
                    <Text style={styles.exitTime}>
                      Exited at {formatTime(record.timeOut)}
                    </Text>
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
  header: {
    padding: 20,
    backgroundColor: '#3b82f6',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  greeting: {
    fontSize: 16,
    color: '#dbeafe',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 4,
  },
  studentId: {
    fontSize: 14,
    color: '#dbeafe',
    marginTop: 4,
  },
  card: {
    margin: 16,
    elevation: 2,
    borderRadius: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  loadingText: {
    color: '#6b7280',
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    color: '#6b7280',
    marginTop: 8,
  },
  recordsList: {
    marginTop: 8,
  },
  recordItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  recordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  exitTime: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
    fontStyle: 'italic',
  },
});

export default HomeScreen;

