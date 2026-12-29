
const SERVICE_DAYS = {
  POLICE_CERT: 10,
  APOSTILLE: 7,
  FINGERPRINT: 3,
};

// Fixed comparison date from the assignment
export const TODAY = new Date("2027-01-11T00:00:00.000Z");

// Calculate due date by counting working days
export function calculateDueDate(
  receivedOn: Date,
  service: keyof typeof SERVICE_DAYS
): Date {
  const workingDays = SERVICE_DAYS[service];

  const dueDate = new Date(receivedOn);
  let daysCounted = 0;

  while (daysCounted < workingDays) {
    dueDate.setUTCDate(dueDate.getUTCDate() + 1);

    const day = dueDate.getUTCDay();

    // Monday = 1, Friday = 5
    if (day >= 1 && day <= 5) {
      daysCounted++;
    }
  }

  return dueDate;
}

// Check whether an order is late
export function isLate(dueDate: Date, stage: string): boolean {
  if (stage === "DELIVERED") {
    return false;
  }

  return dueDate.getTime() < TODAY.getTime();
}

// Check whether an order is at risk
export function isAtRisk(dueDate: Date, stage: string): boolean {
  if (stage === "DELIVERED") {
    return false;
  }

  if (isLate(dueDate, stage)) {
    return false;
  }

  const riskLimit = new Date(TODAY);
  let workingDays = 0;

  while (workingDays < 2) {
    riskLimit.setUTCDate(riskLimit.getUTCDate() + 1);

    const day = riskLimit.getUTCDay();

    if (day >= 1 && day <= 5) {
      workingDays++;
    }
  }

  return dueDate.getTime() <= riskLimit.getTime();
}
