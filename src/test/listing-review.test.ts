import { describe, expect, it } from "vitest";
import { SEED_LISTINGS } from "@/lib/data";
import { approveListing, prepareListingForReview, rejectListing } from "@/lib/listing-review";

const listing = { ...SEED_LISTINGS[0]! };

describe("listing review reasons", () => {
  it("requires a reason and saves the trimmed text when rejecting", () => {
    expect(rejectListing(listing, "  Missing safety details  ")).toMatchObject({
      status: "rejected",
      rejectionReason: "Missing safety details",
    });
    expect(() => rejectListing(listing, "   ")).toThrow("A rejection reason is required.");
  });

  it("clears the old rejection reason when a listing is approved", () => {
    const rejected = rejectListing(listing, "Please correct the address.");
    const approved = approveListing(rejected);

    expect(approved.status).toBe("approved");
    expect(approved).not.toHaveProperty("rejectionReason");
  });

  it("clears the old rejection reason when an owner resubmits", () => {
    const rejected = rejectListing(listing, "Please correct the address.");
    const resubmitted = prepareListingForReview(rejected);

    expect(resubmitted.status).toBe("pending");
    expect(resubmitted).not.toHaveProperty("rejectionReason");
  });
});