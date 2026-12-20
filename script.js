
// Product details
const products = [
    {
        id: 1,
        name: "Wireless Headphones",
        price: 1299,
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"
    },
    {
        id: 2,
        name: "Smart Watch",
        price: 1999,
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500"
    },
    {
        id: 3,
        name: "Running Shoes",
        price: 1499,
        category: "Fashion",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500"
    },
    {
        id: 4,
        name: "Backpack",
        price: 899,
        category: "Accessories",
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500"
    },
    {
        id: 5,
        name: "Sunglasses",
        price: 599,
        category: "Fashion",
        image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500"
    },
    {
        id: 6,
        name: "Camera",
        price: 4999,
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500"
    },
    {
        id: 7,
        name: "Wrist Watch",
        price: 1099,
        category: "Accessories",
        image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=500"
    },
    {
        id: 8,
        name: "Travel Bottle",
        price: 399,
        category: "Lifestyle",
        image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500"
    }
];

// HTML elements
const productList = document.getElementById("productList");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const subtotalElement = document.getElementById("subtotal");
const deliveryElement = document.getElementById("delivery");
const totalElement = document.getElementById("total");
const checkoutBtn = document.getElementById("checkoutBtn");
const checkoutDialog = document.getElementById("checkoutDialog");
const orderDetails = document.getElementById("orderDetails");

// Load saved cart
let cart = {};

try {
    cart = JSON.parse(localStorage.getItem("cart")) || {};
    if (!cart || typeof cart !== "object" || Array.isArray(cart)) {
        cart = {};
    }
} catch {
    cart = {};
}

// Format prices in Indian Rupees
function formatMoney(amount) {
    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR"
    });
}

// Display products
function displayProducts() {
    productList.replaceChildren();

    products.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";

        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.name;
        image.loading = "lazy";

        const name = document.createElement("h3");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.textContent = formatMoney(product.price);

        const category = document.createElement("small");
        category.textContent = product.category;

        const button = document.createElement("button");
        button.className = "add-btn";
        button.textContent = "Add to Cart";
        button.addEventListener("click", () => addToCart(product.id));

        card.append(image, name, category, price, button);
        productList.appendChild(card);
    });
}

// Add product to cart
function addToCart(id) {
    cart[id] = (cart[id] || 0) + 1;
    saveCart();
}

// Change quantity
function changeQuantity(id, delta) {
    cart[id] = (cart[id] || 0) + delta;

    if (cart[id] <= 0) {
        delete cart[id];
    }

    saveCart();
}

// Remove product
function removeItem(id) {
    delete cart[id];
    saveCart();
}

// Calculate totals
function calculateTotals() {
    const subtotal = Object.keys(cart).reduce((sum, id) => {
        const product = products.find(p => p.id === Number(id));

        if (!product) return sum;

        return sum + product.price * cart[id];
    }, 0);

    const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;

    return {
        subtotal,
        delivery,
        total: subtotal + delivery
    };
}

// Save cart
function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
    displayCart();
}

// Display cart
function displayCart() {
    cartItems.replaceChildren();

    let count = 0;

    Object.keys(cart).forEach(id => {
        const product = products.find(p => p.id === Number(id));

        if (product && Number.isInteger(cart[id]) && cart[id] > 0) {
            count += cart[id];
        } else {
            delete cart[id];
        }
    });

    cartCount.textContent = count;

    if (count === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-cart";
        empty.textContent = "Your cart is empty. Start shopping!";
        cartItems.appendChild(empty);
    } else {
        Object.keys(cart).forEach(id => {
            const product = products.find(p => p.id === Number(id));

            if (!product) return;

            const item = document.createElement("div");
            item.className = "cart-item";

            const info = document.createElement("div");

            const name = document.createElement("h3");
            name.textContent = product.name;

            const price = document.createElement("p");
            price.textContent = formatMoney(product.price * cart[id]);

            info.append(name, price);

            const controls = document.createElement("div");
            controls.className = "quantity-controls";

            const minus = document.createElement("button");
            minus.textContent = "-";
            minus.addEventListener("click", () => changeQuantity(product.id, -1));

            const quantity = document.createElement("span");
            quantity.textContent = cart[id];

            const plus = document.createElement("button");
            plus.textContent = "+";
            plus.addEventListener("click", () => changeQuantity(product.id, 1));

            controls.append(minus, quantity, plus);

            const remove = document.createElement("button");
            remove.className = "remove-btn";
            remove.textContent = "Remove";
            remove.addEventListener("click", () => removeItem(product.id));

            item.append(info, controls, remove);
            cartItems.appendChild(item);
        });
    }

    const totals = calculateTotals();

    subtotalElement.textContent = formatMoney(totals.subtotal);
    deliveryElement.textContent = formatMoney(totals.delivery);
    totalElement.textContent = formatMoney(totals.total);

    checkoutBtn.disabled = count === 0;
}

// Checkout preview
checkoutBtn.addEventListener("click", function() {
    const totals = calculateTotals();

    orderDetails.replaceChildren();

    Object.keys(cart).forEach(id => {
        const product = products.find(p => p.id === Number(id));

        if (!product) return;

        const line = document.createElement("p");
        line.textContent =
            product.name + " x " + cart[id] +
            " = " + formatMoney(product.price * cart[id]);

        orderDetails.appendChild(line);
    });

    const subtotal = document.createElement("p");
    subtotal.textContent = "Subtotal: " + formatMoney(totals.subtotal);

    const delivery = document.createElement("p");
    delivery.textContent = "Delivery: " + formatMoney(totals.delivery);

    const total = document.createElement("h3");
    total.textContent = "Grand Total: " + formatMoney(totals.total);

    orderDetails.append(subtotal, delivery, total);

    checkoutDialog.showModal();
});

// Close checkout
document.getElementById("closeDialog").addEventListener("click", function() {
    checkoutDialog.close();
});

// Start the website
displayProducts();
displayCart();
