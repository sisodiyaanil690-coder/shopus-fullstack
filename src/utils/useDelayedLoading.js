import { useEffect, useState } from "react";

function useDelayedLoading(isLoading, delay = 180) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      setIsVisible(false);
      return undefined;
    }

    const timer = window.setTimeout(() => setIsVisible(true), delay);
    return () => window.clearTimeout(timer);
  }, [delay, isLoading]);

  return isLoading && isVisible;
}

export default useDelayedLoading;
