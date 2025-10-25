import { useState, useEffect } from 'react'
import { feedbackAPI } from '../api/feedback'
import { useAuth } from '../context/AuthContext'
import { Star, MessageSquare, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'

const StudentFeedback = () => {
  const { user } = useAuth()
  const [myFeedback, setMyFeedback] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    rating: 5,
    category: 'general',
    comment: '',
    sessionType: 'breakfast',
    isAnonymous: false
  })

  useEffect(() => {
    fetchMyFeedback()
  }, [])

  const fetchMyFeedback = async () => {
    try {
      const data = await feedbackAPI.getMyFeedback()
      setMyFeedback(data.feedback)
    } catch (error) {
      toast.error('Failed to fetch your feedback')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await feedbackAPI.submitFeedback(formData)
      toast.success('Feedback submitted successfully')
      setShowForm(false)
      setFormData({
        rating: 5,
        category: 'general',
        comment: '',
        sessionType: 'breakfast',
        isAnonymous: false
      })
      fetchMyFeedback()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to submit feedback')
    }
  }

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-5 w-5 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ))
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Feedback</h1>
          <p className="text-gray-600">Share your feedback about the mess</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <MessageSquare className="h-4 w-4" />
          Submit Feedback
        </button>
      </div>

      {/* My Feedback History */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">My Feedback History</h2>
        {myFeedback.length === 0 ? (
          <div className="text-center py-12">
            <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No feedback submitted</h3>
            <p className="text-gray-600">You haven't submitted any feedback yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {myFeedback.map((item) => (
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
                          Responded on {new Date(item.updatedAt).toLocaleString()}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Feedback Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Submit Feedback</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Session Type
                  </label>
                  <select
                    value={formData.sessionType}
                    onChange={(e) => setFormData({ ...formData, sessionType: e.target.value })}
                    className="input"
                    required
                  >
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="input"
                    required
                  >
                    <option value="food_quality">Food Quality</option>
                    <option value="service">Service</option>
                    <option value="hygiene">Hygiene</option>
                    <option value="timing">Timing</option>
                    <option value="general">General</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rating
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFormData({ ...formData, rating: star })}
                      className="focus:outline-none"
                    >
                      <Star
                        className={`h-8 w-8 ${
                          star <= formData.rating
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-sm text-gray-600">
                    {formData.rating} star{formData.rating !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Comment
                </label>
                <textarea
                  value={formData.comment}
                  onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                  className="input"
                  rows={4}
                  placeholder="Share your detailed feedback..."
                  required
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isAnonymous"
                  checked={formData.isAnonymous}
                  onChange={(e) => setFormData({ ...formData, isAnonymous: e.target.checked })}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="isAnonymous" className="ml-2 block text-sm text-gray-700">
                  Submit anonymously
                </label>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="submit" className="btn-primary">
                  Submit Feedback
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false)
                    setFormData({
                      rating: 5,
                      category: 'general',
                      comment: '',
                      sessionType: 'breakfast',
                      isAnonymous: false
                    })
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default StudentFeedback
