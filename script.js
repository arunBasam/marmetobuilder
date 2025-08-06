class BundleBuilder {
    constructor() {
        // Selected products map to track items in the bundle
        this.selectedProducts = new Map();
        this.discountThreshold = 3;
        this.discountPercentage = 0.30;

        // DOM elements
        this.productCards = document.querySelectorAll('.product-card');
        this.progressText = document.querySelector('.progress-text');
        this.progressFill = document.querySelector('.progress-fill');
        this.progressHint = document.querySelector('.progress-hint');
        this.selectedProductsContainer = document.querySelector('.selected-products');
        this.emptyState = document.querySelector('.empty-state');
        this.discountInfo = document.querySelector('.discount-info');
        this.discountAmount = document.querySelector('.discount-amount');
        this.subtotalAmount = document.querySelector('.subtotal-amount');
        this.addBundleBtn = document.querySelector('.add-bundle-btn');

        this.initEventListeners();
        this.updateUI();
    }

    // Attach event listeners to product cards and CTA button
    initEventListeners() {
        this.productCards.forEach(card => {
            const button = card.querySelector('.add-to-bundle-btn');
            button.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleProduct(card, button);
            });
        });

        this.addBundleBtn.addEventListener('click', () => {
            this.addBundleToCart();
        });
    }

    // Toggle product selection
    toggleProduct(card, button) {
        const productData = JSON.parse(button.dataset.product);
        const productId = productData.id;

        if (this.selectedProducts.has(productId)) {
            this.removeProduct(productId);
            this.updateButtonState(card, button, false);
        } else {
            this.addProduct(productData);
            this.updateButtonState(card, button, true);
        }

        this.updateUI();
    }

    // Add product to the selected bundle
    addProduct(productData) {
        this.selectedProducts.set(productData.id, { ...productData, quantity: 1 });
    }

    // Remove product from selection
    removeProduct(productId) {
        this.selectedProducts.delete(productId);

        const card = document.querySelector(`[data-product-id="${productId}"]`);
        const button = card.querySelector('.add-to-bundle-btn');
        this.updateButtonState(card, button, false);
    }

    // Toggle button and card visual states
    updateButtonState(card, button, isSelected) {
        if (isSelected) {
            button.classList.add('added');
            card.classList.add('selected');
        } else {
            button.classList.remove('added');
            card.classList.remove('selected');
        }
    }

    // Update everything in the UI based on selected products
    updateUI() {
        const selectedCount = this.selectedProducts.size;
        this.updateProgress(selectedCount);
        this.updateSelectedProductsDisplay();
        this.updatePricing();
        this.updateCTAButton(selectedCount);
    }

    // Update progress bar and hint based on selection
    updateProgress(selectedCount) {
        this.progressText.textContent = `${selectedCount}/3 items selected`;
        const progressPercentage = Math.min((selectedCount / this.discountThreshold) * 100, 100);
        this.progressFill.style.width = `${progressPercentage}%`;

        if (selectedCount >= this.discountThreshold) {
            this.progressHint.textContent = '🎉 30% discount unlocked!';
            this.progressHint.style.color = '#27ae60';
        } else {
            const remaining = this.discountThreshold - selectedCount;
            this.progressHint.textContent = `Add ${remaining} more item${remaining !== 1 ? 's' : ''} to unlock 30% off!`;
            this.progressHint.style.color = '#7f8c8d';
        }
    }

    // Update the sidebar with selected products or empty placeholders
    updateSelectedProductsDisplay() {
        this.selectedProductsContainer.innerHTML = '';

        if (this.selectedProducts.size === 0) {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';
            this.selectedProductsContainer.appendChild(emptyState);

            const secondEmpty = document.createElement('div');
            secondEmpty.className = 'empty-grid-card';
            this.selectedProductsContainer.appendChild(secondEmpty);
        } else {
            this.selectedProducts.forEach(product => {
                const productElement = this.createSelectedProductElement(product);
                this.selectedProductsContainer.appendChild(productElement);
            });
        }
    }

    // Create HTML for a selected product in the sidebar
    createSelectedProductElement(product) {
        const productDiv = document.createElement('div');
        productDiv.className = 'selected-product';

        productDiv.innerHTML = `
            <div class="selected-product-image">
                <img src="${product.image}" alt="${product.title}">
            </div>
            <div class="selected-product-info">
                <div class="selected-product-title">${product.title}</div>
                <div class="selected-product-price">$${(product.price * product.quantity).toFixed(2)}</div>
                <div class="quantity-stepper">
                    <button class="quantity-btn decrease">-</button>
                    <span class="quantity-value">${product.quantity}</span>
                    <button class="quantity-btn increase">+</button>
                </div>
            </div>
            <button class="remove-product" data-product-id="${product.id}" title="Remove from bundle">✕</button>
        `;

        // Remove button handler
        productDiv.querySelector('.remove-product').addEventListener('click', () => {
            this.removeProduct(product.id);
            this.updateUI();
        });

        // Quantity stepper logic
        const decreaseBtn = productDiv.querySelector('.decrease');
        const increaseBtn = productDiv.querySelector('.increase');
        const quantityValue = productDiv.querySelector('.quantity-value');
        const priceDisplay = productDiv.querySelector('.selected-product-price');

        decreaseBtn.addEventListener('click', () => {
            if (product.quantity > 1) {
                product.quantity--;
                quantityValue.textContent = product.quantity;
                priceDisplay.textContent = `$${(product.price * product.quantity).toFixed(2)}`;
                this.updatePricing();
            }
        });

        increaseBtn.addEventListener('click', () => {
            product.quantity++;
            quantityValue.textContent = product.quantity;
            priceDisplay.textContent = `$${(product.price * product.quantity).toFixed(2)}`;
            this.updatePricing();
        });

        return productDiv;
    }

    // Calculate and update pricing and discount display
    updatePricing() {
        let subtotal = 0;
        this.selectedProducts.forEach(product => {
            subtotal += product.price * product.quantity;
        });

        let finalTotal = subtotal;
        let discountAmount = 0;

        if (this.selectedProducts.size >= this.discountThreshold) {
            discountAmount = subtotal * this.discountPercentage;
            finalTotal = subtotal - discountAmount;
            this.discountInfo.style.display = 'block';
            this.discountAmount.textContent = `-$${discountAmount.toFixed(2)}`;
        } else {
            this.discountInfo.style.display = 'none';
        }

        this.subtotalAmount.textContent = `$${finalTotal.toFixed(2)}`;
    }

    // Update CTA button status and text
    updateCTAButton(selectedCount) {
        if (selectedCount >= this.discountThreshold) {
            this.addBundleBtn.disabled = false;
            this.addBundleBtn.textContent = 'Add Bundle to Cart';
            this.addBundleBtn.style.background = '#000';
        } else {
            this.addBundleBtn.disabled = true;
            const remaining = this.discountThreshold - selectedCount;
            this.addBundleBtn.textContent = `Add ${remaining} Item${remaining !== 1 ? 's' : ''} to Proceed`;
            this.addBundleBtn.style.background = '#ccc';
        }
    }

    // Handle CTA click and simulate "add to cart" action
    addBundleToCart() {
        if (this.selectedProducts.size < this.discountThreshold) return;

        const products = Array.from(this.selectedProducts.values());
        const originalTotal = products.reduce((sum, p) => sum + p.price * p.quantity, 0);
        const discountAmount = originalTotal * this.discountPercentage;
        const finalTotal = originalTotal - discountAmount;

        const bundleData = {
            products,
            originalTotal,
            discountAmount,
            finalTotal,
            discountPercentage: this.discountPercentage * 100
        };

        console.log('Bundle added to cart:', bundleData);
        this.showSuccessFeedback();
    }

    // Visual feedback after cart is added
    showSuccessFeedback() {
        this.addBundleBtn.textContent = '✓ Added to Cart!';
        this.addBundleBtn.style.background = '#585958';
        this.addBundleBtn.disabled = true;
    }
}

// Initialize the bundle builder when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new BundleBuilder();
});

// Optional: Auto scroll sidebar into view on mobile after product added
document.addEventListener('DOMContentLoaded', () => {
    const observer = new MutationObserver(() => {
        if (window.innerWidth <= 768) {
            const sidebar = document.querySelector('.bundle-sidebar');
            if (sidebar && document.querySelector('.selected-product')) {
                sidebar.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }
    });

    observer.observe(document.querySelector('.selected-products'), {
        childList: true,
        subtree: true
    });
});
