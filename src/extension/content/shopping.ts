// Shopping intent detection
// Detects shopping behavior without capturing specific product information

export type ShoppingIntent = 'browse' | 'cart' | 'checkout' | null;

// Selectors that indicate cart pages
const CART_SELECTORS = [
  '[class*="cart"]',
  '[id*="cart"]',
  '[class*="basket"]',
  '[id*="basket"]',
  '[data-testid*="cart"]',
  '[aria-label*="cart"]',
  '[aria-label*="shopping bag"]',
];

// Selectors that indicate checkout pages
const CHECKOUT_SELECTORS = [
  '[class*="checkout"]',
  '[id*="checkout"]',
  '[class*="payment"]',
  '[id*="payment"]',
  '[data-testid*="checkout"]',
  '[class*="shipping-address"]',
  '[class*="billing"]',
  'form[action*="checkout"]',
  'form[action*="payment"]',
];

// Selectors that indicate product pages
const PRODUCT_SELECTORS = [
  '[class*="product-detail"]',
  '[class*="pdp"]',
  '[class*="product-page"]',
  '[itemtype="http://schema.org/Product"]',
  '[itemtype="https://schema.org/Product"]',
  '[data-testid*="product"]',
  'button[class*="add-to-cart"]',
  'button[class*="add-to-bag"]',
  '[class*="buy-now"]',
];

// URL patterns for shopping pages
const CART_URL_PATTERNS = [
  /\/cart/i,
  /\/basket/i,
  /\/bag/i,
  /\/shopping-cart/i,
  /[?&]cart/i,
];

const CHECKOUT_URL_PATTERNS = [
  /\/checkout/i,
  /\/payment/i,
  /\/order/i,
  /\/purchase/i,
  /\/secure/i,
  /[?&]checkout/i,
];

const PRODUCT_URL_PATTERNS = [
  /\/product\//i,
  /\/item\//i,
  /\/p\//i,
  /\/dp\//i, // Amazon
  /\/itm\//i, // eBay
  /\/products\//i,
];

function matchesSelector(selectors: string[]): boolean {
  for (const selector of selectors) {
    try {
      if (document.querySelector(selector)) {
        return true;
      }
    } catch {
      // Invalid selector, skip
    }
  }
  return false;
}

function matchesUrlPattern(patterns: RegExp[], url: string): boolean {
  return patterns.some((pattern) => pattern.test(url));
}

export function detectShoppingIntent(): ShoppingIntent {
  const url = window.location.href;

  // Check URL patterns first (faster)
  if (matchesUrlPattern(CHECKOUT_URL_PATTERNS, url)) {
    return 'checkout';
  }

  if (matchesUrlPattern(CART_URL_PATTERNS, url)) {
    return 'cart';
  }

  // Check DOM selectors
  if (matchesSelector(CHECKOUT_SELECTORS)) {
    // Verify it's actually a checkout page, not just a checkout button
    const checkoutButtons = document.querySelectorAll(
      'button[class*="checkout"], a[class*="checkout"]'
    );
    const hasCheckoutForm = document.querySelector(
      'form[action*="checkout"], form[action*="payment"], input[name*="card"]'
    );

    if (hasCheckoutForm || checkoutButtons.length > 3) {
      return 'checkout';
    }
  }

  if (matchesSelector(CART_SELECTORS)) {
    // Verify it's a cart page, not just a cart icon
    const cartItems = document.querySelectorAll(
      '[class*="cart-item"], [class*="line-item"], [class*="cart-product"]'
    );
    if (cartItems.length > 0) {
      return 'cart';
    }
  }

  // Check for product pages
  if (
    matchesUrlPattern(PRODUCT_URL_PATTERNS, url) ||
    matchesSelector(PRODUCT_SELECTORS)
  ) {
    return 'browse';
  }

  return null;
}

// Check if there's an add-to-cart action happening
export function observeAddToCart(callback: () => void): MutationObserver | null {
  const addToCartButtons = document.querySelectorAll(
    'button[class*="add-to-cart"], button[class*="add-to-bag"], [data-action="add-to-cart"]'
  );

  if (addToCartButtons.length === 0) {
    return null;
  }

  addToCartButtons.forEach((button) => {
    button.addEventListener('click', callback);
  });

  // Also observe DOM changes for dynamically loaded buttons
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node instanceof Element) {
          const buttons = node.querySelectorAll(
            'button[class*="add-to-cart"], button[class*="add-to-bag"]'
          );
          buttons.forEach((btn) => btn.addEventListener('click', callback));
        }
      }
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  return observer;
}
