/* eslint-disable security/detect-non-literal-fs-filename */
import fs from 'fs';
import path from 'path';

export function readBase64File(fileName: string): string {
  try {
    const filePath = path.join(process.cwd(), 'src', 'assets', `${fileName}_base64.txt`);
    const base64Content = fs.readFileSync(filePath, 'utf-8');
    return base64Content;
  } catch (error) {
    throw new Error(error);
  }
}
const rootDir = process.cwd();

export function convertImageToBase64File(imageName: string): void {
  try {
    const imagePath = path.join(rootDir, 'src', 'assets', imageName);
    const base64 = fs.readFileSync(imagePath, { encoding: 'base64' });

    const outputName = `${imageName.split('.')[0]}_base64.txt`;
    const outputPath = path.join(rootDir, 'src', 'assets', outputName);

    fs.writeFileSync(outputPath, `data:image/png;base64,${base64}`);
  } catch (error) {
    throw new Error(error);
  }
}

export function convertImageTobase64(imageName: string): string {
  try {
    const imagePath = path.join(rootDir, 'src', 'assets', imageName);
    const base64 = fs.readFileSync(imagePath, { encoding: 'base64' });
    const ext = path.extname(imageName).toLowerCase();
    let mimeType = 'image/png';
    if (ext === '.svg') mimeType = 'image/svg+xml';
    else if (ext === '.jpg' || ext === '.jpeg') mimeType = 'image/jpeg';
    return `data:${mimeType};base64,${base64}`;
  } catch (error) {
    return '';
  }
}
