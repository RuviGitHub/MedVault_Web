import { useState, useEffect } from "react";
import { Form, Input, Button, Result, Spin, message } from "antd";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  MailOutlined,
  PhoneOutlined,
  ArrowLeftOutlined,
} from "@ant-design/icons";
import { useAuth } from "../../contexts/AuthContext";

const VerifyAccount = () => {
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [canResend, setCanResend] = useState(false);
  const [verificationType, setVerificationType] = useState("email"); // "email" or "phone"
  const [isVerified, setIsVerified] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { verifyOTP, requestOTP } = useAuth();

  useEffect(() => {
    // Get data from navigation state
    const stateEmail = location.state?.email;
    const statePhone = location.state?.phone;

    if (stateEmail) {
      setEmail(stateEmail);
    }
    if (statePhone) {
      setPhone(statePhone);
    }

    if (!stateEmail && !statePhone) {
      navigate("/signup");
      return;
    }

    // Default to email verification if both are available
    setVerificationType(stateEmail ? "email" : "phone");

    // Start countdown timer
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

    return () => clearInterval(timer);
  }, [location.state, navigate]);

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
        handleVerify(newCode.join(""));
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

  const handleVerify = async (verificationCode = null) => {
    const codeToVerify = verificationCode || code.join("");

    if (codeToVerify.length !== 6) {
      return;
    }

    try {
      setLoading(true);

      const verificationData = {
        otp_code: codeToVerify,
        purpose: "verification",
      };

      // Add email or phone based on verification type
      if (verificationType === "email") {
        verificationData.email = email;
      } else {
        verificationData.phone = phone;
      }

      const response = await verifyOTP(verificationData);

      setIsVerified(true);

      // If verification successful and returns tokens, user is logged in
      if (response.data?.access_token) {
        // Check if user came from pricing selection
        const selectedPlan = location.state?.selectedPlan;
        if (selectedPlan && selectedPlan !== "free") {
          navigate("/pricing", { state: { selectedPlan } });
        } else {
          navigate("/dashboard");
        }
      }
    } catch (error) {
      console.error("Verification error:", error);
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

  const handleResendCode = async () => {
    try {
      setResendLoading(true);

      const resendData = {
        purpose: "verification",
      };

      // Add email or phone based on verification type
      if (verificationType === "email") {
        resendData.email = email;
      } else {
        resendData.phone = phone;
      }

      await requestOTP(resendData);

      // Reset timer
      setTimeLeft(300);
      setCanResend(false);

      // Start new countdown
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
    } catch (error) {
      console.error("Resend error:", error);
    } finally {
      setResendLoading(false);
    }
  };

  const switchVerificationType = () => {
    const newType = verificationType === "email" ? "phone" : "email";
    setVerificationType(newType);
    setCode(["", "", "", "", "", ""]);
    setTimeLeft(300);
    setCanResend(false);

    // Start new timer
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

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (!email && !phone) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  if (isVerified) {
    return (
      <div
        style={{ display: "flex", minHeight: "100vh", background: "#f5f5f5" }}
      >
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
              Welcome to MedVault!
            </h1>
            <p
              style={{
                fontSize: 18,
                opacity: 0.9,
                lineHeight: 1.6,
              }}
            >
              Your account has been verified successfully. You can now access
              all features of MedVault.
            </p>
          </div>
        </div>

        {/* Right Side - Success Message */}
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
          <Result
            status="success"
            title="Account Verified!"
            subTitle="Your account has been successfully verified. You can now access your MedVault dashboard."
            extra={[
              <Button
                type="primary"
                key="dashboard"
                size="large"
                onClick={() => navigate("/dashboard")}
                style={{
                  height: 48,
                  fontSize: 16,
                  fontWeight: 600,
                  background: "#667eea",
                  borderColor: "#667eea",
                  borderRadius: 8,
                }}
              >
                Go to Dashboard
              </Button>,
            ]}
          />
        </div>
      </div>
    );
  }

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
            Verify Your Account
          </h1>
          <p
            style={{
              fontSize: 18,
              opacity: 0.9,
              lineHeight: 1.6,
              marginBottom: 40,
            }}
          >
            We've sent a verification code to your {verificationType}. Enter the
            code below to complete your registration.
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
                width: 12,
                height: 4,
                background: "rgba(255,255,255,0.4)",
                borderRadius: 2,
              }}
            />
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

      {/* Right Side - Verification Form */}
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
              Enter verification code
            </h2>

            <div style={{ marginBottom: 16 }}>
              <p
                style={{
                  color: "#666",
                  fontSize: 16,
                  lineHeight: 1.5,
                }}
              >
                We sent a 6-digit code to your {verificationType}:
              </p>
              <p style={{ fontWeight: 600, color: "#1a1a1a", fontSize: 16 }}>
                {verificationType === "email" ? email : phone}
              </p>
            </div>

            {/* Switch verification type */}
            {email && phone && (
              <Button
                type="link"
                size="small"
                onClick={switchVerificationType}
                style={{
                  padding: 0,
                  fontSize: 14,
                  color: "#667eea",
                  fontWeight: 500,
                }}
                icon={
                  verificationType === "email" ? (
                    <PhoneOutlined />
                  ) : (
                    <MailOutlined />
                  )
                }
              >
                Send code to {verificationType === "email" ? "phone" : "email"}{" "}
                instead
              </Button>
            )}
          </div>

          {/* Verification Code Input */}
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
              Verification code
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

            {/* Resend Code */}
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
                    loading={resendLoading}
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

          {/* Verify Button */}
          <Button
            type="primary"
            size="large"
            block
            onClick={() => handleVerify()}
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
            Verify Account
          </Button>

          {/* Back to Signup */}
          <div
            style={{
              textAlign: "center",
              marginBottom: 24,
            }}
          >
            <Button
              type="link"
              onClick={() => navigate("/signup")}
              style={{
                color: "#667eea",
                fontSize: 14,
                fontWeight: 500,
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: 0,
              }}
              icon={<ArrowLeftOutlined style={{ fontSize: 12 }} />}
            >
              Back to Registration
            </Button>
          </div>

          {/* Help Section */}
          <div
            style={{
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
              Having trouble?
            </h4>
            <ul
              style={{
                fontSize: 12,
                color: "#666",
                marginBottom: 0,
                paddingLeft: 16,
              }}
            >
              <li>Check your spam or junk folder</li>
              <li>Make sure you entered the correct {verificationType}</li>
              <li>The code expires in 5 minutes</li>
              <li>Contact support if you continue having issues</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyAccount;
