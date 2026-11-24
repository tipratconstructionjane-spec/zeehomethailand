const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process'); // เพิ่มโมดูลสำหรับเรียกใช้คำสั่งระบบ (FFmpeg)

const inputFolder = './images';

fs.readdirSync(inputFolder).forEach(file => {
    const ext = path.extname(file).toLowerCase();
    const filePath = path.join(inputFolder, file);

    // 1. จัดการบีบอัดรูปภาพ (แปลงเป็น WebP)
    if (['.jpg', '.jpeg', '.png'].includes(ext)) {
        sharp(filePath)
            .resize({ width: 1200, withoutEnlargement: true })
            .webp({ quality: 80 })
            .toFile(path.join(inputFolder, path.basename(file, ext) + '.webp'))
            .then(info => console.log(`Optimized Image: ${file} -> WebP`, info))
            .catch(err => console.error(`Error Image ${file}:`, err));
    } 
    
    // 2. จัดการบีบอัดวิดีโอ (ลดขนาดไฟล์ .mp4 ด้วย ffmpeg)
    else if (['.mp4', '.mov', '.webm'].includes(ext)) {
        const outputFilePath = path.join(inputFolder, 'optimized_' + file);
        try {
            // ใช้คำสั่ง ffmpeg บีบอัดวิดีโอให้เล็กลง ลดบิตเรต และตั้งค่าเสียง AAC
            const ffmpegCmd = `ffmpeg -i "${filePath}" -vcodec libx264 -crf 28 -preset fast -acodec aac -b:a 128k "${outputFilePath}" -y`;
            console.log(`Processing Video: ${file}...`);
            execSync(ffmpegCmd);
            console.log(`Optimized Video Success: ${file} -> optimized_${file}`);
        } catch (err) {
            console.error(`Error Video ${file}: (Make sure ffmpeg is installed)`, err.message);
        }
    }
});
