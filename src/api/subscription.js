import axiosInstance from './axios'

export const subscriptionAPI = {
  // Get available subscription plans
  getPlans: async () => {
    const response = await axiosInstance.get('/subscription/plans')
    return response.data
  },

  // Get current user's subscription
  getCurrentSubscription: async () => {
    const response = await axiosInstance.get('/subscription/current')
    return response.data
  },

  // Subscribe to a plan
  subscribe: async (planData) => {
    const response = await axiosInstance.post('/subscription/subscribe', {
      plan_id: planData.plan_id,
      payment_method: planData.payment_method,
      billing_cycle: planData.billing_cycle || 'monthly'
    })
    return response.data
  },

  // Update subscription plan
  updateSubscription: async (planId, billingCycle = 'monthly') => {
    const response = await axiosInstance.put('/subscription/update', {
      plan_id: planId,
      billing_cycle: billingCycle
    })
    return response.data
  },

  // Cancel subscription
  cancelSubscription: async (reason = '') => {
    const response = await axiosInstance.post('/subscription/cancel', {
      reason
    })
    return response.data
  },

  // Resume subscription
  resumeSubscription: async () => {
    const response = await axiosInstance.post('/subscription/resume')
    return response.data
  },

  // Get billing history
  getBillingHistory: async (page = 1, limit = 10) => {
    const response = await axiosInstance.get('/subscription/billing-history', {
      params: { page, limit }
    })
    return response.data
  },

  // Get upcoming invoice
  getUpcomingInvoice: async () => {
    const response = await axiosInstance.get('/subscription/upcoming-invoice')
    return response.data
  },

  // Download invoice
  downloadInvoice: async (invoiceId) => {
    const response = await axiosInstance.get(`/subscription/invoices/${invoiceId}/download`, {
      responseType: 'blob'
    })
    return response.data
  },

  // Get usage statistics
  getUsageStats: async () => {
    const response = await axiosInstance.get('/subscription/usage')
    return response.data
  },

  // Apply coupon/promo code
  applyCoupon: async (couponCode) => {
    const response = await axiosInstance.post('/subscription/apply-coupon', {
      coupon_code: couponCode
    })
    return response.data
  },

  // Remove coupon
  removeCoupon: async () => {
    const response = await axiosInstance.delete('/subscription/coupon')
    return response.data
  }
}

export const paymentAPI = {
  // Get payment methods
  getPaymentMethods: async () => {
    const response = await axiosInstance.get('/payment/methods')
    return response.data
  },

  // Add payment method
  addPaymentMethod: async (paymentData) => {
    const response = await axiosInstance.post('/payment/methods', {
      type: paymentData.type, // 'card', 'paypal', etc.
      token: paymentData.token,
      is_default: paymentData.is_default || false
    })
    return response.data
  },

  // Update payment method
  updatePaymentMethod: async (methodId, paymentData) => {
    const response = await axiosInstance.put(`/payment/methods/${methodId}`, paymentData)
    return response.data
  },

  // Delete payment method
  deletePaymentMethod: async (methodId) => {
    const response = await axiosInstance.delete(`/payment/methods/${methodId}`)
    return response.data
  },

  // Set default payment method
  setDefaultPaymentMethod: async (methodId) => {
    const response = await axiosInstance.post(`/payment/methods/${methodId}/set-default`)
    return response.data
  },

  // Process one-time payment
  processPayment: async (paymentData) => {
    const response = await axiosInstance.post('/payment/process', {
      amount: paymentData.amount,
      currency: paymentData.currency || 'USD',
      payment_method_id: paymentData.payment_method_id,
      description: paymentData.description || ''
    })
    return response.data
  },

  // Get payment intent for Stripe
  createPaymentIntent: async (amount, currency = 'USD') => {
    const response = await axiosInstance.post('/payment/create-intent', {
      amount,
      currency
    })
    return response.data
  },

  // Confirm payment
  confirmPayment: async (paymentIntentId) => {
    const response = await axiosInstance.post('/payment/confirm', {
      payment_intent_id: paymentIntentId
    })
    return response.data
  }
}

export default {
  subscription: subscriptionAPI,
  payment: paymentAPI
}
