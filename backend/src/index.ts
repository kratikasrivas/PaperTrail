
import orderRoutes from "./routes/orderRoutes";
import {
  calculateDueDate,
  isLate,
  isAtRisk
} from "./utils/dateUtils";
import "dotenv/config";
import express from "express";
import cors from "cors";
import prisma from "./lib/prisma";

const app = express();

app.use(cors());
app.use(express.json());

// API: Get all orders


app.get("/api/orders", async (req, res) => {
  try {
    const { stage, status } = req.query;

    const orders = await prisma.order.findMany({
      where: stage
        ? { stage: String(stage) }
        : undefined,
      orderBy: {
        receivedOn: "desc",
      },
    });

    const updatedOrders = orders.map((order) => {
      const dueDate = calculateDueDate(
        order.receivedOn,
        order.service as "POLICE_CERT" | "APOSTILLE" | "FINGERPRINT"
      );

      return {
        ...order,
        dueDate,
        isLate: isLate(dueDate, order.stage),
        isAtRisk: isAtRisk(dueDate, order.stage),
      };
    });

    let filteredOrders = updatedOrders;

    if (status === "late") {
      filteredOrders = filteredOrders.filter(
        (order) => order.isLate
      );
    } else if (status === "atRisk") {
      filteredOrders = filteredOrders.filter(
        (order) => order.isAtRisk
      );
    } else if (status) {
      return res.status(400).json({
        success: false,
        message: "Invalid status filter",
      });
    }

    res.status(200).json({
      success: true,
      count: filteredOrders.length,
      data: filteredOrders,
    });

  } catch (error) {
    console.error("Error fetching orders:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
    });
  }
});



const PORT = 5000;
app.use("/api", orderRoutes);
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
