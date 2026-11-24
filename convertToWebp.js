const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const imagesDir = path.join(__dirname, 'images');

fs.readdir(imagesDir, (err, files) => {
    if (err) {
        console.error('อ่านโฟลเดอร์ไม่สำเร็จ:', err);
        return;
    }

    files.forEach(file => {
        const ext = path.extname(file).toLowerCase();
        if (ext === '.jpg' || ext === '.jpeg' || ext === '.png') {
            const inputPath = path.join(imagesDir, file);
            const outputFileName = path.basename(file, ext) + '.webp';
            const outputPath = path.join(imagesDir, outputFileName);

            sharp(inputPath)
                .webp({ quality: 80 })
                .toFile(outputPath)
                .then(() => {
                    console.log(`แปลงสำเร็จ: ${file} -> ${outputFileName}`);
                })
                .catch(err => {
                    console.error(`แปลงไฟล์ ${file} ไม่สำเร็จ:`, err);
                });
        }
    });
});
