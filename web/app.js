/**
 * Storify - نظام إدارة المتجر الذكي الاحترافي
 * ملف المنطق البرمجي المحدث (Application Logic)
 */

// ========== بيانات الإعدادات الافتراضية ==========
const STORE_INFO = {
    name: "SEMI STORE",
    country: "مصر",
    year: 2026
};

const PROMO_CODES = {
    "SAVE10": 10,
    "VIP20": 20
};

// الأقسام الافتراضية للمتجر مع ألوان الهوية البصرية والرموز التعبيرية
const DEFAULT_CATEGORIES = [
    { id: "Electronics", nameAr: "الأجهزة الذكية والإلكترونيات", desc: "أحدث الشاشات والسماعات اللاسلكية ذات التقنيات المتقدمة", icon: "💻", color: "#06b6d4" },
    { id: "Clothes", nameAr: "الملابس والموضة العصرية", desc: "ملابس قطنية وأحذية رياضية خفيفة بتصميم مريح وأنيق", icon: "👕", color: "#f43f5e" },
    { id: "Books", nameAr: "الكتب وتطوير الذات", desc: "مكتبة المعرفة لعلوم التكنولوجيا والذكاء الاصطناعي والثقافة", icon: "📚", color: "#fbbf24" },
    { id: "Food", nameAr: "الأغذية العضوية والطازجة", desc: "منتجات طبيعية غنية بالفوائد والمذاق الرائع المختارة بعناية", icon: "🍯", color: "#10b981" }
];

// المنتجات الافتراضية مع مسارات الصور والمواصفات المخصصة لكل قسم
const DEFAULT_PRODUCTS = {
    "P101": { 
        name: "شاشة ألعاب 4K OLED", 
        price: 899.99, 
        quantity: 15, 
        category: "Electronics",
        image: "images/gaming_monitor.jpg",
        specs: ["🖥️ شاشة OLED مقاس 32 بوصة", "⚡ معدل تحديث 240Hz استجابة 0.03ms"]
    },
    "P102": { 
        name: "سماعة لاسلكية عازلة للضوضاء", 
        price: 199.99, 
        quantity: 25, 
        category: "Electronics",
        image: "images/headphones.jpg",
        specs: ["🎧 تقنية عزل الضوضاء النشط ANC", "🔋 عمر بطارية يصل إلى 40 ساعة متواصلة"]
    },
    "P103": { 
        name: "كتاب أساسيات الذكاء الاصطناعي", 
        price: 49.99, 
        quantity: 8, 
        category: "Books",
        image: "images/ai_book.jpg",
        author: "د. شريف عبد القادر",
        rating: 5
    },
    "P104": { 
        name: "قميص صيفي قطني مريح", 
        price: 29.99, 
        quantity: 5, 
        category: "Clothes",
        image: "images/summer_shirt.jpg",
        sizes: ["S", "M", "L", "XL"],
        colors: ["#3b82f6", "#e2e8f0", "#1e293b"]
    },
    "P105": { 
        name: "قهوة كولومبية فاخرة 1 كجم", 
        price: 34.99, 
        quantity: 40, 
        category: "Food",
        image: "images/colombian_coffee.jpg",
        weight: "1 كجم (عضوي 100%)"
    },
    "P106": { 
        name: "حذاء رياضي خفيف للجري", 
        price: 85.00, 
        quantity: 0, 
        category: "Clothes",
        image: "images/running_shoes.jpg",
        sizes: ["40", "41", "42", "43"],
        colors: ["#ff4500", "#1e90ff"]
    }
};

// ========== حالة التطبيق (App State) ==========
let products = {};
let categories = [];
let cart = {};
let appliedPromo = { code: null, percent: 0 };
let salesHistory = [];

// فرز وإعدادات البحث للمدير
let adminSortBy = "name";
let adminSortReverse = false;

// القسم الحالي المختار في واجهة العميل (all للكل، أو اسم فئة محددة)
let activeCustomerCategory = "all";

// دالة تحويل اللون الـ Hex إلى RGBA البرمجية لدعم تأثيرات التوهج والخلفيات ديناميكياً
function hexToRgbA(hex, alpha = 1) {
    let c;
    if(/^#([A-Fa-f0-9]{3}){1,2}$/.test(hex)){
        c= hex.substring(1).split('');
        if(c.length== 3){
            c= [c[0], c[0], c[1], c[1], c[2], c[2]];
        }
        c= '0x' + c.join('');
        return 'rgba('+[(c>>16)&255, (c>>8)&255, c&255].join(',')+','+alpha+')';
    }
    return `rgba(255,255,255,${alpha})`;
}

// دالة حقن كود CSS ديناميكي بالمتصفح لدعم تأثيرات الفلاتر والهوفير للأقسام الجديدة والمضافة
function injectDynamicCategoryStyles() {
    let dynamicStyles = "";
    categories.forEach(cat => {
        dynamicStyles += `
            /* تخصيص القسم ${cat.nameAr} ديناميكياً */
            .section-custom-style-${cat.id} {
                background: linear-gradient(145deg, ${hexToRgbA(cat.color, 0.05)} 0%, rgba(12, 13, 20, 0.96) 100%) !important;
                border: 2px solid ${cat.color} !important;
                box-shadow: 0 12px 30px ${hexToRgbA(cat.color, 0.15)} !important;
            }
            .section-custom-style-${cat.id} .product-card {
                background: #0d0f17 !important;
                border: 1px solid ${hexToRgbA(cat.color, 0.25)} !important;
                transition: var(--transition);
            }
            .section-custom-style-${cat.id} .product-card:hover {
                border-color: ${cat.color} !important;
                box-shadow: 0 8px 25px ${hexToRgbA(cat.color, 0.2)} !important;
                transform: translateY(-6px);
            }
            .section-custom-style-${cat.id} .section-header-custom .header-icon {
                background: ${hexToRgbA(cat.color, 0.12)} !important;
                color: ${cat.color} !important;
                box-shadow: 0 0 15px ${hexToRgbA(cat.color, 0.4)} !important;
            }
            .section-custom-style-${cat.id} .section-header-custom h3 {
                color: ${cat.color} !important;
                text-shadow: 0 0 10px ${hexToRgbA(cat.color, 0.3)} !important;
            }
        `;
    });

    let styleEl = document.getElementById("dynamic-category-styles");
    if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = "dynamic-category-styles";
        document.head.appendChild(styleEl);
    }
    styleEl.innerHTML = dynamicStyles;
}

// ========== دوال التخزين المحلي (LocalStorage Helpers) ==========
function loadState() {
    // تحميل الأقسام
    const savedCategories = localStorage.getItem("semistore_categories");
    if (savedCategories) {
        categories = JSON.parse(savedCategories);
    } else {
        categories = JSON.parse(JSON.stringify(DEFAULT_CATEGORIES));
        saveCategories();
    }

    injectDynamicCategoryStyles();

    // تحميل المنتجات
    const savedProducts = localStorage.getItem("semistore_products");
    if (savedProducts) {
        products = JSON.parse(savedProducts);
        // التحقق من وجود خاصية الصورة لتجنب تحميل كاش قديم
        if (!products.P101 || !products.P101.image) {
            products = JSON.parse(JSON.stringify(DEFAULT_PRODUCTS));
            saveProducts();
        }
    } else {
        products = JSON.parse(JSON.stringify(DEFAULT_PRODUCTS));
        saveProducts();
    }

    // تحميل المبيعات
    const savedSales = localStorage.getItem("semistore_sales");
    if (savedSales) {
        salesHistory = JSON.parse(savedSales);
    } else {
        salesHistory = [];
        saveSales();
    }

    // تهيئة السلة
    cart = {};
    appliedPromo = { code: null, percent: 0 };

    renderCategoryDropdown();
    renderCategoryTabs();
}

function saveProducts() {
    localStorage.setItem("semistore_products", JSON.stringify(products));
}

function saveSales() {
    localStorage.setItem("semistore_sales", JSON.stringify(salesHistory));
}

function saveCategories() {
    localStorage.setItem("semistore_categories", JSON.stringify(categories));
}

// ========== نظام التنبيهات الفورية (Toast Notifications) ==========
function showToast(message, type = "success") {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    
    let icon = "";
    if (type === "success") {
        icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
    } else if (type === "warning") {
        icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;
    } else if (type === "danger") {
        icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`;
    }

    toast.innerHTML = `
        ${icon}
        <span>${message}</span>
        <button class="toast-close">&times;</button>
    `;

    container.appendChild(toast);

    toast.querySelector(".toast-close").addEventListener("click", () => {
        toast.remove();
    });

    setTimeout(() => {
        if (toast.parentElement) {
            toast.style.animation = "slideInLeft 0.3s reverse forwards";
            setTimeout(() => toast.remove(), 300);
        }
    }, 4000);
}

// ========== إدارة النوافذ المنبثقة (Modals) ==========
function openModal(modalId) {
    document.getElementById(modalId).classList.add("active");
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove("active");
}

// تهيئة أزرار الإغلاق لجميع النوافذ
document.querySelectorAll(".btn-close-modal").forEach(btn => {
    btn.addEventListener("click", (e) => {
        const modal = e.target.closest(".modal-overlay");
        if (modal) modal.classList.remove("active");
    });
});

document.querySelectorAll(".modal-overlay").forEach(overlay => {
    overlay.addEventListener("click", (e) => {
        if (e.target === overlay) {
            overlay.classList.remove("active");
        }
    });
});


// ========== منطق واجهة العميل (Customer View Logic) ==========

function getStockStatus(qty) {
    if (qty === 0) {
        return { text: "نفذت الكمية", class: "out-stock" };
    } else if (qty < 10) {
        return { text: "كمية منخفضة", class: "low-stock" };
    } else {
        return { text: "متوفر", class: "in-stock" };
    }
}

// الحصول على صورة افتراضية حسب القسم
function getDefaultImageForCategory(cat) {
    if (cat === "Electronics") return "images/gaming_monitor.jpg";
    if (cat === "Clothes") return "images/summer_shirt.jpg";
    if (cat === "Books") return "images/ai_book.jpg";
    if (cat === "Food") return "images/colombian_coffee.jpg";
    return "images/gaming_monitor.jpg";
}

// تعبئة تبويبات الفلاتر ديناميكياً
function renderCategoryTabs() {
    const tabsContainer = document.getElementById("customer-category-tabs");
    tabsContainer.innerHTML = `<button class="tab-btn ${activeCustomerCategory === 'all' ? 'active' : ''}" data-category="all">عرض كل الأقسام</button>`;
    
    categories.forEach(cat => {
        const btn = document.createElement("button");
        btn.className = `tab-btn ${activeCustomerCategory === cat.id ? 'active' : ''}`;
        btn.dataset.category = cat.id;
        btn.textContent = `${cat.icon} ${cat.nameAr}`;
        tabsContainer.appendChild(btn);
    });
}

// تعبئة خيارات اختيار القسم في إضافة منتج ديناميكياً
function renderCategoryDropdown() {
    const select = document.getElementById("prod-category");
    select.innerHTML = "";
    categories.forEach(cat => {
        const option = document.createElement("option");
        option.value = cat.id;
        option.textContent = `${cat.id} (${cat.nameAr})`;
        select.appendChild(option);
    });
}

// عرض بطاقات المنتجات الموزعة على الأقسام المخصصة ديناميكياً بالكامل
function renderCustomerProducts() {
    const container = document.getElementById("products-container");
    container.innerHTML = "";

    const searchQuery = document.getElementById("customer-search-input").value.toLowerCase().trim();

    categories.forEach(cat => {
        // الفلترة إذا كان هناك تصنيف مفعل
        if (activeCustomerCategory !== "all" && cat.id !== activeCustomerCategory) {
            return;
        }

        // جلب منتجات هذا القسم وفلترتها بالبحث
        const catProducts = Object.entries(products).filter(([pid, data]) => {
            if (data.category !== cat.id) return false;
            if (searchQuery) {
                return data.name.toLowerCase().includes(searchQuery) ||
                       pid.toLowerCase().includes(searchQuery);
            }
            return true;
        });

        // إذا كان هناك بحث ولا توجد نتائج في هذا القسم، نتخطى عرضه
        if (searchQuery && catProducts.length === 0) {
            return;
        }

        // بناء القسم التابع للفئة
        const section = document.createElement("section");
        section.id = `section-${cat.id}`;
        section.className = `store-section section-custom-style-${cat.id}`;
        
        section.innerHTML = `
            <div class="section-header-custom">
                <div class="header-icon">${cat.icon}</div>
                <div class="header-text-group">
                    <h3>${cat.nameAr}</h3>
                    <p>${cat.desc}</p>
                </div>
            </div>
            <div class="products-grid" id="grid-${cat.id}"></div>
        `;

        container.appendChild(section);
        const grid = document.getElementById(`grid-${cat.id}`);

        if (catProducts.length === 0) {
            grid.innerHTML = `<p style="grid-column: 1/-1; color: var(--text-muted); text-align: center; padding: 20px;">لا توجد منتجات متوفرة في هذا القسم حالياً.</p>`;
            return;
        }

        catProducts.forEach(([pid, data]) => {
            const stock = getStockStatus(data.quantity);
            const imgPath = data.image || getDefaultImageForCategory(data.category);

            let specsHtml = "";
            if (data.category === "Electronics") {
                const specsList = data.specs || ["🖥️ شاشة OLED مقاس 32 بوصة", "⚡ معدل تحديث 240Hz استجابة 0.03ms"];
                specsHtml = `<div class="card-specs-electronics"><span>${specsList[0]}</span><span>${specsList[1]}</span></div>`;
            } else if (data.category === "Clothes") {
                const sizes = data.sizes || ["S", "M", "L", "XL"];
                const colors = data.colors || ["#3b82f6", "#e2e8f0", "#1e293b"];
                let sizeBadges = sizes.map(s => `<span class="size-badge">${s}</span>`).join('');
                let colorDots = colors.map(c => `<span class="color-dot" style="background-color: ${c}"></span>`).join('');
                specsHtml = `<div class="card-specs-clothes"><div class="size-picker">${sizeBadges}</div><div class="color-dots">${colorDots}</div></div>`;
            } else if (data.category === "Books") {
                const author = data.author || "مؤلف متميز";
                const rating = data.rating || 5;
                let stars = "★".repeat(rating) + "☆".repeat(5 - rating);
                specsHtml = `<div class="card-specs-books"><span class="author-text">تأليف: ${author}</span><div class="rating-stars">${stars}</div></div>`;
            } else if (data.category === "Food") {
                const weight = data.weight || "1 كجم (عضوي 100%)";
                specsHtml = `<div class="card-specs-food"><span class="weight-badge">الوزن: ${weight}</span></div>`;
            } else {
                specsHtml = `<div class="card-specs-food"><span class="weight-badge">مواصفات ممتازة • جودة عالية</span></div>`;
            }

            const card = document.createElement("div");
            card.className = "product-card";
            card.innerHTML = `
                <div class="card-image-wrapper">
                    <img src="${imgPath}" alt="${data.name}" onerror="this.src='${getDefaultImageForCategory(data.category)}'">
                    <div class="card-image-overlay">
                        <span class="stock-badge ${stock.class}">${stock.text}</span>
                    </div>
                </div>
                <div class="card-body">
                    <span class="card-category">${cat.nameAr}</span>
                    <h4 class="card-title">${data.name}</h4>
                    ${specsHtml}
                    <div class="card-footer">
                        <span class="card-price">$${data.price.toFixed(2)}</span>
                        <button class="btn-add-cart" data-pid="${pid}" ${data.quantity === 0 ? 'disabled' : ''} title="أضف إلى السلة">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                        </button>
                    </div>
                </div>
            `;
            grid.appendChild(card);
        });
    });

    document.querySelectorAll(".btn-add-cart").forEach(btn => {
        btn.addEventListener("click", () => {
            const pid = btn.dataset.pid;
            addToCart(pid);
        });
    });
}

// إضافة منتج إلى السلة
function addToCart(pid) {
    const product = products[pid];
    if (!product) return;

    if (product.quantity <= 0) {
        showToast("عذراً، هذا المنتج غير متوفر حالياً!", "danger");
        return;
    }

    const cartQty = cart[pid] ? cart[pid].quantity : 0;
    if (cartQty >= product.quantity) {
        showToast(`لا توجد كميات إضافية متوفرة! (الحد الأقصى ${product.quantity})`, "warning");
        return;
    }

    if (cart[pid]) {
        cart[pid].quantity += 1;
    } else {
        cart[pid] = {
            name: product.name,
            quantity: 1,
            unitPrice: product.price
        };
    }

    showToast(`تمت إضافة "${product.name}" إلى السلة.`);
    
    const navBadge = document.getElementById("nav-cart-count");
    if (navBadge) {
        navBadge.classList.remove("badge-bump");
        void navBadge.offsetWidth;
        navBadge.classList.add("badge-bump");
    }

    renderCart();
    renderCustomerProducts();
}

// عرض عناصر السلة وحساب التكاليف
function renderCart() {
    const container = document.getElementById("cart-items");
    container.innerHTML = '';

    const itemEntries = Object.entries(cart);
    const totalItemsCount = itemEntries.reduce((sum, [, item]) => sum + item.quantity, 0);
    
    document.getElementById("nav-cart-count").textContent = totalItemsCount;

    if (itemEntries.length === 0) {
        container.innerHTML = `
            <div class="empty-cart-message">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                <p>السلة فارغة حالياً</p>
            </div>
        `;
        document.getElementById("btn-checkout").disabled = true;
        document.getElementById("btn-clear-cart").disabled = true;
        
        document.getElementById("cart-subtotal").textContent = "$0.00";
        document.getElementById("cart-discount-row").classList.add("hidden");
        document.getElementById("cart-total").textContent = "$0.00";
        return;
    }

    document.getElementById("btn-checkout").disabled = false;
    document.getElementById("btn-clear-cart").disabled = false;

    let subtotal = 0;
    itemEntries.forEach(([pid, item]) => {
        const total = item.quantity * item.unitPrice;
        subtotal += total;

        const div = document.createElement("div");
        div.className = "cart-item";
        div.innerHTML = `
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <p>الكمية: ${item.quantity} × $${item.unitPrice.toFixed(2)}</p>
            </div>
            <span class="cart-item-price">$${total.toFixed(2)}</span>
            <button class="btn-remove-item" data-pid="${pid}" title="إزالة من السلة">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
        `;
        container.appendChild(div);
    });

    container.querySelectorAll(".btn-remove-item").forEach(btn => {
        btn.addEventListener("click", () => {
            const pid = btn.dataset.pid;
            removeFromCart(pid);
        });
    });

    let discount = 0;
    if (appliedPromo.code) {
        discount = subtotal * (appliedPromo.percent / 100);
        document.getElementById("applied-promo-tag").classList.remove("hidden");
        document.getElementById("promo-code-name").textContent = appliedPromo.code;
        document.getElementById("promo-code-value").textContent = appliedPromo.percent;
        
        document.getElementById("cart-discount-row").classList.remove("hidden");
        document.getElementById("cart-discount").textContent = `-$${discount.toFixed(2)}`;
    } else {
        document.getElementById("applied-promo-tag").classList.add("hidden");
        document.getElementById("cart-discount-row").classList.add("hidden");
    }

    const finalTotal = subtotal - discount;
    document.getElementById("cart-subtotal").textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById("cart-total").textContent = `$${finalTotal.toFixed(2)}`;
}

// إزالة عنصر من السلة
function removeFromCart(pid) {
    if (cart[pid]) {
        showToast(`تمت إزالة "${cart[pid].name}" من السلة.`);
        delete cart[pid];
        renderCart();
        renderCustomerProducts();
    }
}

// إفراغ السلة
function clearCart() {
    cart = {};
    appliedPromo = { code: null, percent: 0 };
    showToast("تم تفريغ سلة التسوق بالكامل.", "warning");
    renderCart();
    renderCustomerProducts();
}

// تطبيق كود الخصم
function applyPromoCode() {
    const input = document.getElementById("promo-input");
    const code = input.value.trim().toUpperCase();

    if (!code) {
        showToast("يرجى كتابة كود الخصم أولاً!", "warning");
        return;
    }

    if (Object.keys(cart).length === 0) {
        showToast("السلة فارغة! أضف منتجات لتطبيق الكود.", "warning");
        return;
    }

    if (code in PROMO_CODES) {
        appliedPromo = {
            code: code,
            percent: PROMO_CODES[code]
        };
        showToast(`تم تطبيق الخصم بنجاح! خصم ${PROMO_CODES[code]}%`, "success");
        input.value = "";
        renderCart();
    } else {
        appliedPromo = { code: null, percent: 0 };
        showToast("كود الخصم غير صالح!", "danger");
        renderCart();
    }
}

// إزالة كود الخصم
function removePromoCode() {
    appliedPromo = { code: null, percent: 0 };
    showToast("تم إزالة كود الخصم.");
    renderCart();
}

// إتمام عملية الشراء وحفظ الفاتورة
function checkout() {
    const customerName = document.getElementById("customer-name-input").value.trim();
    const customerPhone = document.getElementById("customer-phone-input").value.trim();
    const customerAddress = document.getElementById("customer-address-input").value.trim();

    if (!customerName || !customerPhone || !customerAddress) {
        showToast("يرجى ملء كافة حقول التوصيل المطلوبة للمتابعة!", "warning");
        return;
    }

    // التحقق من رقم الهاتف ليتكون من أرقام فقط وبطول مقبول
    const phoneDigits = customerPhone.replace(/\D/g, "");
    if (phoneDigits !== customerPhone || customerPhone.length < 7) {
        showToast("يرجى إدخل رقم هاتف صحيح يحتوي على أرقام فقط (لا يقل عن 7 أرقام)!", "warning");
        return;
    }

    // تحديث مخزون المنتجات
    for (const [pid, cartItem] of Object.entries(cart)) {
        if (products[pid]) {
            products[pid].quantity -= cartItem.quantity;
            if (products[pid].quantity < 0) products[pid].quantity = 0;
        }
    }

    let subtotal = 0;
    const itemsList = [];
    Object.values(cart).forEach(item => {
        const itemTotal = item.quantity * item.unitPrice;
        subtotal += itemTotal;
        itemsList.push({
            name: item.name,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            total: itemTotal
        });
    });

    const discountAmount = appliedPromo.code ? subtotal * (appliedPromo.percent / 100) : 0;
    const finalTotal = subtotal - discountAmount;

    // تسجيل الفاتورة في السجل مع رقم الهاتف والعنوان
    const invoice = {
        id: "INV-" + Date.now().toString().slice(-6),
        customer: customerName,
        phone: customerPhone,
        address: customerAddress,
        date: new Date().toLocaleString("ar-EG"),
        items: itemsList,
        subtotal: subtotal,
        discount: discountAmount,
        finalTotal: finalTotal,
        promoCode: appliedPromo.code
    };

    salesHistory.push(invoice);
    saveProducts();
    saveSales();

    // عرض الفاتورة
    displayReceipt(invoice);

    // تصفير سلة الشراء ومسح الحقول
    cart = {};
    appliedPromo = { code: null, percent: 0 };
    document.getElementById("customer-name-input").value = "";
    document.getElementById("customer-phone-input").value = "";
    document.getElementById("customer-address-input").value = "";

    closeModal("modal-checkout-name");
    closeModal("cart-overlay");
    renderCart();
    renderCustomerProducts();
    renderAdminStats();
    renderAdminTable();
    renderAdminSalesTable(); // تحديث جدول المبيعات في لوحة المدير
    showToast("تمت عملية الشراء وحفظ الفاتورة بنجاح!", "success");
}

// عرض فاتورة الطباعة الرقمية (معاينة الفاتورة)
function displayReceipt(invoice) {
    document.getElementById("invoice-customer-name").textContent = invoice.customer;
    document.getElementById("invoice-customer-phone").textContent = invoice.phone || "غير مسجل";
    document.getElementById("invoice-customer-address").textContent = invoice.address || "غير مسجل";
    document.getElementById("invoice-date").textContent = invoice.date;
    document.getElementById("invoice-year").textContent = STORE_INFO.year;

    const tbody = document.getElementById("invoice-table-body");
    tbody.innerHTML = '';

    invoice.items.forEach(item => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${item.name}</td>
            <td>${item.quantity}</td>
            <td>$${item.unitPrice.toFixed(2)}</td>
            <td>$${item.total.toFixed(2)}</td>
        `;
        tbody.appendChild(tr);
    });

    document.getElementById("invoice-subtotal").textContent = `$${invoice.subtotal.toFixed(2)}`;
    
    if (invoice.discount > 0) {
        document.getElementById("invoice-discount-row").classList.remove("hidden");
        document.getElementById("invoice-discount").textContent = `-$${invoice.discount.toFixed(2)}`;
    } else {
        document.getElementById("invoice-discount-row").classList.add("hidden");
    }

    document.getElementById("invoice-total").textContent = `$${invoice.finalTotal.toFixed(2)}`;

    openModal("modal-invoice");
}


// ========== منطق لوحة تحكم المدير (Manager/Admin View Logic) ==========

function renderAdminStats() {
    const totalSales = salesHistory.reduce((sum, inv) => sum + inv.finalTotal, 0);
    const totalTransactions = salesHistory.length;
    const totalInventoryValue = Object.values(products).reduce((sum, p) => sum + (p.price * p.quantity), 0);
    const totalProductsCount = Object.keys(products).length;
    
    const totalCategoriesCount = categories.length;

    const productQtyMap = {};
    salesHistory.forEach(inv => {
        inv.items.forEach(item => {
            productQtyMap[item.name] = (productQtyMap[item.name] || 0) + item.quantity;
        });
    });

    let mostSoldName = "لا يوجد مبيعات بعد";
    let maxQty = 0;
    Object.entries(productQtyMap).forEach(([name, qty]) => {
        if (qty > maxQty) {
            maxQty = qty;
            mostSoldName = `${name} (${qty} قطعة)`;
        }
    });

    document.getElementById("stat-total-sales").textContent = `$${totalSales.toFixed(2)}`;
    document.getElementById("stat-total-transactions").textContent = totalTransactions;
    document.getElementById("stat-inventory-value").textContent = `$${totalInventoryValue.toFixed(2)}`;
    document.getElementById("stat-total-products").textContent = totalProductsCount;
    document.getElementById("stat-total-categories").textContent = totalCategoriesCount;
    document.getElementById("stat-most-sold").textContent = mostSoldName;
}

// عرض جدول إدارة المخزن
function renderAdminTable() {
    const tbody = document.getElementById("inventory-table-body");
    tbody.innerHTML = '';

    const searchQuery = document.getElementById("admin-search-input").value.toLowerCase().trim();
    let items = Object.entries(products);

    if (searchQuery) {
        items = items.filter(([pid, data]) => {
            return data.name.toLowerCase().includes(searchQuery) ||
                   data.category.toLowerCase().includes(searchQuery) ||
                   pid.toLowerCase().includes(searchQuery);
        });
    }

    items.sort((a, b) => {
        let valA = a[1][adminSortBy];
        let valB = b[1][adminSortBy];

        if (typeof valA === "string") {
            valA = valA.toLowerCase();
            valB = valB.toLowerCase();
        }

        if (valA < valB) return adminSortReverse ? 1 : -1;
        if (valA > valB) return adminSortReverse ? -1 : 1;
        return 0;
    });

    if (items.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 30px;">لا توجد منتجات مطابقة.</td></tr>`;
        return;
    }

    items.forEach(([pid, data]) => {
        const stock = getStockStatus(data.quantity);
        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td class="product-id">${pid}</td>
            <td class="product-name">${data.name}</td>
            <td><span class="product-category">${data.category}</span></td>
            <td>$${data.price.toFixed(2)}</td>
            <td><span class="stock-badge ${stock.class}">${stock.text} (${data.quantity})</span></td>
            <td class="actions-cell">
                <button class="btn-secondary btn-edit-prod" data-pid="${pid}">تعديل</button>
                <button class="btn-secondary btn-restock-prod" data-pid="${pid}">تعديل الكمية</button>
                <button class="btn-danger btn-delete-prod" data-pid="${pid}">حذف</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    tbody.querySelectorAll(".btn-edit-prod").forEach(btn => {
        btn.addEventListener("click", () => openEditProductModal(btn.dataset.pid));
    });
    tbody.querySelectorAll(".btn-restock-prod").forEach(btn => {
        btn.addEventListener("click", () => openRestockModal(btn.dataset.pid));
    });
    tbody.querySelectorAll(".btn-delete-prod").forEach(btn => {
        btn.addEventListener("click", () => deleteProduct(btn.dataset.pid));
    });
}

// عرض جدول سجل العمليات والمبيعات
function renderAdminSalesTable() {
    const tbody = document.getElementById("sales-table-body");
    tbody.innerHTML = '';

    if (salesHistory.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--text-muted); padding: 30px;">لا توجد فواتير مبيعات مسجلة حتى الآن.</td></tr>`;
        return;
    }

    // عرض المبيعات من الأحدث للأقدم
    const reversedSales = [...salesHistory].reverse();

    reversedSales.forEach(inv => {
        const tr = document.createElement("tr");
        
        // تجهيز قائمة المنتجات المباعة كـ نص
        const itemsText = inv.items.map(item => `${item.name} (x${item.quantity})`).join('<br>');

        tr.innerHTML = `
            <td class="product-id" style="font-size: 11px;">${inv.id}</td>
            <td class="product-name">${inv.customer}</td>
            <td>${inv.phone || "غير مسجل"}</td>
            <td style="font-size: 12px; color: var(--text-secondary); max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${inv.address}">${inv.address || "غير مسجل"}</td>
            <td style="font-size: 12px; color: var(--text-secondary);">${itemsText}</td>
            <td class="card-price" style="font-size: 14px;">$${inv.finalTotal.toFixed(2)}</td>
            <td style="font-size: 11px; color: var(--text-muted);">${inv.date}</td>
            <td>
                <button class="btn-secondary btn-view-invoice-receipt" data-invid="${inv.id}" style="padding: 6px 12px; font-size: 12px;">معاينة الفاتورة</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    // ربط زر المعاينة لفتح الفاتورة الرقمية المقابلة
    tbody.querySelectorAll(".btn-view-invoice-receipt").forEach(btn => {
        btn.addEventListener("click", () => {
            const invId = btn.dataset.invid;
            const targetInvoice = salesHistory.find(s => s.id === invId);
            if (targetInvoice) {
                displayReceipt(targetInvoice);
            }
        });
    });
}

// حذف منتج
function deleteProduct(pid) {
    if (confirm(`هل أنت متأكد من رغبتك في حذف المنتج: "${products[pid].name}"؟`)) {
        showToast(`تم حذف المنتج "${products[pid].name}" بنجاح.`, "danger");
        delete products[pid];
        saveProducts();
        renderCustomerProducts();
        renderAdminStats();
        renderAdminTable();
    }
}

// تصفير المبيعات
function resetSalesHistory() {
    if (confirm("هل أنت متأكد من تصفير سجل المبيعات بالكامل؟")) {
        salesHistory = [];
        saveSales();
        renderAdminStats();
        renderAdminTable();
        renderAdminSalesTable();
        showToast("تم تصفير سجل المبيعات بالكامل.", "danger");
    }
}

// فتح تزويد المخزن
let activeRestockPid = null;
function openRestockModal(pid) {
    const product = products[pid];
    if (!product) return;

    activeRestockPid = pid;
    document.getElementById("restock-product-name").textContent = product.name;
    document.getElementById("restock-current-qty").textContent = product.quantity;
    document.getElementById("restock-amount").value = 10;

    openModal("modal-restock");
}

function submitRestock() {
    const amount = parseInt(document.getElementById("restock-amount").value);
    const action = document.getElementById("restock-action-select").value;

    if (isNaN(amount) || amount <= 0) {
        showToast("يرجى إدخال كمية صالحة!", "warning");
        return;
    }

    if (activeRestockPid && products[activeRestockPid]) {
        if (action === "add") {
            products[activeRestockPid].quantity += amount;
            showToast(`تم زيادة مخزون "${products[activeRestockPid].name}" بمقدار ${amount} وحدات.`);
        } else if (action === "subtract") {
            if (products[activeRestockPid].quantity < amount) {
                showToast(`الكمية المراد سحبها (${amount}) أكبر من الكمية المتوفرة في المخزن (${products[activeRestockPid].quantity})!`, "danger");
                return;
            }
            products[activeRestockPid].quantity -= amount;
            showToast(`تم تقليل مخزون "${products[activeRestockPid].name}" بمقدار ${amount} وحدات.`, "warning");
        }

        saveProducts();
        closeModal("modal-restock");
        renderCustomerProducts();
        renderAdminStats();
        renderAdminTable();
    }
}

// الإضافة والتعديل
let editingProductId = null;

function openAddProductModal() {
    editingProductId = null;
    document.getElementById("product-modal-title").textContent = "إضافة منتج جديد";
    document.getElementById("prod-id").disabled = false;
    document.getElementById("product-form").reset();
    openModal("modal-product");
}

function openEditProductModal(pid) {
    const product = products[pid];
    if (!product) return;

    editingProductId = pid;
    document.getElementById("product-modal-title").textContent = `تعديل منتج: ${product.name}`;
    
    const idField = document.getElementById("prod-id");
    idField.value = pid;
    idField.disabled = true;

    document.getElementById("prod-name").value = product.name;
    document.getElementById("prod-category").value = product.category;
    document.getElementById("prod-price").value = product.price;
    document.getElementById("prod-quantity").value = product.quantity;
    document.getElementById("prod-image").value = product.image || "";

    openModal("modal-product");
}

function handleProductFormSubmit(e) {
    e.preventDefault();

    const pid = document.getElementById("prod-id").value.trim();
    const name = document.getElementById("prod-name").value.trim();
    const category = document.getElementById("prod-category").value;
    const price = parseFloat(document.getElementById("prod-price").value);
    const quantity = parseInt(document.getElementById("prod-quantity").value);
    const image = document.getElementById("prod-image").value.trim();

    if (!pid || !name || !category || isNaN(price) || price <= 0 || isNaN(quantity) || quantity < 0) {
        showToast("يرجى إدخال قيم صالحة للمنتج!", "warning");
        return;
    }

    const finalImage = image || getDefaultImageForCategory(category);

    if (editingProductId === null) {
        if (pid in products) {
            showToast("معرّف المنتج موجود مسبقاً!", "danger");
            return;
        }

        const newProduct = { 
            name, 
            price, 
            quantity, 
            category, 
            image: finalImage 
        };

        if (category === "Electronics") {
            newProduct.specs = ["🖥️ شاشة OLED مقاس 32 بوصة", "⚡ معدل تحديث 240Hz استجابة 0.03ms"];
        } else if (category === "Clothes") {
            newProduct.sizes = ["M", "L", "XL"];
            newProduct.colors = ["#1e293b"];
        } else if (category === "Books") {
            newProduct.author = "كاتب غير معروف";
            newProduct.rating = 5;
        } else if (category === "Food") {
            newProduct.weight = "متوسط";
        }

        products[pid] = newProduct;
        showToast(`تمت إضافة منتج "${name}" بنجاح!`);
    } else {
        if (products[editingProductId]) {
            products[editingProductId].name = name;
            products[editingProductId].category = category;
            products[editingProductId].price = price;
            products[editingProductId].quantity = quantity;
            products[editingProductId].image = finalImage;
            showToast(`تم تحديث منتج "${name}" بنجاح!`);
        }
    }

    saveProducts();
    renderCustomerProducts();
    renderAdminStats();
    renderAdminTable();
    renderAdminSalesTable();
    closeModal("modal-product");
}

// معالجة إضافة قسم جديد ديناميكياً (مضاف حديثاً)
function handleCategoryFormSubmit(e) {
    e.preventDefault();
    const id = document.getElementById("cat-id").value.trim().replace(/\s+/g, '');
    const nameAr = document.getElementById("cat-name-ar").value.trim();
    const desc = document.getElementById("cat-desc").value.trim();
    const icon = document.getElementById("cat-icon").value.trim();
    const color = document.getElementById("cat-color").value;

    if (!id || !nameAr || !desc || !icon) {
        showToast("يرجى ملء جميع الحقول المطلوبة!", "warning");
        return;
    }

    // التحقق من وجود المعرف
    if (categories.some(c => c.id.toLowerCase() === id.toLowerCase())) {
        showToast("معرّف القسم موجود مسبقاً!", "danger");
        return;
    }

    // إضافة الفئة الجديدة لحالة التطبيق
    categories.push({ id, nameAr, desc, icon, color });
    saveCategories();

    // تحديث الواجهات والستايلات ديناميكياً
    injectDynamicCategoryStyles();
    renderCategoryDropdown();
    renderCategoryTabs();
    renderCustomerProducts();
    renderAdminStats();
    
    // تصفير وإغلاق المودال
    document.getElementById("category-form").reset();
    closeModal("modal-category");
    showToast(`تمت إضافة القسم الجديد "${nameAr}" بنجاح!`, "success");
}


// ========== إدارة تسجيل الدخول والتبديل بين الأدوار ==========
let userRole = "customer";

function switchRole(role) {
    if (role === "admin" && userRole !== "admin") {
        document.getElementById("admin-password-input").value = "";
        document.getElementById("auth-error-msg").classList.add("hidden");
        openModal("modal-auth");
    } else if (role === "customer") {
        userRole = "customer";
        
        document.getElementById("btn-customer-role").classList.add("active");
        document.getElementById("btn-admin-role").classList.remove("active");
        
        document.getElementById("customer-view").classList.add("active");
        document.getElementById("admin-view").classList.remove("active");
        
        document.getElementById("btn-open-cart").classList.remove("hidden");
        
        renderCustomerProducts();
    }
}

function verifyAdminPassword() {
    const password = document.getElementById("admin-password-input").value.trim();
    if (password === "admin") {
        userRole = "admin";
        closeModal("modal-auth");

        document.getElementById("btn-customer-role").classList.remove("active");
        document.getElementById("btn-admin-role").classList.add("active");
        
        document.getElementById("customer-view").classList.remove("active");
        document.getElementById("admin-view").classList.add("active");

        document.getElementById("btn-open-cart").classList.add("hidden");

        renderAdminStats();
        renderAdminTable();
        renderAdminSalesTable();

        showToast("مرحباً بك! تم تسجيل دخولك كمدير بنجاح.", "success");
    } else {
        document.getElementById("auth-error-msg").classList.remove("hidden");
        showToast("كلمة المرور غير صحيحة!", "danger");
    }
}


// ========== ربط الأحداث (Event Listeners) ==========
document.addEventListener("DOMContentLoaded", () => {
    loadState();

    renderCustomerProducts();
    renderCart();

    document.getElementById("btn-customer-role").addEventListener("click", () => switchRole("customer"));
    document.getElementById("btn-admin-role").addEventListener("click", () => switchRole("admin"));

    document.getElementById("btn-open-cart").addEventListener("click", () => openModal("cart-overlay"));
    document.getElementById("btn-close-cart").addEventListener("click", () => closeModal("cart-overlay"));

    // استماع لحدث النقر على فلاتر الفئات الديناميكية
    document.getElementById("customer-category-tabs").addEventListener("click", (e) => {
        const tabBtn = e.target.closest(".tab-btn");
        if (tabBtn) {
            document.querySelectorAll("#customer-category-tabs .tab-btn").forEach(btn => btn.classList.remove("active"));
            tabBtn.classList.add("active");
            activeCustomerCategory = tabBtn.dataset.category;
            renderCustomerProducts();
        }
    });

    document.getElementById("customer-search-input").addEventListener("input", renderCustomerProducts);

    document.getElementById("btn-apply-promo").addEventListener("click", applyPromoCode);
    document.getElementById("btn-remove-promo").addEventListener("click", removePromoCode);
    document.getElementById("btn-clear-cart").addEventListener("click", clearCart);
    
    document.getElementById("btn-checkout").addEventListener("click", () => {
        document.getElementById("customer-name-input").value = "";
        document.getElementById("customer-phone-input").value = "";
        document.getElementById("customer-address-input").value = "";
        openModal("modal-checkout-name");
    });

    // منع كتابة أي حروف أو رموز في حقل الهاتف (يقبل أرقام فقط)
    document.getElementById("customer-phone-input").addEventListener("input", (e) => {
        e.target.value = e.target.value.replace(/\D/g, "");
    });

    document.getElementById("btn-submit-checkout").addEventListener("click", checkout);

    document.getElementById("btn-submit-auth").addEventListener("click", verifyAdminPassword);
    document.getElementById("admin-password-input").addEventListener("keypress", (e) => {
        if (e.key === "Enter") verifyAdminPassword();
    });

    document.getElementById("btn-open-add-product").addEventListener("click", openAddProductModal);
    
    // ربط حدث فتح مودال إضافة قسم جديد
    document.getElementById("btn-open-add-category").addEventListener("click", () => openModal("modal-category"));
    document.getElementById("category-form").addEventListener("submit", handleCategoryFormSubmit);

    document.getElementById("btn-reset-sales").addEventListener("click", resetSalesHistory);
    document.getElementById("btn-submit-restock").addEventListener("click", submitRestock);
    document.getElementById("product-form").addEventListener("submit", handleProductFormSubmit);

    document.getElementById("admin-search-input").addEventListener("input", renderAdminTable);
    document.getElementById("admin-sort-by").addEventListener("change", (e) => {
        adminSortBy = e.target.value;
        renderAdminTable();
    });
    
    document.getElementById("btn-toggle-sort-order").addEventListener("click", () => {
        adminSortReverse = !adminSortReverse;
        const svg = document.querySelector("#btn-toggle-sort-order svg");
        svg.style.transform = adminSortReverse ? "rotate(180deg)" : "none";
        renderAdminTable();
    });

    document.getElementById("btn-print-invoice").addEventListener("click", () => {
        window.print();
    });
});
