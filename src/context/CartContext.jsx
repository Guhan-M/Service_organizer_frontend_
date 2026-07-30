import { createContext, useContext, useState } from 'react'

const CartContext = createContext(null)

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([])

  const addItem = (service) => {
    setItems(prev => {
      const exists = prev.find(i => i._id === service._id)
      if (exists) return prev.map(i => i._id === service._id ? { ...i, quantity: i.quantity + 1 } : i)
      return [...prev, { ...service, quantity: 1 }]
    })
  }

  const removeItem = (serviceId) => {
    setItems(prev => prev.filter(i => i._id !== serviceId))
  }

  const updateQuantity = (serviceId, qty) => {
    if (qty < 1) return removeItem(serviceId)
    setItems(prev => prev.map(i => i._id === serviceId ? { ...i, quantity: qty } : i))
  }

  const clearCart = () => setItems([])

  const isInCart = (serviceId) => items.some(i => i._id === serviceId)

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const count = items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, isInCart, total, count }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
