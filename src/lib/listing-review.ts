import type { Listing } from "./data";

export function rejectListing(listing: Listing, reason: string): Listing {
  const trimmedReason = reason.trim();
  if (!trimmedReason) throw new Error("A rejection reason is required.");

  return { ...listing, status: "rejected", rejectionReason: trimmedReason };
}

export function approveListing(listing: Listing): Listing {
  const { rejectionReason: _rejectionReason, ...approvedListing } = listing;
  return { ...approvedListing, status: "approved" };
}

export function prepareListingForReview(listing: Listing): Listing {
  const { rejectionReason: _rejectionReason, ...resubmittedListing } = listing;
  return { ...resubmittedListing, status: "pending" };
}