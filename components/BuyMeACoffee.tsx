'use client';

import { createTrackingUrl } from '@/lib/tracking';

interface BuyMeACoffeeProps {
  className?: string;
}

// On phones it sits at the end of the page. Floating there, it covered the Spin button.
export function BuyMeACoffee({ className = "mx-auto my-8 block w-fit md:fixed md:bottom-10 md:left-5 md:z-50 md:m-0" }: BuyMeACoffeeProps) {
  const trackingUrl = createTrackingUrl({
    name: 'buy-me-a-coffee',
    destination: 'https://www.buymeacoffee.com/killerz3'
  });

  return (
    <a 
      href={trackingUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      <img 
        src="https://cdn.buymeacoffee.com/buttons/v2/default-blue.png" 
        alt="Buy Me A Coffee" 
        className="h-10"
      />
    </a>
  );
} 