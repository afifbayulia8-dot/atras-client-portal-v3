"use client";

import { useCallback } from "react";
import { useStore } from "./store";
import type { Commercial } from "./types";
import { idr, nowISO, todayISODate, uid } from "./utils";

/**
 * Approving a quotation turns it into a Purchase Order so it counts toward
 * the dashboard "Purchase Total". If the quotation already has a PO, the PO
 * amount is kept in sync with the quotation amount instead of duplicating it.
 */
export function useApproveQuotation() {
  const { db, create, update } = useStore();

  return useCallback(
    (quote: Commercial, amount = quote.amount): { ok: boolean; message: string } => {
      if (quote.kind !== "quotation") return { ok: false, message: "Only quotations can be approved." };
      if (!amount || amount <= 0) return { ok: false, message: `Set the amount for ${quote.number} before approving it.` };
      const project = db.projects.find((p) => p.id === quote.projectId);
      const existing = db.commercials.find((c) => c.kind === "po" && c.sourceQuoteId === quote.id);
      const target = `/projects/${quote.projectId}?tab=commercials`;

      if (quote.validity !== "Approved" || quote.amount !== amount) {
        update("commercials", quote.id, { validity: "Approved", amount, updatedAt: nowISO() }, {
          category: "Commercials",
          entityType: "commercial",
          entityId: quote.id,
          projectId: quote.projectId,
          clientId: project?.clientId,
          actionLabel: "Quotation approved",
          description: `${quote.number} approved — ${idr(amount)}`,
          targetUrl: `${target}&highlight=${quote.id}`,
        });
      }

      if (existing) {
        if (existing.amount !== amount) {
          update("commercials", existing.id, { amount, updatedAt: nowISO() }, {
            category: "Commercials",
            entityType: "commercial",
            entityId: existing.id,
            projectId: quote.projectId,
            clientId: project?.clientId,
            actionLabel: "PO amount updated",
            description: `${existing.number} → ${idr(amount)} (from ${quote.number})`,
            targetUrl: `${target}&highlight=${existing.id}`,
          });
        }
        return { ok: true, message: `${quote.number} approved — ${existing.number} updated to ${idr(amount)}.` };
      }

      const po: Commercial = {
        id: uid("cm"),
        projectId: quote.projectId,
        kind: "po",
        number: `PO-${quote.number}`,
        scope: `PO against ${quote.number} — ${quote.scope}`,
        issueDate: todayISODate(),
        validity: "Active",
        paymentTerm: "Unpaid",
        amount,
        sourceQuoteId: quote.id,
        updatedAt: nowISO(),
      };
      create("commercials", po, {
        category: "Commercials",
        entityType: "commercial",
        entityId: po.id,
        projectId: quote.projectId,
        clientId: project?.clientId,
        actionLabel: "PO recorded",
        description: `${po.number} created from approved ${quote.number} — ${idr(amount)}`,
        targetUrl: `${target}&highlight=${po.id}`,
      });
      if (project && !project.poRefs.includes(quote.number)) {
        update("projects", project.id, { poRefs: [...project.poRefs, quote.number] });
      }
      return { ok: true, message: `${quote.number} approved — ${po.number} created (${idr(amount)}).` };
    },
    [db, create, update]
  );
}
