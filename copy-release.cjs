const fs = require('fs');
const path = require('path');

const releaseDir = path.join(__dirname, 'release');
if (!fs.existsSync(releaseDir)) {
  fs.mkdirSync(releaseDir, { recursive: true });
}

// Find the real active target directory (respects CARGO_TARGET_DIR and ~/.cargo/shared-target)
const candidateDirs = [
  process.env.CARGO_TARGET_DIR ? path.join(process.env.CARGO_TARGET_DIR, 'release') : null,
  path.join(process.env.USERPROFILE || '', '.cargo', 'shared-target', 'release'),
  path.join(__dirname, 'src-tauri', 'target', 'release')
].filter(Boolean);

// Select the directory containing app.exe with the newest modified timestamp
const validDirs = candidateDirs.filter(dir => fs.existsSync(path.join(dir, 'app.exe')));
validDirs.sort((a, b) => {
  const timeA = fs.statSync(path.join(a, 'app.exe')).mtimeMs;
  const timeB = fs.statSync(path.join(b, 'app.exe')).mtimeMs;
  return timeB - timeA;
});

const baseTargetDir = validDirs[0] || path.join(__dirname, 'src-tauri', 'target', 'release');
console.log(`Using target directory: ${baseTargetDir}`);

const files = [
  {
    src: path.join(baseTargetDir, 'bundle', 'nsis', 'MDEdit_1.0.0_x64-setup.exe'),
    dest: path.join(releaseDir, 'MDEdit_1.0.0_x64-setup.exe')
  },
  {
    src: path.join(baseTargetDir, 'bundle', 'msi', 'MDEdit_1.0.0_x64_en-US.msi'),
    dest: path.join(releaseDir, 'MDEdit_1.0.0_x64_en-US.msi')
  },
  {
    src: path.join(baseTargetDir, 'app.exe'),
    dest: path.join(releaseDir, 'MDEdit.exe')
  },
  {
    src: path.join(baseTargetDir, 'app.exe'),
    dest: path.join(releaseDir, 'MDEdit-standalone.exe')
  }
];

let count = 0;
for (const file of files) {
  if (fs.existsSync(file.src)) {
    fs.copyFileSync(file.src, file.dest);
    console.log(`Copied: ${path.basename(file.dest)} (${(fs.statSync(file.dest).size / (1024 * 1024)).toFixed(2)} MB)`);
    count++;
  } else {
    console.warn(`Source not found: ${file.src}`);
  }
}

console.log(`\nSuccessfully populated ${count} files in release/ directory.`);
