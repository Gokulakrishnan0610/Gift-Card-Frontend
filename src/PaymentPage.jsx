// PaymentPage
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSearchParams, useNavigate } from "react-router-dom";
import "./PaymentPage.css";

const PaymentPage = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const giftCardId = params.get("giftCardId");
  const giftCardCode = params.get("giftCardCode");
  const amount = Number(params.get("amount"));
  const expiryDate = params.get("expiryDate");
  const userId = params.get("userId");

  const [status, setStatus] = useState("ready"); // ready | processing | success | failed
  const [errorMessage, setErrorMessage] = useState(""); // for detailed error messages

  useEffect(() => {
    document.body.style.overflow = "auto";
  }, []);

  const startPayment = async () => {
    setStatus("processing");
    setErrorMessage("");

    try {
      // 1️⃣ Create Razorpay order on backend
      const { data } = await axios.post(
        "http://localhost:5000/api/payment/create-order",
        {
          amount,
          currency: "INR",
          receipt: `receipt_${giftCardCode}`,
        }
      );

      // 2️⃣ Razorpay modal options
      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID || "rzp_test_RICBmRxaNzYinU",
        amount: data.amount,
        currency: data.currency,
        name: "Gift Card Payment",
        description: `Redeem gift card ${giftCardCode}`,
        order_id: data.orderId,
        prefill: {
          name: "Gokula Krishnan",
          email: "gokula@example.com",
          contact: "9999999999",
        },
        theme: { color: "#3399cc" },
        handler: async (response) => {
          try {
            // 3️⃣ Verify payment on backend
            const verifyRes = await axios.post(
              "http://localhost:5000/api/payment/verify-payment",
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }
            );

            if (!verifyRes.data.success) {
              setStatus("failed");
              setErrorMessage("Payment verification failed. Please try again.");
              return;
            }

            // 4️⃣ Record transaction
            const transactionId =
              "TXN-" + Math.random().toString(36).substring(2, 10).toUpperCase();

            await axios.post("http://localhost:5000/api/transactions", {
              giftCardId,
              userId,
              type: "debit",
              amount,
              transactionId,
            });

            // 5️⃣ Payment success
            setStatus("success");
          } catch (err) {
            console.error("Verification error:", err);
            setStatus("failed");
            setErrorMessage(
              err.response?.data?.message || "Verification failed. Please try again."
            );
          }
        },
        modal: {
          ondismiss: function () {
            setStatus("failed");
            setErrorMessage("Payment was cancelled by the user.");
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error("Order creation failed:", err);
      setStatus("failed");
      setErrorMessage(
        err.response?.data?.message || "Order creation failed. Please try again."
      );
    }
  };

  const shareMessage = `🎁 I just purchased a gift card ${giftCardCode} for ₹${amount}. Expiry: ${expiryDate}`;

  return (
    <div className="payment-container">
      <h2>Gift Card Details</h2>
      <p>
        <b>Code:</b> {giftCardCode}
      </p>
      <p>
        <b>Amount:</b> ₹{amount}
      </p>
      <p>
        <b>Expiry:</b> {expiryDate}
      </p>

      {/* Pay Now Button */}
      {status === "ready" && (
        <button className="pay-now-btn" onClick={startPayment}>
          💳 Pay Now
        </button>
      )}

      {/* Processing */}
      {status === "processing" && (
        <p className="status-message processing">Processing payment...</p>
      )}

      {/* Success */}
      {status === "success" && (
        <div className="success-section">
          <p className="status-message success">✅ Payment Successful!</p>
          <div className="share-buttons">
            <a
              href={`mailto:?subject=Gift Card&body=${encodeURIComponent(
                shareMessage
              )}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              📧 Share via Email
            </a>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              💬 Share via WhatsApp
            </a>
          </div>
          <button className="back-home-btn" onClick={() => navigate("/")}>
            🏠 Go to Home
          </button>
        </div>
      )}

      {/* Failed */}
      {status === "failed" && (
        <div className="failed-section">
          <p className="status-message failed">❌ Payment Failed!</p>
          {errorMessage && <p className="error-details">{errorMessage}</p>}
          <button className="retry-btn" onClick={startPayment}>
            🔁 Retry
          </button>
          <button className="back-home-btn" onClick={() => navigate("/")}>
            🏠 Go to Home
          </button>
        </div>
      )}
    </div>
  );
};

export default PaymentPage;



