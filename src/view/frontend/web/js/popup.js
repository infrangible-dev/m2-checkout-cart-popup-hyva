/**
 * @author      Andreas Knollmann
 * @copyright   Copyright (c) 2014-2026 Softwareentwicklung Andreas Knollmann
 * @license     http://www.opensource.org/licenses/mit-license.php MIT
 */
/**
 * Shows a popup after a product was added to the cart. Hyvä loads a page then, so the product is remembered until the
 * cart data of this page are there.
 */
(function () {
    'use strict';

    /**
     * A product in the cart data of Magento.
     *
     * @typedef {Object} CartItem
     * @property {String} product_id
     * @property {String} product_name
     * @property {{src: String, width: Number, height: Number}} [product_image]
     * @property {Number} qty
     */

    /**
     * The cart data of Magento.
     *
     * @typedef {Object} CartData
     * @property {CartItem[]} [items]
     * @property {String} [subtotal]
     * @property {Number} [summary_count]
     */

    const storageKey = 'infrangible-cart-popup',
        // longer requests are not expected, and a popup for an older one would be confusing
        maximumAge = 60000;

    let count = 0;

    /**
     * Returns and removes the product that was added on the last page.
     *
     * @returns {{productId: String, count: Number}|null}
     */
    function takeAddedProduct() {
        try {
            const added = JSON.parse(window.sessionStorage.getItem(storageKey));

            window.sessionStorage.removeItem(storageKey);

            return added && Date.now() - added.time < maximumAge ? added : null;
        } catch (error) {
            // the storage is blocked or damaged
            return null;
        }
    }

    /**
     * Returns the text of a value of the cart data, which can contain HTML entities.
     *
     * @param {String} html
     * @returns {String}
     */
    function getText(html) {
        return new DOMParser().parseFromString(html || '', 'text/html').body.textContent.trim();
    }

    /**
     * Shows a text with a value in an element.
     *
     * @param {HTMLElement} popup
     * @param {String} attribute the attribute with the text
     * @param {String} value
     */
    function setText(popup, attribute, value) {
        const element = popup.querySelector('[' + attribute + ']');

        element.textContent = element.getAttribute(attribute).replace('%1', function () {
            return value;
        });
    }

    /**
     * Opens the popup.
     *
     * @param {HTMLDialogElement} popup
     * @param {CartItem} item
     * @param {CartData} cart
     */
    function openPopup(popup, item, cart) {
        const image = popup.querySelector('[data-cart-popup-image]'),
            itemImage = item['product_image'];

        if (itemImage && itemImage.src) {
            image.src = itemImage.src;
            image.width = itemImage.width;
            image.height = itemImage.height;
            image.hidden = false;
        }

        popup.querySelector('[data-cart-popup-name]').textContent = getText(item['product_name']);
        setText(popup, 'data-cart-popup-quantity', String(item.qty));
        setText(popup, 'data-cart-popup-subtotal', getText(cart.subtotal));
        popup.showModal();
    }

    const added = takeAddedProduct(),
        popup = document.querySelector('[data-cart-popup]');

    let isPending = added !== null && !document.body.classList.contains('checkout-cart-index');

    window.addEventListener('private-content-loaded', function (event) {
        const cart = event.detail.data.cart || {},
            items = cart.items || [];

        count = Number(cart['summary_count']) || 0;

        // the number of pieces stays the same after an error
        if (isPending && items.length > 0 && count > added.count) {
            openPopup(popup, items.find(function (item) {
                return String(item['product_id']) === added.productId;
            }) || items[0], cart);
        }

        isPending = false;
    });

    document.addEventListener('submit', function (event) {
        const form = event.target;

        if (event.defaultPrevented || !form.action || !/\/checkout\/cart\/add\//.test(form.getAttribute('action'))) {
            return;
        }

        try {
            window.sessionStorage.setItem(storageKey, JSON.stringify({
                productId: String(new FormData(form).get('product')),
                count: count,
                time: Date.now()
            }));
        } catch (error) {
            // without storage, there is no popup
        }
    });

    popup.addEventListener('click', function (event) {
        // the dialog itself is only hit next to its content
        if (event.target === popup || event.target.closest('[data-cart-popup-close]')) {
            popup.close();
        }
    });
}());
