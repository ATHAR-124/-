"use client";

import { useEffect, useState } from "react";
import { getCsrfToken } from "@/lib/client-csrf";

export default function CsrfField() {
  const [token, setToken] = useState("");

  useEffect(() => {
    let active = true;
    getCsrfToken().then((value) => {
      if (active) setToken(value);
    });
    return () => {
      active = false;
    };
  }, []);

  return <input type="hidden" name="csrfToken" value={token} />;
}
