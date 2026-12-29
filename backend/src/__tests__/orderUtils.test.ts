import { describe, it, expect } from "vitest";
import { getNextStage } from "../utils/orderUtils";

describe("Order Stage Tests", () => {

  it("should move RECEIVED to DOCS_CHECKED", () => {
    expect(getNextStage("RECEIVED")).toBe("DOCS_CHECKED");
  });

  it("should move DOCS_CHECKED to SUBMITTED", () => {
    expect(getNextStage("DOCS_CHECKED")).toBe("SUBMITTED");
  });

  it("should move SUBMITTED to ISSUED", () => {
    expect(getNextStage("SUBMITTED")).toBe("ISSUED");
  });

  it("should move ISSUED to DELIVERED", () => {
    expect(getNextStage("ISSUED")).toBe("DELIVERED");
  });

  it("should not move beyond DELIVERED", () => {
    expect(getNextStage("DELIVERED")).toBeNull();
  });

  it("should reject an invalid stage", () => {
    expect(getNextStage("INVALID")).toBeNull();
  });

});