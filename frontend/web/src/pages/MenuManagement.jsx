import { useState, useEffect } from 'react'
import { menuAPI } from '../api/menu'
import { useAuth } from '../context/AuthContext'
import { Plus, Edit, Trash2, Calendar, Clock } from 'lucide-react'
import toast from 'react-hot-toast'

const MenuManagement = () => {
  const { user } = useAuth()
  const [menus, setMenus] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingMenu, setEditingMenu] = useState(null)
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    sessionType: 'breakfast',
    items: [{ name: '', description: '', category: 'main' }]
  })

  useEffect(() => {
    fetchMenus()
  }, [])

  const fetchMenus = async () => {
    try {
      const data = await menuAPI.getMenus()
      setMenus(data.menus)
    } catch (error) {
      toast.error('Failed to fetch menus')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingMenu) {
        await menuAPI.updateMenu(editingMenu._id, formData)
        toast.success('Menu updated successfully')
      } else {
        await menuAPI.createMenu(formData)
        toast.success('Menu created successfully')
      }
      setShowForm(false)
      setEditingMenu(null)
      setFormData({
        date: new Date().toISOString().split('T')[0],
        sessionType: 'breakfast',
        items: [{ name: '', description: '', category: 'main' }]
      })
      fetchMenus()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to save menu')
    }
  }

  const handleEdit = (menu) => {
    setEditingMenu(menu)
    setFormData({
      date: menu.date,
      sessionType: menu.sessionType,
      items: menu.items
    })
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this menu?')) {
      try {
        await menuAPI.deleteMenu(id)
        toast.success('Menu deleted successfully')
        fetchMenus()
      } catch (error) {
        toast.error('Failed to delete menu')
      }
    }
  }

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { name: '', description: '', category: 'main' }]
    })
  }

  const removeItem = (index) => {
    if (formData.items.length > 1) {
      setFormData({
        ...formData,
        items: formData.items.filter((_, i) => i !== index)
      })
    }
  }

  const updateItem = (index, field, value) => {
    const newItems = [...formData.items]
    newItems[index][field] = value
    setFormData({ ...formData, items: newItems })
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
          <h1 className="text-2xl font-bold text-gray-900">Menu Management</h1>
          <p className="text-gray-600">Manage daily menu items for each meal session</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Menu
        </button>
      </div>

      {/* Menu List */}
      <div className="grid gap-4">
        {menus.map((menu) => (
          <div key={menu._id} className="card">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center gap-4 mb-2">
                  <span className="flex items-center gap-1 text-sm text-gray-600">
                    <Calendar className="h-4 w-4" />
                    {menu.date}
                  </span>
                  <span className="flex items-center gap-1 text-sm text-gray-600">
                    <Clock className="h-4 w-4" />
                    {menu.sessionType}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {menu.items.map((item, index) => (
                    <div key={index} className="p-2 bg-gray-50 rounded">
                      <div className="font-medium text-sm">{item.name}</div>
                      {item.description && (
                        <div className="text-xs text-gray-600">{item.description}</div>
                      )}
                      <div className="text-xs text-blue-600 capitalize">{item.category}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 ml-4">
                <button
                  onClick={() => handleEdit(menu)}
                  className="btn-secondary p-2"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(menu._id)}
                  className="btn-danger p-2"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Menu Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">
              {editingMenu ? 'Edit Menu' : 'Add New Menu'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="input"
                    required
                  />
                </div>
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
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Menu Items
                </label>
                {formData.items.map((item, index) => (
                  <div key={index} className="border rounded-lg p-4 mb-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Item Name
                        </label>
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => updateItem(index, 'name', e.target.value)}
                          className="input"
                          placeholder="e.g., Rice, Dal, etc."
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Category
                        </label>
                        <select
                          value={item.category}
                          onChange={(e) => updateItem(index, 'category', e.target.value)}
                          className="input"
                        >
                          <option value="main">Main</option>
                          <option value="side">Side</option>
                          <option value="dessert">Dessert</option>
                          <option value="beverage">Beverage</option>
                        </select>
                      </div>
                      <div className="flex items-end">
                        {formData.items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeItem(index)}
                            className="btn-danger"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="mt-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Description (Optional)
                      </label>
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => updateItem(index, 'description', e.target.value)}
                        className="input"
                        placeholder="e.g., Spicy, Sweet, etc."
                      />
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addItem}
                  className="btn-secondary text-sm"
                >
                  + Add Item
                </button>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="submit" className="btn-primary">
                  {editingMenu ? 'Update Menu' : 'Create Menu'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false)
                    setEditingMenu(null)
                    setFormData({
                      date: new Date().toISOString().split('T')[0],
                      sessionType: 'breakfast',
                      items: [{ name: '', description: '', category: 'main' }]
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

export default MenuManagement
