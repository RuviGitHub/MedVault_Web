import { useState } from 'react'
import { Card, Button, Row, Col, Switch, Divider, List, Badge } from 'antd'
import { CheckOutlined, StarFilled } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { subscriptionAPI } from '../api/subscription'

const Pricing = () => {
  const [billingCycle, setBillingCycle] = useState('monthly')
  const [loading, setLoading] = useState(null)
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()

  const plans = [
    {
      id: 'free',
      name: 'Free Plan',
      price: { monthly: 0, annually: 0 },
      description: 'Perfect for getting started with basic medical record management',
      badge: null,
      features: [
        'Store up to 10 documents',
        'Basic search and organization',
        'Standard security',
        'Email support',
        'Mobile app access',
        '1 GB storage'
      ],
      limitations: [
        'Limited document types',
        'No advanced sharing',
        'Basic categorization only'
      ],
      buttonText: 'Get Started',
      buttonType: 'default',
      popular: false
    },
    {
      id: 'standard',
      name: 'Standard Plan',
      price: { monthly: 3.99, annually: 39.90 },
      description: 'Ideal for individuals who want comprehensive health record management',
      badge: null,
      features: [
        'Store up to 500 documents',
        'Advanced search and filtering',
        'Priority email support',
        'Document sharing with family',
        'Appointment reminders',
        '25 GB storage',
        'Custom categories',
        'Export to PDF',
        'Basic analytics'
      ],
      limitations: [],
      buttonText: 'Get Started',
      buttonType: 'primary',
      popular: true
    },
    {
      id: 'premium',
      name: 'Premium Plan',
      price: { monthly: 8.99, annually: 89.90 },
      description: 'Perfect for families and healthcare professionals with advanced needs',
      badge: 'Most Popular',
      features: [
        'Unlimited document storage',
        'AI-powered health insights',
        'Family account management',
        'Advanced sharing permissions',
        'Telehealth integration',
        '100 GB storage',
        'Priority phone & chat support',
        'Advanced analytics & reports',
        'API access',
        'White-label options',
        'Backup & sync across devices',
        'HIPAA compliance features'
      ],
      limitations: [],
      buttonText: 'Get Started',
      buttonType: 'primary',
      popular: false
    }
  ]

  const handleSubscribe = async (planId) => {
    if (!isAuthenticated) {
      navigate('/signup', { state: { selectedPlan: planId } })
      return
    }

    if (planId === 'free') {
      // Free plan - just redirect to dashboard
      navigate('/dashboard')
      return
    }

    try {
      setLoading(planId)

      // Call subscription API
      const response = await subscriptionAPI.subscribe({
        plan_id: planId,
        billing_cycle: billingCycle
      })

      if (response.data.payment_required) {
        // Redirect to payment page or handle Stripe checkout
        window.location.href = response.data.checkout_url
      } else {
        // Subscription successful, redirect to dashboard
        navigate('/dashboard')
      }
    } catch (error) {
      console.error('Subscription error:', error)
    } finally {
      setLoading(null)
    }
  }

  const formatPrice = (price) => {
    return price === 0 ? '$0' : `$${price.toFixed(2)}`
  }

  const getAnnualSavings = (monthly, annually) => {
    if (monthly === 0) return null
    const monthlyCost = monthly * 12
    const savings = ((monthlyCost - annually) / monthlyCost) * 100
    return Math.round(savings)
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
      padding: '40px 20px'
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            marginBottom: 24
          }}>
            <div style={{
              width: 32,
              height: 32,
              background: '#667eea',
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 'bold'
            }}>
              M
            </div>
            <span style={{ fontSize: 20, fontWeight: 600 }}>MedVault</span>
          </div>

          <h1 style={{
            fontSize: 48,
            fontWeight: 'bold',
            marginBottom: 16,
            color: '#1a1a1a'
          }}>
            Choose Your Plan
          </h1>

          <p style={{
            fontSize: 18,
            color: '#666',
            maxWidth: 600,
            margin: '0 auto',
            lineHeight: 1.6
          }}>
            Secure, organize, and manage your medical records with our comprehensive platform.
            Choose the plan that fits your needs.
          </p>

          {/* Billing Toggle */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 16,
            marginTop: 32,
            padding: '12px 24px',
            background: 'white',
            borderRadius: 50,
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            width: 'fit-content',
            margin: '32px auto 0'
          }}>
            <span style={{
              color: billingCycle === 'monthly' ? '#667eea' : '#666',
              fontWeight: billingCycle === 'monthly' ? 600 : 400
            }}>
              Monthly billing
            </span>
            <Switch
              checked={billingCycle === 'annually'}
              onChange={(checked) => setBillingCycle(checked ? 'annually' : 'monthly')}
              style={{ background: billingCycle === 'annually' ? '#667eea' : undefined }}
            />
            <span style={{
              color: billingCycle === 'annually' ? '#667eea' : '#666',
              fontWeight: billingCycle === 'annually' ? 600 : 400
            }}>
              Annually billing
              <Badge
                count="SAVE 20%"
                style={{
                  background: '#52c41a',
                  marginLeft: 8,
                  fontSize: 10,
                  height: 18,
                  lineHeight: '18px'
                }}
              />
            </span>
          </div>
        </div>

        {/* Plans */}
        <Row gutter={[24, 24]} justify="center">
          {plans.map((plan) => {
            const currentPrice = plan.price[billingCycle]
            const savings = getAnnualSavings(plan.price.monthly, plan.price.annually)

            return (
              <Col xs={24} lg={8} key={plan.id}>
                <Card
                  style={{
                    height: '100%',
                    border: plan.popular ? '2px solid #667eea' : '1px solid #d9d9d9',
                    borderRadius: 16,
                    position: 'relative',
                    boxShadow: plan.popular
                      ? '0 8px 32px rgba(102, 126, 234, 0.2)'
                      : '0 4px 16px rgba(0,0,0,0.1)',
                    transform: plan.popular ? 'scale(1.05)' : 'none',
                    transition: 'all 0.3s ease'
                  }}
                  bodyStyle={{ padding: '32px 24px' }}
                >
                  {plan.badge && (
                    <div style={{
                      position: 'absolute',
                      top: -12,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      background: '#667eea',
                      color: 'white',
                      padding: '6px 16px',
                      borderRadius: 20,
                      fontSize: 12,
                      fontWeight: 600
                    }}>
                      {plan.badge}
                    </div>
                  )}

                  {plan.popular && (
                    <div style={{
                      position: 'absolute',
                      top: 16,
                      right: 16,
                      color: '#667eea'
                    }}>
                      <StarFilled />
                    </div>
                  )}

                  <div style={{ textAlign: 'center', marginBottom: 24 }}>
                    <h3 style={{
                      fontSize: 24,
                      fontWeight: 'bold',
                      marginBottom: 8,
                      color: '#1a1a1a'
                    }}>
                      {plan.name}
                    </h3>

                    <div style={{ marginBottom: 12 }}>
                      <span style={{
                        fontSize: 48,
                        fontWeight: 'bold',
                        color: '#667eea'
                      }}>
                        {formatPrice(currentPrice)}
                      </span>
                      {currentPrice > 0 && (
                        <span style={{
                          fontSize: 16,
                          color: '#666',
                          marginLeft: 4
                        }}>
                          /{billingCycle === 'monthly' ? 'mo' : 'year'}
                        </span>
                      )}
                    </div>

                    {billingCycle === 'annually' && savings && (
                      <div style={{
                        color: '#52c41a',
                        fontSize: 14,
                        fontWeight: 600,
                        marginBottom: 8
                      }}>
                        Save {savings}% annually
                      </div>
                    )}

                    <p style={{
                      color: '#666',
                      fontSize: 14,
                      lineHeight: 1.5,
                      minHeight: 42
                    }}>
                      {plan.description}
                    </p>
                  </div>

                  <Button
                    type={plan.buttonType}
                    size="large"
                    block
                    loading={loading === plan.id}
                    onClick={() => handleSubscribe(plan.id)}
                    style={{
                      height: 48,
                      fontSize: 16,
                      fontWeight: 600,
                      marginBottom: 24,
                      background: plan.buttonType === 'primary' ? '#667eea' : undefined,
                      borderColor: plan.buttonType === 'primary' ? '#667eea' : undefined,
                      borderRadius: 8
                    }}
                  >
                    {plan.buttonText}
                  </Button>

                  <Divider style={{ margin: '0 0 24px 0' }} />

                  <div>
                    <h4 style={{
                      fontSize: 16,
                      fontWeight: 600,
                      marginBottom: 16,
                      color: '#1a1a1a'
                    }}>
                      Features:
                    </h4>

                    <List
                      size="small"
                      dataSource={plan.features}
                      renderItem={(feature) => (
                        <List.Item style={{
                          padding: '8px 0',
                          border: 'none'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                            <CheckOutlined style={{
                              color: '#52c41a',
                              fontSize: 14,
                              marginTop: 2,
                              flexShrink: 0
                            }} />
                            <span style={{ fontSize: 14, color: '#333' }}>
                              {feature}
                            </span>
                          </div>
                        </List.Item>
                      )}
                    />
                  </div>
                </Card>
              </Col>
            )
          })}
        </Row>

        {/* FAQ or Additional Info */}
        <div style={{
          textAlign: 'center',
          marginTop: 64,
          padding: '32px',
          background: 'white',
          borderRadius: 16,
          boxShadow: '0 4px 16px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{
            fontSize: 24,
            fontWeight: 'bold',
            marginBottom: 16,
            color: '#1a1a1a'
          }}>
            All plans include
          </h3>

          <Row gutter={[32, 16]} justify="center">
            <Col xs={24} md={8} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>🔒</div>
              <h4 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>
                Bank-level Security
              </h4>
              <p style={{ fontSize: 14, color: '#666' }}>
                256-bit SSL encryption and secure data centers
              </p>
            </Col>

            <Col xs={24} md={8} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>📱</div>
              <h4 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>
                Mobile Access
              </h4>
              <p style={{ fontSize: 14, color: '#666' }}>
                Access your records anywhere with our mobile app
              </p>
            </Col>

            <Col xs={24} md={8} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>🏥</div>
              <h4 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>
                HIPAA Compliant
              </h4>
              <p style={{ fontSize: 14, color: '#666' }}>
                Full compliance with healthcare privacy regulations
              </p>
            </Col>
          </Row>

          <div style={{ marginTop: 24 }}>
            <p style={{ fontSize: 14, color: '#666' }}>
              Need help choosing? <a href="/contact" style={{ color: '#667eea' }}>Contact our team</a> for personalized recommendations.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Pricing
