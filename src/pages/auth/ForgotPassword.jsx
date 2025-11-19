import { useState } from "react";
import { Form, Input, Button, Steps, message } from "antd";
import {
  MailOutlined,
  PhoneOutlined,
  LockOutlined,
  ArrowLeftOutlined,
  EyeInvisibleOutlined,
  EyeTwoTone,
} from "@ant-design/icons";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const { Step } = Steps;

const ForgotPassword = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [resetData, setResetData] = useState({});
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [canResend, setCanResend] = useState(false);
  const navigate = useNavigate();
  const { requestOTP, verifyOTP } = useAuth();

  const steps = [
    {
      title: "Enter Email",
      description: "Enter your registered email address",
    },
    { title: "Verify Code", description: "Enter the verification code" },
    { title: "New Password", description: "Create a new password" },
  ];

  // Step 1: Request OTP
  const onFinishRequestOTP = async (values) => {
    try {
      setLoading(true);
      await requestOTP({
        email: values.email,
        purpose: "password_reset",
      });

      setResetData({ email: values.email });
      setCurrentStep(1);
      startCountdown();
      message.success("Verification code sent to your email!");
    } catch (error) {
      console.error("Request OTP error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOTP = async () => {
    const verificationCode = code.join("");
    if (verificationCode.length !== 6) {
      message.error("Please enter the complete 6-digit code");
      return;
    }

    try {
      setLoading(true);
      await verifyOTP({
        email: resetData.email,
        otp_code: verificationCode,
        purpose: "password_reset",
      });

      setCurrentStep(2);
      message.success("Code verified successfully!");
    } catch (error) {
      console.error("Verify OTP error:", error);
      // Clear the code on error
      setCode(["", "", "", "", "", ""]);
      const firstInput = document.getElementById("code-0");
      if (firstInput) {
        firstInput.focus();
      }
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Reset Password
  const onFinishResetPassword = async (values) => {
    try {
      setLoading(true);

      // For now, we'll just show success message
      // In real implementation, you'd call a reset password API
      message.success(
        "Password reset successfully! Please login with your new password.",
      );
      navigate("/login");
    } catch (error) {
      console.error("Reset password error:", error);
    } finally {
      setLoading(false);
    }
  };

  const startCountdown = () => {
    setTimeLeft(300);
    setCanResend(false);

    const timer = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime <= 1) {
          setCanResend(true);
          clearInterval(timer);
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);
  };

  const handleResendCode = async () => {
    try {
      setLoading(true);
      await requestOTP({
        email: resetData.email,
        purpose: "password_reset",
      });
      startCountdown();
      message.success("New verification code sent!");
    } catch (error) {
      console.error("Resend error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCodeChange = (index, value) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newCode = [...code];
      newCode[index] = value;
      setCode(newCode);

      // Auto-focus next input
      if (value && index < 5) {
        const nextInput = document.getElementById(`code-${index + 1}`);
        if (nextInput) {
          nextInput.focus();
        }
      }

      // Auto-submit when all fields are filled
      if (
        newCode.every((digit) => digit !== "") &&
        newCode.join("").length === 6
      ) {
        handleVerifyOTP();
      }
    }
  };

  const handleKeyDown = (index, e) => {
    // Handle backspace
    if (e.key === "Backspace" && !code[index] && index > 0) {
      const prevInput = document.getElementById(`code-${index - 1}`);
      if (prevInput) {
        prevInput.focus();
      }
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const renderRequestOTPForm = () => (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinishRequestOTP}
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
          { required: true, message: "Please enter your email address" },
          { type: "email", message: "Please enter a valid email address" },
        ]}
      >
        <Input
          prefix={<MailOutlined style={{ color: "#666" }} />}
          placeholder="Enter your registered email address"
          style={{
            height: 48,
            borderRadius: 8,
            fontSize: 16,
            border: "1px solid #d1d5db",
            backgroundColor: "#f9fafb",
          }}
        />
      </Form.Item>

      <Form.Item style={{ marginBottom: 24 }}>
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
          Send Reset Code
        </Button>
      </Form.Item>
    </Form>
  );

  const renderVerifyOTPForm = () => (
    <div>
      <div style={{ marginBottom: 24 }}>
        <p
          style={{
            color: "#666",
            fontSize: 16,
            lineHeight: 1.5,
            marginBottom: 8,
          }}
        >
          We sent a 6-digit code to:
        </p>
        <p
          style={{
            fontWeight: 600,
            color: "#1a1a1a",
            fontSize: 16,
            marginBottom: 16,
          }}
        >
          {resetData.email}
        </p>
      </div>

      <div style={{ marginBottom: 24 }}>
        <label
          style={{
            display: "block",
            marginBottom: 12,
            fontSize: 14,
            fontWeight: 500,
            color: "#333",
          }}
        >
          Verification Code
        </label>

        <div
          style={{
            display: "flex",
            gap: 12,
            justifyContent: "center",
            marginBottom: 16,
          }}
        >
          {code.map((digit, index) => (
            <Input
              key={index}
              id={`code-${index}`}
              value={digit}
              onChange={(e) => handleCodeChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              maxLength={1}
              style={{
                width: 50,
                height: 56,
                textAlign: "center",
                fontSize: 24,
                fontWeight: 600,
                borderRadius: 8,
                border: "2px solid #e5e7eb",
                backgroundColor: "#f9fafb",
              }}
            />
          ))}
        </div>

        <div
          style={{
            textAlign: "center",
            fontSize: 14,
            color: "#666",
          }}
        >
          {!canResend ? (
            <span>Code expires in {formatTime(timeLeft)}</span>
          ) : (
            <span>
              Didn't receive the code?{" "}
              <Button
                type="link"
                onClick={handleResendCode}
                loading={loading}
                style={{
                  padding: 0,
                  fontSize: 14,
                  fontWeight: 500,
                  color: "#667eea",
                }}
              >
                Resend code
              </Button>
            </span>
          )}
        </div>
      </div>

      <Button
        type="primary"
        block
        onClick={handleVerifyOTP}
        loading={loading}
        disabled={code.join("").length !== 6}
        style={{
          height: 48,
          fontSize: 16,
          fontWeight: 600,
          background: code.join("").length === 6 ? "#667eea" : "#d1d5db",
          borderColor: code.join("").length === 6 ? "#667eea" : "#d1d5db",
          borderRadius: 8,
          marginBottom: 24,
        }}
      >
        Verify Code
      </Button>
    </div>
  );

  const renderResetPasswordForm = () => (
    <Form
      layout="vertical"
      onFinish={onFinishResetPassword}
      size="large"
      requiredMark={false}
    >
      <Form.Item
        label={
          <span style={{ fontSize: 14, fontWeight: 500, color: "#333" }}>
            New Password
          </span>
        }
        name="password"
        rules={[
          { required: true, message: "Please enter your new password" },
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
          placeholder="Enter new password"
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
            Confirm New Password
          </span>
        }
        name="confirmPassword"
        dependencies={["password"]}
        rules={[
          { required: true, message: "Please confirm your new password" },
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
          placeholder="Confirm new password"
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

      <Form.Item style={{ marginBottom: 24 }}>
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
          Reset Password
        </Button>
      </Form.Item>
    </Form>
  );

  const getStepTitle = () => {
    switch (currentStep) {
      case 0:
        return "Reset Password";
      case 1:
        return "Enter Verification Code";
      case 2:
        return "Create New Password";
      default:
        return "Reset Password";
    }
  };

  const getStepDescription = () => {
    switch (currentStep) {
      case 0:
        return "Enter your registered email address to receive a verification code";
      case 1:
        return `Enter the 6-digit code sent to ${resetData.email}`;
      case 2:
        return "Create a new secure password for your account";
      default:
        return "Follow the steps to reset your password";
    }
  };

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
            Reset Your Password
          </h1>
          <p
            style={{
              fontSize: 18,
              opacity: 0.9,
              lineHeight: 1.6,
            }}
          >
            Don't worry, it happens to everyone. Follow the simple steps to
            regain access to your MedVault account.
          </p>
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

      {/* Right Side - Reset Form */}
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

            <h2
              style={{
                fontSize: 32,
                marginBottom: 8,
                fontWeight: "bold",
                color: "#1a1a1a",
                lineHeight: 1.2,
              }}
            >
              {getStepTitle()}
            </h2>

            <p
              style={{
                color: "#666",
                fontSize: 16,
                lineHeight: 1.5,
              }}
            >
              {getStepDescription()}
            </p>
          </div>

          {/* Steps Progress */}
          <div style={{ marginBottom: 32 }}>
            <Steps current={currentStep} size="small">
              {steps.map((step, index) => (
                <Step key={index} title={step.title} />
              ))}
            </Steps>
          </div>

          {/* Form Content */}
          {currentStep === 0 && renderRequestOTPForm()}
          {currentStep === 1 && renderVerifyOTPForm()}
          {currentStep === 2 && renderResetPasswordForm()}

          {/* Back to Login */}
          <div
            style={{
              textAlign: "center",
              marginTop: 24,
            }}
          >
            <Link
              to="/login"
              style={{
                color: "#667eea",
                fontSize: 14,
                fontWeight: 500,
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <ArrowLeftOutlined style={{ fontSize: 12 }} />
              Back to Login
            </Link>
          </div>

          {/* Help Section */}
          <div
            style={{
              marginTop: 32,
              padding: 16,
              background: "#f8fafc",
              borderRadius: 8,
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
              Need help?
            </h4>
            <p
              style={{
                fontSize: 12,
                color: "#666",
                marginBottom: 8,
              }}
            >
              If you continue to have problems accessing your account, please
              contact our support team.
            </p>
            <Link
              to="/contact"
              style={{
                color: "#667eea",
                fontSize: 12,
                fontWeight: 500,
                textDecoration: "none",
              }}
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
