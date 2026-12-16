const fs = require('node:fs');
const path = require('node:path');
const outputDir = path.resolve('www');
const failures = [];
if (!fs.existsSync(path.join(outputDir, 'app-config.json'))) failures.push('Thiếu www/app-config.json');
else {
  const config = JSON.parse(fs.readFileSync(path.join(outputDir, 'app-config.json'), 'utf8'));
  if (!Array.isArray(config.listSyncJS) || config.listSyncJS.length === 0) failures.push('app-config.json thiếu listSyncJS');
  for (const file of config.listSyncJS || []) {
    const fullPath = path.join(outputDir, file);
    if (!file.endsWith('.module.js')) failures.push(`Script chưa có đuôi .module.js: ${file}`);
    if (!fs.existsSync(fullPath)) failures.push(`Không tìm thấy script cấu hình: ${file}`);
    else if (fs.statSync(fullPath).size > 1_500_000) failures.push(`Script vượt 1.5 MB: ${file}`);
  }
  const cssFiles = config.listCSS || [];
  for (const file of cssFiles) if (!fs.existsSync(path.join(outputDir, file))) failures.push(`Không tìm thấy stylesheet cấu hình: ${file}`);
}
if (!fs.existsSync(path.join(outputDir, 'index.html'))) failures.push('Thiếu www/index.html');
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log('Preflight Zalo passed: app shell, app-config, module scripts và assets đều hợp lệ.');
