import { getNextStage } from "../utils/orderUtils";
import { Router } from "express";
import prisma from "../lib/prisma";

const router = Router();

const stages = [
  "RECEIVED",
  "DOCS_CHECKED",
  "SUBMITTED",
  "ISSUED",
  "DELIVERED",
];

router.patch("/orders/:id/next", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { changedBy } = req.body;

    // Validate order ID
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    if (!changedBy || !changedBy.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide the name of the person making this change",
      });
    }

    // Find order
    const order = await prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Check whether order can move forward
   const nextStage = getNextStage(order.stage);

if (!nextStage) {
  return res.status(400).json({
    success: false,
    message: "Order cannot move to the next stage",
  });
}

    // Update order and save history together
    const updatedOrder = await prisma.$transaction(async (tx) => {
      const updated = await tx.order.update({
        where: { id },
        data: {
          stage: nextStage,
          stageSince: new Date(),
        },
      });

      await tx.orderHistory.create({
        data: {
          orderId: id,
          action: "STAGE_UPDATED",
          oldStage: order.stage,
          newStage: nextStage,
          changedBy: changedBy.trim(),
        },
      });

      return updated;
    });

    return res.status(200).json({
      success: true,
      message: `Order moved to ${nextStage}`,
      data: updatedOrder,
    });
  } catch (error) {
    console.error("Stage update error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});
router.patch("/orders/:id/hold", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { changedBy, reason } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    if (!changedBy?.trim() || !reason?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name and hold reason are required",
      });
    }

    const order = await prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.stage === "DELIVERED" || order.stage === "ON_HOLD") {
      return res.status(400).json({
        success: false,
        message: "This order cannot be put on hold",
      });
    }

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const updated = await tx.order.update({
        where: { id },
        data: {
          heldFrom: order.stage,
          stage: "ON_HOLD",
          holdReason: reason.trim(),
          stageSince: new Date(),
        },
      });

      await tx.orderHistory.create({
        data: {
          orderId: id,
          action: "ORDER_ON_HOLD",
          oldStage: order.stage,
          newStage: "ON_HOLD",
          changedBy: changedBy.trim(),
          reason: reason.trim(),
        },
      });

      return updated;
    });

    return res.json({
      success: true,
      message: "Order put on hold successfully",
      data: updatedOrder,
    });
  } catch (error) {
    console.error("Hold order error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});
router.patch("/orders/:id/resume", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { changedBy } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    if (!changedBy?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Operator name is required",
      });
    }

    const order = await prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.stage !== "ON_HOLD" || !order.heldFrom) {
      return res.status(400).json({
        success: false,
        message: "This order cannot be resumed",
      });
    }

    const previousStage = order.heldFrom;

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const updated = await tx.order.update({
        where: { id },
        data: {
          stage: previousStage,
          stageSince: new Date(),
          heldFrom: null,
          holdReason: null,
        },
      });

      await tx.orderHistory.create({
        data: {
          orderId: id,
          action: "ORDER_RESUMED",
          oldStage: "ON_HOLD",
          newStage: previousStage,
          changedBy: changedBy.trim(),
        },
      });

      return updated;
    });

    return res.json({
      success: true,
      message: `Order resumed at ${previousStage}`,
      data: updatedOrder,
    });
  } catch (error) {
    console.error("Resume order error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});
router.get("/orders/:id/history", async (req, res) => {
  try {
    const id = Number(req.params.id);

    // Validate order ID
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    // Check whether order exists
    const order = await prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Fetch order history
    const history = await prisma.orderHistory.findMany({
      where: { orderId: id },
      orderBy: { changedAt: "asc" },
    });

    return res.status(200).json({
      success: true,
      count: history.length,
      data: history,
    });

  } catch (error) {
    console.error("Order history error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});
router.get("/customer/status", async (req, res) => {
  try {
    const reference = String(req.query.reference || "").trim();
    const email = String(req.query.email || "").trim().toLowerCase();

    if (!reference || !email) {
      return res.status(400).json({
        success: false,
        message: "Reference and email are required",
      });
    }

    const order = await prisma.order.findFirst({
      where: {
        reference,
        email,
      },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found. Please check your details.",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        reference: order.reference,
        customerName: order.customerName,
        service: order.service,
        stage: order.stage,
        receivedOn: order.receivedOn,
        neededBy: order.neededBy,
        isOnHold: order.stage === "ON_HOLD",
      },
    });
  } catch (error) {
    console.error("Customer status error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
});
export default router;