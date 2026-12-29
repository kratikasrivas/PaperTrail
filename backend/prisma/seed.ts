import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import orders from "../data/orders.json";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting database seeding...");

  for (const order of orders) {
    await prisma.order.upsert({
      where: {
        reference: order.reference,
      },
      update: {},
      create: {
        reference: order.reference,
        customerName: order.customerName,
        email: order.email.trim().toLowerCase(),
        service: order.service,
        receivedOn: new Date(`${order.receivedOn}T00:00:00.000Z`),
        stage: order.stage,
        stageSince: new Date(`${order.stageSince}T00:00:00.000Z`),
        neededBy: order.neededBy
          ? new Date(`${order.neededBy}T00:00:00.000Z`)
          : null,
        heldFrom: order.heldFrom,
        holdReason: order.holdReason,
      },
    });
  }

  console.log("12 orders inserted successfully!");
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
