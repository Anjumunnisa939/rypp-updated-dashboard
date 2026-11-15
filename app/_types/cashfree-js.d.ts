// @cashfreepayments/cashfree-js ships without type declarations; this covers the parts we use.
declare module "@cashfreepayments/cashfree-js" {
  export type CashfreeCheckoutResult = {
    error?: { message?: string };
    redirect?: boolean;
    paymentDetails?: { paymentMessage?: string };
  };

  export interface Cashfree {
    checkout(options: {
      paymentSessionId: string;
      redirectTarget?: "_self" | "_blank" | "_top" | "_modal" | HTMLElement;
    }): Promise<CashfreeCheckoutResult>;
  }

  /** Resolves to null when called on the server. */
  export function load(options: { mode: "production" | "sandbox" }): Promise<Cashfree | null>;
}
