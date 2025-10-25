const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

const testUsers = [
  {
    name: 'Admin User',
    email: 'admin@mess.com',
    password: 'admin123',
    role: 'admin'
  },
  {
    name: 'Staff User',
    email: 'staff@mess.com',
    password: 'staff123',
    role: 'staff'
  },
  {
    name: 'John Doe',
    email: 'john@student.com',
    password: 'student123',
    role: 'student',
    studentId: 'STU001'
  },
  {
    name: 'Jane Smith',
    email: 'jane@student.com',
    password: 'student123',
    role: 'student',
    studentId: 'STU002'
  },
  {
    name: 'Mike Johnson',
    email: 'mike@student.com',
    password: 'student123',
    role: 'student',
    studentId: 'STU003'
  }
];

async function createUsers() {
  console.log('🚀 Creating test users...\n');
  
  for (const user of testUsers) {
    try {
      const response = await axios.post(`${API_BASE}/auth/register`, user);
      console.log(`✅ Created ${user.role}: ${user.email} (ID: ${user.studentId || 'N/A'})`);
    } catch (error) {
      if (error.response?.status === 400 && error.response?.data?.error?.includes('already')) {
        console.log(`⚠️  User already exists: ${user.email}`);
      } else {
        console.log(`❌ Failed to create ${user.role}: ${error.response?.data?.error || error.message}`);
      }
    }
  }
  
  console.log('\n🎉 Test users creation completed!');
  console.log('\n📋 Login Credentials:');
  console.log('Admin: admin@mess.com / admin123');
  console.log('Staff: staff@mess.com / staff123');
  console.log('Students: john@student.com, jane@student.com, mike@student.com / student123');
}

createUsers().catch(console.error);
