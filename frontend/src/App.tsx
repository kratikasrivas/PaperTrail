
import { useEffect, useState } from "react";
import CustomerStatus from "./CustomerStatus";
import "./App.css";

interface Order {
  id: number;
  reference: string;
  customerName: string;
  email: string;
  service: string;
  receivedOn: string;
  stage: string;
  stageSince: string;
  neededBy: string | null;
  heldFrom: string | null;
  holdReason: string | null;
  dueDate: string;
  isLate: boolean;
  isAtRisk: boolean;
}

function App() {
  const [page, setPage] = useState<"dashboard" | "customer">("dashboard");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [stageFilter, setStageFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showPriority, setShowPriority] = useState(false);

  const fetchOrders = async () => {
    try {
      setLoading(true);

      const response = await fetch("http://localhost:5000/api/orders");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch orders");
      }

      setOrders(result.data);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateOrder = async (
    order: Order,
    action: "next" | "hold" | "resume"
  ) => {
    const changedBy = window.prompt("Enter your name:");

    if (!changedBy?.trim()) return;

    const body: { changedBy: string; reason?: string } = {
      changedBy: changedBy.trim(),
    };

    if (action === "hold") {
      const reason = window.prompt("Enter the reason for holding this order:");

      if (!reason?.trim()) return;

      body.reason = reason.trim();
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/orders/${order.id}/${action}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not update order");
      }

      await fetchOrders();
      window.alert(result.message);
    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : "Something went wrong"
      );
    }
  };

  // Filter orders by stage and status
  const filteredOrders = orders.filter((order) => {
    const matchesStage =
      stageFilter === "ALL" || order.stage === stageFilter;

    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "LATE" && order.isLate) ||
      (statusFilter === "AT_RISK" && order.isAtRisk);

    return matchesStage && matchesStatus;
  });

  // Calculate top 10 priority orders
  const priorityOrders = [...orders]
    .filter((order) => order.stage !== "DELIVERED")
    .sort((a, b) => {
      const getPriority = (order: Order) => {
        if (order.isLate) return 1;
        if (order.isAtRisk) return 2;
        return 3;
      };

      const priorityDifference = getPriority(a) - getPriority(b);

      if (priorityDifference !== 0) {
        return priorityDifference;
      }

      return (
        new Date(a.dueDate).getTime() -
        new Date(b.dueDate).getTime()
      );
    })
    .slice(0, 10);

  const displayedOrders = showPriority ? priorityOrders : filteredOrders;

  const lateCount = orders.filter((order) => order.isLate).length;
  const riskCount = orders.filter((order) => order.isAtRisk).length;
  const holdCount = orders.filter(
    (order) => order.stage === "ON_HOLD"
  ).length;

  // Customer tracking page
  if (page === "customer") {
    return (
      <>
        <nav className="navigation">
          <button onClick={() => setPage("dashboard")}>
            Operations Dashboard
          </button>

          <button onClick={() => setPage("customer")}>
            Track Application
          </button>
        </nav>

        <CustomerStatus />
      </>
    );
  }

  return (
    <>
      <nav className="navigation">
        <button onClick={() => setPage("dashboard")}>
          Operations Dashboard
        </button>

        <button onClick={() => setPage("customer")}>
          Track Application
        </button>
      </nav>

      <main className="dashboard">
        <header className="topbar">
          <div>
            <h1>PaperTrail</h1>
            <p>Order Tracking & Operations</p>
          </div>

          <button onClick={fetchOrders}>
            Refresh Orders
          </button>
        </header>

        <section className="welcome">
          <h2>Operations Dashboard</h2>
          <p>Monitor and manage all customer orders in one place.</p>
        </section>

        {/* Dashboard statistics */}
        <section className="stats">
          <div className="stat-card">
            <span>Total Orders</span>
            <h2>{orders.length}</h2>
          </div>

          <div className="stat-card late-card">
            <span>Late Orders</span>
            <h2>{lateCount}</h2>
          </div>

          <div className="stat-card risk-card">
            <span>At Risk</span>
            <h2>{riskCount}</h2>
          </div>

          <div className="stat-card">
            <span>On Hold</span>
            <h2>{holdCount}</h2>
          </div>
        </section>

        {/* Orders table */}
        <section className="orders-section">
          <div className="section-heading">
            <h2>
              {showPriority ? "Top 10 Priority Orders" : "All Orders"}
            </h2>

            <p>
              {showPriority
                ? "Orders requiring attention, ranked by urgency."
                : "Manage customer applications and their progress."}
            </p>
          </div>

          <div className="priority-control">
            <button onClick={() => setShowPriority(!showPriority)}>
              {showPriority
                ? "Show All Orders"
                : "Show Top 10 Priority"}
            </button>
          </div>

          {/* Filters are always visible */}
          <div className="filters">
            <label htmlFor="stageFilter">
              Filter by stage

              <select
                id="stageFilter"
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value)}
              >
                <option value="ALL">All Stages</option>
                <option value="RECEIVED">Received</option>
                <option value="DOCS_CHECKED">Documents Checked</option>
                <option value="SUBMITTED">Submitted</option>
                <option value="ISSUED">Issued</option>
                <option value="DELIVERED">Delivered</option>
                <option value="ON_HOLD">On Hold</option>
              </select>
            </label>

            <label htmlFor="statusFilter">
              Filter by status

              <select
                id="statusFilter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">All Statuses</option>
                <option value="LATE">Late</option>
                <option value="AT_RISK">At Risk</option>
              </select>
            </label>

            <button
              className="clear-filter-btn"
              onClick={() => {
                setStageFilter("ALL");
                setStatusFilter("ALL");
              }}
            >
              Clear Filters
            </button>
          </div>

          {loading && <p>Loading orders...</p>}
          {error && <p className="error">{error}</p>}

          {!loading && !error && (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Customer</th>
                    <th>Service</th>
                    <th>Stage</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {displayedOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <strong>{order.reference}</strong>
                      </td>

                      <td>{order.customerName}</td>
                      <td>{order.service}</td>

                      <td>{order.stage.replace(/_/g, " ")}</td>

                      <td>
                        {new Date(order.dueDate).toLocaleDateString()}
                      </td>

                      <td>
                        {order.isLate ? (
                          <span className="status late">Late</span>
                        ) : order.isAtRisk ? (
                          <span className="status risk">At Risk</span>
                        ) : order.stage === "DELIVERED" ? (
                          <span className="status delivered">Delivered</span>
                        ) : order.stage === "ON_HOLD" ? (
                          <span className="status hold">On Hold</span>
                        ) : (
                          <span className="status normal">On Track</span>
                        )}
                      </td>

                      <td>
                        <div className="actions">
                          {order.stage === "ON_HOLD" ? (
                            <button
                              className="resume-btn"
                              onClick={() => updateOrder(order, "resume")}
                            >
                              Resume
                            </button>
                          ) : order.stage !== "DELIVERED" ? (
                            <>
                              <button
                                onClick={() => updateOrder(order, "next")}
                              >
                                Next Stage
                              </button>

                              <button
                                className="hold-btn"
                                onClick={() => updateOrder(order, "hold")}
                              >
                                Hold
                              </button>
                            </>
                          ) : (
                            <span>Completed</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}

                  {displayedOrders.length === 0 && (
                    <tr>
                      <td colSpan={7}>No orders found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </>
  );
}

export default App;
