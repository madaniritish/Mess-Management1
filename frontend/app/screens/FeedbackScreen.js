import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import { Card, Title, Paragraph, Button, TextInput, RadioButton } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { feedbackAPI } from '../api/feedback';
import Toast from 'react-native-toast-message';

const FeedbackScreen = () => {
  const [myFeedback, setMyFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    rating: 5,
    category: 'general',
    comment: '',
    sessionType: 'breakfast',
    isAnonymous: false,
  });

  useEffect(() => {
    fetchMyFeedback();
  }, []);

  const fetchMyFeedback = async () => {
    try {
      setLoading(true);
      const data = await feedbackAPI.getMyFeedback();
      setMyFeedback(data.feedback);
    } catch (error) {
      console.error('Error fetching feedback:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchMyFeedback();
    setRefreshing(false);
  };

  const handleSubmit = async () => {
    if (!formData.comment.trim()) {
      Alert.alert('Error', 'Please enter your feedback comment.');
      return;
    }

    try {
      setSubmitting(true);
      await feedbackAPI.submitFeedback(formData);
      Toast.show({
        type: 'success',
        text1: 'Feedback Submitted',
        text2: 'Thank you for your feedback!',
      });
      setShowForm(false);
      setFormData({
        rating: 5,
        category: 'general',
        comment: '',
        sessionType: 'breakfast',
        isAnonymous: false,
      });
      fetchMyFeedback();
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Submission Failed',
        text2: error.response?.data?.error || 'Unable to submit feedback',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = (rating, onPress) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Button
        key={i}
        mode="text"
        onPress={() => onPress(i + 1)}
        style={styles.starButton}
        icon={() => (
          <MaterialIcons
            name={i < rating ? 'star' : 'star-border'}
            size={24}
            color={i < rating ? '#fbbf24' : '#d1d5db'}
          />
        )}
      />
    ));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return '#f59e0b';
      case 'reviewed':
        return '#3b82f6';
      case 'resolved':
        return '#10b981';
      default:
        return '#6b7280';
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'food_quality':
        return '#f97316';
      case 'service':
        return '#3b82f6';
      case 'hygiene':
        return '#10b981';
      case 'timing':
        return '#a855f7';
      case 'general':
        return '#6b7280';
      default:
        return '#6b7280';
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
        <Title style={styles.title}>Feedback</Title>
        <Paragraph style={styles.subtitle}>
          Share your feedback about the mess
        </Paragraph>
      </View>

      {/* Submit Feedback Button */}
      <Card style={styles.card}>
        <Card.Content>
          <Button
            mode="contained"
            icon="message"
            onPress={() => setShowForm(true)}
            style={styles.submitButton}
          >
            Submit Feedback
          </Button>
        </Card.Content>
      </Card>

      {/* Feedback Form Modal */}
      {showForm && (
        <View style={styles.modalOverlay}>
          <Card style={styles.modalCard}>
            <Card.Content>
              <Title style={styles.modalTitle}>Submit Feedback</Title>

              {/* Session Type */}
              <Text style={styles.label}>Session Type</Text>
              <View style={styles.radioGroup}>
                <RadioButton.Group
                  onValueChange={(value) =>
                    setFormData({ ...formData, sessionType: value })
                  }
                  value={formData.sessionType}
                >
                  <View style={styles.radioItem}>
                    <RadioButton value="breakfast" />
                    <Text>Breakfast</Text>
                  </View>
                  <View style={styles.radioItem}>
                    <RadioButton value="lunch" />
                    <Text>Lunch</Text>
                  </View>
                  <View style={styles.radioItem}>
                    <RadioButton value="dinner" />
                    <Text>Dinner</Text>
                  </View>
                </RadioButton.Group>
              </View>

              {/* Category */}
              <Text style={styles.label}>Category</Text>
              <View style={styles.radioGroup}>
                <RadioButton.Group
                  onValueChange={(value) =>
                    setFormData({ ...formData, category: value })
                  }
                  value={formData.category}
                >
                  <View style={styles.radioItem}>
                    <RadioButton value="food_quality" />
                    <Text>Food Quality</Text>
                  </View>
                  <View style={styles.radioItem}>
                    <RadioButton value="service" />
                    <Text>Service</Text>
                  </View>
                  <View style={styles.radioItem}>
                    <RadioButton value="hygiene" />
                    <Text>Hygiene</Text>
                  </View>
                  <View style={styles.radioItem}>
                    <RadioButton value="timing" />
                    <Text>Timing</Text>
                  </View>
                  <View style={styles.radioItem}>
                    <RadioButton value="general" />
                    <Text>General</Text>
                  </View>
                </RadioButton.Group>
              </View>

              {/* Rating */}
              <Text style={styles.label}>Rating</Text>
              <View style={styles.starsContainer}>
                {renderStars(formData.rating, (rating) =>
                  setFormData({ ...formData, rating })
                )}
                <Text style={styles.ratingText}>
                  {formData.rating} star{formData.rating !== 1 ? 's' : ''}
                </Text>
              </View>

              {/* Comment */}
              <Text style={styles.label}>Comment</Text>
              <TextInput
                mode="outlined"
                multiline
                numberOfLines={4}
                value={formData.comment}
                onChangeText={(text) =>
                  setFormData({ ...formData, comment: text })
                }
                placeholder="Share your detailed feedback..."
                style={styles.commentInput}
              />

              {/* Anonymous Option */}
              <View style={styles.anonymousOption}>
                <RadioButton
                  value={formData.isAnonymous}
                  onPress={() =>
                    setFormData({ ...formData, isAnonymous: !formData.isAnonymous })
                  }
                />
                <Text>Submit anonymously</Text>
              </View>

              {/* Form Actions */}
              <View style={styles.formActions}>
                <Button
                  mode="contained"
                  onPress={handleSubmit}
                  loading={submitting}
                  disabled={submitting}
                  style={styles.submitFormButton}
                >
                  Submit Feedback
                </Button>
                <Button
                  mode="outlined"
                  onPress={() => setShowForm(false)}
                  style={styles.cancelButton}
                >
                  Cancel
                </Button>
              </View>
            </Card.Content>
          </Card>
        </View>
      )}

      {/* My Feedback History */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.sectionTitle}>My Feedback History</Title>
          {loading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Loading...</Text>
            </View>
          ) : myFeedback.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialIcons name="message" size={48} color="#d1d5db" />
              <Text style={styles.emptyText}>No feedback submitted</Text>
            </View>
          ) : (
            <View style={styles.feedbackList}>
              {myFeedback.map((item) => (
                <View key={item._id} style={styles.feedbackItem}>
                  <View style={styles.feedbackHeader}>
                    <View style={styles.feedbackBadges}>
                      <View
                        style={[
                          styles.categoryBadge,
                          { backgroundColor: getCategoryColor(item.category) + '20' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.categoryText,
                            { color: getCategoryColor(item.category) },
                          ]}
                        >
                          {item.category.replace('_', ' ').toUpperCase()}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: getStatusColor(item.status) + '20' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusText,
                            { color: getStatusColor(item.status) },
                          ]}
                        >
                          {item.status.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.starsContainer}>
                      {renderStars(item.rating)}
                    </View>
                  </View>

                  <Text style={styles.feedbackComment}>{item.comment}</Text>

                  <View style={styles.feedbackMeta}>
                    <Text style={styles.feedbackDate}>
                      {item.sessionType} • {formatDate(item.createdAt)}
                    </Text>
                  </View>

                  {item.adminResponse && (
                    <View style={styles.adminResponse}>
                      <Text style={styles.adminResponseTitle}>Admin Response:</Text>
                      <Text style={styles.adminResponseText}>
                        {item.adminResponse}
                      </Text>
                      <Text style={styles.adminResponseDate}>
                        Responded on {formatDate(item.updatedAt)}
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
  submitButton: {
    paddingVertical: 8,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalCard: {
    width: '90%',
    maxHeight: '80%',
    elevation: 8,
    borderRadius: 12,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
    color: '#374151',
  },
  radioGroup: {
    marginBottom: 8,
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  starButton: {
    margin: 0,
    padding: 0,
  },
  ratingText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#6b7280',
  },
  commentInput: {
    marginBottom: 16,
  },
  anonymousOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  formActions: {
    flexDirection: 'row',
    gap: 12,
  },
  submitFormButton: {
    flex: 1,
  },
  cancelButton: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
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
  feedbackList: {
    gap: 16,
  },
  feedbackItem: {
    padding: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  feedbackHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  feedbackBadges: {
    flexDirection: 'row',
    gap: 8,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  feedbackComment: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 8,
  },
  feedbackMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  feedbackDate: {
    fontSize: 12,
    color: '#6b7280',
  },
  adminResponse: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#dbeafe',
    borderRadius: 8,
  },
  adminResponseTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e40af',
    marginBottom: 4,
  },
  adminResponseText: {
    fontSize: 14,
    color: '#1e40af',
    marginBottom: 4,
  },
  adminResponseDate: {
    fontSize: 12,
    color: '#3b82f6',
  },
});

export default FeedbackScreen;
