import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { Card, Title, Paragraph, Button, List, Divider } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

const ProfileScreen = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: logout,
        },
      ]
    );
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin':
        return '#dc2626';
      case 'staff':
        return '#2563eb';
      case 'student':
        return '#059669';
      default:
        return '#6b7280';
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin':
        return 'admin-panel-settings';
      case 'staff':
        return 'person';
      case 'student':
        return 'school';
      default:
        return 'person';
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <MaterialIcons name="person" size={48} color="white" />
        </View>
        <Title style={styles.name}>{user?.name}</Title>
        <Paragraph style={styles.email}>{user?.email}</Paragraph>
        {user?.studentId && (
          <Text style={styles.studentId}>Student ID: {user.studentId}</Text>
        )}
      </View>

      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Account Information</Title>
          
          <List.Item
            title="Name"
            description={user?.name}
            left={(props) => <List.Icon {...props} icon="person" />}
          />
          <Divider />
          
          <List.Item
            title="Email"
            description={user?.email}
            left={(props) => <List.Icon {...props} icon="email" />}
          />
          <Divider />
          
          <List.Item
            title="Role"
            description={user?.role}
            left={(props) => (
              <List.Icon 
                {...props} 
                icon={getRoleIcon(user?.role)} 
                color={getRoleColor(user?.role)}
              />
            )}
          />
          <Divider />
          
          {user?.studentId && (
            <>
              <List.Item
                title="Student ID"
                description={user.studentId}
                left={(props) => <List.Icon {...props} icon="badge" />}
              />
              <Divider />
            </>
          )}
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>App Information</Title>
          
          <List.Item
            title="Version"
            description="1.0.0"
            left={(props) => <List.Icon {...props} icon="info" />}
          />
          <Divider />
          
          <List.Item
            title="Build"
            description="Mess Management System"
            left={(props) => <List.Icon {...props} icon="build" />}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Support</Title>
          
          <List.Item
            title="Help & Support"
            description="Get help with the app"
            left={(props) => <List.Icon {...props} icon="help" />}
            onPress={() => {
              Alert.alert(
                'Help & Support',
                'For technical support, please contact your system administrator.',
                [{ text: 'OK' }]
              );
            }}
          />
          <Divider />
          
          <List.Item
            title="About"
            description="Learn more about the app"
            left={(props) => <List.Icon {...props} icon="info" />}
            onPress={() => {
              Alert.alert(
                'About Mess Management',
                'A digital solution for managing mess attendance and student records.\n\nVersion: 1.0.0\nBuild: 2024',
                [{ text: 'OK' }]
              );
            }}
          />
        </Card.Content>
      </Card>

      <View style={styles.logoutContainer}>
        <Button
          mode="contained"
          onPress={handleLogout}
          style={styles.logoutButton}
          buttonColor="#dc2626"
          icon="logout"
        >
          Logout
        </Button>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Mess Management System
        </Text>
        <Text style={styles.footerSubtext}>
          © 2024 All rights reserved
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: '#3b82f6',
    padding: 24,
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
  },
  email: {
    fontSize: 16,
    color: '#dbeafe',
    textAlign: 'center',
    marginTop: 4,
  },
  studentId: {
    fontSize: 14,
    color: '#dbeafe',
    textAlign: 'center',
    marginTop: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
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
  logoutContainer: {
    margin: 16,
  },
  logoutButton: {
    paddingVertical: 8,
  },
  footer: {
    alignItems: 'center',
    padding: 24,
  },
  footerText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  footerSubtext: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 4,
  },
});

export default ProfileScreen;

