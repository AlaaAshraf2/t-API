// **تعريف الثوابت في البداية**
const PRODUCTS_API_URL = 'https://api.escuelajs.co/api/v1/products';
const CATEGORIES_API_URL = 'https://api.escuelajs.co/api/v1/categories';
const PRODUCT_LIST_CONTAINER = document.getElementById('product-list');
const CATEGORIES_CONTAINER = document.getElementById('categories-filters');


// 1. الدالة الأساسية لجلب المنتجات (المُحدّثة)
// **هذا هو التعريف الوحيد الذي يجب أن يكون للدالة fetchProducts**
function fetchProducts(url = PRODUCTS_API_URL) {
    // عرض رسالة تحميل...
    PRODUCT_LIST_CONTAINER.innerHTML = '<div class="col-12 text-center p-5"><i class="fas fa-spinner fa-spin fa-2x text-primary"></i> <p class="mt-2">جاري تحميل المنتجات...</p></div>';

    fetch(url) // استخدام الرابط الجديد/المخصص
        .then(response => response.json())
        .then(data => {
            displayProducts(data);
        })
        .catch(error => {
            console.error('حدث خطأ:', error);
            PRODUCT_LIST_CONTAINER.innerHTML = '<p class="col-12 text-center text-danger">تعذر تحميل المنتجات.</p>';
        });
}


// 2. الوظيفة المسؤولة عن بناء وعرض بطاقات المنتجات
function displayProducts(products) {
    const productListDiv = document.getElementById('product-list');
    productListDiv.innerHTML = ''; // تفريغ المحتوى قبل إضافة الجديد

    // التحقق من وجود بيانات
    if (!products || products.length === 0) {
        productListDiv.innerHTML = '<p class="col-12 text-center p-5 text-muted">لا توجد منتجات في هذه الفئة.</p>';
        return;
    }

    products.forEach(product => {
        const imageUrl = product.images && product.images.length > 0 ? product.images[0] : 'https://via.placeholder.com/300';
        
        if (typeof product.price !== 'number') return;

        // **ملاحظة:** إضافة product.id لتمكين الانتقال لصفحة التفاصيل لاحقاً
        const productCard = `
            <div class="col-lg-3 col-md-4 col-sm-6 mb-4">
                <div class="card h-100 shadow-sm product-item" data-product-id="${product.id}">
                    <img src="${imageUrl}" 
                         class="card-img-top" 
                         alt="${product.title}" 
                         style="height: 200px; object-fit: cover;"
                         onerror="this.onerror=null;this.src='https://via.placeholder.com/300';">
                    <div class="card-body">
                        <h5 class="card-title">${product.title}</h5>
                        <p class="card-text text-success fw-bold">${product.price.toLocaleString('en-US')} $</p>
                        <p class="card-text small text-muted">${product.description.substring(0, 70)}...</p>
                        <a href="#" class="btn btn-warning w-100">أضف للسلة</a>
                    </div>
                </div>
            </div>
        `;
        productListDiv.innerHTML += productCard;
    });
}


// 3. دالة جلب الفئات
function fetchCategories() {
    fetch(CATEGORIES_API_URL)
        .then(response => response.json())
        .then(categories => {
            buildCategoryFilters(categories.slice(0, 6)); 
        })
        .catch(error => {
            console.error('فشل في جلب الفئات:', error);
        });
}

// 4. دالة بناء أزرار الفلاتر
function buildCategoryFilters(categories) {
    const filtersDiv = document.getElementById('categories-filters');
    if (!filtersDiv) return;

    let filterHtml = '';
    
    // زر "عرض الكل" الثابت
    filterHtml += `<span id="all-products-filter" class="badge bg-primary text-light me-3 mb-2 fs-6 cursor-pointer" onclick="filterProducts(null, this)">عرض الكل</span>`;

    categories.forEach(category => {
        filterHtml += `
            <span class="badge bg-secondary me-3 mb-2 fs-6 cursor-pointer category-filter" 
                  onclick="filterProducts(${category.id}, this)">
                ${category.name}
            </span>
        `;
    });
    
    filtersDiv.innerHTML = filterHtml;
}

// 5. دالة تطبيق التصفية (Filter)
function filterProducts(categoryId = null, clickedElement = null) {
    let finalApiUrl = PRODUCTS_API_URL;
    
    if (categoryId) {
        finalApiUrl = `${PRODUCTS_API_URL}?categoryId=${categoryId}`;
    }

    const allBadges = document.querySelectorAll('#categories-filters .badge');
    allBadges.forEach(badge => {
        badge.classList.remove('bg-primary');
        badge.classList.add('bg-secondary');
    });

    if (clickedElement) {
        clickedElement.classList.add('bg-primary');
        clickedElement.classList.remove('bg-secondary');
    } else {
         document.getElementById('all-products-filter').classList.add('bg-primary');
         document.getElementById('all-products-filter').classList.remove('bg-secondary');
    }

    fetchProducts(finalApiUrl);
}


// **6. نقطة بداية التشغيل (في نهاية الملف)**
fetchCategories();
filterProducts(); // لجلب جميع المنتجات مبدئياً وتفعيل زر "عرض الكل"