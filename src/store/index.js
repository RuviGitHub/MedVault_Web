import { configureStore } from '@reduxjs/toolkit'
// Import your slices here
// import userSlice from '@/features/user/userSlice'

export const store = configureStore({
  reducer: {
    // user: userSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
  devTools: process.env.NODE_ENV !== 'production',
})