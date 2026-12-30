// 将 ```mermaid 代码块转换为 <pre class="mermaid">，
// 避免被 Shiki 当作普通代码高亮；由文章页脚本懒加载 mermaid 在浏览器中渲染为 SVG。
function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function transform(node) {
  if (!Array.isArray(node.children)) return;
  node.children = node.children.map((child) => {
    if (child.type === 'code' && child.lang === 'mermaid') {
      return {
        type: 'html',
        value: `<pre class="mermaid">${escapeHtml(child.value)}</pre>`
      };
    }
    transform(child);
    return child;
  });
}

export default function remarkMermaid() {
  return (tree) => transform(tree);
}