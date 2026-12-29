import { describe, it, expect } from "vitest";
import { calculateDueDate, isLate,
  isAtRisk, } from "../utils/dateUtils";

describe("calculateDueDate", () => {
  it("should calculate fingerprint due date correctly", () => {
    const receivedOn = new Date("2027-01-08T00:00:00.000Z");

    const result = calculateDueDate(receivedOn, "FINGERPRINT");

    expect(result.toISOString()).toBe("2027-01-13T00:00:00.000Z");
    
  });

  it("should calculate apostille due date correctly", () => {
    const receivedOn = new Date("2027-01-08T00:00:00.000Z");

    const result = calculateDueDate(receivedOn, "APOSTILLE");

    expect(result.toISOString()).toBe("2027-01-19T00:00:00.000Z");
  });
  it("should identify a late order", () => {
  const dueDate = new Date("2027-01-08T00:00:00.000Z");

  expect(isLate(dueDate, "SUBMITTED")).toBe(true);
});

it("should not mark a delivered order as late", () => {
  const dueDate = new Date("2027-01-08T00:00:00.000Z");

  expect(isLate(dueDate, "DELIVERED")).toBe(false);
});

it("should identify an at-risk order", () => {
  const dueDate = new Date("2027-01-13T00:00:00.000Z");

  expect(isAtRisk(dueDate, "SUBMITTED")).toBe(true);
});

it("should not mark a normal order as at risk", () => {
  const dueDate = new Date("2027-01-14T00:00:00.000Z");

  expect(isAtRisk(dueDate, "SUBMITTED")).toBe(false);
});
});