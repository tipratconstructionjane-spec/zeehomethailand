const fs = require('fs');
const path = require('path');

const targetDirs = [__dirname];

function processFiles(dir) {
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      if (file !== 'node_modules' && file !== '.git' && file !== 'images') {
        processFiles(filePath);
      }
    } else {
      // รองรับทั้ง .js และ .html
      if ((file.endsWith('.js') || file.endsWith('.html')) && file !== 'remove-comments.js') {
        let code = fs.readFileSync(filePath, 'utf8');
        
        if (file.endsWith('.html')) {
          // ลบคอมเมนต์ HTML <!-- ... -->
          code = code.replace(/<!--[\s\S]*?-->/g, '');
        } else if (file.endsWith('.js')) {
          // ลบคอมเมนต์ JS (ทั้งแบบบรรทัดเดียวและหลายบรรทัด)
          code = code.replace(/\/\*[\s\S]*?\*\/|([^:]|^)\/\/.*/g, '$1');
        }

        fs.writeFileSync(filePath, code, 'utf8');
        console.log(`Cleaned comments in: ${file}`);
      }
    }
  });
}

processFiles(__dirname);
console.log("ลบคอมเมนต์ภาษาไทยเสร็จเรียบร้อยพร้อมขึ้นคลาวด์!");
