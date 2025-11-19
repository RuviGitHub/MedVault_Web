import { useState } from "react";
import { Form, Input, Button, Checkbox, message, Steps } from "antd";
import {
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  LockOutlined,
  EyeInvisibleOutlined,
  EyeTwoTone,
  GoogleOutlined,
} from "@ant-design/icons";
import IDCardOutlined from "@ant-design/icons/es/icons/IdcardOutlined";

import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const { Step } = Steps;

const Signup = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [registrationData, setRegistrationData] = useState({});
  const navigate = useNavigate();
  const location = useLocation();
  const { register } = useAuth();

  const selectedPlan = location.state?.selectedPlan;

  const steps = [
    {
      title: "Create Account",
      description: "Enter your basic information",
    },
    {
      title: "Verify Email",
      description: "Check your email for verification code",
    },
  ];

  const onFinishRegistration = async (values) => {
    try {
      setLoading(true);

      const registrationPayload = {
        email: values.email,
        password: values.password,
        confirm_password: values.confirm_password,
        full_name: values.full_name,
        nic: values.nic,
      };

      await register(registrationPayload);

      // Store registration data for next step
      setRegistrationData({
        email: values.email,
        phone: values.phone,
        selectedPlan: selectedPlan,
      });

      setCurrentStep(1);
    } catch (error) {
      console.error("Registration error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    try {
      message.info("Google signup will be available soon!");
    } catch (error) {
      console.error("Google signup error:", error);
    }
  };

  const renderRegistrationForm = () => (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinishRegistration}
      size="large"
      requiredMark={false}
    >
      <Form.Item
        label={
          <span style={{ fontSize: 14, fontWeight: 500, color: "#333" }}>
            Email Address
          </span>
        }
        name="email"
        rules={[
          { required: true, message: "Please enter your email" },
          { type: "email", message: "Please enter a valid email" },
        ]}
      >
        <Input
          prefix={<MailOutlined style={{ color: "#666" }} />}
          placeholder="dineth@gmail.com"
          style={{
            height: 48,
            borderRadius: 8,
            fontSize: 16,
            border: "1px solid #d1d5db",
            backgroundColor: "#f9fafb",
          }}
        />
      </Form.Item>

      {/* Full Name */}
      <Form.Item
        label={
          <span style={{ fontSize: 14, fontWeight: 500, color: "#333" }}>
            Full Name
          </span>
        }
        name="full_name"
        rules={[{ required: true, message: "Please enter your full name" }]}
      >
        <Input
          prefix={<UserOutlined style={{ color: "#666" }} />}
          placeholder="Dineth Perera"
          style={{
            height: 48,
            borderRadius: 8,
            fontSize: 16,
            border: "1px solid #d1d5db",
            backgroundColor: "#f9fafb",
          }}
        />
      </Form.Item>

      {/* NIC */}
      <Form.Item
        label={
          <span style={{ fontSize: 14, fontWeight: 500, color: "#333" }}>
            NIC
          </span>
        }
        name="nic"
        rules={[
          { required: true, message: "Please enter your NIC number" },
          {
            pattern: /^[0-9]{9}[vVxX]$/, // example NIC format, adjust if needed
            message: "Please enter a valid NIC number",
          },
        ]}
      >
        <Input
          prefix={<IDCardOutlined style={{ color: "#666" }} />}
          placeholder="998877665V"
          style={{
            height: 48,
            borderRadius: 8,
            fontSize: 16,
            border: "1px solid #d1d5db",
            backgroundColor: "#f9fafb",
          }}
        />
      </Form.Item>

      <Form.Item
        label={
          <span style={{ fontSize: 14, fontWeight: 500, color: "#333" }}>
            Password (At least 8 characters)
          </span>
        }
        name="password"
        rules={[
          { required: true, message: "Please enter your password" },
          { min: 8, message: "Password must be at least 8 characters" },
          {
            pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
            message:
              "Password must contain at least one uppercase letter, one lowercase letter, and one number",
          },
        ]}
      >
        <Input.Password
          prefix={<LockOutlined style={{ color: "#666" }} />}
          placeholder="••••••••••••"
          iconRender={(visible) =>
            visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
          }
          style={{
            height: 48,
            borderRadius: 8,
            fontSize: 16,
            border: "1px solid #d1d5db",
            backgroundColor: "#f9fafb",
          }}
        />
      </Form.Item>

      <Form.Item
        label={
          <span style={{ fontSize: 14, fontWeight: 500, color: "#333" }}>
            Confirm Password
          </span>
        }
        name="confirm_password"
        dependencies={["password"]}
        rules={[
          { required: true, message: "Please confirm your password" },
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue("password") === value) {
                return Promise.resolve();
              }
              return Promise.reject(new Error("Passwords do not match"));
            },
          }),
        ]}
      >
        <Input.Password
          prefix={<LockOutlined style={{ color: "#666" }} />}
          placeholder="••••••••••••"
          iconRender={(visible) =>
            visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
          }
          style={{
            height: 48,
            borderRadius: 8,
            fontSize: 16,
            border: "1px solid #d1d5db",
            backgroundColor: "#f9fafb",
          }}
        />
      </Form.Item>

      <Form.Item
        name="terms"
        valuePropName="checked"
        rules={[
          {
            required: true,
            message: "You must accept the terms and conditions",
          },
        ]}
        style={{ marginBottom: 24 }}
      >
        <Checkbox style={{ fontSize: 14, color: "#666" }}>
          By signing up, you agree to our{" "}
          <Link
            to="/terms"
            style={{ color: "#667eea", textDecoration: "none" }}
          >
            Terms & Conditions
          </Link>{" "}
          and{" "}
          <Link
            to="/privacy"
            style={{ color: "#667eea", textDecoration: "none" }}
          >
            Privacy Policy
          </Link>
          . We never share your data.
        </Checkbox>
      </Form.Item>

      <Form.Item style={{ marginBottom: 16 }}>
        <Button
          type="primary"
          htmlType="submit"
          block
          loading={loading}
          style={{
            height: 48,
            fontSize: 16,
            fontWeight: 600,
            background: "#667eea",
            borderColor: "#667eea",
            borderRadius: 8,
            boxShadow: "none",
          }}
        >
          Create Account
        </Button>
      </Form.Item>

      {/* Divider */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          margin: "24px 0",
          color: "#666",
          fontSize: 14,
        }}
      >
        <div style={{ flex: 1, height: 1, background: "#e5e7eb" }} />
        <span style={{ padding: "0 16px" }}>OR</span>
        <div style={{ flex: 1, height: 1, background: "#e5e7eb" }} />
      </div>

      {/* Google Signup */}
      <Button
        block
        size="large"
        onClick={handleGoogleSignup}
        icon={<GoogleOutlined style={{ fontSize: 16, color: "#db4437" }} />}
        style={{
          height: 48,
          fontSize: 16,
          fontWeight: 500,
          borderRadius: 8,
          border: "1px solid #d1d5db",
          backgroundColor: "white",
          color: "#374151",
          marginBottom: 24,
        }}
      >
        Continue with Google
      </Button>

      {/* Sign In Link */}
      <div
        style={{
          textAlign: "center",
          fontSize: 14,
          color: "#666",
        }}
      >
        Already have an account?{" "}
        <Link
          to="/login"
          style={{
            color: "#667eea",
            fontWeight: 500,
            textDecoration: "none",
          }}
        >
          Sign in
        </Link>
      </div>
    </Form>
  );

  const renderVerificationMessage = () => (
    <div style={{ textAlign: "center", padding: "40px 0" }}>
      <div
        style={{
          width: 80,
          height: 80,
          borderRadius: "50%",
          background: "#f0f9ff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 24px",
        }}
      >
        <MailOutlined style={{ fontSize: 32, color: "#667eea" }} />
      </div>

      <h3
        style={{
          fontSize: 24,
          fontWeight: "bold",
          marginBottom: 16,
          color: "#1a1a1a",
        }}
      >
        Check Your Email
      </h3>

      <p
        style={{
          fontSize: 16,
          color: "#666",
          lineHeight: 1.6,
          marginBottom: 32,
        }}
      >
        We've sent a verification link to{" "}
        <strong>{registrationData.email}</strong>
        <br />
        Please check your email and click the link to verify your account.
      </p>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 16,
          maxWidth: 300,
          margin: "0 auto",
        }}
      >
        <Button
          type="primary"
          size="large"
          onClick={() =>
            navigate("/verify-account", {
              state: {
                email: registrationData.email,
                phone: registrationData.phone,
                selectedPlan: registrationData.selectedPlan,
              },
            })
          }
          style={{
            background: "#667eea",
            borderColor: "#667eea",
            borderRadius: 8,
          }}
        >
          I've Verified My Email
        </Button>

        <Button
          size="large"
          onClick={() => setCurrentStep(0)}
          style={{
            borderRadius: 8,
          }}
        >
          Back to Registration
        </Button>
      </div>

      <div
        style={{
          marginTop: 32,
          padding: 16,
          background: "#f8fafc",
          borderRadius: 8,
          textAlign: "left",
        }}
      >
        <h4
          style={{
            fontSize: 14,
            fontWeight: 600,
            marginBottom: 8,
            color: "#1a1a1a",
          }}
        >
          Didn't receive the email?
        </h4>
        <ul
          style={{
            fontSize: 12,
            color: "#666",
            marginBottom: 0,
            paddingLeft: 16,
          }}
        >
          <li>Check your spam or junk mail folder</li>
          <li>Make sure you entered the correct email address</li>
          <li>Wait a few minutes for the email to arrive</li>
        </ul>
      </div>
    </div>
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f5f5f5" }}>
      {/* Left Side - Hero Section */}
      <div
        style={{
          flex: 1,
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          padding: 40,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            maxWidth: 500,
            zIndex: 2,
            textAlign: "center",
          }}
        >
          <h1
            style={{
              fontSize: 48,
              marginBottom: 24,
              color: "white",
              fontWeight: "bold",
              lineHeight: 1.2,
            }}
          >
            Organize Your Medical Records
          </h1>
          <p
            style={{
              fontSize: 18,
              opacity: 0.9,
              lineHeight: 1.6,
              marginBottom: 40,
            }}
          >
            Create folders and manage prescriptions, lab reports, and doctor
            notes in one secure place.
          </p>

          {/* Progress Dots */}
          <div
            style={{
              display: "flex",
              gap: 12,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: currentStep === 0 ? 40 : 12,
                height: 4,
                background:
                  currentStep === 0 ? "white" : "rgba(255,255,255,0.4)",
                borderRadius: 2,
                transition: "all 0.3s ease",
              }}
            />
            <div
              style={{
                width: currentStep === 1 ? 40 : 12,
                height: 4,
                background:
                  currentStep === 1 ? "white" : "rgba(255,255,255,0.4)",
                borderRadius: 2,
                transition: "all 0.3s ease",
              }}
            />
            <div
              style={{
                width: 12,
                height: 4,
                background: "rgba(255,255,255,0.4)",
                borderRadius: 2,
              }}
            />
          </div>
        </div>

        {/* Background Pattern */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M30 30c0-11.046-8.954-20-20-20s-20 8.954-20 20 8.954 20 20 20 20-8.954 20-20zm0 0c11.046 0 20-8.954 20-20s-8.954-20-20-20-20 8.954-20 20 8.954 20 20 20z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            opacity: 0.1,
          }}
        />
      </div>

      {/* Right Side - Signup Form */}
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#fff",
          padding: 40,
          minWidth: 500,
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 400,
          }}
        >
          {/* Header */}
          <div style={{ marginBottom: 40 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                marginBottom: 32,
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  background: "#667eea",
                  borderRadius: 10,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  fontSize: 18,
                  fontWeight: "bold",
                }}
              >
                ⚡
              </div>
              <span
                style={{
                  fontSize: 24,
                  fontWeight: 700,
                  color: "#1a1a1a",
                }}
              >
                MedVault
              </span>
            </div>

            {currentStep === 0 && (
              <>
                <h2
                  style={{
                    fontSize: 32,
                    marginBottom: 8,
                    fontWeight: "bold",
                    color: "#1a1a1a",
                    lineHeight: 1.2,
                  }}
                >
                  Create your MedVault account
                </h2>

                <p
                  style={{
                    color: "#666",
                    fontSize: 16,
                    lineHeight: 1.5,
                  }}
                >
                  Create your account to securely access your health records
                </p>
              </>
            )}
          </div>

          {/* Steps Progress */}
          {currentStep > 0 && (
            <div style={{ marginBottom: 32 }}>
              <Steps current={currentStep} size="small">
                {steps.map((step, index) => (
                  <Step key={index} title={step.title} />
                ))}
              </Steps>
            </div>
          )}

          {/* Content based on current step */}
          {currentStep === 0 && renderRegistrationForm()}
          {currentStep === 1 && renderVerificationMessage()}
        </div>
      </div>
    </div>
  );
};

export default Signup;
