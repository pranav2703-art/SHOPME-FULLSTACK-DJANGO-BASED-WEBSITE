// =============================================================
//  ShopMe — useToast Hook
// =============================================================

import { useState } from "react";

export function useToast(duration = 2500) {
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), duration);
  };

  return { toast, showToast };
}
