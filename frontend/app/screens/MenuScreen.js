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
import { menuAPI } from '../api/menu';

const MenuScreen = () => {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedSession, setSelectedSession] = useState('');

  useEffect(() => {
    fetchMenus();
  }, [selectedDate, selectedSession]);

  const fetchMenus = async () => {
    try {
      setLoading(true);
      const params = { date: selectedDate };
      if (selectedSession) {
        params.sessionType = selectedSession;
      }
      const data = await menuAPI.getMenus(params);
      setMenus(data.menus);
    } catch (error) {
      console.error('Error fetching menus:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchMenus();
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

  const getCategoryColor = (category) => {
    switch (category) {
      case 'main':
        return '#3b82f6';
      case 'side':
        return '#10b981';
      case 'dessert':
        return '#ec4899';
      case 'beverage':
        return '#06b6d4';
      default:
        return '#6b7280';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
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
        <Title style={styles.title}>Today's Menu</Title>
        <Paragraph style={styles.subtitle}>
          View the menu for each meal session
        </Paragraph>
      </View>

      {/* Date and Session Filters */}
      <Card style={styles.filterCard}>
        <Card.Content>
          <View style={styles.filterRow}>
            <Button
              mode="outlined"
              icon="calendar"
              style={styles.filterButton}
              onPress={() => {
                // In a real app, you'd show a date picker
                console.log('Date picker would open here');
              }}
            >
              {selectedDate}
            </Button>
            <View style={styles.sessionButtons}>
              <Button
                mode={selectedSession === '' ? 'contained' : 'outlined'}
                onPress={() => setSelectedSession('')}
                style={styles.sessionButton}
              >
                All
              </Button>
              <Button
                mode={selectedSession === 'breakfast' ? 'contained' : 'outlined'}
                onPress={() => setSelectedSession('breakfast')}
                style={styles.sessionButton}
              >
                Breakfast
              </Button>
              <Button
                mode={selectedSession === 'lunch' ? 'contained' : 'outlined'}
                onPress={() => setSelectedSession('lunch')}
                style={styles.sessionButton}
              >
                Lunch
              </Button>
              <Button
                mode={selectedSession === 'dinner' ? 'contained' : 'outlined'}
                onPress={() => setSelectedSession('dinner')}
                style={styles.sessionButton}
              >
                Dinner
              </Button>
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* Menu Display */}
      {loading ? (
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Loading menu...</Text>
            </View>
          </Card.Content>
        </Card>
      ) : menus.length === 0 ? (
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.emptyContainer}>
              <MaterialIcons name="restaurant" size={64} color="#d1d5db" />
              <Text style={styles.emptyText}>No menu available</Text>
              <Text style={styles.emptySubtext}>
                No menu has been set for {formatDate(selectedDate)}
                {selectedSession && ` for ${selectedSession}`}.
              </Text>
            </View>
          </Card.Content>
        </Card>
      ) : (
        <View style={styles.menuList}>
          {menus.map((menu) => (
            <Card key={menu._id} style={styles.menuCard}>
              <Card.Content>
                <View style={styles.menuHeader}>
                  <Chip
                    style={[
                      styles.sessionChip,
                      { backgroundColor: getSessionColor(menu.sessionType) + '20' },
                    ]}
                    textStyle={{ color: getSessionColor(menu.sessionType) }}
                  >
                    {menu.sessionType.toUpperCase()}
                  </Chip>
                  <Text style={styles.menuDate}>
                    {formatDate(menu.date)}
                  </Text>
                </View>

                <View style={styles.itemsList}>
                  {menu.items.map((item, index) => (
                    <View key={index} style={styles.itemCard}>
                      <View style={styles.itemHeader}>
                        <Text style={styles.itemName}>{item.name}</Text>
                        <Chip
                          style={[
                            styles.categoryChip,
                            { backgroundColor: getCategoryColor(item.category) + '20' },
                          ]}
                          textStyle={{ color: getCategoryColor(item.category) }}
                        >
                          {item.category}
                        </Chip>
                      </View>
                      {item.description && (
                        <Text style={styles.itemDescription}>
                          {item.description}
                        </Text>
                      )}
                    </View>
                  ))}
                </View>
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
  filterCard: {
    margin: 16,
    elevation: 2,
    borderRadius: 12,
  },
  filterRow: {
    gap: 16,
  },
  filterButton: {
    alignSelf: 'flex-start',
  },
  sessionButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sessionButton: {
    flex: 1,
    minWidth: 80,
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
  menuList: {
    padding: 16,
    gap: 16,
  },
  menuCard: {
    elevation: 2,
    borderRadius: 12,
  },
  menuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sessionChip: {
    height: 32,
  },
  menuDate: {
    fontSize: 14,
    color: '#6b7280',
  },
  itemsList: {
    gap: 12,
  },
  itemCard: {
    padding: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    flex: 1,
  },
  categoryChip: {
    height: 24,
  },
  itemDescription: {
    fontSize: 14,
    color: '#6b7280',
    fontStyle: 'italic',
  },
});

export default MenuScreen;
