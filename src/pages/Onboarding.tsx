/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState, useEffect } from "react";
import "../styles/Onboarding.css";
import { useNavigate } from "react-router-dom";
import SplashScreen from "../components/SplashScreen";
import { analytics } from "../utils/analytics";
import { errorLogger } from "../utils/errorLogger";

export default function OnboardingPage() {
  const router = useNavigate();
  const [showSplash, setShowSplash] = useState(true);
  const [walletAddress, setWalletAddress] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    analytics.track("onboarding_view");

    const saved = localStorage.getItem("noirExtensionData");
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.isOnboarded && data.walletAddress) {
          router("/");
          return;
        }
      } catch (error) {
        errorLogger.log("Error reading saved data", "Onboarding", "low");
      }
    }

    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, [router]);

  const handleWalletChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value.length <= 42) {
      setWalletAddress(value);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && walletAddress.length >= 10 && !isSubmitting) {
      handleContinue();
    }
  };

  if (showSplash) {
    return <SplashScreen />;
  }

  const handleContinue = async () => {
    if (walletAddress.length >= 10 && !isSubmitting) {
      setIsSubmitting(true);

      const AIRTABLE_BASE_ID = import.meta.env.VITE_AIRTABLE_BASE_ID;
      const AIRTABLE_TABLE_NAME = import.meta.env.VITE_AIRTABLE_TABLE_NAME;
      const AIRTABLE_TOKEN = import.meta.env.VITE_AIRTABLE_TOKEN;

      const url = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${encodeURIComponent(
        AIRTABLE_TABLE_NAME
      )}`;

      try {
        await fetch(url, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${AIRTABLE_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fields: {
              WalletAddress: walletAddress,
            },
          }),
        });
      } catch (error) {
        console.log("Airtable submission failed, continuing anyway");
      }

      try {
        localStorage.setItem(
          "noirExtensionData",
          JSON.stringify({
            walletAddress,
            isOnboarded: true,
            dataToggles: {
              browsing: true,
              shopping: true,
              location: false,
              usage: true,
            },
          })
        );
        analytics.track("onboarding_complete");
      } catch (error) {
        errorLogger.log("Failed to save onboarding data", "Onboarding", "high");
      }

      router("/");
    }
  };

  return (
    <div className="onboarding-container">
      <div className="onboarding-screen">
        <div className="onboarding-content">
          <div className="bottom-imgs">
            <img src="/images/img-1.png" alt="" width={400} height={300} />
          </div>

          <img
            src="/svgs/noir_lg.svg"
            className="logo-img"
            alt=""
            width={157.81494140625}
            height={65}
          />

          <div className="tagline">
            <p>
              Control your data.
              <br />
              Earn transparently.
            </p>
          </div>

          <div className="subtitle">Control your data. Earn transparently.</div>

          <div className="input-section">
            <label className="input-label">Enter Wallet Address</label>
            <div className="input-wrapper">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M6 22.5C5.45 22.5 4.97917 22.3042 4.5875 21.9125C4.19583 21.5208 4 21.05 4 20.5V10.5C4 9.95 4.19583 9.47917 4.5875 9.0875C4.97917 8.69583 5.45 8.5 6 8.5H7V6.5C7 5.11667 7.4875 3.9375 8.4625 2.9625C9.4375 1.9875 10.6167 1.5 12 1.5C13.3833 1.5 14.5625 1.9875 15.5375 2.9625C16.5125 3.9375 17 5.11667 17 6.5V8.5H18C18.55 8.5 19.0208 8.69583 19.4125 9.0875C19.8042 9.47917 20 9.95 20 10.5V20.5C20 21.05 19.8042 21.5208 19.4125 21.9125C19.0208 22.3042 18.55 22.5 18 22.5H6ZM12 17.5C12.55 17.5 13.0208 17.3042 13.4125 16.9125C13.8042 16.5208 14 16.05 14 15.5C14 14.95 13.8042 14.4792 13.4125 14.0875C13.0208 13.6958 12.55 13.5 12 13.5C11.45 13.5 10.9792 13.6958 10.5875 14.0875C10.1958 14.4792 10 14.95 10 15.5C10 16.05 10.1958 16.5208 10.5875 16.9125C10.9792 17.3042 11.45 17.5 12 17.5ZM9 8.5H15V6.5C15 5.66667 14.7083 4.95833 14.125 4.375C13.5417 3.79167 12.8333 3.5 12 3.5C11.1667 3.5 10.4583 3.79167 9.875 4.375C9.29167 4.95833 9 5.66667 9 6.5V8.5Z"
                  fill="#C6C6C6"
                />
              </svg>

              <input
                type="text"
                value={walletAddress}
                onChange={handleWalletChange}
                onKeyPress={handleKeyPress}
                placeholder="0x3**************Add4a"
                className="wallet-input"
                maxLength={42}
                disabled={isSubmitting}
              />
            </div>

            <button
              onClick={handleContinue}
              disabled={walletAddress.length < 10 || isSubmitting}
              className="continue-btn"
            >
              {isSubmitting ? (
                <svg
                  className="spinner"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M12,1A11,11,0,1,0,23,12,11,11,0,0,0,12,1Zm0,19a8,8,0,1,1,8-8A8,8,0,0,1,12,20Z"
                    opacity=".25"
                    fill="currentColor"
                  />
                  <path
                    d="M12,4a8,8,0,0,1,7.89,6.7A1.53,1.53,0,0,0,21.38,12h0a1.5,1.5,0,0,0,1.48-1.75,11,11,0,0,0-21.72,0A1.5,1.5,0,0,0,2.62,12h0a1.53,1.53,0,0,0,1.49-1.3A8,8,0,0,1,12,4Z"
                    fill="currentColor"
                  />
                </svg>
              ) : (
                "Continue"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
