
import { useState } from "react";

interface CustomerOrder {
  reference: string;
  customerName: string;
  service: string;
  stage: string;
  receivedOn: string;
  neededBy: string | null;
  isOnHold: boolean;
}

function CustomerStatus() {
  const [reference, setReference] = useState("");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState<CustomerOrder | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const checkStatus = async () => {
    if (!reference.trim() || !email.trim()) {
      setError("Please enter both reference number and email.");
      return;
    }

    setLoading(true);
    setError("");
    setOrder(null);

    try {
      const response = await fetch(
        `http://localhost:5000/api/customer/status?reference=${encodeURIComponent(reference.trim())}&email=${encodeURIComponent(email.trim())}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Order not found");
      }

      setOrder(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="customer-page">
      <div className="customer-heading">
        <span className="customer-eyebrow">APPLICATION TRACKING</span>
        <h1>Track Your Application</h1>
        <p>
          Stay updated on your application progress.
          Enter your details below to view the latest status.
        </p>
      </div>

      <div className="customer-form">
        <h2>Check Application Status</h2>
        <p className="form-description">
          Please enter the details used during registration.
        </p>

        <div className="form-field">
          <label htmlFor="reference">Reference Number</label>
          <input
            id="reference"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="Example: PT-1001"
          />
        </div>

        <div className="form-field">
          <label htmlFor="email">Registered Email Address</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your registered email"
          />
        </div>

        <button
          className="track-button"
          onClick={checkStatus}
          disabled={loading}
        >
          {loading ? "Checking Status..." : "Check Application Status"}
        </button>

        {error && <p className="customer-error">{error}</p>}

        {order && (
          <div className="customer-result">
            <div className="result-heading">
              <h3>Application Details</h3>
              <span className="result-reference">{order.reference}</span>
            </div>

            <div className="result-row">
              <span>Customer Name</span>
              <strong>{order.customerName}</strong>
            </div>

            <div className="result-row">
              <span>Service</span>
              <strong>{order.service.replace(/_/g, " ")}</strong>
            </div>

            <div className="result-row">
              <span>Current Status</span>
              <strong>{order.stage.replace(/_/g, " ")}</strong>
            </div>

            <div className="result-row">
              <span>Received On</span>
              <strong>
                {new Date(order.receivedOn).toLocaleDateString()}
              </strong>
            </div>

            <div className="result-row">
              <span>Expected By</span>
              <strong>
                {order.neededBy
                  ? new Date(order.neededBy).toLocaleDateString()
                  : "Not specified"}
              </strong>
            </div>

            {order.isOnHold && (
              <p className="customer-hold">
                Your application is currently on hold. Please contact support.
              </p>
            )}
          </div>
        )}
      </div>

      <p className="customer-footer">
        Need assistance? Please contact our support team.
      </p>
    </main>
  );
}

export default CustomerStatus;
