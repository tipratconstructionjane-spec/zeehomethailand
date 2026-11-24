function renderVipPropertyList() {
    const vipGridContainer = document.getElementById('vipListingsGrid');
    if (!vipGridContainer) return;

    vipGridContainer.innerHTML = ''; 

    vipPropertyList.forEach((item, index) => {
        // ตัดบล็อกโฆษณา (banner) ออกเรียบร้อย เหลือเฉพาะการ์ดบ้านเน้นๆ สะอาดตาครับ

        let mainImg = item.images && item.images.length > 0 ? item.images[0] : 'https://via.placeholder.com/400';
        let totalImages = item.images ? item.images.length : 0;
       
        let vipCardHTML = `
        <div class="bg-darkCard border border-electricGold/40 rounded-xl overflow-hidden shadow-xl flex flex-col justify-between">
            <div>
                <!-- รูปภาพและป้ายกำกับ -->
                <div class="relative cursor-pointer" onclick="openGalleryModal(${item.id})">
                    <img src="${mainImg}" alt="${item.title}" class="w-full h-56 object-cover">
                    <span class="absolute top-2 left-2 bg-electricGold text-darkBase text-[11px] px-2 py-0.5 rounded-full font-bold shadow">${item.badge}</span>
                    <span class="absolute bottom-2 right-2 bg-darkBase/80 text-electricGold text-xs px-2 py-1 rounded font-semibold backdrop-blur-sm">📸 ${totalImages} รูป</span>
                </div>
                <!-- รายละเอียดข้อความ -->
                <div class="p-5 space-y-2.5">
                    <h3 class="text-base font-bold text-electricGold">${item.title}</h3>
                    <p class="text-xs text-slate-300">📍 ทำเล: ${item.location}</p>
                    <p class="text-xs text-neonEmerald font-semibold">💰 ราคา: ${item.price} บาท</p>
                </div>
            </div>
            <!-- ปุ่มกดดูรายละเอียด -->
            <div class="p-5 pt-0">
                <button onclick="viewVipDetail(${index})" class="w-full bg-electricGold hover:opacity-90 text-darkBase font-bold py-2 px-4 rounded-lg transition text-xs">
                    ✨ รับชมรายละเอียด VIP เต็มรูปแบบ
                </button>
            </div>
        </div>
        `;

        vipGridContainer.innerHTML += vipCardHTML;
    });
}

document.addEventListener('DOMContentLoaded', () => {
    renderVipPropertyList();
});

let currentGalleryImages = [];
let currentGalleryIndex = 0;


function openGalleryModal(propertyId) {
    console.log("=== มีการคลิกเปิดรูป ID:", propertyId);
    
    
    const property = vipPropertyList.find(item => item.id == propertyId);
    console.log("ข้อมูล property ที่หาได้:", property);

    if (!property || !property.images || property.images.length === 0) {
        console.log("❌ ติดเงื่อนไข: ไม่พบข้อมูลบ้าน หรือไม่มีรูปภาพใน property นี้ครับ");
        return;
    }

    currentGalleryImages = property.images;
                  
        document.getElementById('modalTitle').innerText = property.title || "";
        document.getElementById('modalLocation').innerText = "📍 ทำเล: " + (property.location || "");
        document.getElementById('modalPrice').innerText = "฿ " + (property.price || "");
        document.getElementById('modalBadge').innerText = property.badge || "";
        document.getElementById('modalArea').innerText = property.area || "-";
        document.getElementById('modalBedrooms').innerText = property.bedrooms || "-";
        document.getElementById('modalBathrooms').innerText = property.bathrooms || "-";
        document.getElementById('modalParking').innerText = property.parking || "-";
        document.getElementById('modalHighlights').innerText = property.highlights || "ไม่มีข้อมูลรายละเอียดเพิ่มเติม";
        
                
    const contactContainer = document.getElementById('modalContactContainer');
    
    if (contactContainer) {
        const lineId = property.contact && property.contact.line ? property.contact.line : "theprestontownhome";
        const lineLink = property.contact && property.contact.lineLink ? property.contact.lineLink : `https://line.me/ti/p/${lineId}`;
        const phoneNum = property.contact && property.contact.phone ? property.contact.phone : "0936955665";
        const phoneDisplay = property.contact && property.contact.phoneDisplay ? property.contact.phoneDisplay : "093-695-5665";
        
        const mapUrl = property.contact && property.contact.mapUrl ? property.contact.mapUrl : "https://goo.gl/maps/qdPDUgE1Xc8qS9Sr";

        contactContainer.innerHTML = `
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full pt-2">
                <a href="${lineLink}" target="_blank" class="w-full bg-green-600 hover:bg-green-500 text-center py-2.5 px-3 rounded-xl text-white font-bold transition-all shadow-lg flex items-center justify-center gap-2 truncate">
                    <span class="truncate text-sm sm:text-base">💚 LINE: ${lineId}</span>
                </a>
                <a href="tel:${phoneNum}" class="w-full bg-slate-800 hover:bg-slate-700 text-center py-2.5 px-3 rounded-xl text-white font-bold transition-all shadow-lg flex items-center justify-center gap-2 truncate text-sm sm:text-base">
                    📞 โทร: ${phoneDisplay}
                </a>
                <a href="${mapUrl}" target="_blank" class="w-full bg-blue-600 hover:bg-blue-500 text-center py-2.5 px-3 rounded-xl text-white font-bold transition-all shadow-lg flex items-center justify-center gap-2 truncate text-sm sm:text-base">
                    🗺️ ดูแผนที่
                </a>
            </div>
        `;
    }
        
        const giftsList = document.getElementById('modalGifts');
        if (giftsList) {
            giftsList.innerHTML = ""; 
            if (property.gifts && property.gifts.length > 0) {
                property.gifts.forEach(gift => {
                    const li = document.createElement('li');
                    li.innerText = "• " + gift;
                    giftsList.appendChild(li);
                });
            } else {
                const li = document.createElement('li');
                li.className = "text-gray-400 italic col-span-2";
                li.innerText = "- ไม่มีรายการของแถม -";
                giftsList.appendChild(li);
            }
        }
    
    currentGalleryIndex = 0;

    updateGalleryDisplay();

    
    const modal = document.getElementById('imageGalleryModal');
    console.log("Element Modal ที่หาได้:", modal);

    if (modal) {
        modal.classList.remove('hidden');
        console.log("✅ สั่งเปิด Modal สำเร็จแล้ว!");
    } else {
        console.log("❌ ไม่พบ element ที่มี id='imageGalleryModal' ใน HTML ครับ");
    }
}

function closeGalleryModal() {
    const modal = document.getElementById('imageGalleryModal');
    if (modal) {
        modal.classList.add('hidden');
    }
}

function nextGalleryImage() {
    if (currentGalleryImages.length > 0) {
        currentGalleryIndex = (currentGalleryIndex + 1) % currentGalleryImages.length;
        updateGalleryDisplay();
    }
}

function prevGalleryImage() {
    if (currentGalleryImages.length > 0) {
        currentGalleryIndex = (currentGalleryIndex - 1 + currentGalleryImages.length) % currentGalleryImages.length;
        updateGalleryDisplay();
    }
}

function updateGalleryDisplay() {
    const modalImg = document.getElementById('modalGalleryImage'); 
    const counter = document.getElementById('modalImageCounter');   

    if (modalImg && currentGalleryImages.length > 0) {
        let imgPath = currentGalleryImages[currentGalleryIndex];
        modalImg.src = imgPath; 
        console.log("🔗 กำหนดค่า src ให้ Modal แล้ว:", modalImg.src);
    }
    if (counter) {
        counter.innerText = `${currentGalleryIndex + 1} / ${currentGalleryImages.length}`;
    }
}

function viewVipDetail(index) {
    const property = vipPropertyList[index];
    if (property && property.id) {
        
        openGalleryModal(property.id);
    }
}

function showLineQrCode() {
    const qrContainer = document.getElementById('qrContainer');
    const modalLineQr = document.getElementById('modalLineQr');
    
    
    if (modalLineQr) {
        modalLineQr.src = "images/koyline28500.jpg"; 
    }

    if (qrContainer) {
        qrContainer.classList.remove('hidden');
        qrContainer.classList.add('flex');
    }
}

function hideLineQrCode() {
    const qrContainer = document.getElementById('qrContainer');
    if (qrContainer) {
        qrContainer.classList.remove('flex');
        qrContainer.classList.add('hidden');
    }
}
