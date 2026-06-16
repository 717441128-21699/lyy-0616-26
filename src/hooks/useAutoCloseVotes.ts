import { useEffect, useRef } from "react";
import { useStore } from "@/store/index";

export function useAutoCloseVotes() {
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    useStore.getState().closeExpiredTopics();
    const interval = setInterval(() => {
      useStore.getState().closeExpiredTopics();
    }, 15000);
    return () => clearInterval(interval);
  }, []);
}
