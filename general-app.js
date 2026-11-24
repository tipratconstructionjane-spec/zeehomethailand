
document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById("general-feed-container");
    if (!container) return;

    container.innerHTML = "";

    let modalEl = document.getElementById("property-detail-modal");
    if (!modalEl) {
        modalEl = document.createElement("div");
        modalEl.id = "property-detail-modal";
        modalEl.className = "fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 hidden p-4 overflow-y-auto";
        document.body.appendChild(modalEl);
    }

    
    window.currentModalImages = [];
    window.currentModalIndex = 0;

    
    window.updateModalMainImage = function() {
        const mainImg = document.getElementById("modal-main-image");
        const counterEl = document.getElementById("modal-image-counter");
        if (mainImg && window.currentModalImages.length > 0) {
            mainImg.src = window.currentModalImages[window.currentModalIndex];
            if (counterEl) {
                counterEl.innerText = `${window.currentModalIndex + 1} / ${window.currentModalImages.length}`;
            }
        }
    };

    
    window.prevModalImage = function() {
        if (window.currentModalImages.length <= 1) return;
        window.currentModalIndex = (window.currentModalIndex - 1 + window.currentModalImages.length) % window.currentModalImages.length;
        window.updateModalMainImage();
    };

    
    window.nextModalImage = function() {
        if (window.currentModalImages.length <= 1) return;
        window.currentModalIndex = (window.currentModalIndex + 1) % window.currentModalImages.length;
        window.updateModalMainImage();
    };

    
    window.changeMainImageByIndex = function(index) {
        window.currentModalIndex = index;
        window.updateModalMainImage();
    };

    window.openPropertyModal = function(id) {
        const post = generalPostsData.find(item => item.id === id);
        if (!post) return;

        const rawImages = post.images || post.image;
        window.currentModalImages = Array.isArray(rawImages) ? rawImages : (rawImages ? [rawImages] : ["https://via.placeholder.com/600x400"]);
        window.currentModalIndex = 0; 

        const mainImage = window.currentModalImages[0];

        
        let thumbnailsHTML = window.currentModalImages.map((img, index) => `
            <img src="${img}" onclick="changeMainImageByIndex(${index})" 
                 class="w-16 h-16 object-cover rounded-lg cursor-pointer border-2 border-transparent hover:border-blue-500 transition">
        `).join('');

        window.openPropertyModal = function(id) {
            const post = generalPostsData.find(item => item.id == id);
            if (!post) return;
        
            const rawImages = post.images || post.image;
            window.currentModalImages = Array.isArray(rawImages) ? rawImages : [rawImages];
            window.currentModalIndex = 0; 
        
            const mainImage = window.currentModalImages[0];
        
            
            const thumbnailHTML = window.currentModalImages.map((img, index) => `
                <img src="${img}" onclick="changeMainImageByIndex(${index})" 
                     class="w-16 h-16 object-cover rounded-lg cursor-pointer border-2 ${index === 0 ? 'border-green-500' : 'border-transparent'}">
            `).join('');
        
            modalEl.innerHTML = `
            <div class="bg-slate-900 border border-green-500/40 rounded-2xl max-w-6xl w-full p-6 relative overflow-hidden shadow-2xl text-slate-100 flex flex-col max-h-[90vh]">
                
                <!-- ปุ่มปิด Modal -->
                <button onclick="closePropertyModal()" class="absolute top-4 right-4 text-slate-400 hover:text-white text-xl z-20">✕</button>
    
                <!-- 3 คอลัมน์หลัก (ซ้าย | กลาง | ขวา) ที่สามารถเลื่อน Scroll ได้ -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-y-auto pr-2 flex-1">
                    
                    <!-- 👈 โฆษณาซ้าย (3 คอลัมน์) -->
                    <div class="hidden lg:flex lg:col-span-3 bg-slate-950 border border-green-500/30 rounded-xl p-4 flex-col justify-between text-center">
                        <div>
                            <span class="inline-block bg-green-500/20 text-green-400 text-[10px] font-bold px-2.5 py-1 rounded-full mb-3">SPONSOR LEFT</span>
                            <h4 class="text-xs font-bold text-white mb-1">พื้นที่โฆษณาซ้ายสุดพิเศษ</h4>
                            <p class="text-[11px] text-gray-400">บริการรับทำเว็บ เขียนโปรแกรม และพัฒนาระบบครบวงจร</p>
                        </div>
                        <div class="my-4 flex-1 w-full min-h-[450px]">
                            <img src="images/banner-left.jpg" alt="Sponsor Banner Left" class="w-full h-full rounded-lg object-cover">
                        </div>
                        <div>
                            <a href="https://line.me/ti/p/mcVEpX7Xcx" target="_blank" class="block bg-green-500 hover:bg-green-400 text-slate-950 text-xs font-bold py-2 rounded-xl transition">
                                💬 สนใจติดต่อเราทันที
                            </a>
                        </div>
                    </div>
    
                    <!-- 🏠 คอนเทนต์บ้านตรงกลาง (6 คอลัมน์) -->
                    <div class="lg:col-span-6 space-y-4 flex flex-col justify-between">
                        <div class="space-y-4">
                            <div class="relative h-64 sm:h-80 bg-slate-950 rounded-xl overflow-hidden border border-slate-800">
                                <img id="modal-main-image" src="${mainImage}" alt="${post.title}" class="w-full h-full object-cover">
                            </div>
    
                            <!-- รายการรูปย่อย (Thumbnails) -->
                            <div class="flex gap-2 overflow-x-auto pb-2">
                                ${thumbnailHTML}
                            </div>
    
                            <div>
                                <h2 class="text-xl font-bold text-white">${post.title}</h2>
                                <p class="text-sm text-gray-400 mt-1">${post.location}</p>
                                <div class="text-2xl font-bold text-green-400 mt-2">${post.price}</div>
                            </div>
                            <div class="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs text-gray-300">
                                <p class="font-bold text-white mb-1">จุดเด่นและรายละเอียด</p>
                                <p>${post.specs}</p>
                            </div>
                        </div>
    
                        <!-- ปุ่มติดต่อหลักอยู่ด้านล่างสุดของคอลัมน์กลาง -->
                        <div class="pt-4 border-t border-slate-800 flex gap-3">
                            <a href="${post.contactLine}" target="_blank" class="flex-1 bg-green-600 hover:bg-green-500 text-white text-center py-2.5 rounded-xl text-sm font-semibold transition">แอด LINE สอบถาม</a>
                            <a href="tel:${post.phone}" class="flex-1 bg-blue-600 hover:bg-blue-500 text-white text-center py-2.5 rounded-xl text-sm font-semibold transition">โทรด่วน: ${post.phone}</a>
                        </div>
                    </div>
    
                    <!-- 👉 โฆษณาขวา (3 คอลัมน์) -->
                    <div class="hidden lg:flex lg:col-span-3 bg-slate-950 border border-green-500/30 rounded-xl p-4 flex-col justify-between text-center">
                        <div>
                            <span class="inline-block bg-green-500/20 text-green-400 text-[10px] font-bold px-2.5 py-1 rounded-full mb-3">SPONSOR RIGHT</span>
                            <h4 class="text-xs font-bold text-white mb-1">พื้นที่โฆษณาขวาสุดพิเศษ</h4>
                            <p class="text-[11px] text-gray-400">โปรโมทแบรนด์ของคุณให้เข้าถึงกลุ่มเป้าหมายทันที</p>
                        </div>
                        <div class="my-4 flex-1 w-full min-h-[450px]">
                            <img src="images/banner-right.jpg" alt="Sponsor Banner Right" class="w-full h-full rounded-lg object-cover">
                        </div>
                        <div>
                            <a href="https://line.me/ti/p/mcVEpX7Xcx" target="_blank" class="block bg-green-500 hover:bg-green-400 text-slate-950 text-xs font-bold py-2 rounded-xl transition">
                                💬 สนใจติดต่อเราทันที
                            </a>
                        </div>
                    </div>
    
                </div>
    
                <!-- 👇 แบนเนอร์แนวนอนด้านล่างสุดของ Modal ทั้งหมด (Bottom Banner) -->
                <div class="mt-4 pt-4 border-t border-slate-800 bg-slate-950 border-green-500/30 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div class="text-left space-y-1">
                        <span class="text-[10px] bg-green-500 text-slate-950 font-bold px-2 py-0.5 rounded">BOTTOM BANNER</span>
                        <h4 class="text-xs font-bold text-white">ต้องการโปรโมทโครงการหรือเอเจนต์ตรงนี้?</h4>
                        <p class="text-[10px] text-gray-400">แสดงผลเด่นชัด เพิ่มโอกาสในการมองเห็นจากผู้ซื้อโดยตรง</p>
                    </div>
                    <a href="https://line.me/ti/p/mcVEpX7Xcx" target="_blank" class="bg-green-500 hover:bg-green-400 text-slate-950 text-xs font-bold px-3 py-2 rounded-xl transition whitespace-nowrap">
                        💬 ติดต่อจองพื้นที่
                    </a>
                </div>
    
            </div>
        `;    
            modalEl.classList.remove("hidden");
        };
        

        modalEl.classList.remove("hidden");
    };

    window.closePropertyModal = function() {
        modalEl.classList.add("hidden");
    };

    modalEl.addEventListener("click", (e) => {
        if (e.target === modalEl) closePropertyModal();
    });

    generalPostsData.forEach(post => {
        
        if (post.type === "banner") {
            const bannerCard = document.createElement("div");
            bannerCard.className = "bg-slate-900 border border-green-500/40 rounded-2xl p-4 md:p-6 shadow-xl relative my-6 col-span-full";
            bannerCard.innerHTML = `
                <div class="absolute top-3 right-3 bg-green-500/20 text-green-400 text-xs font-bold px-3 py-1 rounded-full">
                    ${post.badge || "SPONSOR BANNERS"}
                </div>
                <div class="space-y-1 text-left w-full md:w-2/3">
                    <span class="inline-block bg-green-500 text-slate-950 text-xs font-extrabold px-2.5 py-1 rounded mb-2">${post.title || ""}</span>
                    <h3 class="text-lg font-bold text-white">${post.subtitle || ""}</h3>
                    <p class="text-xs text-gray-300">${post.description || ""}</p>
                </div>
                <div class="w-full md:w-auto text-right mt-4">
                    <a href="${post.contactUrl || "#"}" target="_blank" class="inline-block bg-green-500 hover:bg-green-400 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl transition">
                        💬 สนใจติดต่อจองพื้นที่
                    </a>
                </div>
            `;    
            container.appendChild(bannerCard);
            return; 
        }
    
        
        const rawImages = post.images || post.image;
        const imagesList = Array.isArray(rawImages) ? rawImages : (rawImages ? [rawImages] : ["https://via.placeholder.com/600x400"]);
        const cardImage = imagesList[0];
        const card = document.createElement("div");
        card.className = "bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition cursor-pointer flex flex-col justify-between";
        card.onclick = () => openPropertyModal(post.id);
    
        card.innerHTML = `
            <div>
                <div class="relative h-48 overflow-hidden bg-gray-200">
                    <img src="${cardImage}" alt="${post.title}" class="w-full h-full object-cover">
                    <span class="absolute top-3 left-3 bg-gray-800 text-white text-xs px-2.5 py-1 rounded-full">ทั่วไป</span>
                    <span class="absolute bottom-3 right-3 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded-lg">📷 ${imagesList.length} รูป</span>
                </div>
                <div class="p-5">
                    <h3 class="font-bold text-lg text-gray-800 mb-1 line-clamp-1">${post.title}</h3>
                    <p class="text-gray-500 text-sm mb-3 flex items-center">
                        <svg class="w-4 h-4 mr-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                        </svg>
                        ${post.location}
                    </p>
                    <p class="text-xs text-gray-600 bg-gray-100 p-2 rounded-lg mb-3">${post.specs}</p>
                    <div class="text-blue-600 font-bold text-xl">${post.price}</div>
                </div>
            </div>
            <div class="px-5 pb-5 pt-0 flex gap-2">
                <a href="${post.contactLine}" target="_blank" onclick="event.stopPropagation()" class="flex-1 bg-green-500 hover:bg-green-600 text-white text-center py-2 rounded-lg text-sm font-semibold transition">LINE ติดต่อ</a>
                <a href="tel:${post.phone}" onclick="event.stopPropagation()" class="flex-1 bg-blue-500 hover:bg-blue-600 text-white text-center py-2 rounded-lg text-sm font-semibold transition">โทรออก</a>
            </div>
        `;
    
        container.appendChild(card);
    });
    
    
        
        const rawImages = post.images || post.image;
        
    });
    

