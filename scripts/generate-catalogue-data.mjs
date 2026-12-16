import fs from 'fs';
import path from 'path';

const src = path.join(process.cwd(), 'DOCS/catalogue/catalogue.json');
const dest = path.join(process.cwd(), 'src/data/catalogue.json');

if (fs.existsSync(src)) {
  const content = fs.readFileSync(src, 'utf8');
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, content, 'utf8');
  console.log('Catalogue data successfully copied to src/data/catalogue.json');
} else {
  console.error('Source catalogue.json not found!');
}
