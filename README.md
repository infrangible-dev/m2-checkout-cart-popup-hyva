# Infrangible Cart Popup Hyvä

Shows a popup after a product was added to the cart in stores with a Hyvä theme, like
`infrangible/m2-checkout-cart-popup` does with Luma.

## How it works

- The popup shows the image, the name and the quantity in the cart of the added product, and the subtotal of the cart.
- Hyvä loads a page after a product was added. The browser remembers the product until then, and the popup opens as soon
  as the cart of the new page is there.
- If the product could not be added, or the shop leads to the cart afterwards, no popup appears.
- The popup is a native modal dialog: the focus stays inside, Escape and a click next to it close it.
- Hyvä uses the templates of this module instead of the ones of the base module (compatibility module fallback).
- The script is a file without inline code, so the module also works with the CSP version of the theme.
- The styles are plain CSS for Tailwind CSS 3 (Hyvä 1.3) and 4 (Hyvä 1.4 and newer).

## Configuration

The module has no settings of its own, it uses the ones of `infrangible/m2-checkout-cart-popup`.

## Requirements

- Magento Open Source or Adobe Commerce 2.4.6 or newer
- PHP 8.1 or newer
- Hyvä Theme 1.3.11 or newer
- `infrangible/m2-checkout-cart-popup` 1.0

## Installation

```bash
composer require infrangible/m2-checkout-cart-popup-hyva
bin/magento module:enable Infrangible_CheckoutCartPopupHyva
bin/magento setup:upgrade
```

In production mode, also run `bin/magento setup:di:compile` and `bin/magento setup:static-content:deploy`.

Generate the styles of the Hyvä theme again afterwards (`bin/magento hyva:config:generate`, then `npm run build` in the
folder `web/tailwind` of the theme).

## License

Infrangible Cart Popup Hyvä is licensed under the MIT License - see the LICENSE file for details.
