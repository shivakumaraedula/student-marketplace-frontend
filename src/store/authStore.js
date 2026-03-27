import { create } from 'zustand'

const storedToken = localStorage.getItem('token')
const storedUser = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null

export const useAuthStore = create((set) => ({
  user: storedUser,
  isAuthenticated: !!storedToken,
  token: storedToken,

  login: (userData, token) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(userData))
    set({
      user: userData,
      isAuthenticated: true,
      token,
    })
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    set({
      user: null,
      isAuthenticated: false,
      token: null,
    })
  },

  updateUser: (updates) => set((state) => {
    const newUser = { ...state.user, ...updates }
    localStorage.setItem('user', JSON.stringify(newUser))
    return { user: newUser }
  }),
}))
