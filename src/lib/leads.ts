export const LEAD_STATUSES = ["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL_SENT", "WON", "LOST"] as const;
export const LEAD_STATUS_LABELS: Record<(typeof LEAD_STATUSES)[number], string> = {
  NEW: "New — nouvelle demande",
  CONTACTED: "Contacted — premier contact",
  QUALIFIED: "Qualified — qualifiée",
  PROPOSAL_SENT: "Proposal Sent — devis envoyé",
  WON: "Won — projet accepté",
  LOST: "Lost — non converti",
};
