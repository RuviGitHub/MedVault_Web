import { useState, useEffect } from "react";
import { Form, Input, Button, Checkbox, Divider } from "antd";
import {
  EyeInvisibleOutlined,
  EyeTwoTone,
  MailOutlined,
  LockOutlined,
} from "@ant-design/icons";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const Login = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isTablet, setIsTablet] = useState(
    window.innerWidth >= 768 && window.innerWidth < 1024,
  );
  const [isSmall, setIsSmall] = useState(window.innerWidth < 480);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768);
      setIsTablet(width >= 768 && width < 1024);
      setIsSmall(width < 480);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const from = location.state?.from?.pathname || "/dashboard";

  const onFinish = async (values) => {
    try {
      setLoading(true);
      await login({
        email: values.email,
        password: values.password,
      });
      navigate(from, { replace: true });
    } catch (error) {
      // Error is already handled in the auth context
      console.error("Login error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    navigate("/forgot-password");
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: isMobile ? "column" : "row",
        minHeight: "100vh",
        background: "#f5f5f5",
      }}
    >
      {/* Left Side - Hero Section */}
      <div
        style={{
          flex: 1,
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          display: isMobile ? "none" : "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          padding: isMobile ? 24 : 40,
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
                width: 40,
                height: 4,
                background: "white",
                borderRadius: 2,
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

      {/* Right Side - Login Form */}
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#fff",
          padding: isSmall ? 20 : isMobile ? 32 : 40,
          minWidth: isMobile ? "100%" : 500,
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: isSmall ? "100%" : 400,
          }}
        >
          {/* Header */}
          <div style={{ marginBottom: isSmall ? 24 : 40 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                marginBottom: isSmall ? 24 : 32,
              }}
            >
              <div
                style={{
                  width: isSmall ? 36 : 40,
                  height: isSmall ? 36 : 40,
                  background: "#667eea",
                  borderRadius: 10,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  fontSize: isSmall ? 16 : 18,
                  fontWeight: "bold",
                }}
              >
                ⚡
              </div>
              <span
                style={{
                  fontSize: isSmall ? 20 : 24,
                  fontWeight: 700,
                  color: "#1a1a1a",
                }}
              >
                MedVault
              </span>
            </div>

            <h2
              style={{
                fontSize: isSmall ? 24 : 32,
                marginBottom: 8,
                fontWeight: "bold",
                color: "#1a1a1a",
                lineHeight: 1.2,
              }}
            >
              Welcome Back
            </h2>

            <p
              style={{
                color: "#666",
                fontSize: isSmall ? 14 : 16,
                lineHeight: 1.5,
              }}
            >
              Log in to access your health documents securely
            </p>
          </div>

          {/* Login Form */}
          <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
            size="large"
            requiredMark={false}
          >
            <Form.Item
              label={
                <span style={{ fontSize: 14, fontWeight: 500, color: "#333" }}>
                  Email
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

            <Form.Item
              label={
                <span style={{ fontSize: 14, fontWeight: 500, color: "#333" }}>
                  Password
                </span>
              }
              name="password"
              rules={[
                { required: true, message: "Please enter your password" },
              ]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: "#666" }} />}
                placeholder="Enter your password"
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

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 24,
              }}
            >
              <Form.Item
                name="remember"
                valuePropName="checked"
                style={{ margin: 0 }}
              >
                <Checkbox style={{ fontSize: 14 }}>Remember me</Checkbox>
              </Form.Item>

              <Button
                type="link"
                onClick={handleForgotPassword}
                style={{
                  padding: 0,
                  fontSize: 14,
                  color: "#667eea",
                  fontWeight: 500,
                }}
              >
                Forgot password?
              </Button>
            </div>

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
                Log In
              </Button>
            </Form.Item>
          </Form>

          {/* Sign Up Link */}
          <div
            style={{
              textAlign: "center",
              fontSize: 14,
              color: "#666",
            }}
          >
            Need an account?{" "}
            <Link
              to="/signup"
              style={{
                color: "#667eea",
                fontWeight: 500,
                textDecoration: "none",
              }}
            >
              Create one
            </Link>
          </div>

          {/* Footer */}
          <div
            style={{
              textAlign: "center",
              marginTop: 32,
              fontSize: 12,
              color: "#9ca3af",
              lineHeight: 1.5,
            }}
          >
            By logging in, you acknowledge that you have read and agreed to our{" "}
            <Link
              to="/privacy"
              style={{
                color: "#667eea",
                textDecoration: "none",
              }}
            >
              Privacy Policy
            </Link>{" "}
            &{" "}
            <Link
              to="/terms"
              style={{
                color: "#667eea",
                textDecoration: "none",
              }}
            >
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
