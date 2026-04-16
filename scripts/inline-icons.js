const fs = require('fs');
const path = require('path');

const iconsPath = path.join(process.cwd(), 'src/components/ui1/icons.ts');
let content = fs.readFileSync(iconsPath, 'utf8');

const exportsRegex = /export \{ default as ([^ ]+) \} from '([^']+)'/g;
let match;
const replacements = [];

while ((match = exportsRegex.exec(content)) !== null) {
  const fullMatch = match[0];
  const name = match[1];
  const pkgPath = match[2];
  
  try {
    const fullPath = path.join(process.cwd(), 'node_modules', pkgPath);
    let svgContent = fs.readFileSync(fullPath, 'utf8');
    
    // Remove XML declaration if present
    svgContent = svgContent.replace(/<\?xml.*?\?>/g, '');
    
    // Replace hardcoded fills
    svgContent = svgContent.replace(/fill="#000000"/g, 'fill="currentColor"');
    svgContent = svgContent.replace(/fill="black"/g, 'fill="currentColor"');
    svgContent = svgContent.replace(/fill="#212529"/g, 'fill="currentColor"');
    svgContent = svgContent.replace(/fill="#000"/g, 'fill="currentColor"');
    
    // Spread SVG attributes
    svgContent = svgContent.replace(/<svg([^>]*)>/, '<svg$1 {...props}>');
    
    const componentCode = `export const ${name} = (props: React.SVGProps<SVGSVGElement>) => (\n  ${svgContent.trim()}\n)`;
    replacements.push({ oldText: fullMatch, newText: componentCode });
  } catch (e) {
    console.error('Failed to process', name, e.message);
  }
}

replacements.forEach(rep => {
  content = content.replace(rep.oldText, rep.newText);
});

if (!content.includes('import * as React from')) {
  content = `import * as React from 'react';\n\n${content}`;
}

fs.writeFileSync(iconsPath, content);
console.log(`Successfully inlined ${replacements.length} icons!`);
