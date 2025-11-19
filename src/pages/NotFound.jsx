import React from "react";
import { Button } from "antd";
import { useNavigate } from "react-router-dom";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        background: "#f5f5f5",
        textAlign: "center",
        padding: "0 20px",
      }}
    >
      <h1 style={{ fontSize: 96, fontWeight: "bold", marginBottom: 24 }}>
        404
      </h1>
      <p style={{ fontSize: 20, color: "#666", marginBottom: 32 }}>
        Oops! The page you are looking for does not exist.
      </p>
      <Button
        type="primary"
        size="large"
        onClick={() => navigate("/")}
        style={{ borderRadius: 8 }}
      >
        Go to Home
      </Button>
    </div>
  );
};

export default NotFound;
