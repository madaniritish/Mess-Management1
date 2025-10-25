import { useState, useEffect } from 'react'
import { menuAPI } from '../api/menu'
import { Calendar, Clock, Utensils } from 'lucide-react'

const Menu = () => {
  const [menus, setMenus] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [selectedSession, setSelectedSession] = useState('')

  useEffect(() => {
    fetchMenus()
  }, [selectedDate, selectedSession])

  const fetchMenus = async () => {
    try {
      const params = { date: selectedDate }
      if (selectedSession) {
        params.sessionType = selectedSession
      }
      const data = await menuAPI.getMenus(params)
      setMenus(data.menus)
    } catch (error) {
      console.error('Error fetching menus:', error)
    } finally {
      setLoading(false)
    }
  }

  const getSessionColor = (sessionType) => {
    switch (sessionType) {
      case 'breakfast': return 'text-orange-600 bg-orange-100'
      case 'lunch': return 'text-yellow-600 bg-yellow-100'
      case 'dinner': return 'text-purple-600 bg-purple-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getCategoryColor = (category) => {
    switch (category) {
      case 'main': return 'text-blue-600 bg-blue-100'
      case 'side': return 'text-green-600 bg-green-100'
      case 'dessert': return 'text-pink-600 bg-pink-100'
      case 'beverage': return 'text-cyan-600 bg-cyan-100'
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
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Today's Menu</h1>
        <p className="text-gray-600">View the menu for each meal session</p>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="input pl-10"
              />
            </div>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Session Type
            </label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <select
                value={selectedSession}
                onChange={(e) => setSelectedSession(e.target.value)}
                className="input pl-10"
              >
                <option value="">All Sessions</option>
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Menu Display */}
      {menus.length === 0 ? (
        <div className="text-center py-12">
          <Utensils className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No menu available</h3>
          <p className="text-gray-600">
            No menu has been set for {selectedDate}
            {selectedSession && ` for ${selectedSession}`}.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {menus.map((menu) => (
            <div key={menu._id} className="card">
              <div className="flex items-center gap-4 mb-4">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getSessionColor(menu.sessionType)}`}>
                  {menu.sessionType.toUpperCase()}
                </span>
                <span className="text-sm text-gray-600">
                  {new Date(menu.date).toLocaleDateString()}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {menu.items.map((item, index) => (
                  <div key={index} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-medium text-gray-900">{item.name}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(item.category)}`}>
                        {item.category}
                      </span>
                    </div>
                    {item.description && (
                      <p className="text-sm text-gray-600">{item.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Menu
