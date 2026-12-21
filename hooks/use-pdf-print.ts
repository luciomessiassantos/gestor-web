"use client";

import { useCallback, useRef, useState } from "react";

export function usePdfPrint() {
  const [isPrinting, setIsPrinting] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const printPdf = useCallback((url: string) => {
    setIsPrinting(true);

    if (!iframeRef.current) {
      const iframe = document.createElement("iframe");
      iframe.style.position = "fixed";
      iframe.style.width = "0";
      iframe.style.height = "0";
      iframe.style.border = "0";
      iframe.setAttribute("aria-hidden", "true");
      document.body.appendChild(iframe);
      iframeRef.current = iframe;
    }

    const iframe = iframeRef.current;

    iframe.onload = () => {
      setIsPrinting(false);
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {
        // Fallback caso algum navegador bloqueie print() entre frames
        window.open(url, "_blank", "noopener,noreferrer");
      }
    };

    iframe.onerror = () => {
      setIsPrinting(false);
      window.open(url, "_blank", "noopener,noreferrer");
    };

    // Timestamp evita que o navegador ignore o reload se o usuário imprimir 2x seguidas
    const separator = url.includes("?") ? "&" : "?";
    iframe.src = `${url}${separator}_t=${Date.now()}`;
  }, []);

  return { printPdf, isPrinting };
}