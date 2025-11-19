import React from "react";

const Terms = () => {
  const handleBack = () => {
    window.history.back();
  };

  const sections = [
    {
      title: "Account Registration",
      content:
        "You must provide accurate, complete, and current information during registration. Keep your login credentials secure and notify us immediately of any unauthorized access to your account.",
    },
    {
      title: "Privacy & Data Usage",
      content:
        "Your medical records are private and confidential. By using MedVault, you consent to our Privacy Policy regarding the collection, storage, and usage of your health data.",
    },
    {
      title: "Acceptable Use",
      content:
        "You agree to use MedVault responsibly and lawfully. Do not misuse the service, attempt to breach security measures, or upload malicious content. Respect the rights of other users.",
    },
    {
      title: "Medical Disclaimer",
      content:
        "MedVault is a document storage platform, not a medical service provider. We do not provide medical advice, diagnosis, or treatment. Always consult qualified healthcare professionals for medical decisions.",
    },
    {
      title: "Account Termination",
      content:
        "We reserve the right to suspend or terminate accounts that violate these terms, engage in fraudulent activity, or compromise the security and integrity of our platform.",
    },
    {
      title: "Intellectual Property",
      content:
        "All content, features, and functionality of MedVault are owned by us and protected by copyright and trademark laws. You retain ownership of your uploaded medical records.",
    },
    {
      title: "Updates to Terms",
      content:
        "We may update these terms periodically to reflect changes in our services or legal requirements. Continued use of MedVault after changes constitutes acceptance of updated terms.",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-10 backdrop-blur-sm bg-opacity-90">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={handleBack}
            className="flex items-center text-indigo-600 hover:text-indigo-700 transition-colors font-medium group"
          >
            <svg
              className="w-5 h-5 mr-2 transform group-hover:-translate-x-1 transition-transform"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Hero Section */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-2xl mb-6">
            <svg
              className="w-8 h-8 text-purple-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            Terms & Conditions
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Welcome to MedVault! These terms govern your use of our platform and
            services. Please read them carefully.
          </p>
        </div>

        {/* Introduction Card */}
        <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-2xl p-6 sm:p-8 text-white mb-8 shadow-lg animate-slide-up">
          <h2 className="text-2xl font-bold mb-3">Agreement to Terms</h2>
          <p className="opacity-90 leading-relaxed">
            By accessing or using MedVault, you agree to be bound by these Terms
            & Conditions and our Privacy Policy. If you disagree with any part
            of these terms, please discontinue use of our services.
          </p>
        </div>

        {/* Terms Sections */}
        <div className="space-y-6">
          {sections.map((section, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 p-6 sm:p-8 border border-gray-100 animate-slide-up"
              style={{ animationDelay: `${(index + 1) * 100}ms` }}
            >
              <div className="flex items-start">
                <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mr-4 mt-1">
                  <span className="text-purple-600 font-bold">{index + 1}</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {section.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {section.content}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Contact Section */}
        <div
          className="mt-12 bg-white rounded-2xl shadow-md p-8 text-center border-2 border-indigo-100 animate-slide-up"
          style={{ animationDelay: "800ms" }}
        >
          <div className="inline-flex items-center justify-center w-12 h-12 bg-indigo-100 rounded-xl mb-4">
            <svg
              className="w-6 h-6 text-indigo-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-3">
            Questions About Our Terms?
          </h3>
          <p className="text-gray-600 mb-6">
            Need clarification or have concerns? Our team is ready to assist
            you.
          </p>
          <a
            href="mailto:support@medvault.com"
            className="inline-flex items-center bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-3 rounded-xl font-medium hover:from-indigo-600 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
            Contact Support
          </a>
        </div>

        {/* Last Updated */}
        <div className="text-center mt-8 text-sm text-gray-500">
          Last updated: November 2024
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fadeIn 0.6s ease-out;
        }

        .animate-slide-up {
          animation: slideUp 0.6s ease-out;
          animation-fill-mode: both;
        }
      `}</style>
    </div>
  );
};

export default Terms;
