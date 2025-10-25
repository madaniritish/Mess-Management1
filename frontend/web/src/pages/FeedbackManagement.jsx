import { useState, useEffect } from 'react'
import { feedbackAPI } from '../api/feedback'
import { useAuth } from '../context/AuthContext'
import { Star, MessageSquare, Filter, TrendingUp } from 'lucide-react'
import toast from 'react-hot-toast'

const FeedbackManagement = () => {
  const { user } = useAuth()
  const [feedback, setFeedback] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    category: '',
    status: '',
    date: ''
  })
  const [selectedFeedback, setSelectedFeedback] = useState(null)
  const [responseText, setResponseText] = useState('')

  useEffect(() => {
    fetchFeedback()
    fetchStats()
  }, [filters])

  const fetchFeedback = async () => {
    try {
      const data = await feedbackAPI.getFeedback(filters)
      setFeedback(data.feedback)
    } catch (error) {
      toast.error('Failed to fetch feedback')
    } finally {
      setLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      const data = await feedbackAPI.getFeedbackStats()
      setStats(data)
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    }
  }

  const handleRespond = async (feedbackId) => {
    if (!responseText.trim()) {
      toast.error('Please enter a response')
      return
    }

    try {
      await feedbackAPI.respondToFeedback(feedbackId, {
        adminResponse: responseText,
        status: 'reviewed'
      })
      toast.success('Response added successfully')
      setSelectedFeedback(null)
      setResponseText('')
      fetchFeedback()
    } catch (error) {
      toast.error('Failed to add response')
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100'
      case 'reviewed': return 'text-blue-600 bg-blue-100'
      case 'resolved': return 'text-green-600 bg-green-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getCategoryColor = (category) => {
    switch (category) {
      case 'food_quality': return 'text-orange-600 bg-orange-100'
      case 'service': return 'text-blue-600 bg-blue-100'
      case 'hygiene': return 'text-green-600 bg-green-100'
      case 'timing': return 'text-purple-600 bg-purple-100'
      case 'general': return 'text-gray-600 bg-gray-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ))
  }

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
        <h1 className="text-2xl font-bold text-gray-900">Feedback Management</h1>
        <p className="text-gray-600">View and respond to student feedback</p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="card">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-blue-100">
                <MessageSquare className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Feedback</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalFeedback}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-yellow-100">
                <Star className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Average Rating</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.averageRating?.toFixed(1) || '0.0'}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-green-100">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Resolved</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.statusStats?.find(s => s._id === 'resolved')?.count || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-red-100">
                <MessageSquare className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.statusStats?.find(s => s._id === 'pending')?.count || 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card">
        <div className="flex items-center gap-4">
          <Filter className="h-5 w-5 text-gray-500" />
          <div className="flex gap-4">
            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              className="input"
            >
              <option value="">All Categories</option>
              <option value="food_quality">Food Quality</option>
              <option value="service">Service</option>
              <option value="hygiene">Hygiene</option>
              <option value="timing">Timing</option>
              <option value="general">General</option>
            </select>

            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="input"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="reviewed">Reviewed</option>
              <option value="resolved">Resolved</option>
            </select>

            <input
              type="date"
              value={filters.date}
              onChange={(e) => setFilters({ ...filters, date: e.target.value })}
              className="input"
            />
          </div>
        </div>
      </div>

      {/* Feedback List */}
      <div className="space-y-4">
        {feedback.length === 0 ? (
          <div className="text-center py-12">
            <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No feedback</h3>
            <p className="text-gray-600">No feedback has been submitted yet.</p>
          </div>
        ) : (
          feedback.map((item) => (
            <div key={item._id} className="card">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(item.category)}`}>
                      {item.category.replace('_', ' ').toUpperCase()}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                      {item.status.toUpperCase()}
                    </span>
                    <div className="flex items-center gap-1">
                      {renderStars(item.rating)}
                    </div>
                  </div>

                  <div className="mb-3">
                    <p className="text-gray-700">{item.comment}</p>
                  </div>

                  <div className="text-sm text-gray-600">
                    <p>
                      <strong>Student:</strong> {item.student?.name} ({item.student?.studentId})
                    </p>
                    <p>
                      <strong>Session:</strong> {item.sessionType} on {item.date}
                    </p>
                    <p>
                      <strong>Submitted:</strong> {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>

                  {item.adminResponse && (
                    <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm font-medium text-blue-900 mb-1">Admin Response:</p>
                      <p className="text-sm text-blue-800">{item.adminResponse}</p>
                      <p className="text-xs text-blue-600 mt-1">
                        Responded by {item.respondedBy?.name} on {new Date(item.updatedAt).toLocaleString()}
                      </p>
                    </div>
                  )}
                </div>

                {item.status === 'pending' && (
                  <button
                    onClick={() => setSelectedFeedback(item)}
                    className="btn-primary ml-4"
                  >
                    Respond
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Response Modal */}
      {selectedFeedback && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl">
            <h2 className="text-xl font-bold mb-4">Respond to Feedback</h2>
            
            <div className="mb-4 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">
                <strong>Student:</strong> {selectedFeedback.student?.name} ({selectedFeedback.student?.studentId})
              </p>
              <p className="text-sm text-gray-600 mb-2">
                <strong>Rating:</strong> {renderStars(selectedFeedback.rating)}
              </p>
              <p className="text-sm text-gray-600 mb-2">
                <strong>Category:</strong> {selectedFeedback.category.replace('_', ' ')}
              </p>
              <p className="text-sm text-gray-600 mb-2">
                <strong>Comment:</strong> {selectedFeedback.comment}
              </p>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Your Response
              </label>
              <textarea
                value={responseText}
                onChange={(e) => setResponseText(e.target.value)}
                className="input"
                rows={4}
                placeholder="Enter your response to the student..."
                required
              />
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => handleRespond(selectedFeedback._id)}
                className="btn-primary"
              >
                Send Response
              </button>
              <button
                onClick={() => {
                  setSelectedFeedback(null)
                  setResponseText('')
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FeedbackManagement
