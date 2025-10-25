import { useState, useEffect } from 'react'
import { attendanceAPI } from '../api/attendance'
import { Users, Clock, TrendingUp, QrCode } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'

const Dashboard = () => {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [chartData, setChartData] = useState([])

  useEffect(() => {
    fetchStats()
    fetchChartData()
    
    // Set up polling for real-time updates
    const interval = setInterval(() => {
      fetchStats()
    }, 10000) // Poll every 10 seconds

    return () => clearInterval(interval)
  }, [])

  const fetchStats = async () => {
    try {
      const data = await attendanceAPI.getStats()
      setStats(data)
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchChartData = async () => {
    try {
      // Get records for the last 7 days
      const endDate = new Date()
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - 7)
      
      const records = await attendanceAPI.getRecords({
        date: startDate.toISOString().split('T')[0]
      })
      
      // Process data for chart
      const chartData = records.records.reduce((acc, record) => {
        const date = record.date
        const existing = acc.find(item => item.date === date)
        
        if (existing) {
          existing[record.sessionType] = (existing[record.sessionType] || 0) + 1
        } else {
          acc.push({
            date,
            breakfast: record.sessionType === 'breakfast' ? 1 : 0,
            lunch: record.sessionType === 'lunch' ? 1 : 0,
            dinner: record.sessionType === 'dinner' ? 1 : 0
          })
        }
        
        return acc
      }, [])
      
      setChartData(chartData)
    } catch (error) {
      console.error('Error fetching chart data:', error)
    }
  }

  const statCards = [
    {
      title: 'Current Headcount',
      value: stats?.currentActive || 0,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'Today\'s Total',
      value: stats?.total || 0,
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: 'Breakfast',
      value: stats?.sessionCounts?.breakfast || 0,
      icon: Clock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    },
    {
      title: 'Lunch',
      value: stats?.sessionCounts?.lunch || 0,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100'
    },
    {
      title: 'Dinner',
      value: stats?.sessionCounts?.dinner || 0,
      icon: Clock,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Overview of mess attendance and statistics</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {statCards.map((card, index) => {
          const Icon = card.icon
          return (
            <div key={index} className="card">
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${card.bgColor}`}>
                  <Icon className={`h-6 w-6 ${card.color}`} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{card.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Attendance Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="breakfast" stroke="#f97316" strokeWidth={2} />
              <Line type="monotone" dataKey="lunch" stroke="#eab308" strokeWidth={2} />
              <Line type="monotone" dataKey="dinner" stroke="#a855f7" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Session Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={[
              { name: 'Breakfast', value: stats?.sessionCounts?.breakfast || 0 },
              { name: 'Lunch', value: stats?.sessionCounts?.lunch || 0 },
              { name: 'Dinner', value: stats?.sessionCounts?.dinner || 0 }
            ]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Current Session Info */}
      {stats?.currentSession && (
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Current Session</h3>
              <p className="text-gray-600 capitalize">{stats.currentSession} is active</p>
            </div>
            <div className="flex items-center space-x-2">
              <QrCode className="h-6 w-6 text-primary-600" />
              <span className="text-sm font-medium text-primary-600">Ready to scan</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard

