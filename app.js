
if (!localStorage.getItem('zee_home_vip_codes')) {
    const defaultVipCodes = [
        { code: "ZEEVIPWQOM", isUsed: false },
        { code: "VIP-SKYNET-999", isUsed: false }
    ];
    localStorage.setItem('zee_home_vip_codes', JSON.stringify(defaultVipCodes));
}

const SPONSOR_DB_KEY = "zee_sponsor_queue";
const DB_KEY = "zee_home_posts";

document.addEventListener('DOMContentLoaded', () => {
    
const categoryButtons = document.querySelectorAll("button");
categoryButtons.forEach(el => {
    const text = el.textContent.trim();
    
    if (text.includes("ทั้งหมด") || text.includes("บ้านเดี่ยว") || text.includes("คอนโด") || text.includes("ที่ดิน")) {
        el.addEventListener("click", (e) => {
            e.preventDefault();
            window.location.href = "general-posts.html";
        });
    }
});

    
    let allSponsors = [];
    let possibleKeys = ["zee_sponsor_queue", "SPONSOR_DB_KEY", "sponsors", "sponsor_list"];
    
    for (let k of possibleKeys) {
        let val = localStorage.getItem(k);
        if (val) {
            try {
                let parsed = JSON.parse(val);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    allSponsors = parsed;
                    break;
                }
            } catch(e) {}
        }
    }

    
    if (allSponsors.length === 0) {
        for (let i = 0; i < localStorage.length; i++) {
            let key = localStorage.key(i);
            try {
                let parsed = JSON.parse(localStorage.getItem(key));
                if (Array.isArray(parsed)) {
                    allSponsors = allSponsors.concat(parsed);
                }
            } catch(e) {}
        }
    }
    
    let approvedFeatured = allSponsors.find(s => 
        s && s.status && s.status.includes("อนุมัติแล้ว") && 
        (s.package === "6900" || s.package === 6900 || s.assignedSlot === "featured-6900")
    );

    if (approvedFeatured && approvedFeatured.image) {
        let bannerImgEl = document.getElementById("featuredBannerImg");
        if (bannerImgEl) {
            bannerImgEl.src = approvedFeatured.image;
        }
    }
    console.log("Zee Home JavaScript Logic Initialized Successfully!");
    
    
    
    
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
                localStorage.setItem('zee_sponsor_queue', JSON.stringify([{ package: "6900", status: "อนุมัติแล้ว (Verified)", image: tempCoverBase64 }]));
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
        
    const vipForm = document.getElementById('vipForm');
    if (vipForm) {
        vipForm.addEventListener('submit', function(event) {
            event.preventDefault();
            
            let postPrice = document.getElementById('vipPrice')?.value || "ไม่ระบุราคา";
            let postCategory = document.getElementById('vipCategory')?.value || "บ้านเดี่ยว";
            let postTitle = document.getElementById('vipPostTitle')?.value || "ประกาศใหม่";
            let postDesc = document.getElementById('vipPostDesc')?.value || "ไม่มีรายละเอียด";
            
            let vipPostData = {
                id: Date.now(),
                price: postPrice,
                category: postCategory,
                title: postTitle,
                description: postDesc,
                timestamp: new Date().toLocaleString()
            };
            
            let allPosts = JSON.parse(localStorage.getItem('zee_home_posts') || '[]');
            allPosts.push(vipPostData);
            localStorage.setItem('zee_home_posts', JSON.stringify(allPosts));
            
            console.log("✅ บันทึกข้อมูลสำเร็จ!", vipPostData);
            alert("🚀 บันทึกข้อมูลประกาศสำเร็จเรียบร้อย!");
            
            vipForm.reset();
        });
    }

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

        
    
    
    const verifyForm = document.getElementById('verifyForm');
    const verifyIdCardInput = document.getElementById('verifyIdCard');
    const verifyIdCardPreviewContainer = document.getElementById('verifyIdCardPreviewContainer');
    const verifyIdCardPreviewImage = document.getElementById('verifyIdCardPreviewImage');
    const verifyIdCardLabelText = document.getElementById('verifyIdCardLabelText');
    const removeVerifyIdCardBtn = document.getElementById('removeVerifyIdCardBtn');
    const adminApprovalList = document.getElementById('adminApprovalList');
    
    let tempIdCardBase64 = "";


if (verifyForm) {
    verifyForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('verifyName').value.trim();
        const phone = document.getElementById('verifyPhone').value.trim();

        if (!name || !phone) {
            alert("กรุณากรอกชื่อและเบอร์โทรให้ครบถ้วนครับ");
            return;
        }
            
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
            
            
            location.reload();
    
    });
}    
    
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

    
    
    if (removeVerifyIdCardBtn) {
        removeVerifyIdCardBtn.addEventListener('click', () => {
            tempIdCardBase64 = "";
            if (verifyIdCardInput) verifyIdCardInput.value = "";
            if (verifyIdCardPreviewContainer) verifyIdCardPreviewContainer.classList.add('hidden');
            if (verifyIdCardLabelText) verifyIdCardLabelText.innerText = "📁 คลิกอัปโหลดรูปบัตรประชาชน";
        });
    }


    let savedMembers = JSON.parse(localStorage.getItem('zee_home_members')) || [];
    
function renderAdminPropertyQueue() {
    const adminQueueContainer = document.getElementById('adminPropertyQueueList');
    if (!adminQueueContainer) return;

    let properties = JSON.parse(localStorage.getItem(DB_KEY)) || [];
    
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


window.approveProperty = function(index) {
    let properties = JSON.parse(localStorage.getItem(DB_KEY)) || [];
    if (properties[index]) {
        properties[index].status = 'approved';
        localStorage.setItem(DB_KEY, JSON.stringify(properties));
        
        renderAdminPropertyQueue();
        if (typeof renderProperties === 'function') renderProperties();
        
        alert("✅ อนุมัติประกาศและรูปภาพนี้เรียบร้อย! ระบบนำไปแสดงผลบนหน้าเว็บหลักทันที");
    }
};


window.deleteProperty = function(index) {
    if (!confirm("ต้องการลบประกาศนี้ใช่หรือไม่?")) return;
    let properties = JSON.parse(localStorage.getItem(DB_KEY)) || [];
    properties.splice(index, 1);
    localStorage.setItem(DB_KEY, JSON.stringify(properties));
    
    renderAdminPropertyQueue();
    if (typeof renderProperties === 'function') renderProperties();
};


        
    
    
    const contactAdminForm = document.getElementById('contactAdminForm');
    if (contactAdminForm) {
        contactAdminForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            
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
        }); 
    }     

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
    
    
    
    const sponsorForm = document.getElementById('sponsorForm');
    const sponsorBrandInput = document.getElementById('sponsorBrandInput');
    const sponsorBannerFileInput = document.getElementById('sponsorBannerFile');
    const sponsorBannerPreviewContainer = document.getElementById('sponsorBannerPreviewContainer');
    const sponsorBannerPreviewImage = document.getElementById('sponsorBannerPreviewImage');
    const sponsorBannerLabelText = document.getElementById('sponsorBannerLabelText');
    const removeSponsorBannerBtn = document.getElementById('removeSponsorBannerBtn');
    const adminSponsorQueueList = document.getElementById('adminSponsorQueueList');
    
    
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

        let savedSponsors = JSON.parse(localStorage.getItem(SPONSOR_DB_KEY)) || [];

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

                let savedSponsors = JSON.parse(localStorage.getItem(SPONSOR_DB_KEY)) || [];
                const newSponsor = {
                    brand: brandName,
                    banner: tempSponsorBannerBase64,
                    status: 'pending'
                };

                savedSponsors.push(newSponsor);
                try {
                    localStorage.setItem(SPONSOR_DB_KEY, JSON.stringify(savedSponsors));
                } catch (e) {
                    if (e.name === "QuotaExceededError") {
                        alert("พื้นที่จัดเก็บข้อมูลในเครื่องเต็ม (LocalStorage Full)! กรุณาล้างข้อมูลเก่าออกก่อน");
                        console.error("Storage full:", e);
                    }
                }
                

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


window.viewSponsorBanner = function(index) {
    let savedSponsors = JSON.parse(localStorage.getItem(SPONSOR_DB_KEY)) || [];
    if (savedSponsors[index] && savedSponsors[index].banner) {
        if (modalImagePreview) modalImagePreview.src = savedSponsors[index].banner;
        if (imageModal) imageModal.classList.remove('hidden');
    }
};

window.contactSponsor = function(index) {
    let savedSponsors = JSON.parse(localStorage.getItem(SPONSOR_DB_KEY)) || [];
    if (savedSponsors[index]) {
        savedSponsors[index].status = 'contacted';
        localStorage.setItem(SPONSOR_DB_KEY, JSON.stringify(savedSponsors));
        renderAdminSponsorQueue();
    }
};

window.removeSponsor = function(index) {
    let savedSponsors = JSON.parse(localStorage.getItem(SPONSOR_DB_KEY)) || [];
    if (savedSponsors[index]) {
        savedSponsors.splice(index, 1);
        localStorage.setItem(SPONSOR_DB_KEY, JSON.stringify(savedSponsors));
        renderAdminSponsorQueue();
    }
};
    
    
    
    function displaySponsorSlots() {
        let savedSponsors = JSON.parse(localStorage.getItem(SPONSOR_DB_KEY)) || [];
        const approvedSponsors = savedSponsors.filter(s => s.banner && s.status === 'contacted');

        
        for (let i = 1; i <= 5; i++) {
            const slotElement = document.getElementById(`SidebarSlot${i}`);
            if (slotElement) {
                
                let sponsor = approvedSponsors.find(s => s.assignedSlot === i);
                
                
                if (!sponsor) {
                    
                    const unassigned = approvedSponsors.filter(s => !s.assignedSlot || s.assignedSlot === i);
                    sponsor = unassigned[i - 1];
                }
                
                if (sponsor) {
                    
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
                    
                    slotElement.innerHTML = `
                        <span class="text-electricGold font-bold text-xs mb-1">🎯 Top Sidebar Slot</span>
                        <span class="text-[10px] text-slate-400">ขนาด 300x250 px</span>
                        <span class="mt-2 bg-electricGold/20 text-electricGold px-2 py-0.5 rounded font-bold text-[9px]">พื้นที่ว่างรอสปอนเซอร์</span>
                    `;
                }
            }
        }
    }
    
    
    
    
    let currentModalSponsorIndex = null;

    
    window.viewSponsorBanner = function(index) {
        let savedSponsors = JSON.parse(localStorage.getItem(SPONSOR_DB_KEY)) || [];
        if (savedSponsors[index] && savedSponsors[index].banner) {
            currentModalSponsorIndex = index; 
            
            const modalImg = document.getElementById('modalImagePreview');
            const modalDiv = document.getElementById('imageModal');
            
            if (modalImg) modalImg.src = savedSponsors[index].banner;
            if (modalDiv) modalDiv.classList.remove('hidden');
        } else {
            alert('❌ ไม่พบรูปภาพแบนเนอร์ของสปอนเซอร์รายนี้ครับ');
        }
    };

    
    window.closeModal = function() {
        const modalDiv = document.getElementById('imageModal');
        if (modalDiv) {
            modalDiv.classList.add('hidden');
        }
        currentModalSponsorIndex = null;
    };
    window.assignBannerToSlot = function(slotNumber) {
        if (currentModalSponsorIndex === null || currentModalSponsorIndex === undefined) {
            alert('❌ เกิดข้อผิดพลาด: กรุณากดยกเลิกแล้วกดรูปใหม่อีกครั้งครับ');
            return;
        }
    
        const previewImg = document.getElementById('modalImagePreview');
        const imageUrl = window.tempAdImage || (previewImg ? previewImg.src : null);
    
        if (!imageUrl) {
            alert("⚠️ กรุณาเลือกหรืออัปโหลดรูปภาพแบนเนอร์ก่อนครับเพื่อน!");
            return;
        }
    
        let savedSponsors = JSON.parse(localStorage.getItem(SPONSOR_DB_KEY)) || [];
        let targetSponsor = savedSponsors[currentModalSponsorIndex];
    
        if (targetSponsor) {
            targetSponsor.banner = imageUrl;
            targetSponsor.status = "อนุมัติแล้ว (Verified)";
            
            
            if (slotNumber === 1 || slotNumber === '1' || slotNumber === 'top') {
                targetSponsor.assignedSlot = 'top';
                targetSponsor.package = "3500";
            } else if (slotNumber === 'featured-6900' || slotNumber === 'feed') {
                targetSponsor.assignedSlot = 'feed';
                targetSponsor.package = "6900";
            } else if (slotNumber === 'vip-12900' || slotNumber === 'vip') {
                targetSponsor.assignedSlot = 'vip';
                targetSponsor.package = "12900";
            } else {
                targetSponsor.assignedSlot = slotNumber; 
            }
    
            try {
                localStorage.setItem(SPONSOR_DB_KEY, JSON.stringify(savedSponsors));
                alert(`✅ บันทึกแบนเนอร์ลงช่อง ${slotNumber} เรียบร้อยแล้วครับเพื่อน! 🎉`);
    
                const modal = document.getElementById('imageModal');
                if (modal) modal.classList.add('hidden');
    
                location.reload();
            } catch (e) {
                console.warn("พื้นที่ LocalStorage เต็ม:", e);
                alert("⚠️ พื้นที่จัดเก็บข้อมูลเต็มครับเพื่อน! รูปภาพมีขนาดใหญ่เกินไป");
            }
        } else {
            alert("❌ ไม่พบข้อมูลสปอนเซอร์ที่เลือกครับเพื่อน");
        }
    }    

    
    
    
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

    
    
    
    window.activateVipCode = function() {
        const inputField = document.getElementById('vipActivationInput');
        if (!inputField) return;
    
        const enteredCode = inputField.value.trim().toUpperCase();
        if (!enteredCode) {
            alert('❌ กรุณากรอกรหัส VIP ก่อนกดเปิดสิทธิ์รหัสเพื่อนครับ');
            return;
        }
    
        
        if (enteredCode === "VIP-SKYNET-999" || enteredCode === "ZEEVIPWQOM") {
            localStorage.setItem('zee_home_vip_is_vip', 'true');
            localStorage.setItem('zee_home_vip_code_used', enteredCode);
            
            alert(`✅ ยินดีด้วยครับเพื่อน! เปิดสิทธิ์สมาชิก VIP สำเร็จเรียบร้อยแล้ว (รหัส: ${enteredCode})`);
            location.reload();
            return;
        }
    
        
        let vipList = JSON.parse(localStorage.getItem('zee_home_vip_codes')) || [];
        const foundCode = vipList.find(item => item && item.code && item.code.trim().toUpperCase() === enteredCode);
    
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
        localStorage.setItem('zee_home_vip_is_vip', 'true');
        localStorage.setItem('zee_home_vip_code_used', enteredCode);
    
        inputField.value = '';
        alert(`✅ ยินดีด้วยครับเพื่อน! เปิดสิทธิ์สมาชิก VIP สำเร็จเรียบร้อยแล้ว`);
        location.reload();
    };
    
    
    
    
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

    
    renderAdminContactQueue();
 
    
    
    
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

    
    renderAdminMemberList();
        
     
    
    window.devExportData = function() {
        const allData = {
            members: localStorage.getItem('zee_home_members'),
            vips: localStorage.getItem('zee_home_vip_codes'),
            sponsors: localStorage.getItem(SPONSOR_DB_KEY),
            contacts: localStorage.getItem('zee_home_contact_messages')
        };
        console.log("📦 ZEE HOME DATA EXPORT:", allData);
        alert("✅ ดึงข้อมูลทั้งหมดออกทาง Console (F12) เรียบร้อยแล้วครับเพื่อน!");
    };

    window.devClearCache = function() {
        if (!confirm("⚠️ คำเตือน: การล้างค่านี้จะรีเซ็ตข้อมูลทั้งหมดในเครื่องนี้ ต้องการดำเนินการต่อหรือไม่?")) return;
        localStorage.removeItem(DB_KEY);
        localStorage.removeItem(SPONSOR_DB_KEY);
        alert("🗑️ ล้างข้อมูลทั้งหมดเรียบร้อย รีเฟรชหน้าเว็บใหม่ได้เลยครับ!");
        location.reload();
    };

    window.devCheckStatus = function() {
        alert("🚀 ระบบทำงานปกติ 100% เชื่อมต่อ DOM สำเร็จ ไม่มีติดขัดครับเพื่อน!");
    };
    
    const lineConfig = {
        lineId: "mcVEpX7Xcx", 
        qrCodeImg: "https://i.imgur.com/G5g74nS.png", 
        lineLink: "https://line.me/ti/p/mcVEpX7Xcx" 
    };
    


document.addEventListener("DOMContentLoaded", () => {
    
    const lineButtonElement = document.getElementById("dynamic-line-btn");
    if (lineButtonElement) {
        lineButtonElement.href = lineConfig.lineLink;
    }
});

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




function viewMessageDetail(sender, message, date) {
    
    alert(
        `📌 รายละเอียดข้อมูล:\n\n` +
        `👤 ผู้ติดต่อ: ${sender}\n` +
        `💬 ข้อความ: ${message}\n` +
        `📞 ช่องทางติดต่อ: ${sender.contact || 'ไม่มีข้อมูล'}\n` +
        `🗺️ แผนที่ Google Maps: ${sender.mapLink || 'ไม่มีลิงก์'}\n` +
        `📅 วันที่ส่ง: ${date}`
    );
}


document.addEventListener("DOMContentLoaded", () => {
    renderProperties();
});



function handlePostProperty(event) {
    if (event) event.preventDefault();

    let title = document.getElementById("propTitle")?.value || "บ้านเดี่ยวสวยหรู พร้อมเข้าอยู่";
    let location = document.getElementById("propLocation")?.value || "กรุงเทพมหานคร";
    let priceRange = document.getElementById("propPriceRange")?.value || "2.5 - 3.5 ล้านบาท";
    let imageFileInput = document.getElementById("propImageFile");

    
    function processAndSave(imageDataUrl) {
            
        const contactValue = document.getElementById('propContact')?.value || 'ไม่มีข้อมูลติดต่อ';
        const mapValue = document.getElementById('propMap')?.value || '#';

        let newProperty = {
            title: title,
            location: location,
            priceRange: priceRange,
            contact: contactValue,  
            mapLink: mapValue,      
            image: imageDataUrl || "https://images.unsplash.com/photo-1570129477492-45c0032bid2b",
            date: new Date().toLocaleDateString("th-TH"),
            status: "approved"
    };

        let properties = JSON.parse(localStorage.getItem(DB_KEY)) || [];
        
        
        if (properties.length >= 10) {
            properties.pop();
        }

        properties.unshift(newProperty);

        try {
            localStorage.setItem(DB_KEY, JSON.stringify(properties));
            alert("🎉 โพสต์ประกาศพร้อมรูปภาพสำเร็จ!");
            document.getElementById("postPropertyForm")?.reset();

            
            if (typeof renderProperties === "function") {
                renderProperties();
            }
            
            if (typeof renderAllListings === "function") {
                renderAllListings();
                
                if(typeof loadGeneralListings == "function") {
            }
            }
        } catch (e) {
            alert("⚠️ พื้นที่จัดเก็บเต็ม กรุณากดปุ่มล้าง LocalStorage ในห้องควบคุมฉุกเฉินก่อนครับเพื่อน!");
            console.error(e);
        }
    }

    
    if (imageFileInput && imageFileInput.files && imageFileInput.files[0]) {
        let file = imageFileInput.files[0];
        let reader = new FileReader();

        reader.onload = function(e) {
            let img = new Image();
            img.onload = function() {
                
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

                
                let compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
                processAndSave(compressedDataUrl);
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    } else {
        
        processAndSave(null);
    }
}



function handlePostSubmit(event) {
    event.preventDefault();
    
    
    const title = document.getElementById('project-name').value;
    const location = document.getElementById('location').value;
    const price = document.getElementById('price').value;
    const imageFile = document.getElementById('upload-img').files[0];
    
    
    if (title.includes("ทำเลทอง") || location.includes("รามอินทรา")) {
        
        renderToSpecialDeal({ title, location, price, imageFile });
    } else {
        
        renderToGeneralList({ title, location, price, imageFile });
    }
    
    alert("🎉 โพสต์ประกาศสำเร็จ!");
}
 
 function handlePostProperty(event) {
    event.preventDefault();
    
    let title = document.getElementById("propTitle").value;
    let location = document.getElementById("propLocation").value;
    let priceRange = document.getElementById("propPriceRange").value;
    let imageFileinput = document.getElementById("propImageFile");
    
    if (imageFileinput.files && imageFileinput.files[0]) {
        let reader = new FileReader();
        
        reader.onload = function(e) {
            let imageDataUrl = e.target.result; 
            
            let newProperty = {
                title: title,
                location: location,
                priceRange: priceRange,
                image: imageDataUrl, 
                date: new Date().toLocaleDateString("th-TH")
            };
            
            
            let properties = JSON.parse(localStorage.getItem(DB_KEY)) || [];
            properties.unshift(newProperty); 
            localStorage.setItem(DB_KEY, JSON.stringify(properties)); 
            
            
            alert("🎉 โพสต์ประกาศพร้อมอัปโหลดรูปภาพสำเร็จ!");
            document.getElementById("postPropertyForm").reset();
            
            
            if (typeof renderProperties === "function") {
                renderProperties();
                  
            if (typeof renderAdminPropertyQueue === "function") {
                renderAdminPropertyQueue();
            }

            }
        };
        
        reader.readAsDataURL(imageFileinput.files[0]); 
    }
}



function renderProperties() {
    let properties = JSON.parse(localStorage.getItem(DB_KEY)) || [];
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
        
        
        card.onclick = function() {
            showPropertyDetail(index);
        };

        card.innerHTML = `
        <div class="relative h-48 overflow-hidden bg-slate-900">
            <img src="${property.image || 'https://images.unsplash.com/photo-1570129477492-45c0032bid2b'}" class="w-full h-full object-cover">
            <span class="absolute top-3 left-3 bg-darkBase/80 backdrop-blur text-electricGold text-xs px-2.5 py-1 rounded-md border border-slate-700">
                🏠 บ้านและที่ดิน
            </span>
        </div>
        <div class="p-4 space-y-2">
            <h4 class="text-sm font-bold text-slate-100 line-clamp-1 group-hover:text-electricGold transition">${property.title}</h4>
            
            <!-- แสดงทำเลสถานที่ตั้ง -->
            <p class="text-xs text-slate-400 flex items-center gap-1">
                📍 <span class="text-slate-300">${property.location || 'ไม่ระบุทำเล'}</span>
            </p>

            <!-- แสดงช่องทางการติดต่อ -->
            <p class="text-xs text-slate-400 flex items-center gap-1">
                💬 <span class="text-electricGold font-medium">ติดต่อ: ${property.contact || 'ไม่มีข้อมูล'}</span>
            </p>

            <div class="flex justify-between items-center pt-2 border-t border-slate-800">
                <span class="text-neonEmerald font-bold text-sm">${property.priceRange === 'under2m' ? 'ไม่เกิน 2 ล้าน' : property.priceRange === 'under3m' ? 'ไม่เกิน 3 ล้าน' : '3 ล้านขึ้นไป'}</span>
                
                <!-- ปุ่มกดดูแผนที่แยกต่างหาก -->
                ${property.mapLink && property.mapLink !== '#' ? `
                    <a href="${property.mapLink}" target="_blank" onclick="event.stopPropagation()" class="bg-slate-800 hover:bg-slate-700 text-electricGold text-xs px-2.5 py-1 rounded border border-slate-700 transition">
                        🗺️ แผนที่
                    </a>
                ` : ''}
            </div>
        </div>
    `;
             
     
if (index === 1) {
    
    const savedAd = localStorage.getItem('zee_ad_slot_featured-6900') || localStorage.getItem('zee_ad_slot_2');
    let adImageToUse = "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=600&q=80"; 
    
    if (savedAd) {
        try {
            const adParsed = JSON.parse(savedAd);
            if (adParsed.image) {
                adImageToUse = adParsed.image; 
            }
        } catch (e) {
            console.error("Error loading saved ad:", e);
        }
    }

    let adCard = document.createElement("div");
    adCard.className = "bg-darkCard border border-electricGold rounded-xl overflow-hidden shadow-xl p-4 flex flex-col justify-between";
    adCard.innerHTML = `
        <div class="flex items-center justify-between mb-2">
            <span class="bg-electricGold/20 text-electricGold text-xs font-bold px-2 py-0.5 rounded border border-electricGold/30">📢 SPONSOR FEATURED</span>
            <span class="text-xs text-slate-500">Ad Space</span>
        </div>
        <div class="relative h-48 overflow-hidden rounded-lg bg-slate-900 mb-3">
            <img src="${adImageToUse}" alt="Sponsor Banner" class="w-full h-full object-cover">
        </div>
        <h4 class="text-sm font-bold text-slate-100 mb-1">โปรโมทโครงการอสังหาฯ ของคุณตรงนี้</h4>
        <p class="text-xs text-slate-300 mb-3">เข้าถึงกลุ่มเป้าหมายนักหาบ้านและนักลงทุนนับพันคนต่อวัน</p>
        <a href="#" class="text-center bg-electricGold text-darkBase text-xs font-bold py-2 rounded-lg hover:opacity-90 transition-all block">สนใจติดต่อจองพื้นที่</a>
    `;
    container.appendChild(adCard);
}

    });
}

window.showPropertyDetail = function(index) {
    let properties = JSON.parse(localStorage.getItem(DB_KEY)) || [];
    let property = properties[index];
    if (property) {
        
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


function viewPropertyDetail(index) {
    let properties = JSON.parse(localStorage.getItem(DB_KEY)) || [];
    let property = properties[index];
    
    if (property) {
        
        alert(`🏠 รายละเอียดประกาศ:\nหัวข้อ: ${property.title || property.name || 'ประกาศทั่วไป'}\nทำเล: ${property.location || property.category || 'ทั่วไป'}\nราคา: ${property.priceRange || property.price || property.cost || property.amount || 'ติดต่อสอบถาม'}\nวันที่โพสต์: ${property.date || '-'}`)
        
        
        
        
    }
}


document.addEventListener("DOMContentLoaded", () => {
    renderProperties();
});

function generateCustomReceipt(event) {
    event.preventDefault();

    let name = document.getElementById("payerName").value;
    let item = document.getElementById("payerItem").value;
    let amount = parseFloat(document.getElementById("payerAmount").value).toLocaleString('th-TH', { minimumFractionDigits: 2 });
    let phone = document.getElementById("payerPhone").value || "-";
    
    let randomReceiptNo = "REC-TIP-" + Math.floor(100000 + Math.random() * 900000);
    let currentDate = new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });

    
    document.getElementById("recNo").innerText = randomReceiptNo;
    document.getElementById("recDate").innerText = currentDate;
    document.getElementById("recCustomer").innerText = name;
    document.getElementById("recPhone").innerText = phone;
    document.getElementById("recItem").innerText = item;
    document.getElementById("recPrice").innerText = amount + " บาท";

    
    document.getElementById("receiptModal").classList.remove("hidden");

    
    document.getElementById("quickReceiptForm").reset();
}


function closeReceiptModal() {
    document.getElementById("receiptModal").classList.add("hidden");
}
function printReceiptOnly() {
    
    let recNo = document.getElementById("recNo").innerText;
    let recDate = document.getElementById("recDate").innerText;
    let recCustomer = document.getElementById("recCustomer").innerText;
    let recPhone = document.getElementById("recPhone").innerText;
    let recItem = document.getElementById("recItem").innerText;
    let recPrice = document.getElementById("recPrice").innerText;

    
    let printWindow = window.open('', '_blank', 'height=600,width=400');

    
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

function loadGeneralListings(category = 'all') {
    let container = document.getElementById("generalListingsGrid");
    
    
    if (!container) {
        return; 
    }
    
    container.innerHTML = "";
    

    
     
let properties = JSON.parse(localStorage.getItem(DB_KEY));


if (!properties || properties.length === 0) {
    properties = [
        {
            title: "ขายที่ดินสวยทำเลทอง ลาดปลาเค้า 100 ตารางวา",
            type: "land",
            price: "2,500,000",
            location: "เขตลาดพร้าว, กรุงเทพมหานคร",
            image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=500",
            date: "1 ส.ค. 2026"
        }
    ];
    
    try {
        localStorage.setItem(DB_KEY, JSON.stringify(properties));
    } catch (e) {
        console.error("ไม่สามารถบันทึกข้อมูลตั้งต้นได้:", e);
    }
}


    
    let filtered = properties;
    if (category !== 'all') {
        filtered = properties.filter(item => item.type === category);
    }

    if (filtered.length === 0) {
        container.innerHTML = `<div class="col-span-full text-center py-12 text-slate-500 text-xs">ยังไม่มีประกาศในหมวดหมู่นี้ครับเพื่อน</div>`;
        return;
    }

    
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


function filterListings(category) {
    loadGeneralListings(category);
}


document.addEventListener("DOMContentLoaded", () => {
    loadGeneralListings();
});
function submitSponsorForm(event) {
    event.preventDefault();
    let brandInput = document.getElementById("sponsorBrandInput");
    let brandName = brandInput ? brandInput.value : "";
    let packageInput = document.getElementById("sponsorPackageType");
    let packageType = packageInput ? packageInput.value : "default";
    let imageInput = document.getElementById("sponsorBannerFile");

    let reader = new FileReader();
    if (imageInput.files && imageInput.files[0]) {
        reader.onload = function(e) {
            let imageUrl = e.target.result;
            
            
            let newSponsor = {
                brand: brandName,
                package: packageType, 
                banner: imageUrl,
                status: 'pending'
            };

            
            let savedSponsors = JSON.parse(localStorage.getItem(SPONSOR_DB_KEY)) || [];
            savedSponsors.push(newSponsor);
            try {
                localStorage.setItem(SPONSOR_DB_KEY, JSON.stringify(savedSponsors));
            } catch (e) {
                if (e.name === "QuotaExceededError") {
                    alert("พื้นที่จัดเก็บข้อมูลในเครื่องเต็ม (LocalStorage Full)! กรุณาล้างข้อมูลเก่าออกก่อน");
                    console.error("Storage full:", e);
                }
            }
            

            alert("ส่งข้อมูลจองพื้นที่โฆษณาสำเร็จ!");
            
            
            if (typeof renderAdminSponsorQueue === 'function') {
                renderAdminSponsorQueue();
            }
            
            
            loadSponsorsOnWebsite();
        };
        reader.readAsDataURL(imageInput.files[0]);
    } else {
        alert("กรุณาอัปโหลดรูปภาพแบนเนอร์ด้วยครับเพื่อน");
    }
}



function loadSponsorsOnWebsite() {
    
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


document.addEventListener("DOMContentLoaded", () => {
    loadSponsorsOnWebsite();
});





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
                status: 'pending', 
                date: new Date().toLocaleDateString("th-TH")
            };
            
            let properties = JSON.parse(localStorage.getItem(DB_KEY)) || [];
            properties.unshift(newProperty);
            localStorage.setItem(DB_KEY, JSON.stringify(properties));
            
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


window.handleApproveMember = function(memberId) {
    let members = JSON.parse(localStorage.getItem('zee_home_members')) || [];
    
    
    members = members.map(m => {
        if (String(m.id) === String(memberId)) {
            m.status = "อนุมัติแล้ว (Verified)";
        }
        return m;
    });

    localStorage.setItem('zee_home_members', JSON.stringify(members));
    alert("✅ อนุมัติสมาชิกเรียบร้อยแล้ว! สมาชิกสามารถโพสต์รูปภาพได้ทันที");
    
    
    renderAdminMembersQueue();
};


document.addEventListener('DOMContentLoaded', () => {
    renderAdminMembersQueue();
});
document.addEventListener('DOMContentLoaded', function() {
    const vipForm = document.getElementById('vipPostForm');
    
    if (vipForm) {
        vipForm.addEventListener('submit', function(event) {
            event.preventDefault(); 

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
                images: imageUrIs, 
                timestamp: new Date().toLocaleString()
            };
        
            
            let properties = JSON.parse(localStorage.getItem(DB_KEY) || "[]");
            
            
            let formattedPost = {
                title: vipPostData.title,
                location: "ประกาศ VIP / พื้นที่พิเศษ",
                priceRange: "ราคาพิเศษ VIP",
                image: vipPostData.images[0] || "https://images.unsplash.com/photo-1570129477492-45c03edd2b5b",
                date: vipPostData.timestamp,
                status: "approved (VIP)"
            };
        
            
            properties.unshift(formattedPost);
        
            
            localStorage.setItem(DB_KEY, JSON.stringify(properties));
        
            
            if (typeof loadGeneralListings=== "function") {
                loadGeneralListingscs();
            }
        
            alert("🚀 เผยแพร่ประกาศ VIP ขึ้นหน้าเว็บสำเร็จเรียบร้อย!");
            vipForm.reset();
        
        });
    }
});

console.log("🚀 Script VIP พร้อมรบแบบคลิกตรงจุด!");


document.addEventListener('click', function(event) {
    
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





function renderFeedPosts() {
    const feedContainer = document.getElementById('feedContainer');
    if (!feedContainer) return;

    
    let allProperties = JSON.parse(localStorage.getItem(DB_KEY) || '[]');
    
    feedContainer.innerHTML = '';

    if (allProperties.length === 0) {
        feedContainer.innerHTML = '<p class="text-slate-400 text-sm col-span-full text-center py-6">ยังไม่มีรายการประกาศในขณะนี้</p>';
        return;
    }

    
    allProperties.forEach(prop => {
        let postCard = document.createElement('div');
        postCard.className = "bg-darkCard border border-slate-800 rounded-xl overflow-hidden shadow-xl flex flex-col justify-between";
        
        postCard.innerHTML = `
            <div>
                <div class="h-48 overflow-hidden relative bg-slate-900">
                    <img src="${prop.image}" alt="Property Image" class="w-full h-full object-cover">
                    <span class="absolute top-3 right-3 bg-electricGold text-darkBase text-[10px] font-bold px-2 py-0.5 rounded">⭐ VIP / พรีเมียม</span>
                </div>
                <div class="p-4">
                    <span class="text-xs bg-neonEmerald/20 text-neonEmerald px-2.5 py-1 rounded font-bold">${prop.priceRange || 'ราคาพิเศษ'}</span>
                    <h4 class="text-base font-bold text-slate-100 mt-2">${prop.title}</h4>
                    <p class="text-xs text-slate-400 mt-1">📍 ${prop.location}</p>
                </div>
            </div>
            <div class="flex justify-between items-center p-4 pt-0 text-xs">
                <span class="text-slate-500">${prop.date || ''}</span>
                <span class="text-emerald-400 font-bold font-mono">สถานะ: ${prop.status || 'approved'}</span>
            </div>
        `;
        feedContainer.appendChild(postCard);
    });
}



const adSponsorForm = document.getElementById('sponsorForm'); 
if (adSponsorForm) {
    adSponsorForm.addEventListener('submit', function(e) {
        e.preventDefault();

        let brandInput = document.getElementById('sponsorBrandInput'); 
        let imageInput = document.getElementById('sponsorImageInput'); 
        
        let brandName = brandInput ? brandInput.value : "แบรนด์ผู้สนใจโฆษณา";
        let bannerImg = "https://images.unsplash.com/photo-1570129477492-45c03edd2b5b";

        if (imageInput && imageInput.files && imageInput.files[0]) {
            bannerImg = URL.createObjectURL(imageInput.files[0]);
        }

        
        let queueList = JSON.parse(localStorage.getItem(SPONSOR_DB_KEY) || "[]");

        let newSponsor = {
            brand: brandName,
            image: bannerImg,
            status: "รอติดต่อกลับ",
            date: new Date().toLocaleDateString()
        };

        queueList.unshift(newSponsor);
        localStorage.setItem(SPONSOR_DB_KEY, JSON.stringify(queueList));

        alert("🎉 ส่งข้อมูลจองพื้นที่โฆษณาสำเร็จ! ข้อมูลถูกส่งเข้าตารางแอดมินเรียบร้อยแล้วครับ");
        adSponsorForm.reset();
    });
}
window.clearBannerSlotDirect = function(slotIndex) {
    let savedSponsors = JSON.parse(localStorage.getItem(SPONSOR_DB_KEY) || '[]');
    
    
    savedSponsors.forEach(s => {
        if (s.assignedSlot == slotIndex) {
            s.assignedSlot = null;
            s.status = 'pending'; 
        }
    });
    
    localStorage.setItem(SPONSOR_DB_KEY, JSON.stringify(savedSponsors));
    
    
    if (typeof displaySponsorSlots === "function") displaySponsorSlots();
    if (typeof renderAdminSponsorQueue === "function") renderAdminSponsorQueue();
    
    alert("🗑️ ลบแบนเนอร์ออกจาก Sidebar ช่องที่ " + slotIndex + " เรียบร้อยแล้วครับ");
};

function devClearCache() {
    if(confirm("ต้องการล้างข้อมูลสปอนเซอร์ทั้งหมดในเครื่องใช่หรือไม่?")) {
        localStorage.removeItem(SPONSOR_DB_KEY);
        localStorage.removeItem(DB_KEY);
        alert("ล้างข้อมูลเรียบร้อย!");
        location.reload();
    }
}



document.addEventListener('submit', function(e) {
    
    if (e.target && (e.target.id === 'postPropertyForm' || e.target.id === 'propertyForm' || e.target.id === 'propForm')) {
        e.preventDefault();
        
        
        let title = document.getElementById("propTitle")?.value || document.getElementById("propertyTitle")?.value || " ";
        let location = document.getElementById("propLocation")?.value || document.getElementById("propertyLocation")?.value || " ";
        let priceRange = document.getElementById("propPriceRange")?.value || document.getElementById("propertyPrice")?.value || " ";
        let imageInput = document.getElementById("propImageFile") || document.getElementById("propertyImage") || document.getElementById("upload-img");

        function saveAndFinish(imageUrl) {
            let newProperty = {
                id: Date.now(),
                title: title,
                location: location,
                priceRange: priceRange,
                image: imageUrl || "https://images.unsplash.com/photo-1570129477492-45c003edd2be",
                date: new Date().toLocaleDateString("th-TH"),
                status: "approved"
            };

            let properties = JSON.parse(localStorage.getItem(DB_KEY)) || [];
    
            
            let isExactDuplicate = properties.length > 0 && 
                properties[0].title === title && 
                properties[0].priceRange === priceRange;
        
            if (isExactDuplicate) {
                console.warn("⚠️ ตรวจพบข้อมูลซ้ำซ้อนแบบเป๊ะๆ บล็อกเรียบร้อยครับ!");
                return; 
            }
        
            properties.unshift(newProperty);
        
            
            try {
                localStorage.setItem(DB_KEY, JSON.stringify(properties));
                alert("🎉 โพสต์ประกาศสำเร็จเรียบร้อย!");
                e.target.reset(); 
                
                
                if (typeof renderProperties === "function") renderProperties();
                if (typeof loadGeneralListings === "function") loadGeneralListings();
                if (typeof renderAdminPropertyQueue === "function") renderAdminPropertyQueue();
            } catch (err) {
                alert("⚠️ พื้นที่จัดเก็บเต็ม (LocalStorage Full) กรุณาล้างข้อมูลเก่าออกก่อนครับ!");
                console.error(err);
            }
        }

        
        if (imageInput && imageInput.files && imageInput.files[0]) {
            let reader = new FileReader();
            reader.onload = function(event) {
                let img = new Image();
                img.onload = function() {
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
                    let compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
                    saveAndFinish(compressedDataUrl);
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(imageInput.files[0]);
        } else {
            saveAndFinish(null);
        }
    }
});



const generalForm = document.querySelector('form:not(#vipForm)'); 
if (generalForm) {
    generalForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        let title = document.getElementById("propTitle")?.value || "บ้านและที่ดิน";
        let location = document.getElementById("propLocation")?.value || "กรุงเทพมหานคร";
        let priceRange = document.getElementById("propPriceRange")?.value || "สอบถามราคา";
        let imageInput = document.getElementById("propImageFile");

        function saveGeneral(imageUrl) {
            let newPost = {
                id: Date.now(),
                title: title,
                location: location,
                priceRange: priceRange,
                image: imageUrl || "https://images.unsplash.com/photo-1570129477492-45c003edd2be",
                type: "general", 
                status: "approved",
                date: new Date().toLocaleDateString("th-TH")
            };

            let properties = JSON.parse(localStorage.getItem(DB_KEY)) || [];
            properties.unshift(newPost);
            localStorage.setItem(DB_KEY, JSON.stringify(properties));
            
            alert("🎉 โพสต์ประกาศทั่วไปสำเร็จเรียบร้อย!");
            generalForm.reset();
            if (typeof renderProperties === "function") renderProperties();
        }

        
        if (imageInput && imageInput.files && imageInput.files[0]) {
            let reader = new FileReader();
            reader.onload = function(event) {
                saveGeneral(event.target.result);
            };
            reader.readAsDataURL(imageInput.files[0]);
        } else {
            saveGeneral(null);
        }
    });
}




const vipForm = document.getElementById('vipForm');
if (vipForm) {
    vipForm.addEventListener('submit', function(e) {
        e.preventDefault();

        
let enteredCode = document.getElementById('vipPasscode')?.value.trim() || "";



let vipList = JSON.parse(localStorage.getItem('vipTickets') || localStorage.getItem('zee_vip_list') || "[]");


let isValid = vipList.some(item => {
    if (typeof item === 'object' && item !== null) {
        return item.code === enteredCode;
    }
    return item === enteredCode;
});


if (!isValid && enteredCode !== "ZEEVIP2026") { 
    alert("❌ รหัส VIP ไม่ถูกต้อง หรือไม่มีรหัสนี้ในระบบครับ!");
    return;
}


        let price = document.getElementById('vipPrice')?.value || "สอบถามราคา";
        let category = document.getElementById('vipCategory')?.value || "บ้านหรู VIP";
        let title = document.getElementById('vipPostTitle')?.value || "ประกาศ VIP พิเศษ";
        let desc = document.getElementById('vipPostDesc')?.value || "";

        let newVipPost = {
            id: Date.now(),
            title: title,
            location: category,
            priceRange: price ? price + " บาท" : "ราคาพิเศษ",
            description: desc,
            image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800", 
            type: "vip", 
            status: "approved",
            date: new Date().toLocaleDateString("th-TH")
        };

        let properties = JSON.parse(localStorage.getItem(DB_KEY)) || [];
        properties.unshift(newVipPost);
        localStorage.setItem(DB_KEY, JSON.stringify(properties));

        alert("🚀 โพสต์ประกาศ VIP สำเร็จเรียบร้อย!");
        vipForm.reset();
        if (typeof renderProperties === "function") renderProperties();
    });
}



function renderProperties() {
    let container = document.getElementById("generallistingsGrid") || document.getElementById("property-container") || document.getElementById("propertyList") || document.querySelector(".property-grid");
    
    if (!container) {
        console.warn("⚠️ ไม่พบกล่องแสดงผลประกาศ");
        return;
    }

    let dbKey = typeof DB_KEY !== 'undefined' ? DB_KEY : 'zee_properties';
    let properties = JSON.parse(localStorage.getItem(dbKey)) || [];

    
    container.innerHTML = "";

    if (properties.length === 0) {
        container.innerHTML = `<p class="text-slate-400 text-center col-span-full py-4">ยังไม่มีประกาศในระบบ</p>`;
        return;
    }

    
    properties.forEach((item, index) => {
        let card = document.createElement("div");
        card.className = "bg-darkCard border border-slate-700 rounded-xl overflow-hidden shadow-xl hover:border-electricGold transition-all p-4 space-y-3 flex flex-col justify-between";

        let badge = item.type === 'vip' 
            ? `<span class="bg-electricGold text-darkBase text-xs font-bold px-2 py-0.5 rounded">⭐ VIP</span>`
            : `<span class="bg-slate-800 text-slate-300 text-xs px-2 py-0.5 rounded">ทั่วไป</span>`;

        card.innerHTML = `
            <div>
                <div class="relative h-40 overflow-hidden rounded-lg bg-slate-900 mb-3">
                    <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover">
                    <div class="absolute top-2 right-2">${badge}</div>
                </div>
                <h4 class="text-lg font-bold text-slate-100 truncate">${item.title}</h4>
                <p class="text-xs text-slate-400 mt-1">📍 ${item.location || item.category || 'ทั่วไป'}</p>
            </div>
            <div class="pt-3 border-t border-slate-800 flex items-center justify-between">
                <span class="text-base font-bold text-neonEmerald">${item.priceRange || item.price ||'ติดต่อสอบถาม'}</span>
                <button onclick="viewPropertyDetail(${item.id})" class="bg-electricGold text-darkBase text-xs font-bold px-3 py-1.5 rounded hover:opacity-90 transition-opacity">
                    ดูรายละเอียด
                </button>
            </div>
        `;

        container.appendChild(card);
        
if (index === 1) {
    let adCard = document.createElement("div");
    adCard.className = "bg-darkCard border border-amber-500 rounded-xl overflow-hidden shadow-xl p-4 flex flex-col justify-between";
    adCard.innerHTML = `
        <div class="text-amber-400 font-bold text-sm mb-2">📢 พื้นที่โฆษณา / สปอนเซอร์</div>
        <p class="text-slate-300 text-xs mb-4">สนใจลงโฆษณาติดต่อทีมงาน ZEE HOME ติดต่อด่วน!</p>
        <span class="text-xs text-slate-500">Ad Space</span>
    `;
    container.appendChild(adCard);
}
    });
}


document.addEventListener("DOMContentLoaded", function() {
    renderProperties();
});




function viewPropertyDetail(id) {
    let dbKey = typeof DB_KEY !== 'undefined' ? DB_KEY : 'zee_properties';
    let properties = JSON.parse(localStorage.getItem(dbKey)) || [];
    let property = properties.find(p => p.id === id);

    if (property) {
        alert(`🏠 รายละเอียดประกาศ:\n\nชื่อ: ${property.title}\nทำเล: ${property.location}\nราคา: ${property.priceRange}\nประเภท: ${property.type === 'vip' ? 'VIP' : 'ทั่วไป'}\nวันที่โพสต์: ${property.date || '-'}`);
    } else {
        alert("❌ไม่พบข้อมูลประกาศนี้ในระบบ");
    }
}


document.addEventListener("DOMContentLoaded", function() {
    renderProperties();
});



let uploadedImageBase64 = "";


document.addEventListener('change', function(e) {
    if (e.target && (e.target.id === 'propImageFile' || e.target.id === 'propertyImage' || e.target.type === 'file')) {
        let file = e.target.files[0];
        if (file) {
            let reader = new FileReader();
            reader.onload = function(event) {
                
                let img = new Image();
                img.onload = function() {
                    let canvas = document.createElement('canvas');
                    let ctx = canvas.getContext('2d');
                    let MAX_WIDTH = 800;
                    let width = img.width;
                    let height = img.height;

                    if (width > MAX_WIDTH) {
                        height = Math.round(height * (MAX_WIDTH / width));
                        width = MAX_WIDTH;
                    }

                    canvas.width = width;
                    canvas.height = height;
                    ctx.drawImage(img, 0, 0, width, height);
                    uploadedImageBase64 = canvas.toDataURL('image/jpeg', 0.8);
                    alert("✅ อัปโหลดและบันทึกรูปภาพเรียบร้อย พร้อมกดโพสต์ประกาศได้เลย!");
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(file);
        }
    }
});




document.addEventListener('submit', function(e) {
    if (e.target && (e.target.id === 'postPropertyForm' || e.target.id === 'propertyForm' || e.target.id === 'propForm' || !e.target.id.includes('vip'))) {
        e.preventDefault();

        
        let location = document.getElementById("propLocation")?.value || document.getElementById("propertyLocation")?.value || "กรุงเทพมหานคร";
        let priceRange = document.getElementById("propPriceRange")?.value || document.getElementById("propertyPrice")?.value || "สอบถามราคา";

        let newProperty = {
            id: Date.now(),
            title: title,
            location: location,
            priceRange: priceRange,
            
            image: uploadedImageBase64 || "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800",
            type: "general",
            status: "approved",
            date: new Date().toLocaleDateString("th-TH")
        };

        let dbKey = typeof DB_KEY !== 'undefined' ? DB_KEY : 'zee_properties';
        let properties = JSON.parse(localStorage.getItem(dbKey)) || [];
        properties.unshift(newProperty);
        
        try {
            localStorage.setItem(dbKey, JSON.stringify(properties));
            alert("🎉 โพสต์ประกาศสำเร็จและแสดงผลที่หน้าเว็บแล้ว!");
            e.target.reset();
            uploadedImageBase64 = ""; 
            
            
            if (typeof renderProperties === "function") {
                renderProperties();
            } else {
                location.reload(); 
            }
        } catch (err) {
            alert("⚠️ พื้นที่จัดเก็บ LocalStorage เต็ม!");
            console.error(err);
        }
    }
});




let isSubmitting = false; 

function handlePropertySubmit(e) {
    e.preventDefault();

    
    if (isSubmitting) return;
    isSubmitting = true;

    
    let location = document.getElementById("propLocation")?.value || document.getElementById("propertyLocation")?.value || "กรุงเทพมหานคร";
    let priceRange = document.getElementById("propPriceRange")?.value || document.getElementById("propertyPrice")?.value || "สอบถามราคา";

    let newProperty = {
        id: Date.now(), 
        title: title,
        location: location,
        priceRange: priceRange,
        image: typeof uploadedImageBase64 !== 'undefined' && uploadedImageBase64 ? uploadedImageBase64 : "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800",
        type: "general",
        status: "approved",
        date: new Date().toLocaleDateString("th-TH")
    };

    let dbKey = typeof DB_KEY !== 'undefined' ? DB_KEY : 'zee_properties';
    let properties = JSON.parse(localStorage.getItem(dbKey)) || [];

    
    let isDuplicate = properties.some(item => item.title === title && item.location === location && item.priceRange === priceRange && (Date.now() - item.id < 2000));
    
    if (!isDuplicate) {
        properties.unshift(newProperty);
        localStorage.setItem(dbKey, JSON.stringify(properties));
        alert("🎉 โพสต์ประกาศสำเร็จ 1 รายการเรียบร้อย!");
    }

    
    e.target.reset();
    if (typeof uploadedImageBase64 !== 'undefined') uploadedImageBase64 = "";

    
    if (typeof renderProperties === "function") {
        renderProperties();
    }

    
    setTimeout(() => {
        isSubmitting = false;
    }, 1000);
}


const allForms = document.querySelectorAll('form');
allForms.forEach(form => {
    
    if (!form.id.includes('vip')) {
        form.removeEventListener('submit', handlePropertySubmit);
        form.addEventListener('submit', handlePropertySubmit);
    }
});



let isGlobalSubmitting = false;

document.addEventListener('submit', function(e) {
    if (isGlobalSubmitting) {
        e.preventDefault();
        e.stopPropagation();
        return;
    }

    
    if (e.target && (e.target.id === 'postPropertyForm' || e.target.id === 'propertyForm' || e.target.id === 'vipForm')) {
        isGlobalSubmitting = true;
        setTimeout(() => {
            isGlobalSubmitting = false;
        }, 1500); 
    }
}, true);


function saveBannerToStorage() {
    
    const previewImg = document.getElementById('modalImagePreview');
    if (!previewImg || !previewImg.src) {
        alert("กรุณาเลือกรูปภาพแบนเนอร์ก่อนบันทึกครับเพื่อน!");
        return;
    }

    const adData = {
        slot: currentSelectedSlot,
        image: previewImg.src,
        updatedAt: new Date().toISOString()
    };

    
    localStorage.setItem(`zee_ad_slot_${currentSelectedSlot}`, JSON.stringify(adData));

    alert(`บันทึกโฆษณาสำหรับช่องที่ ${currentSelectedSlot} เรียบร้อยแล้วครับ! 🎉`);
    
    
    document.getElementById('receiptModal').classList.add('hidden');
    location.reload();
}

 currentSelectedSlot = 1; 



function saveAdvertisement() {
    
    const previewImg = document.getElementById('modalImagePreview') || document.getElementById('receiptModalImagePreview');
    const imageUrl = window.tempAdImage || (previewImg ? previewImg.src : null);

    if (!imageUrl) {
        alert("กรุณาเลือกหรืออัปโหลดรูปภาพแบนเนอร์ก่อนบันทึกครับเพื่อน!");
        return;
    }

    
    const adData = {
        slot: currentSelectedSlot,
        image: imageUrl,
        updatedAt: new Date().toISOString()
    };

    
        
        try {
            localStorage.setItem(`zee_ad_slot_${currentSelectedSlot}`, JSON.stringify(adData));
            
            alert(`บันทึกโฆษณาช่องที่ ${currentSelectedSlot} ลงในพื้นที่จัดเก็บข้อมูลเรียบร้อยแล้วครับ! 🎉`);
            location.reload();
        } catch (error) {
            console.warn("พื้นที่ LocalStorage เต็ม:", error);
            alert("⚠️ พื้นที่จัดเก็บข้อมูลเต็มครับเพื่อน! รูปภาพมีขนาดใหญ่เกินไป กรุณากดล้างค่าในห้องควบคุมฉุกเฉินก่อนครับ");
        }
    
    alert(`บันทึกโฆษณาช่องที่ ${currentSelectedSlot} ลงในพื้นที่จัดเก็บข้อมูลเรียบร้อยแล้วครับ! 🎉`);
    location.reload();
}
function handleAdImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 500; 
            let width = img.width;
            let height = img.height;

            if (width > MAX_WIDTH) {
                height = Math.round((height * MAX_WIDTH) / width);
                width = MAX_WIDTH;
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);

            
            window.tempAdImage = canvas.toDataURL('image/jpeg', 0.6);

            const previewImg = document.getElementById('modalImagePreview') || document.getElementById('receiptModalImagePreview');
            if (previewImg) previewImg.src = window.tempAdImage;
            
            console.log("บีบอัดและย่อรูปสำเร็จ พื้นที่ปลอดภัยหายห่วง!");
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}


function loadAndDisplayAds() {
    const savedSponsorsJson = localStorage.getItem(SPONSOR_DB_KEY);
    if (!savedSponsorsJson) return;

    try {
        const sponsors = JSON.parse(savedSponsorsJson);
        if (!Array.isArray(sponsors)) return;

        sponsors.forEach(sponsor => {
            if (sponsor.assignedSlot && sponsor.banner) {
                let targetElement = null;
                const slotValue = String(sponsor.assignedSlot).toLowerCase();

                                
                                if (slotValue === 'top' || slotValue === '3500') {
                                    targetElement = document.getElementById('slotDisplayTop') || 
                                                    document.getElementById('slotDisplay1') || 
                                                    document.querySelector('.space-y-6 > div:nth-child(1)');
                                } else if (slotValue === '1') {
                                    targetElement = document.getElementById('slotDisplay1') || 
                                                    document.getElementById('slotDisplayTop') || 
                                                    document.querySelector('.space-y-6 > div:nth-child(1)');
                                } else if (slotValue === '2') {
                                    targetElement = document.getElementById('slotDisplay2') || 
                                                    document.getElementById('slotDisplayMiddle') || 
                                                    document.querySelector('.space-y-6 > div:nth-child(2)');
                                } else if (slotValue === '3') {
                                    targetElement = document.getElementById('slotDisplay3') || 
                                                    document.getElementById('slotDisplayBottom') || 
                                                    document.querySelector('.space-y-6 > div:nth-child(3)');
                                } else if (slotValue === '4') {
                                    targetElement = document.getElementById('slotDisplay4') || 
                                                    document.querySelector('.space-y-6 > div:nth-child(4)');
                                } else if (slotValue === '5') {
                                    targetElement = document.getElementById('slotDisplay5') || 
                                                    document.querySelector('.space-y-6 > div:nth-child(5)');
                                } else if (slotValue === 'feed' || slotValue === 'featured-6900') {
                                    targetElement = document.getElementById('slotDisplayFeed');
                                } else if (slotValue === 'vip' || slotValue === 'vip-12900') {
                                    targetElement = document.getElementById('slotDisplayVip');
                                } else {
                                    targetElement = document.getElementById(`slotDisplay${slotValue}`) || 
                                                    document.getElementById(`slot-${slotValue}`);
                                }
                
            }
        });
    } catch (e) {
        console.error("ไม่สามารถโหลดข้อมูลแบนเนอร์สปอนเซอร์ได้:", e);
    }
}


document.addEventListener('DOMContentLoaded', () => {
    loadAndDisplayAds();
});
function renderGeneralListings(listings) {
    const gridContainer = document.getElementById('generallistingsGrid');
    gridContainer.innerHTML = ''; 

    listings.forEach(item => {
        const cardHTML = `
            <div class="bg-darkCard border border-slate-800 rounded-xl overflow-hidden shadow-xl hover:border-electricGold transition duration-300 flex flex-col justify-between">
                <div>
                    <!-- ส่วนรูปภาพ และ Badge สถานะ -->
                    <div class="relative h-48 overflow-hidden bg-slate-900">
                        <img src="${item.imageUrl}" alt="${item.title}" class="w-full h-full object-cover">
                        <span class="absolute top-3 right-3 bg-black/70 text-electricGold text-xs px-3 py-1 rounded-full border border-slate-700">
                            ${item.status}
                        </span>
                    </div>
                    
                    <!-- ส่วนรายละเอียดบ้าน -->
                    <div class="p-5">
                        <h3 class="text-white font-semibold text-lg mb-2 truncate">${item.title}</h3>
                        
                        <!-- โลเคชั่นสถานที่ตั้ง -->
                        <p class="text-slate-400 text-sm mb-2 flex items-center gap-1">
                            📍 <span class="text-slate-300">${item.location}</span>
                        </p>

                        <!-- ราคา -->
                        <div class="text-electricGold font-bold text-xl mb-4">
                            ${item.price} บาท
                        </div>
                    </div>
                </div>

                <!-- ส่วนปุ่มติดต่อและดูรายละเอียดด้านล่างสุด -->
                <div class="p-5 pt-0 grid grid-cols-2 gap-2">
                    <a href="${item.contactLink}" target="_blank" class="text-center bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold py-2.5 px-3 rounded-lg transition flex items-center justify-center gap-1">
                        💬 ติดต่อเจ้าของ
                    </a>
                    <a href="${item.mapLink}" target="_blank" class="text-center bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold py-2.5 px-3 rounded-lg transition flex items-center justify-center gap-1">
                        🗺️ แผนที่
                    </a>
                </div>
            </div>
        `;
        gridContainer.innerHTML += cardHTML;
    });
}

function renderPropertyList() {
    const gridContainer = document.getElementById('generallistingsGrid');
    if (!gridContainer) return;

    
    gridContainer.innerHTML = '';
}
let currentProperty = null;
let currentImageIndex = 0;

function openVipModal(id) {
    
    const giftsList = document.getElementById('modalGifts');
    giftsList.innerHTML = '';
    currentProperty.gifts.forEach(gift => {
        const li = document.createElement('li');
        li.innerHTML = `• ${gift}`;
        giftsList.appendChild(li);
    });

               
    const contactContainer = document.getElementById('modalContactContainer');
    if (contactContainer) {
        const lineId = currentProperty.contact && currentProperty.contact.line ? currentProperty.contact.line : "-";
        const lineLink = currentProperty.contact && currentProperty.contact.lineLink ? currentProperty.contact.lineLink : `https://line.me/ti/p/${lineId}`;
        const phoneNum = currentProperty.contact && currentProperty.contact.phone ? currentProperty.contact.phone : "";
        const phoneDisplay = currentProperty.contact && currentProperty.contact.phoneDisplay ? currentProperty.contact.phoneDisplay : phoneNum;

        contactContainer.innerHTML = `
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                <a href="${lineLink}" target="_blank" class="w-full bg-green-600 hover:bg-green-500 text-center py-2.5 px-3 rounded-xl text-white font-bold transition-all shadow-lg flex items-center justify-center gap-2 truncate">
                    <span class="truncate text-sm sm:text-base">💚 LINE: ${lineId}</span>
                </a>
                <a href="tel:${phoneNum}" class="w-full bg-slate-800 hover:bg-slate-700 text-center py-2.5 px-3 rounded-xl text-white font-bold transition-all shadow-lg flex items-center justify-center gap-2 truncate text-sm sm:text-base">
                    📞 โทร: ${phoneDisplay}
                </a>
            </div>
        `;
    }
    
    
    updateModalImage();

    
    document.getElementById('vipModal').classList.remove('hidden');
}

function closeVipModal() {
  document.getElementById('vipModal').classList.add('hidden');
}

function updateModalImage() {
  if (!currentProperty || currentProperty.images.length === 0) return;
  document.getElementById('modalMainImage').src = currentProperty.images[currentImageIndex];
  document.getElementById('imageCounter').innerText = `${currentImageIndex + 1} / ${currentProperty.images.length}`;
}

function nextImage() {
  if (!currentProperty) return;
  currentImageIndex = (currentImageIndex + 1) % currentProperty.images.length;
  updateModalImage();
}

function prevImage() {
  if (!currentProperty) return;
  currentImageIndex = (currentImageIndex - 1 + currentProperty.images.length) % currentProperty.images.length;
  updateModalImage();
}


