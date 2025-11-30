import { ScannedItem } from "../types";

export const syncItemToSheet = async (item: ScannedItem, webhookUrl: string): Promise<boolean> => {
  if (!webhookUrl) return false;

  try {
    // We use no-cors to avoid CORS errors with Google Scripts, 
    // note: this means we won't get a readable response, but the post usually works.
    await fetch(webhookUrl, {
      method: "POST",
      mode: "no-cors", 
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(item),
    });
    return true;
  } catch (error) {
    console.error("Sheet sync failed:", error);
    return false;
  }
};