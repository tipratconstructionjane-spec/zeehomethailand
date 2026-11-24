const fs = require('fs');

const filesToUpdate = ['index.html', 'general-posts.html', 'vipData.js'];

filesToUpdate.forEach(file => {
    if (fs.existsSync(file)) {
        let content = fs.readFileSync(file, 'utf8');
        
        // แปลงจาก .jpg/.png เป็น .webp ในโค้ด
        content = content.replace(/images\/([^\s]+)\.(jpg|jpeg|png)/gi, 'images/$1.webp');
        
        fs.writeFileSync(file, content, 'utf8');
        console.log(`Updated image links in: ${file}`);
    } else {
        console.log(`File not found: ${file}`);
    }
});
