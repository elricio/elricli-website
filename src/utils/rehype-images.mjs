import { existsSync, readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { imageSize } from 'image-size';

function visit(node, callback) {
  callback(node);
  if (Array.isArray(node.children)) {
    node.children.forEach((child) => visit(child, callback));
  }
}

export default function rehypeImageAttributes() {
  return (tree) => {
    visit(tree, (node) => {
      if (node.type !== 'element' || node.tagName !== 'img') return;

      const properties = node.properties ?? {};
      node.properties = properties;
      properties.loading ??= 'lazy';
      properties.decoding ??= 'async';

      const source = properties.src;
      if (typeof source !== 'string' || !source.startsWith('/')) return;

      const publicDirectory = resolve(process.cwd(), 'public');
      const imagePath = resolve(publicDirectory, source.slice(1));
      if (!imagePath.startsWith(`${publicDirectory}${sep}`) || !existsSync(imagePath)) return;

      const { width, height } = imageSize(readFileSync(imagePath));
      if (width && height) {
        properties.width ??= width;
        properties.height ??= height;
      }
    });
  };
}
