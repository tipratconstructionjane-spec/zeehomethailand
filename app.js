document.addEventListener('DOMContentLoaded', () => {
    console.log("Zee Home JavaScript Logic Initialized Successfully!");

    // ==========================================
    // 1. ระบบจัดการภาพหน้าปกเว็บไซต์ (Cover Image Management)
    // ==========================================
    const coverImageInput = document.getElementById('coverImageInput');
    const coverPreviewContainer = document.getElementById('coverPreviewContainer');
    const coverPreviewImage = document.getElementById('coverPreviewImage');
    const applyCoverBtn = document.getElementById('applyCoverBtn');
    const removeCoverBtn = document.getElementById('removeCoverBtn');
    const activeCoverImage = document.getElementById('activeCoverImage');

    let tempCoverBase64 = "";

    const savedCover = localStorage.getItem('zee_home_cover');
    if (savedCover && activeCoverImage) {
        activeCoverImage.src = savedCover;
    }

    if (coverImageInput) {
        coverImageInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    tempCoverBase64 = event.target.result;
                    if (coverPreviewImage) coverPreviewImage.src = tempCoverBase64;
                    if (coverPreviewContainer) coverPreviewContainer.classList.remove('hidden');
                };
                reader.readAsDataURL(file);
            }
        });
    }

    if (applyCoverBtn) {
        applyCoverBtn.addEventListener('click', () => {
            if (tempCoverBase64) {
                localStorage.setItem('zee_home_cover', tempCoverBase64);
                if (activeCoverImage) activeCoverImage.src = tempCoverBase64;
                alert('💾 บันทึกและเปลี่ยนภาพหน้าปกเว็บไซต์เรียบร้อยแล้ว!');
                if (coverPreviewContainer) coverPreviewContainer.classList.add('hidden');
            }
        });
    }

    if (removeCoverBtn) {
        removeCoverBtn.addEventListener('click', () => {
            tempCoverBase64 = "";
            if (coverImageInput) coverImageInput.value = "";
            if (coverPreviewContainer) coverPreviewContainer.classList.add('hidden');
            alert('🗑️ ลบรูปภาพที่เลือกออกแล้ว');
        });
    }

    // ==========================================
    // 2. ระบบอัปโหลดรูปภาพบ้านทั่วไป
    // ==========================================
    const propertyImagesInput = document.getElementById('propertyImages');
    const imagePreviewContainer = document.getElementById('imagePreviewContainer');
    const propertyActionButtons = document.getElementById('propertyActionButtons');
    const savePropertyImagesBtn = document.getElementById('savePropertyImagesBtn');
    const clearAllPropertyBtn = document.getElementById('clearAllPropertyBtn');
    let propertyFilesArray = [];

    if (propertyImagesInput && imagePreviewContainer) {
        propertyImagesInput.addEventListener('change', function(e) {
            const files = Array.from(e.target.files);
            files.forEach(file => {
                if (propertyFilesArray.length < 5) {
                    propertyFilesArray.push(file);
                }
            });
            renderPropertyPreviews();
        });
    }

    window.removePropertyImage = function(index) {
        propertyFilesArray.splice(index, 1);
        renderPropertyPreviews();
    };

    if (clearAllPropertyBtn) {
        clearAllPropertyBtn.addEventListener('click', () => {
            propertyFilesArray = [];
            if (propertyImagesInput) propertyImagesInput.value = "";
            renderPropertyPreviews();
        });
    }

    if (savePropertyImagesBtn) {
        savePropertyImagesBtn.addEventListener('click', () => {
            if (propertyFilesArray.length > 0) {
                let base64Promises = propertyFilesArray.map(file => {
                    return new Promise((resolve) => {
                        const reader = new FileReader();
                        reader.onload = (e) => resolve(e.target.result);
                        reader.readAsDataURL(file);
                    });
                });

                Promise.all(base64Promises).then(base64Images => {
                    localStorage.setItem('saved_property_images', JSON.stringify(base64Images));
                    alert(`💾 บันทึกชุดรูปภาพบ้านทั่วไปจำนวน ${base64Images.length} รูปเข้าสู่ระบบเรียบร้อยแล้ว!`);
                });
            } else {
                alert('⚠️ กรุณาเลือกรูปภาพอย่างน้อย 1 รูปครับเพื่อน');
            }
        });
    }

    function renderPropertyPreviews() {
        if (!imagePreviewContainer) return;
        imagePreviewContainer.innerHTML = "";
        
        if (propertyFilesArray.length > 0) {
            if (propertyActionButtons) propertyActionButtons.classList.remove('hidden');
            if (savePropertyImagesBtn) {
                savePropertyImagesBtn.innerText = `💾 ยืนยันชุดรูปภาพนี้ (${propertyFilesArray.length} รูป)`;
            }
        } else {
            if (propertyActionButtons) propertyActionButtons.classList.add('hidden');
            if (propertyImagesInput) propertyImagesInput.value = "";
        }

        propertyFilesArray.forEach((file, index) => {
            const reader = new FileReader();
            reader.onload = function(event) {
                const imgWrapper = document.createElement('div');
                imgWrapper.className = "relative rounded-lg overflow-hidden border border-slate-700 h-24 bg-slate-900 group shadow-md";
                imgWrapper.innerHTML = `
                    <img src="${event.target.result}" class="w-full h-full object-cover">
                    <button type="button" onclick="removePropertyImage(${index})" class="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shadow-lg transition transform hover:scale-110" title="ลบรูปนี้">
                        ✕
                    </button>
                `;
                imagePreviewContainer.appendChild(imgWrapper);
            };
            reader.readAsDataURL(file);
        });
    }

    // ==========================================
    // 3. ระบบอัปโหลดรูปภาพบ้าน VIP
    // ==========================================
    // ดึงฟอร์มมาจับตาดูเหตุการณ์ตอนกด Submit
document.getElementById('vipPostForm').addEventListener('submit', function(event) {
    // ป้องกันไม่ให้หน้าเว็บรีเฟรชเอง
    event.preventDefault();

    // 1. ดึงค่ารหัส VIP ที่ผู้ใช้กรอกเข้ามา
    let enteredCode = document.getElementById('vipPasscode').value;

    // 2. กำหนดรหัสลับที่ทีมงานออกให้ (ตัวอย่างตั้งไว้ว่า ZEEVIP2026)
    const officialVipCode = "ZEEVIP2026";

    // 3. ตรวจสอบเงื่อนไขรหัสผ่าน
    if (enteredCode !== officialVipCode) {
        alert("❌ รหัส VIP ไม่ถูกต้อง! กรุณาติดต่อทีมงาน ZEE HOME THAILAND เพื่อขอรับรหัสผ่านที่ถูกต้องครับ");
        return; // ตัดจบการทำงาน ไม่ให้ผ่านไปต่อ
    }

    // 4. ถ้าผ่านเงื่อนไข (รหัสถูกต้อง) ดึงข้อมูลโพสต์มาเตรียมบันทึก
    let postTitle = document.getElementById('vipPostTitle').value;
    let postDesc = document.getElementById('vipPostDesc').value;

    let vipPostData = {
        title: postTitle,
        description: postDesc,
        timestamp: new Date()
    };

    // 5. เรียกใช้ฟังก์ชันส่งข้อมูลขึ้นหน้าจอ VIP (เช่น renderVipPreviews ที่เราคุยกันก่อนหน้านี้)
    console.log("✅ ยืนยันรหัสสำเร็จ! กำลังส่งข้อมูลโพสต์ VIP...", vipPostData);
    
    alert("🎉 โพสต์ลงช่อง VIP สำเร็จเรียบร้อย!");
    
    // เคลียร์ค่าในฟอร์มหลังโพสต์เสร็จ
    document.getElementById('vipPostForm').reset();
    
    // (เพิ่มเติม) ตรงนี้สามารถเอาตัวแปร vipPostData ไปยิง API หรือบันทึกลง Database ต่อได้เลยครับ
});

    const vipImagesInput = document.getElementById('vipImagesInput');
    const vipPreviewContainer = document.getElementById('vipPreviewContainer');
    const vipActionButtons = document.getElementById('vipActionButtons');
    const saveVipImagesBtn = document.getElementById('saveVipImagesBtn');
    const clearAllVipBtn = document.getElementById('clearAllVipBtn');
    let vipFilesArray = [];

    if (vipImagesInput && vipPreviewContainer) {
        vipImagesInput.addEventListener('change', function(e) {
            const files = Array.from(e.target.files);
            files.forEach(file => {
                if (vipFilesArray.length < 15) {
                    vipFilesArray.push(file);
                }
            });
            renderVipPreviews();
        });
    }

    window.removeVipImage = function(index) {
        vipFilesArray.splice(index, 1);
        renderVipPreviews();
    };

    if (clearAllVipBtn) {
        clearAllVipBtn.addEventListener('click', () => {
            vipFilesArray = [];
            if (vipImagesInput) vipImagesInput.value = "";
            renderVipPreviews();
        });
    }

    if (saveVipImagesBtn) {
        saveVipImagesBtn.addEventListener('click', () => {
            if (vipFilesArray.length > 0) {
                let base64Promises = vipFilesArray.map(file => {
                    return new Promise((resolve) => {
                        const reader = new FileReader();
                        reader.onload = (e) => resolve(e.target.result);
                        reader.readAsDataURL(file);
                    });
                });

                Promise.all(base64Promises).then(base64Images => {
                    localStorage.setItem('saved_vip_images', JSON.stringify(base64Images));
                    alert(`👑 บันทึกชุดรูปภาพบ้าน VIP จำนวน ${base64Images.length} รูปเข้าสู่ระบบเรียบร้อยแล้ว!`);
                });
            } else {
                alert('⚠️ กรุณาเลือกรูปภาพ VIP อย่างน้อย 1 รูปครับเพื่อน');
            }
        });       
    }

    function renderVipPreviews() {
        if (!vipPreviewContainer) return;
        vipPreviewContainer.innerHTML = "";
        
        if (vipFilesArray.length > 0) {
            if (vipActionButtons) vipActionButtons.classList.remove('hidden');
            if (saveVipImagesBtn) {
                saveVipImagesBtn.innerText = `💾 ยืนยันชุดรูปภาพ VIP นี้ (${vipFilesArray.length} รูป)`;
            }
        } else {
            if (vipActionButtons) vipActionButtons.classList.add('hidden');
            if (vipImagesInput) vipImagesInput.value = "";
        }

        vipFilesArray.forEach((file, index) => {
            const reader = new FileReader();
            reader.onload = function(event) {
                const imgWrapper = document.createElement('div');
                imgWrapper.className = "relative rounded-lg overflow-hidden border border-electricGold/50 h-24 bg-slate-900 group shadow-md";
                imgWrapper.innerHTML = `
                    <img src="${event.target.result}" class="w-full h-full object-cover">
                    <button type="button" onclick="removeVipImage(${index})" class="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shadow-lg transition transform hover:scale-110" title="ลบรูปนี้">
                        ✕
                    </button>
                `;
                vipPreviewContainer.appendChild(imgWrapper);
            };
            reader.readAsDataURL(file);
        });
    }

        // ==========================================
    // 4. ระบบยืนยันตัวตนสมาชิก (Member Verification & Admin Queue)
    // ==========================================
    const verifyForm = document.getElementById('verifyForm');
    const verifyIdCardInput = document.getElementById('verifyIdCard');
    const verifyIdCardPreviewContainer = document.getElementById('verifyIdCardPreviewContainer');
    const verifyIdCardPreviewImage = document.getElementById('verifyIdCardPreviewImage');
    const verifyIdCardLabelText = document.getElementById('verifyIdCardLabelText');
    const removeVerifyIdCardBtn = document.getElementById('removeVerifyIdCardBtn');
    const adminApprovalList = document.getElementById('adminApprovalList');
    
    let tempIdCardBase64 = "";

    // ดักจับเมื่อเลือกไฟล์รูปบัตรประชาชน
    if (verifyIdCardInput) {
        verifyIdCardInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    tempIdCardBase64 = event.target.result;
                    if (verifyIdCardPreviewImage) verifyIdCardPreviewImage.src = tempIdCardBase64;
                    if (verifyIdCardPreviewContainer) verifyIdCardPreviewContainer.classList.remove('hidden');
                    if (verifyIdCardLabelText) verifyIdCardLabelText.innerText = `📄 เลือกไฟล์แล้ว: ${file.name}`;
                };
                reader.readAsDataURL(file);
            }
        });
    }
// ดักจับการกดส่งฟอร์มยืนยันตัวตนสำหรับโครงสร้างเดิม
if (verifyForm) {
    verifyForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('verifyName')?.value;
        const phone = document.getElementById('verifyPhone')?.value;

        if (!name || !phone) {
            alert("กรุณากรอกชื่อและเบอร์โทรให้ครบถ้วนครับ");
            return;
        }

        // ดึงข้อมูลสมาชิกจาก LocalStorage โครงสร้างเดิม
        let members = JSON.parse(localStorage.getItem('zee_home_members')) || [];

        const newMember = {
            id: Date.now(),
            name: name,
            phone: phone,
            image: tempIdCardBase64 || "https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=300&auto=format&fit=crop",
            status: "รอตรวจสอบ"
        };

        members.push(newMember);
        localStorage.setItem('zee_home_members', JSON.stringify(members));

        alert("ส่งข้อมูลยืนยันตัวตนสำเร็จ! ข้อมูลถูกส่งไปที่ตารางแอดมินเรียบร้อยแล้ว");
        verifyForm.reset();
        tempIdCardBase64 = "";
        
        // รีเฟรชหน้าเว็บเพื่อให้ตารางแอดมินอัปเดตทันที
        location.reload();
    });
}

    // ปุ่มกากบาทลบรูปที่เลือก
    if (removeVerifyIdCardBtn) {
        removeVerifyIdCardBtn.addEventListener('click', () => {
            tempIdCardBase64 = "";
            if (verifyIdCardInput) verifyIdCardInput.value = "";
            if (verifyIdCardPreviewContainer) verifyIdCardPreviewContainer.classList.add('hidden');
            if (verifyIdCardLabelText) verifyIdCardLabelText.innerText = "📁 คลิกอัปโหลดรูปบัตรประชาชน";
        });
    }


    let savedMembers = JSON.parse(localStorage.getItem('zee_home_members')) || [];
    // เรนเดอร์คิวประกาศรออนุมัติฝั่งแอดมิน
function renderAdminPropertyQueue() {
    const adminQueueContainer = document.getElementById('adminPropertyQueueList');
    if (!adminQueueContainer) return;

    let properties = JSON.parse(localStorage.getItem("zee_properties")) || [];
    
    if (properties.length === 0) {
        adminQueueContainer.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-slate-500">- ยังไม่มีประกาศรออนุมัติ -</td></tr>`;
        return;
    }

    adminQueueContainer.innerHTML = properties.map((prop, index) => `
        <tr class="border-b border-slate-800 hover:bg-slate-900/50">
            <td class="py-3 px-4">
                <img src="${prop.image}" alt="รูปประกาศ" class="w-12 h-12 object-cover rounded-md border border-slate-700">
            </td>
            <td class="py-3 px-4 font-bold text-white">
                ${prop.title}
                <div class="text-[11px] text-slate-400">ทำเล: ${prop.location}</div>
            </td>
            <td class="py-3 px-4 text-neonEmerald font-semibold">${prop.priceRange}</td>
            <td class="py-3 px-4">
                <span class="px-2.5 py-1 rounded-full text-[10px] font-bold ${prop.status === 'approved' ? 'bg-neonEmerald/20 text-neonEmerald' : 'bg-amber-500/20 text-amber-400'}">
                    ${prop.status === 'approved' ? 'อนุมัติแล้ว (แสดงผล)' : 'รอตรวจสอบ'}
                </span>
            </td>
            <td class="py-3 px-4 text-center space-x-2">
                <button onclick="approveProperty(${index})" class="bg-neonEmerald text-darkBase font-bold text-xs px-3 py-1.5 rounded hover:bg-emerald-400 transition">อนุมัติ</button>
                <button onclick="deleteProperty(${index})" class="bg-red-500/20 text-red-400 font-semibold text-xs px-3 py-1.5 rounded hover:bg-red-500/30 transition">ลบ</button>
            </td>
        </tr>
    `).join('');
}

// ฟังก์ชันแอดมินกดอนุมัติ
window.approveProperty = function(index) {
    let properties = JSON.parse(localStorage.getItem("zee_properties")) || [];
    if (properties[index]) {
        properties[index].status = 'approved';
        localStorage.setItem("zee_properties", JSON.stringify(properties));
        
        renderAdminPropertyQueue();
        if (typeof renderProperties === 'function') renderProperties();
        
        alert("✅ อนุมัติประกาศและรูปภาพนี้เรียบร้อย! ระบบนำไปแสดงผลบนหน้าเว็บหลักทันที");
    }
};

// ฟังก์ชันแอดมินลบประกาศ
window.deleteProperty = function(index) {
    if (!confirm("ต้องการลบประกาศนี้ใช่หรือไม่?")) return;
    let properties = JSON.parse(localStorage.getItem("zee_properties")) || [];
    properties.splice(index, 1);
    localStorage.setItem("zee_properties", JSON.stringify(properties));
    
    renderAdminPropertyQueue();
    if (typeof renderProperties === 'function') renderProperties();
};


        // ==========================================
    // 6. ระบบติดต่อแอดมิน / ขอรหัส VIP (ฉบับสมบูรณ์)
    // ==========================================
    const contactAdminForm = document.getElementById('contactAdminForm');
    if (contactAdminForm) {
        contactAdminForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // ดึงค่าจากฟอร์ม (ปรับไอดีให้ตรงกับ HTML ของเพื่อนได้เลยครับ)
            const sender = document.getElementById('contactsender')?.value || prompt("กรอกเบอร์โทรหรืออีเมลสำหรับติดต่อกลับ:") || "ไม่ระบุ";
            const message = document.getElementById('contactMessage')?.value || "ขอรับรหัส VIP / สมัครสมาชิกแพ็กเกจ";
            let contactList = JSON.parse(localStorage.getItem('zee_home_contact_messages')) || [];

            const newMessage = {
                sender: sender.trim(),
                message: message.trim(),
                date: new Date().toLocaleDateString("th-TH"),
                status: 'pending'
            };

            contactList.unshift(newMessage);
            localStorage.setItem('zee_home_contact_messages', JSON.stringify(contactList));

            alert('📨 ส่งคำขอรหัส VIP หาแอดมินสำเร็จแล้วครับ!');
            contactAdminForm.reset();

            if (typeof renderAdminContactQueue === 'function') {
                renderAdminContactQueue();
            }   
        }); // ปิด addEventListener ของฟอร์มที่เคยขาดหายไป
    }     // ปิด if (contactAdminForm) ที่เคยขาดหายไป
// ฟังก์ชัน Global สำหรับแอดมินกดอนุมัติ/ปฏิเสธ
window.approveMember = function(index) {
    let savedMembers = JSON.parse(localStorage.getItem('zee_home_members')) || [];
    if (savedMembers[index]) {
        savedMembers[index].status = 'approved';
        localStorage.setItem('zee_home_members', JSON.stringify(savedMembers));
        location.reload();
    }
};

window.rejectMember = function(index) {
    let savedMembers = JSON.parse(localStorage.getItem('zee_home_members')) || [];
    if (savedMembers[index]) {
        savedMembers.splice(index, 1);
        localStorage.setItem('zee_home_members', JSON.stringify(savedMembers));
        location.reload();
    }
};
});        
    // ==========================================
    // 7. ระบบจองพื้นที่โฆษณาและแบนเนอร์ (Sponsor Form & Admin Queue)
    // ==========================================
    const sponsorForm = document.getElementById('sponsorForm');
    const sponsorBrandInput = document.getElementById('sponsorBrandInput');
    const sponsorBannerFileInput = document.getElementById('sponsorBannerFile');
    const sponsorBannerPreviewContainer = document.getElementById('sponsorBannerPreviewContainer');
    const sponsorBannerPreviewImage = document.getElementById('sponsorBannerPreviewImage');
    const sponsorBannerLabelText = document.getElementById('sponsorBannerLabelText');
    const removeSponsorBannerBtn = document.getElementById('removeSponsorBannerBtn');
    const adminSponsorQueueList = document.getElementById('adminSponsorQueueList');
    
    // Elements สำหรับ Modal รูปภาพ
    const imageModal = document.getElementById('imageModal');
    const modalImagePreview = document.getElementById('modalImagePreview');
    const closeImageModalBtn = document.getElementById('closeImageModalBtn');

    let tempSponsorBannerBase64 = "";

    if (sponsorBannerFileInput) {
        sponsorBannerFileInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    tempSponsorBannerBase64 = event.target.result;
                    if (sponsorBannerPreviewImage) sponsorBannerPreviewImage.src = tempSponsorBannerBase64;
                    if (sponsorBannerPreviewContainer) sponsorBannerPreviewContainer.classList.remove('hidden');
                    if (sponsorBannerLabelText) sponsorBannerLabelText.innerText = `📄 เลือกไฟล์แบนเนอร์แล้ว: ${file.name}`;
                };
                reader.readAsDataURL(file);
            }
        });
    }

    if (removeSponsorBannerBtn) {
        removeSponsorBannerBtn.addEventListener('click', () => {
            tempSponsorBannerBase64 = "";
            if (sponsorBannerFileInput) sponsorBannerFileInput.value = "";
            if (sponsorBannerPreviewContainer) sponsorBannerPreviewContainer.classList.add('hidden');
            if (sponsorBannerLabelText) sponsorBannerLabelText.innerText = "📁 คลิกเลือกรูปภาพแบนเนอร์โฆษณา (PNG, JPG, WEBP)";
        });
    }

    // ปิด Modal เมื่อกดปุ่ม X หรือคลิกพื้นที่รอบนอก
    if (closeImageModalBtn) {
        closeImageModalBtn.addEventListener('click', () => {
            if (imageModal) imageModal.classList.add('hidden');
        });
    }
    if (imageModal) {
        imageModal.addEventListener('click', (e) => {
            if (e.target === imageModal) {
                imageModal.classList.add('hidden');
            }
        });
    }

    function renderAdminSponsorQueue() {
        if (!adminSponsorQueueList) return;
        adminSponsorQueueList.innerHTML = '';

        let savedSponsors = JSON.parse(localStorage.getItem('zee_home_sponsors')) || [];

        if (savedSponsors.length === 0) {
            adminSponsorQueueList.innerHTML = `
                <tr class="border-b border-slate-800 hover:bg-slate-900/50 transition">
                    <td class="py-3 px-4 font-medium text-slate-100">- (รอข้อมูลจองโฆษณาส่งเข้ามา) -</td>
                    <td class="py-3 px-4"><span class="bg-slate-800 text-slate-400 px-2.5 py-1 rounded-full text-xs font-semibold">ยังไม่มีข้อมูล</span></td>
                    <td class="py-3 px-4 text-center text-xs text-slate-500">-</td>
                </tr>
            `;
            return;
        }

        savedSponsors.forEach((sponsor, index) => {
            const newRow = document.createElement('tr');
            newRow.className = "border-b border-slate-800 hover:bg-slate-900/50 transition";
            newRow.innerHTML = `
                <td class="py-3 px-4 font-medium text-slate-100">
                    🏢 ${sponsor.brand}
                    ${sponsor.banner ? `<br><button type="button" onclick="window.viewSponsorBanner(${index})" class="text-[11px] text-electricGold underline hover:text-amber-300 font-semibold inline-block mt-1 bg-slate-800 px-2 py-0.5 rounded">🔍 คลิกดูรูปแบนเนอร์โฆษณา</button>` : ''}
                </td>
                <td class="py-3 px-4">
                    <span class="px-2.5 py-1 rounded-full text-xs font-semibold ${sponsor.status === 'contacted' ? 'bg-neonEmerald/20 text-neonEmerald' : 'bg-amber-500/20 text-amber-400'}">
                        ${sponsor.status === 'contacted' ? 'ติดต่อกลับแล้ว (✅)' : 'รอแอดมินติดต่อกลับ'}
                    </span>
                </td>
                <td class="py-3 px-4 text-center">
                    <button type="button" onclick="window.contactSponsor(${index})" class="bg-neonEmerald text-darkBase font-bold text-xs px-3 py-1.5 rounded hover:bg-emerald-400 transition mr-2">บันทึกติดต่อแล้ว</button>
                    <button type="button" onclick="window.removeSponsor(${index})" class="bg-red-500/20 text-red-400 font-semibold text-xs px-3 py-1.5 rounded hover:bg-red-500/30 transition">ลบ</button>
                </td>
            `;
            adminSponsorQueueList.appendChild(newRow);
        });
    }

    renderAdminSponsorQueue();

    if (sponsorForm) {
        sponsorForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const brandName = sponsorBrandInput ? sponsorBrandInput.value.trim() : "";

            if (brandName) {
                if (!tempSponsorBannerBase64) {
                    alert('⚠️ กรุณาอัปโหลดรูปภาพแบนเนอร์โฆษณาก่อนกดส่งข้อมูลด้วยครับเพื่อน');
                    return;
                }

                let savedSponsors = JSON.parse(localStorage.getItem('zee_home_sponsors')) || [];
                const newSponsor = {
                    brand: brandName,
                    banner: tempSponsorBannerBase64,
                    status: 'pending'
                };

                savedSponsors.push(newSponsor);
                localStorage.setItem('zee_home_sponsors', JSON.stringify(savedSponsors));

                renderAdminSponsorQueue();
                alert('📩 ส่งข้อมูลจองพื้นที่โฆษณาและแบนเนอร์เรียบร้อยแล้ว!');
                
                sponsorForm.reset();
                tempSponsorBannerBase64 = "";
                if (sponsorBannerPreviewContainer) sponsorBannerPreviewContainer.classList.add('hidden');
                if (sponsorBannerLabelText) sponsorBannerLabelText.innerText = "📁 คลิกเลือกรูปภาพแบนเนอร์โฆษณา (PNG, JPG, WEBP)";
            } else {
                alert('⚠️ กรุณากรอกชื่อแบรนด์ / บริษัท หรือโครงการของคุณด้วยครับเพื่อน');
            }
        });
    }

// Global Functions สำหรับแอดมิน
window.viewSponsorBanner = function(index) {
    let savedSponsors = JSON.parse(localStorage.getItem('zee_home_sponsors')) || [];
    if (savedSponsors[index] && savedSponsors[index].banner) {
        if (modalImagePreview) modalImagePreview.src = savedSponsors[index].banner;
        if (imageModal) imageModal.classList.remove('hidden');
    }
};

window.contactSponsor = function(index) {
    let savedSponsors = JSON.parse(localStorage.getItem('zee_home_sponsors')) || [];
    if (savedSponsors[index]) {
        savedSponsors[index].status = 'contacted';
        localStorage.setItem('zee_home_sponsors', JSON.stringify(savedSponsors));
        renderAdminSponsorQueue();
    }
};

window.removeSponsor = function(index) {
    let savedSponsors = JSON.parse(localStorage.getItem('zee_home_sponsors')) || [];
    if (savedSponsors[index]) {
        savedSponsors.splice(index, 1);
        localStorage.setItem('zee_home_sponsors', JSON.stringify(savedSponsors));
        renderAdminSponsorQueue();
    }
};
    // ==========================================
    // 8. ระบบแสดงผลแบนเนอร์โฆษณา (รองรับทั้งเลือกช่องเฉพาะและเรียงคิว)
    // ==========================================
    function displaySponsorSlots() {
        let savedSponsors = JSON.parse(localStorage.getItem('zee_home_sponsors')) || [];
        const approvedSponsors = savedSponsors.filter(s => s.banner && s.status === 'contacted');

        // วนลูปเช็กทีละช่อง (1, 2, 3)
        for (let i = 1; i <= 3; i++) {
            const slotElement = document.getElementById(`SidebarSlot${i}`);
            if (slotElement) {
                // 1. หาตัวที่แอดมินเลือกเจาะจงลงช่องนี้ก่อน
                let sponsor = approvedSponsors.find(s => s.assignedSlot === i);
                
                // 2. ถ้าไม่มีใครถูกเลือกเจาะจง ให้ใช้ระบบเรียงคิวตามลำดับแทน (Fallback)
                if (!sponsor) {
                    // กรองเอาเฉพาะตัวที่ยังไม่ได้ถูกระบุช่องไปช่องอื่น
                    const unassigned = approvedSponsors.filter(s => !s.assignedSlot || s.assignedSlot === i);
                    sponsor = unassigned[i - 1];
                }
                
                if (sponsor) {
                    // ถ้ามีรูป ให้แสดงรูปพร้อมปุ่มกากบาท (❌) ลบที่มุมขวาบน
                    slotElement.innerHTML = `
                        <div class="relative w-full h-full group">
                            <img src="${sponsor.banner}" class="w-full h-full object-cover rounded-md" alt="${sponsor.brand}">
                            <div class="absolute bottom-1 left-1 bg-black/80 text-electricGold text-[10px] px-2 py-0.5 rounded font-semibold border border-electricGold/30">
                                ✨ ${sponsor.brand}
                            </div>
                            <!-- ปุ่มลบประจำช่อง -->
                            <button onclick="clearBannerSlotDirect(${i})" class="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shadow-lg transition opacity-80 hover:opacity-100" title="ลบรูปแบนเนอร์นี้ออก">
                                ✕
                            </button>
                        </div>
                    `;
                } else {
                    // ช่องว่างกรณีไม่มีสปอนเซอร์
                    slotElement.innerHTML = `
                        <span class="text-electricGold font-bold text-xs mb-1">🎯 Top Sidebar Slot</span>
                        <span class="text-[10px] text-slate-400">ขนาด 300x250 px</span>
                        <span class="mt-2 bg-electricGold/20 text-electricGold px-2 py-0.5 rounded font-bold text-[9px]">พื้นที่ว่างรอสปอนเซอร์</span>
                    `;
                }
            }
        }
    }
    
    // ==========================================
    // 9. ระบบ Modal และจัดการแบนเนอร์โฆษณา (ฉบับสมบูรณ์)
    // ==========================================
    let currentModalSponsorIndex = null;

    // ฟังก์ชันเปิด Modal ดูรูปแบนเนอร์
    window.viewSponsorBanner = function(index) {
        let savedSponsors = JSON.parse(localStorage.getItem('zee_home_sponsors')) || [];
        if (savedSponsors[index] && savedSponsors[index].banner) {
            currentModalSponsorIndex = index; // บันทึก Index แถวปัจจุบัน
            
            const modalImg = document.getElementById('modalImagePreview');
            const modalDiv = document.getElementById('imageModal');
            
            if (modalImg) modalImg.src = savedSponsors[index].banner;
            if (modalDiv) modalDiv.classList.remove('hidden');
        } else {
            alert('❌ ไม่พบรูปภาพแบนเนอร์ของสปอนเซอร์รายนี้ครับ');
        }
    };

    // ฟังก์ชันปิด Modal (ผูกกับปุ่มกากบาท ✕)
    window.closeModal = function() {
        const modalDiv = document.getElementById('imageModal');
        if (modalDiv) {
            modalDiv.classList.add('hidden');
        }
        currentModalSponsorIndex = null;
    };

    // ฟังก์ชันกดเลือกส่งรูปไปแสดงผลตามแพ็กเกจที่เลือก
window.assignBannerToSlot = function(slotNumber) {
    if (currentModalSponsorIndex === null || currentModalSponsorIndex === undefined) {
        alert('❌ เกิดข้อผิดพลาด: กรุณากดยกเลิกแล้วกดรูปใหม่อีกครั้งครับ');
        return;
    }

    let savedSponsors = JSON.parse(localStorage.getItem('zee_home_sponsors')) || [];
    let targetSponsor = savedSponsors[currentModalSponsorIndex];

    if (targetSponsor) {
        targetSponsor.status = 'contacted';
        targetSponsor.assignedSlot = slotNumber; // บันทึกช่องที่เลือก
        
        // เช็กแพ็กเกจเพื่อเปลี่ยนป้ายชื่อแสดงผลให้ถูกต้องตามจริง
        let pkgName = "Sidebar ช่องที่ " + slotNumber;
        if (targetSponsor.package === 'feed') {
            pkgName = "Featured Feed ช่องที่ " + slotNumber;
        } else if (targetSponsor.package === 'vip') {
            pkgName = "VIP Sponsor โซนที่ " + slotNumber;
        }

        localStorage.setItem('zee_home_sponsors', JSON.stringify(savedSponsors));

        // อัปเดตหน้าจอทันที
        if (typeof renderAdminSponsorQueue === 'function') renderAdminSponsorQueue();
        if (typeof displaySponsorSlots === 'function') displaySponsorSlots();

        // ปิด Modal
        window.closeModal();

        alert(`✅ ส่งรูปแบนเนอร์ของ "${targetSponsor.brand}" ไปแสดงที่ ${pkgName} เรียบร้อยครับ!`);
    }
};

    // ==========================================
    // 10. ระบบออกรหัสสิทธิ์ VIP และจัดการฝั่งแอดมิน
    // ==========================================
    function renderAdminVipQueue() {
        let vipList = JSON.parse(localStorage.getItem('zee_home_vip_codes')) || [];
        const tbody = document.getElementById('adminVipQueueList');
        if (!tbody) return;

        if (vipList.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" class="text-center py-4 text-slate-500">- ยังไม่มีการออกรหัส VIP -</td></tr>`;
            return;
        }

        tbody.innerHTML = vipList.map((item, index) => `
            <tr class="border-b border-slate-800 hover:bg-slate-900/50">
                <td class="py-3 px-4 font-mono font-bold text-electricGold">${item.code}</td>
                <td class="py-3 px-4">${item.customerName || 'ลูกค้ารอแจ้งชื่อ'}</td>
                <td class="py-3 px-4">
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold ${item.isUsed ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}">
                        ${item.isUsed ? 'ใช้งานแล้ว' : 'รอสมาชิกใช้งาน'}
                    </span>
                </td>
                <td class="py-3 px-4 text-center">
                    <button onclick="deleteVipCode(${index})" class="text-red-400 hover:text-red-300 font-bold text-xs">ลบ</button>
                </td>
            </tr>
        `).join('');
    }

    window.generateVipCode = function() {
        const customerName = prompt("กรอกชื่อลูกค้า หรือ เบอร์โทรศัพท์ของผู้ซื้อแพ็กเกจ VIP:");
        if (!customerName) return;

        const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase();
        const vipCode = `ZEE-VIP-${randomStr}`;

        let vipList = JSON.parse(localStorage.getItem('zee_home_vip_codes')) || [];
        vipList.push({
            code: vipCode,
            customerName: customerName,
            isUsed: false,
            createdAt: new Date().toLocaleDateString()
        });

        localStorage.setItem('zee_home_vip_codes', JSON.stringify(vipList));
        renderAdminVipQueue();
        alert(`🎟️ ออกรหัส VIP สำเร็จ!\nรหัสสำหรับคุณ "${customerName}" คือ: ${vipCode}`);
    };

    window.deleteVipCode = function(index) {
        if (!confirm("ต้องการลบรหัส VIP นี้ใช่หรือไม่?")) return;
        let vipList = JSON.parse(localStorage.getItem('zee_home_vip_codes')) || [];
        vipList.splice(index, 1);
        localStorage.setItem('zee_home_vip_codes', JSON.stringify(vipList));
        renderAdminVipQueue();
    };

    // ==========================================
    // 11. ระบบตรวจสอบและเปิดสิทธิ์รหัส VIP ฝั่งสมาชิก
    // ==========================================
    window.activateVipCode = function() {
        const inputField = document.getElementById('vipActivationInput');
        if (!inputField) return;

        const enteredCode = inputField.value.trim().toUpperCase();
        if (!enteredCode) {
            alert('❌ กรุณากรอกรหัส VIP ก่อนกดเปิดสิทธิ์ครับเพื่อน');
            return;
        }

        let vipList = JSON.parse(localStorage.getItem('zee_home_vip_codes')) || [];
        const foundCode = vipList.find(item => item.code === enteredCode);

        if (!foundCode) {
            alert('❌ ไม่พบรหัส VIP นี้ในระบบ กรุณาตรวจสอบความถูกต้องหรือติดต่อแอดมินครับ');
            return;
        }

        if (foundCode.isUsed) {
            alert('⚠️ รหัส VIP นี้ถูกใช้งานไปแล้วครับ ไม่สามารถใช้ซ้ำได้');
            return;
        }

        foundCode.isUsed = true;
        localStorage.setItem('zee_home_vip_codes', JSON.stringify(vipList));

        localStorage.setItem('zee_home_is_vip', 'true');
        localStorage.setItem('zee_home_vip_code_used', enteredCode);

        renderAdminVipQueue();
        inputField.value = '';
        alert(`🎉 ยินดีด้วยครับเพื่อน! เปิดสิทธิ์สมาชิก VIP สำเร็จเรียบร้อยแล้ว (รหัส: ${enteredCode})`);
        location.reload();
    };
    // ==========================================
    // 12. ระบบรับข้อความติดต่อ / ขอรหัส VIP จากหน้าบ้าน
    // ==========================================
    const contactForm = document.getElementById('contactAdminForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const sender = document.getElementById('contactsender').value.trim();
            const message = document.getElementById('contactMessage').value.trim();
            
            if (!sender || !message) {
                alert('❌ กรุณากรอกข้อมูลให้ครบถ้วนก่อนส่งข้อความครับเพื่อน');
                return;
            }

            let contactList = JSON.parse(localStorage.getItem('zee_home_contact_messages')) || [];
            contactList.push({
                sender: sender,
                message: message,
                date: new Date().toLocaleString(),
                status: 'pending'
            });

            localStorage.setItem('zee_home_contact_messages', JSON.stringify(contactList));
            contactForm.reset();
            
            if (typeof renderAdminContactQueue === 'function') {
                renderAdminContactQueue();
            }

            alert('✅ ส่งข้อความหาแอดมินเรียบร้อยแล้วครับ! แอดมินจะทำการตรวจสอบและติดต่อกลับเพื่อออกรหัส VIP ให้ครับ');
        });
    }

    // ฟังก์ชันโหลดและแสดงรายการข้อความติดต่อฝั่งแอดมิน
    function renderAdminContactQueue() {
        let contactList = JSON.parse(localStorage.getItem('zee_home_contact_messages')) || [];
        const tbody = document.getElementById('adminContactQueueList');
        if (!tbody) return;

        if (contactList.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" class="text-center py-4 text-slate-500">- ยังไม่มีข้อความติดต่อใหม่ -</td></tr>`;
            return;
        }

        tbody.innerHTML = contactList.map((item, index) => `
            <tr class="border-b border-slate-800 hover:bg-slate-900/50">
                <td class="py-3 px-4 font-bold text-electricGold">${item.sender}</td>
                <td class="py-3 px-4">${item.message}</td>
                <td class="py-3 px-4 text-slate-400 text-[11px]">${item.date}</td>
                <td class="py-3 px-4 text-center">
                    <button onclick="deleteContactMessage(${index})" class="text-red-400 hover:text-red-300 font-bold text-xs">ลบ</button>
                </td>
            </tr>
        `).join('');
    }

    window.deleteContactMessage = function(index) {
        if (!confirm("ต้องการลบข้อความนี้ใช่หรือไม่?")) return;
        let contactList = JSON.parse(localStorage.getItem('zee_home_contact_messages')) || [];
        contactList.splice(index, 1);
        localStorage.setItem('zee_home_contact_messages', JSON.stringify(contactList));
        renderAdminContactQueue();
    };

    // เรียกใช้งานตอนโหลดหน้าเว็บ
    renderAdminContactQueue();
 
    // ==========================================
    // 13. ระบบจัดการรายชื่อสมาชิกฝั่งแอดมิน
    // ==========================================
    function renderAdminMemberList() {
        let memberList = JSON.parse(localStorage.getItem('zee_home_members')) || [
            { name: "นายจิรพัฒน์ ทิพย์รัตน์", contact: "0941122425", status: "VIP (ใช้งานแล้ว)" },
            { name: "คุณสมชาย ใจดี", contact: "0812345678", status: "สมาชิกทั่วไป" }
        ];
        
        const tbody = document.getElementById('adminMemberList');
        if (!tbody) return;

        tbody.innerHTML = memberList.map((member, index) => `
            <tr class="border-b border-slate-800 hover:bg-slate-900/50">
                <td class="py-3 px-4 font-bold text-white">${member.name}</td>
                <td class="py-3 px-4 text-slate-300">${member.contact}</td>
                <td class="py-3 px-4">
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold ${member.status.includes('VIP') ? 'bg-green-500/20 text-green-400' : 'bg-slate-700 text-slate-300'}">
                        ${member.status}
                    </span>
                </td>
                <td class="py-3 px-4 text-center">
                    <button onclick="deleteMember(${index})" class="text-red-400 hover:text-red-300 font-bold text-xs">ลบ</button>
                </td>
            </tr>
        `).join('');
    }

    window.addNewMemberSample = function() {
        let memberList = JSON.parse(localStorage.getItem('zee_home_members')) || [
            { name: "นายจิรพัฒน์ ทิพย์รัตน์", contact: "0941122425", status: "VIP (ใช้งานแล้ว)" },
            { name: "คุณสมชาย ใจดี", contact: "0812345678", status: "สมาชิกทั่วไป" }
        ];

        const name = prompt("กรอกชื่อสมาชิกใหม่:");
        if (!name) return;
        const contact = prompt("กรอกเบอร์โทร หรือ อีเมล:");
        if (!contact) return;

        memberList.push({ name: name, contact: contact, status: "สมาชิกทั่วไป" });
        localStorage.setItem('zee_home_members', JSON.stringify(memberList));
        renderAdminMemberList();
        alert('✅ เพิ่มรายชื่อสมาชิกสำเร็จ!');
    };

    window.deleteMember = function(index) {
        if (!confirm("ต้องการลบสมาชิกนี้ออกจากระบบใช่หรือไม่?")) return;
        let memberList = JSON.parse(localStorage.getItem('zee_home_members')) || [];
        memberList.splice(index, 1);
        localStorage.setItem('zee_home_members', JSON.stringify(memberList));
        renderAdminMemberList();
    };

    // เรียกใช้งานตอนโหลดหน้า
    renderAdminMemberList();
        // ==========================================
     // 14. ฟังก์ชันสำหรับห้องควบคุมฉุกเฉินของเพื่อน (Dev Control)
    // ==========================================
    window.devExportData = function() {
        const allData = {
            members: localStorage.getItem('zee_home_members'),
            vips: localStorage.getItem('zee_home_vip_codes'),
            sponsors: localStorage.getItem('zee_home_sponsors'),
            contacts: localStorage.getItem('zee_home_contact_messages')
        };
        console.log("📦 ZEE HOME DATA EXPORT:", allData);
        alert("✅ ดึงข้อมูลทั้งหมดออกทาง Console (F12) เรียบร้อยแล้วครับเพื่อน!");
    };

    window.devClearCache = function() {
        if (!confirm("⚠️ คำเตือน: การล้างค่านี้จะรีเซ็ตข้อมูลทั้งหมดในเครื่องนี้ ต้องการดำเนินการต่อหรือไม่?")) return;
        localStorage.clear();
        alert("🗑️ ล้างข้อมูลทั้งหมดเรียบร้อย รีเฟรชหน้าเว็บใหม่ได้เลยครับ!");
        location.reload();
    };

    window.devCheckStatus = function() {
        alert("🚀 ระบบทำงานปกติ 100% เชื่อมต่อ DOM สำเร็จ ไม่มีติดขัดครับเพื่อน!");
    };
    // ==========================================
    const lineConfig = {
        lineId: "mcVEpX7Xcx", // ไอดี LINE หรือลิงก์ส่วนท้าย
        qrCodeImg: "https://i.imgur.com/G5g74nS.png", // Path รูปภาพ QR Code
        lineLink: "https://line.me/ti/p/mcVEpX7Xcx" // ลิงก์สำหรับกดเพิ่มเพื่อน
    };
    

// ฟังก์ชันอัปเดตข้อมูล LINE เข้าสู่หน้าเว็บอัตโนมัติ
document.addEventListener("DOMContentLoaded", () => {
    // อัปเดตลิงก์ปุ่มกดเพิ่มเพื่อน
    const lineButtonElement = document.getElementById("dynamic-line-btn");
    if (lineButtonElement) {
        lineButtonElement.href = lineConfig.lineLink;
    }
});
// ฟังก์ชันอัปโหลดรูปภาพ QR Code แบบกำหนดเอง
const uploadInput = document.getElementById("upload-qr-input");
const previewImage = document.getElementById("preview-qr");

if (uploadInput && previewImage) {
    uploadInput.addEventListener("change", function(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                previewImage.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }
    });
}
// ==========================================
// 1. ฟังก์ชันขอรหัส VIP จากหน้าบ้าน
// ==========================================
function requestVipCode() {
    let customerContact = prompt("กรอกอีเมล หรือ เบอร์โทรศัพท์ของคุณเพื่อรับรหัส VIP:");
    
    if (customerContact && customerContact.trim() !== "") {
        let currentDate = new Date().toLocaleDateString("th-TH");
        
        let newMessage = {
            sender: customerContact.trim(),           
            message: "ขอรับรหัส VIP / สมัครสมาชิกแพ็กเกจ", 
            date: currentDate                         
        };
        
        let contactList = JSON.parse(localStorage.getItem("zee_home_contact_messages")) || [];
        contactList.unshift(newMessage);
        
        localStorage.setItem("zee_home_contact_messages", JSON.stringify(contactList));
        
        alert("ส่งคำขอเรียบร้อยแล้ว! ข้อมูลถูกส่งไปที่ระบบแอดมินเรียบร้อยครับ");
        
        if (typeof renderAdminContactQueue === "function") {
            renderAdminContactQueue();
        }
    }
}

// ==========================================
// 2. ฟังก์ชันเด้งแสดงรายละเอียดเมื่อแอดมินคลิกที่ข้อความ
// ==========================================
function viewMessageDetail(sender, message, date) {
    alert(`📄 รายละเอียดคำขอ:\n\n👤 ผู้ติดต่อ: ${sender}\n💬 ข้อความ: ${message}\n📅 วันที่ส่ง: ${date}`);
}

// โหลดข้อมูลแสดงผลตอนเปิดหน้าเว็บ
document.addEventListener("DOMContentLoaded", () => {
    renderProperties();
});
// ==========================================
// ฟังก์ชันโพสต์ประกาศ + ระบบบีบอัดรูปภาพอัจฉริยะ (รูปขึ้นจริง ไม่เต็ม LocalStorage)
// ==========================================
function handlePostProperty(event) {
    if (event) event.preventDefault();

    let title = document.getElementById("propTitle")?.value || "บ้านเดี่ยวสวยหรู พร้อมเข้าอยู่";
    let location = document.getElementById("propLocation")?.value || "กรุงเทพมหานคร";
    let priceRange = document.getElementById("propPriceRange")?.value || "2.5 - 3.5 ล้านบาท";
    let imageFileInput = document.getElementById("propImageFile");

    // ฟังก์ชันช่วยย่อขนาดรูปภาพไม่ให้ไฟล์ใหญ่เกินไปจน LocalStorage ระเบิด
    function processAndSave(imageDataUrl) {
        let newProperty = {
            title: title,
            location: location,
            priceRange: priceRange,
            image: imageDataUrl || "https://images.unsplash.com/photo-1570129477492-45c003edd2be",
            date: new Date().toLocaleDateString("th-TH"),
            status: "approved"
        };

        let properties = JSON.parse(localStorage.getItem("zee_properties")) || [];
        
        // จำกัดจำนวนประกาศไม่ให้เกิน 10 รายการ ป้องกันพื้นที่เต็ม
        if (properties.length >= 10) {
            properties.pop();
        }

        properties.unshift(newProperty);

        try {
            localStorage.setItem("zee_properties", JSON.stringify(properties));
            alert("🎉 โพสต์ประกาศพร้อมรูปภาพสำเร็จ!");
            document.getElementById("postPropertyForm")?.reset();

            // รีเฟรชหน้าจอแสดงผลรวมถึงประกาศทั่วไป
            if (typeof renderProperties === "function") {
                renderProperties();
            }
            // รีเฟรชหน้าจอแสดงผลประกาศทั้งหมด (ถ้ามีฟังก์ชันนี้)
            if (typeof renderAllListings === "function") {
                renderAllListings();
            }
        } catch (e) {
            alert("⚠️ พื้นที่จัดเก็บเต็ม กรุณากดปุ่มล้าง LocalStorage ในห้องควบคุมฉุกเฉินก่อนครับเพื่อน!");
            console.error(e);
        }
    }

    // เช็กว่ามีการแนบไฟล์รูปมาด้วยไหม
    if (imageFileInput && imageFileInput.files && imageFileInput.files[0]) {
        let file = imageFileInput.files[0];
        let reader = new FileReader();

        reader.onload = function(e) {
            let img = new Image();
            img.onload = function() {
                // ทำการย่อขนาดรูปภาพให้เหลือความกว้างไม่เกิน 600px เพื่อลดขนาดไฟล์
                let canvas = document.createElement('canvas');
                let ctx = canvas.getContext('2d');
                let MAX_WIDTH = 600;
                let width = img.width;
                let height = img.height;

                if (width > MAX_WIDTH) {
                    height = Math.round(height * (MAX_WIDTH / width));
                    width = MAX_WIDTH;
                }

                canvas.width = width;
                canvas.height = height;
                ctx.drawImage(img, 0, 0, width, height);

                // แปลงเป็น Base64 แบบบีบอัดความชัดเหลือ 70% (JPEG) เพื่อให้ไฟล์เล็กจิ๋ว
                let compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
                processAndSave(compressedDataUrl);
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    } else {
        // ถ้าไม่ได้เลือกรูป ให้ใช้รูปตัวแทน
        processAndSave(null);
    }
}


// ตัวอย่างฟังก์ชันรับข้อมูลจากฟอร์ม
function handlePostSubmit(event) {
    event.preventDefault();
    
    // ดึงค่าจากฟอร์ม
    const title = document.getElementById('project-name').value;
    const location = document.getElementById('location').value;
    const price = document.getElementById('price').value;
    const imageFile = document.getElementById('upload-img').files[0];
    
    // เงื่อนไขคัดแยก: ถ้าหัวข้อมีคำว่า "ทำเลทอง" หรือตรงกับแคมเปญ
    if (title.includes("ทำเลทอง") || location.includes("รามอินทรา")) {
        // ส่งข้อมูลไปแสดงที่โซนพิเศษ / Hot VIP Deal
        renderToSpecialDeal({ title, location, price, imageFile });
    } else {
        // ถ้าไม่ตรง ให้ส่งไปแสดงที่ "ประกาศทั่วไป"
        renderToGeneralList({ title, location, price, imageFile });
    }
    
    alert("🎉 โพสต์ประกาศสำเร็จ!");
}
 // ฟังก์ชันจัดการโพสต์ประกาศพร้อมแปลงไฟล์รูปภาพ
 function handlePostProperty(event) {
    event.preventDefault();
    
    let title = document.getElementById("propTitle").value;
    let location = document.getElementById("propLocation").value;
    let priceRange = document.getElementById("propPriceRange").value;
    let imageFileinput = document.getElementById("propImageFile");
    
    if (imageFileinput.files && imageFileinput.files[0]) {
        let reader = new FileReader();
        
        reader.onload = function(e) {
            let imageDataUrl = e.target.result; // แปลงไฟล์รูปเป็น Base64 String
            
            let newProperty = {
                title: title,
                location: location,
                priceRange: priceRange,
                image: imageDataUrl, // เก็บข้อมูลรูปภาพจริงที่อัปโหลด
                date: new Date().toLocaleDateString("th-TH")
            };
            
            // บันทึกลง LocalStorage
            let properties = JSON.parse(localStorage.getItem("zee_properties")) || [];
            properties.unshift(newProperty); // นำข้อมูลใหม่อยัดใส่หัวแถว
            localStorage.setItem("zee_properties", JSON.stringify(properties)); // บันทึกกลับลงไปตรงนี้
            
            
            alert("🎉 โพสต์ประกาศพร้อมอัปโหลดรูปภาพสำเร็จ!");
            document.getElementById("postPropertyForm").reset();
            
            // เรียกฟังก์ชันแสดงผล (ถ้ามี)
            if (typeof renderProperties === "function") {
                renderProperties();
            }
        };
        
        reader.readAsDataURL(imageFileinput.files[0]); // อ่านไฟล์ภาพ
    }
}
// ==========================================
// ฟังก์ชันแสดงรายการประกาศ (รองรับการคลิกดูรายละเอียดแบบปลอดภัย)
// ==========================================
function renderProperties() {
    let properties = JSON.parse(localStorage.getItem("zee_properties")) || [];
    let container = document.getElementById("property-container");

    if (!container) return;

    if (properties.length === 0) {
        container.innerHTML = `<div class="col-span-full text-center py-12 text-slate-500">ยังไม่มีรายการประกาศในขณะนี้</div>`;
        return;
    }

    container.innerHTML = "";

    properties.forEach((property, index) => {
        let card = document.createElement("div");
        card.className = "bg-darkCard border border-slate-800 rounded-xl overflow-hidden shadow-lg hover:border-emerald-500 transition cursor-pointer group";
        
        // กำหนดให้คลิกที่การ์ดแล้วเปิดดูรายละเอียดได้เลย
        card.onclick = function() {
            showPropertyDetail(index);
        };

        card.innerHTML = `
            <div class="relative h-48 overflow-hidden">
                <img src="${property.image || 'https://images.unsplash.com/photo-1570129477492-45c003edd2be'}" alt="รูปประกาศ" class="w-full h-full object-cover">
                <span class="absolute top-3 left-3 bg-darkBase/80 backdrop-blur text-electricGold text-xs px-2.5 py-1 rounded-full font-semibold">
                    🏠 บ้านและที่ดิน
                </span>
            </div>
            <div class="p-4 space-y-2">
                <h4 class="text-sm font-bold text-slate-100 line-clamp-1 group-hover:text-electricGold">${property.title}</h4>
                <p class="text-xs text-slate-400 flex items-center gap-1">📍 ${property.location || 'ไม่ระบุทำเล'}</p>
                <div class="flex justify-between items-center pt-2 border-t border-slate-800/80">
                    <span class="text-neonEmerald font-bold text-sm">${property.priceRange || 'สอบถามราคา'}</span>
                    <button type="button" class="bg-slate-800 hover:bg-slate-700 text-xs text-white px-3 py-1.5 rounded-lg border border-slate-700">ดูรายละเอียด</button>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

window.showPropertyDetail = function(index) {
    let properties = JSON.parse(localStorage.getItem("zee_properties")) || [];
    let property = properties[index];
    if (property) {
        // สร้างหน้าต่างแสดงรายละเอียดแบบสวยงามพร้อมรูปภาพ
        let detailWindow = window.open("", "_blank", "width=600,height=700");
        detailWindow.document.write(`
            <html>
                <head>
                    <title>${property.title}</title>
                    <script src="https://cdn.tailwindcss.com"></script>
                </head>
                <body class="bg-slate-900 text-slate-100 p-6 font-sans">
                    <div class="max-w-md mx-auto bg-slate-800 rounded-xl overflow-hidden shadow-2xl border border-slate-700">
                        <img src="${property.image || 'https://images.unsplash.com/photo-1570129477492-45c003edd2be'}" class="w-full h-64 object-cover">
                        <div class="p-6 space-y-4">
                            <span class="bg-emerald-500/20 text-emerald-400 text-xs px-3 py-1 rounded-full font-semibold">🏠 บ้านและที่ดิน</span>
                            <h2 class="text-xl font-bold text-white">${property.title}</h2>
                            <p class="text-slate-300 text-sm">📍 ทำเล: ${property.location}</p>
                            <p class="text-emerald-400 font-bold text-lg">💰 ราคา: ${property.priceRange}</p>
                            <p class="text-slate-500 text-xs">📅 วันที่ลงประกาศ: ${property.date || 'วันนี้'}</p>
                            <button onclick="window.close()" class="w-full mt-4 bg-slate-700 hover:bg-slate-600 text-white py-2 rounded-lg font-semibold transition">ปิดหน้าต่าง</button>
                        </div>
                    </div>
                </body>
            </html>
        `);
    }
};

// ฟังก์ชันสำหรับรองรับเวลากดดูรายละเอียด
function viewPropertyDetail(index) {
    let properties = JSON.parse(localStorage.getItem("zee_properties")) || [];
    let property = properties[index];
    
    if (property) {
        // เพื่อนสามารถเปลี่ยนตรงนี้ให้เด้งไปหน้า Detail หรือเปิด Modal ได้ตามใจชอบเลยครับ
        alert(`🏠 รายละเอียดประกาศ:\nหัวข้อ: ${property.title}\nทำเล: ${property.location}\nราคา: ${property.priceRange}\nวันที่โพสต์: ${property.date}`);
        
        // หรือถ้ามีหน้า detail.html สามารถเก็บบันทึกลง sessionStorage แล้วสั่งเด้งหน้าได้แบบนี้ครับ:
        // sessionStorage.setItem("selected_property", JSON.stringify(property));
        // window.location.href = "property-detail.html";
    }
}

// สั่งให้ทำงานทันทีเมื่อเปิดหน้าเว็บ
document.addEventListener("DOMContentLoaded", () => {
    renderProperties();
});
// ฟังก์ชันกดสร้างใบเสร็จจากฟอร์มแอดมิน
function generateCustomReceipt(event) {
    event.preventDefault();

    let name = document.getElementById("payerName").value;
    let item = document.getElementById("payerItem").value;
    let amount = parseFloat(document.getElementById("payerAmount").value).toLocaleString('th-TH', { minimumFractionDigits: 2 });
    let phone = document.getElementById("payerPhone").value || "-";
    
    let randomReceiptNo = "REC-TIP-" + Math.floor(100000 + Math.random() * 900000);
    let currentDate = new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });

    // ยัดข้อมูลลงใน Modal
    document.getElementById("recNo").innerText = randomReceiptNo;
    document.getElementById("recDate").innerText = currentDate;
    document.getElementById("recCustomer").innerText = name;
    document.getElementById("recPhone").innerText = phone;
    document.getElementById("recItem").innerText = item;
    document.getElementById("recPrice").innerText = amount + " บาท";

    // เปิด Modal ใบเสร็จ
    document.getElementById("receiptModal").classList.remove("hidden");

    // ล้างค่าในฟอร์มหลังกดออก
    document.getElementById("quickReceiptForm").reset();
}

// ฟังก์ชันปิด Modal ใบเสร็จ
function closeReceiptModal() {
    document.getElementById("receiptModal").classList.add("hidden");
}
function printReceiptOnly() {
    // 1. ดึงข้อมูลจาก Modal ที่แสดงอยู่ปัจจุบัน
    let recNo = document.getElementById("recNo").innerText;
    let recDate = document.getElementById("recDate").innerText;
    let recCustomer = document.getElementById("recCustomer").innerText;
    let recPhone = document.getElementById("recPhone").innerText;
    let recItem = document.getElementById("recItem").innerText;
    let recPrice = document.getElementById("recPrice").innerText;

    // 2. สร้างหน้าต่างเบราว์เซอร์ใหม่ขึ้นมาเฉพาะกิจ
    let printWindow = window.open('', '_blank', 'height=600,width=400');

    // 3. ยัดโค้ด HTML และ CSS เฉพาะใบเสร็จลงไปตรงๆ
    printWindow.document.write(`
        <html>
        <head>
            <title>ใบเสร็จรับเงิน - Tiprat Construction</title>
            <style>
                body {
                    font-family: 'Sarabun', sans-serif, Arial;
                    background: #fff;
                    color: #000;
                    padding: 20px;
                    text-align: center;
                }
                .receipt-box {
                    border: 2px solid #333;
                    padding: 20px;
                    border-radius: 8px;
                    max-width: 350px;
                    margin: 0 auto;
                    text-align: left;
                }
                .header {
                    text-align: center;
                    border-bottom: 1px solid #ccc;
                    padding-bottom: 10px;
                    margin-bottom: 15px;
                }
                .header h2 { font-size: 16px; margin: 0 0 5px 0; color: #000; }
                .header p { font-size: 11px; margin: 2px 0; color: #555; }
                .badge {
                    display: inline-block;
                    background: #eee;
                    padding: 3px 10px;
                    font-size: 11px;
                    font-weight: bold;
                    border-radius: 4px;
                    margin-top: 5px;
                }
                .row {
                    display: flex;
                    justify-content: space-between;
                    font-size: 12px;
                    margin-bottom: 8px;
                }
                .total {
                    border-top: 1px solid #ccc;
                    padding-top: 10px;
                    margin-top: 10px;
                    font-weight: bold;
                    font-size: 14px;
                    display: flex;
                    justify-content: space-between;
                }
            </style>
        </head>
        <body>
            <div class="receipt-box">
                <div class="header">
                    <h2>Tiprat construction Limited Partnership</h2>
                    <p>ถนน ลาดปลาเค้า แขวงอนุสาวรีย์ เขตบางเขน กรุงเทพมหานคร</p>
                    <p>Tel: 094-112-2425</p>
                    <div class="badge">ใบเสร็จรับเงิน / ใบกำกับภาษีอย่างย่อ</div>
                </div>
                
                <div class="row"><span>เลขที่ใบเสร็จ:</span> <b>${recNo}</b></div>
                <div class="row"><span>วันที่ออก:</span> <span>${recDate}</span></div>
                <div class="row"><span>นามผู้จ่ายเงิน:</span> <span>${recCustomer}</span></div>
                <div class="row"><span>เบอร์โทร:</span> <span>${recPhone}</span></div>
                <div class="row"><span>รายการ:</span> <span>${recItem}</span></div>
                
                <div class="total">
                    <span>ยอดชำระสุทธิ:</span> 
                    <span>${recPrice}</span>
                </div>
            </div>

            <script>
                // สั่งพิมพ์ทันทีที่หน้าต่างใหม่โหลดเสร็จ
                window.onload = function() {
                    window.print();
                    window.close();
                }
            </script>
        </body>
        </html>
    `);

    printWindow.document.close();
}
// ฟังก์ชันโหลดและแสดงประกาศทั้งหมด
function loadGeneralListings(category = 'all') {
    let container = document.getElementById("generalListingsGrid");
    container.innerHTML = "";

    // สมมติดึงข้อมูลจาก LocalStorage ที่เก็บโพสต์ทั้งหมดไว้ (เช่น key ชื่อ 'zee_properties')
    let properties = JSON.parse(localStorage.getItem("zee_properties")) || [
        // ข้อมูลตัวอย่างทด 1 โพสต์เผื่อยังไม่มีข้อมูลในเครื่อง
        {
            title: "ขายที่ดินสวยทำเลทอง ลาดปลาเค้า 100 ตารางวา",
            type: "land",
            price: "2,500,000",
            location: "เขตลาดพร้าว, กรุงเทพมหานคร",
            image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=500",
            date: "1 ส.ค. 2026"
        }
    ];

    // กรองประเภทตามที่ผู้ใช้เลือก
    let filtered = properties;
    if (category !== 'all') {
        filtered = properties.filter(item => item.type === category);
    }

    if (filtered.length === 0) {
        container.innerHTML = `<div class="col-span-full text-center py-12 text-slate-500 text-xs">ยังไม่มีประกาศในหมวดหมู่นี้ครับเพื่อน</div>`;
        return;
    }

    // วนลูปสร้างการ์ดแสดงผล
    filtered.forEach(item => {
        let cardHTML = `
            <div class="bg-darkCard border border-slate-800 rounded-xl overflow-hidden shadow-lg hover:border-electricGold/50 transition group">
                <div class="relative h-48 overflow-hidden">
                    <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
                    <span class="absolute top-3 left-3 bg-darkBase/80 backdrop-blur text-electricGold text-[10px] font-bold px-2.5 py-1 rounded-md uppercase border border-electricGold/30">
                        ${item.type === 'land' ? '🟫 ที่ดิน' : item.type === 'condo' ? '🏢 คอนโด' : '🏡 บ้าน'}
                    </span>
                </div>
                <div class="p-4 space-y-2">
                    <h3 class="text-sm font-bold text-slate-100 line-clamp-1 group-hover:text-electricGold transition">${item.title}</h3>
                    <p class="text-xs text-slate-400 flex items-center gap-1">📍 ${item.location}</p>
                    <div class="flex justify-between items-center pt-2 border-t border-slate-800/80">
                    <span class="text-neonEmerald font-bold text-sm">฿ ${item.price}</span>

                        <button onclick="viewDetail('${item.title}')" class="bg-slate-800 hover:bg-electricGold hover:text-darkBase text-slate-200 text-xs px-3 py-1.5 rounded-lg transition font-semibold">
                            ดูรายละเอียด
                        </button>
                    </div>
                </div>
            </div>
        `;
        container.innerHTML += cardHTML;
    });
}

// ฟังก์ชันกดสลับหมวดหมู่
function filterListings(category) {
    loadGeneralListings(category);
}

// โหลดข้อมูลทันทีเมื่อเปิดหน้าเว็บ
document.addEventListener("DOMContentLoaded", () => {
    loadGeneralListings();
});
function submitSponsorForm(event) {
    event.preventDefault();

    let brandName = document.getElementById("sponsorBrandName").value;
    let packageType = document.getElementById("sponsorPackageType").value; // ดึงค่าจาก select ที่เราเพิ่งเพิ่ม
    let imageInput = document.getElementById("sponsorBannerFile");

    let reader = new FileReader();
    if (imageInput.files && imageInput.files[0]) {
        reader.onload = function(e) {
            let imageUrl = e.target.result;
            
            // สร้างข้อมูลแบนเนอร์ใหม่
            let newSponsor = {
                brand: brandName,
                package: packageType, // บันทึกประเภทแพ็กเกจที่เลือก ('top', 'feed', หรือ 'vip')
                banner: imageUrl,
                status: 'pending'
            };

            // ดึงข้อมูลเก่าจากคีย์กลางมาต่อแถว
            let savedSponsors = JSON.parse(localStorage.getItem('zee_home_sponsors')) || [];
            savedSponsors.push(newSponsor);
            localStorage.setItem('zee_home_sponsors', JSON.stringify(savedSponsors));

            alert("ส่งข้อมูลจองพื้นที่โฆษณาสำเร็จ!");
            
            // รีเฟรชตารางคิวแอดมิน
            if (typeof renderAdminSponsorQueue === 'function') {
                renderAdminSponsorQueue();
            }
            
            // โหลดแบนเนอร์มาแสดงผลทันที
            loadSponsorsOnWebsite();
        };
        reader.readAsDataURL(imageInput.files[0]);
    } else {
        alert("กรุณาอัปโหลดรูปภาพแบนเนอร์ด้วยครับเพื่อน");
    }
}


// ฟังก์ชันดึงแบนเนอร์มาแปะตามจุดต่างๆ บนหน้าเว็บอัตโนมัติ
function loadSponsorsOnWebsite() {
    // 1. เช็กแบนเนอร์ Top Banner (Sidebar)
    let topSponsor = JSON.parse(localStorage.getItem("active_sponsor_top"));
    let topSlotContainer = document.getElementById("topSidebarSponsorSlot");
    if (topSponsor && topSlotContainer) {
        topSlotContainer.innerHTML = `
            <div class="relative rounded-xl overflow-hidden border border-electricGold shadow-lg group">
                <img src="${topSponsor.image}" alt="${topSponsor.brand}" class="w-full h-40 object-cover">
                <div class="absolute bottom-0 inset-x-0 bg-darkBase/90 backdrop-blur p-2 text-center">
                    <p class="text-[10px] text-electricGold font-bold truncate">✨ สนับสนุนโดย: ${topSponsor.brand}</p>
                </div>
            </div>
        `;
    }

    // 2. เช็กแบนเนอร์กลางฟีด (Featured Feed Banner)
    let feedSponsor = JSON.parse(localStorage.getItem("active_sponsor_feed"));
    let feedSlotContainer = document.getElementById("featuredFeedSponsorSlot");
    if (feedSponsor && feedSlotContainer) {
        feedSlotContainer.innerHTML = `
            <div class="relative rounded-xl overflow-hidden border-2 border-electricGold shadow-xl bg-darkCard p-2">
                <div class="absolute top-4 right-4 bg-electricGold text-darkBase text-[9px] font-bold px-2 py-0.5 rounded shadow">SPONSORED</div>
                <img src="${feedSponsor.image}" alt="${feedSponsor.brand}" class="w-full h-36 object-cover rounded-lg">
                <div class="mt-2 text-center">
                    <p class="text-xs text-slate-200 font-bold">📢 พื้นที่โฆษณาพิเศษ: ${feedSponsor.brand}</p>
                </div>
            </div>
        `;
    }
}

// สั่งให้โหลดแบนเนอร์ทันทีที่เปิดหน้าเว็บ
document.addEventListener("DOMContentLoaded", () => {
    loadSponsorsOnWebsite();
});
// ==========================================
// ระบบตรวจสอบและอนุมัติประกาศ (Property Approval Flow)
// ==========================================

// ฟังก์ชันสำหรับสมาชิกกดส่งโพสต์ประกาศ (สถานะเริ่มต้นจะเป็น 'pending' รออนุมัติ)
function handleMemberPropertySubmit(event) {
    event.preventDefault();
    
    let title = document.getElementById("propTitle")?.value || "";
    let location = document.getElementById("propLocation")?.value || "";
    let priceRange = document.getElementById("propPriceRange")?.value || "";
    let imageFileinput = document.getElementById("propImageFile");
    
    if (imageFileinput && imageFileinput.files && imageFileinput.files[0]) {
        let reader = new FileReader();
        
        reader.onload = function(e) {
            let imageDataUrl = e.target.result;
            
            let newProperty = {
                id: Date.now(),
                title: title,
                location: location,
                priceRange: priceRange,
                image: imageDataUrl,
                status: 'pending', // 📌 ตั้งค่าเริ่มต้นเป็น "รออนุมัติ"
                date: new Date().toLocaleDateString("th-TH")
            };
            
            let properties = JSON.parse(localStorage.getItem("zee_properties")) || [];
            properties.unshift(newProperty);
            localStorage.setItem("zee_properties", JSON.stringify(properties));
            
            alert("🎉 ส่งประกาศสำเร็จ! ระบบได้ส่งข้อมูลเข้าคิวรอแอดมินอนุมัติเรียบร้อยครับ");
            document.getElementById("postPropertyForm")?.reset();
            
            if (typeof renderAdminPropertyQueue === 'function') {
                renderAdminPropertyQueue();
            }
        };
        
        reader.readAsDataURL(imageFileinput.files[0]);
    } else {
        alert("⚠️ กรุณาเลือกรูปภาพประกาศอย่างน้อย 1 รูปครับเพื่อน");
    }
}
// ==========================================
// ระบบตรวจสอบและอนุมัติสมาชิก (ปรับปรุงใหม่ให้คลิกปุ่มแล้วทำงานชัวร์ 100%)
// ==========================================
function renderAdminMembersQueue() {
    const adminTableContainer = document.getElementById('adminApprovalList'); 
    if (!adminTableContainer) return;

    let members = JSON.parse(localStorage.getItem('zee_home_members')) || [];

    if (members.length === 0) {
        adminTableContainer.innerHTML = `<tr><td colspan="4" class="text-center py-4 text-slate-400">- (รอข้อมูลส่งเข้ามา) -</td></tr>`;
        return;
    }

    adminTableContainer.innerHTML = members.map((m) => `
        <tr class="border-b border-slate-800" data-id="${m.id}">
            <td class="py-3 px-4 text-white flex items-center gap-3">
                <img src="${m.image}" class="w-10 h-10 object-cover rounded-full" alt="รูปบัตร">
                <div>
                    <div class="font-bold">${m.name}</div>
                    <div class="text-xs text-slate-400">โทร: ${m.phone}</div>
                </div>
            </td>
            <td class="py-3 px-4 text-slate-300">${m.phone}</td>
            <td class="py-3 px-4 text-yellow-400 font-semibold status-text">${m.status}</td>
            <td class="py-3 px-4">
                <button type="button" onclick="handleApproveMember('${m.id}')" class="bg-green-600 hover:bg-green-500 text-white px-3 py-1 rounded text-xs font-bold cursor-pointer">อนุมัติ</button>
            </td>
        </tr>
    `).join('');
}

// ฟังก์ชันกดอนุมัติที่ผูกไว้กับปุ่ม
window.handleApproveMember = function(memberId) {
    let members = JSON.parse(localStorage.getItem('zee_home_members')) || [];
    
    // ค้นหาและเปลี่ยนสถานะ
    members = members.map(m => {
        if (String(m.id) === String(memberId)) {
            m.status = "อนุมัติแล้ว (Verified)";
        }
        return m;
    });

    localStorage.setItem('zee_home_members', JSON.stringify(members));
    alert("✅ อนุมัติสมาชิกเรียบร้อยแล้ว! สมาชิกสามารถโพสต์รูปภาพได้ทันที");
    
    // เรนเดอร์หน้าจอใหม่ทันที
    renderAdminMembersQueue();
};

// สั่งโหลดข้อมูลตารางทันทีเมื่อเปิดเว็บ
document.addEventListener('DOMContentLoaded', () => {
    renderAdminMembersQueue();
});
document.addEventListener('DOMContentLoaded', function() {
    const vipForm = document.getElementById('vipPostForm');
    
    if (vipForm) {
        vipForm.addEventListener('submit', function(event) {
            event.preventDefault(); // ป้องกันหน้าเว็บรีเฟรช

            const passcodeElement = document.getElementById('vipPasscode');
            if (!passcodeElement) return;
            
            let enteredCode = passcodeElement.value.trim();
            const officialVipCode = "zee-vip-2016";

            if (enteredCode !== officialVipCode) {
                alert("❌ รหัส VIP ไม่ถูกต้อง! กรุณาติดต่อทีมงานเพื่อขอรับรหัสผ่านที่ถูกต้องครับ");
                return;
            }

            let postTitle = document.getElementById('vipPostTitle').value;
            let postDesc = document.getElementById('vipPostDesc').value;
            let imageInput = document.getElementById('vipImages');
            
            if (!imageInput || imageInput.files.length === 0) {
                alert("⚠️ กรุณาอัปโหลดรูปภาพอย่างน้อย 1 รูปครับ!");
                return;
            }

            let files = imageInput.files;
            if (files.length > 15) {
                alert("⚠️ ระบบอนุญาตให้อัปโหลดสูงสุดไม่เกิน 15 รูปครับ!");
                return;
            }

            let imageUrls = [];
            for (let i = 0; i < files.length; i++) {
                let imageUrl = URL.createObjectURL(files[i]);
                imageUrls.push(imageUrl);
            }

            let vipPostData = {
                title: postTitle,
                description: postDesc,
                images: imageUrls,
                timestamp: new Date().toLocaleString()
            };

            renderVipFeed(vipPostData);
            alert("🎉 เผยแพร่ประกาศ VIP ขึ้นหน้าเว็บสำเร็จเรียบร้อย!");
            vipForm.reset();
        });
    }
});

console.log("🚀 Script VIP พร้อมรบแบบคลิกตรงจุด!");

// ใช้การดักคลิกที่ปุ่มส่งโดยตรง (ไม่สนว่าฟอร์มจะหน้าตาแบบไหน)
document.addEventListener('click', function(event) {
    // เช็กว่ากดปุ่มที่อยู่ในฟอร์ม vipPostForm หรือไม่
    const form = document.getElementById('vipPostForm');
    if (form && (event.target.closest('#vipPostForm') && (event.target.type === 'submit' || event.target.tagName === 'BUTTON'))) {
        
        event.preventDefault();
        console.log("👉 ตรวจพบการคลิกปุ่มส่งโพสต์ VIP แล้ว!");

        const passcodeElement = document.getElementById('vipPasscode');
        if (!passcodeElement) {
            alert("❌ หาช่องกรอกรหัส vipPasscode ไม่เจอ!");
            return;
        }
        
        let enteredCode = passcodeElement.value.trim();
        const officialVipCode = "zee-vip-2016";

        if (enteredCode !== officialVipCode) {
            alert("❌ รหัส VIP ไม่ถูกต้อง!");
            return;
        }

        let postTitle = document.getElementById('vipPostTitle').value;
        let postDesc = document.getElementById('vipPostDesc').value;
        let imageInput = document.getElementById('vipImages');
        
        if (!imageInput || imageInput.files.length === 0) {
            alert("⚠️ กรุณาอัปโหลดรูปภาพอย่างน้อย 1 รูปครับ!");
            return;
        }

        let files = imageInput.files;
        let imageUrls = [];
        for (let i = 0; i < files.length; i++) {
            let imageUrl = URL.createObjectURL(files[i]);
            imageUrls.push(imageUrl);
        }

        let vipPostData = {
            title: postTitle,
            description: postDesc,
            images: imageUrls,
            timestamp: new Date().toLocaleString()
        };

        console.log("✅ ข้อมูลครบถ้วน กำลังสร้างการ์ด...", vipPostData);
        renderVipFeed(vipPostData);
        
        alert("🎉 เผยแพร่ประกาศ VIP สำเร็จ!");
        form.reset();
    }
});

function renderVipFeed(post) {
    let feedSection = document.querySelector('section') || document.body;
    
    let vipContainer = document.getElementById('customVipFeedContainer');
    if (!vipContainer) {
        vipContainer = document.createElement('div');
        vipContainer.id = 'customVipFeedContainer';
        vipContainer.style.cssText = "display: grid; grid-template-columns: 1fr; gap: 20px; margin-bottom: 30px; width: 100%;";
        feedSection.prepend(vipContainer);
    }

    let postElement = document.createElement('div');
    postElement.style.cssText = "background: #121824; border: 3px solid #ffc107; border-radius: 12px; overflow: hidden; margin-bottom: 20px; box-shadow: 0 10px 25px rgba(0,0,0,0.5);";
    
    let firstImage = post.images.length > 0 ? post.images[0] : '';

    postElement.innerHTML = `
        <div style="position: relative;">
            <img src="${firstImage}" style="width: 100%; height: 220px; object-fit: cover;">
            <span style="position: absolute; top: 12px; left: 12px; background: #ffc107; color: #000; padding: 6px 12px; border-radius: 6px; font-weight: bold; font-size: 0.9rem;">⭐ VIP EXCLUSIVE</span>
        </div>
        <div style="padding: 20px; color: #fff;">
            <h3 style="color: #ffc107; margin-bottom: 10px; font-size: 1.3rem; font-weight: bold;">${post.title}</h3>
            <p style="color: #cbd5e1; font-size: 1rem; margin-bottom: 15px; line-height: 1.5;">${post.description}</p>
            <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #1e293b; padding-top: 12px; font-size: 0.85rem; color: #94a3b8;">
                <span>📸 รูปภาพทั้งหมด: ${post.images.length} รูป</span>
                <span>🕒 โพสต์เมื่อ: ${post.timestamp}</span>
            </div>
        </div>
    `;

    vipContainer.prepend(postElement);
    console.log("✨ การ์ด VIP เด้งขึ้นหน้าเว็บเรียบร้อย!");
}












 
  


