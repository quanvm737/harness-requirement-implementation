import fs from 'fs/promises';
import path from 'path';

/**
 * Write markdown content to a file.
 * @param {string} filePath
 * @param {string} content
 */
export async function writeMarkdown(filePath, content) {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(filePath, content, 'utf-8');
}

export default { writeMarkdown };
