import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { Card, Title, Paragraph, Chip, Button } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { announcementsAPI } from '../api/announcements';

const AnnouncementsScreen = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const data = await announcementsAPI.getAnnouncements();
      setAnnouncements(data.announcements);
    } catch (error) {
      console.error('Error fetching announcements:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAnnouncements();
    setRefreshing(false);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return '#ef4444';
      case 'medium':
        return '#f59e0b';
      case 'low':
        return '#10b981';
      default:
        return '#6b7280';
    }
  };

  const getTargetAudienceIcon = (audience) => {
    switch (audience) {
      case 'students':
        return 'school';
      case 'staff':
        return 'work';
      case 'admin':
        return 'admin-panel-settings';
      default:
        return 'group';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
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
        <Title style={styles.title}>Announcements</Title>
        <Paragraph style={styles.subtitle}>
          Stay updated with the latest news
        </Paragraph>
      </View>

      {loading ? (
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Loading announcements...</Text>
            </View>
          </Card.Content>
        </Card>
      ) : announcements.length === 0 ? (
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.emptyContainer}>
              <MaterialIcons name="campaign" size={64} color="#d1d5db" />
              <Text style={styles.emptyText}>No announcements</Text>
              <Text style={styles.emptySubtext}>
                No announcements have been posted yet.
              </Text>
            </View>
          </Card.Content>
        </Card>
      ) : (
        <View style={styles.announcementsList}>
          {announcements.map((announcement) => (
            <Card key={announcement._id} style={styles.announcementCard}>
              <Card.Content>
                <View style={styles.announcementHeader}>
                  <View style={styles.badgeRow}>
                    <Chip
                      style={[
                        styles.priorityChip,
                        { backgroundColor: getPriorityColor(announcement.priority) + '20' },
                      ]}
                      textStyle={{ color: getPriorityColor(announcement.priority) }}
                    >
                      {announcement.priority.toUpperCase()}
                    </Chip>
                    <View style={styles.audienceBadge}>
                      <MaterialIcons
                        name={getTargetAudienceIcon(announcement.targetAudience)}
                        size={16}
                        color="#6b7280"
                      />
                      <Text style={styles.audienceText}>
                        {announcement.targetAudience}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.announcementDate}>
                    {formatDate(announcement.createdAt)}
                  </Text>
                </View>

                <Title style={styles.announcementTitle}>
                  {announcement.title}
                </Title>

                <Paragraph style={styles.announcementContent}>
                  {announcement.content}
                </Paragraph>

                {announcement.expiresAt && (
                  <View style={styles.expiryContainer}>
                    <MaterialIcons name="schedule" size={16} color="#6b7280" />
                    <Text style={styles.expiryText}>
                      Expires: {formatDate(announcement.expiresAt)}
                    </Text>
                  </View>
                )}
              </Card.Content>
            </Card>
          ))}
        </View>
      )}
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
  card: {
    margin: 16,
    elevation: 2,
    borderRadius: 12,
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
  announcementsList: {
    padding: 16,
    gap: 16,
  },
  announcementCard: {
    elevation: 2,
    borderRadius: 12,
  },
  announcementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  priorityChip: {
    height: 28,
  },
  audienceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  audienceText: {
    fontSize: 12,
    color: '#6b7280',
    textTransform: 'capitalize',
  },
  announcementDate: {
    fontSize: 12,
    color: '#9ca3af',
  },
  announcementTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  announcementContent: {
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 20,
  },
  expiryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    padding: 8,
    backgroundColor: '#fef3c7',
    borderRadius: 8,
    gap: 4,
  },
  expiryText: {
    fontSize: 12,
    color: '#f59e0b',
  },
});

export default AnnouncementsScreen;
