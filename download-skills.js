import fs from 'fs';
import path from 'path';
import https from 'https';

const skills = [
  'mantle-network-primer',
  'mantle-address-registry-navigator',
  'mantle-risk-evaluator',
  'mantle-portfolio-analyst',
  'mantle-data-indexer',
  'mantle-readonly-debugger',
  'mantle-tx-simulator',
  'mantle-defi-operator'
];

const baseUrl = 'https://raw.githubusercontent.com/mantle-xyz/mantle-skills/main/skills';
const targetDir = path.join(process.cwd(), 'src', 'skills');

if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

async function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    https.get(url, (response) => {
      if (response.statusCode !== 200) {
        reject(new Error(`Failed to get '${url}' (${response.statusCode})`));
        return;
      }
      let data = '';
      response.on('data', (chunk) => data += chunk);
      response.on('end', () => {
        fs.writeFileSync(dest, data);
        resolve();
      });
    }).on('error', reject);
  });
}

async function main() {
  for (const skill of skills) {
    const url = `${baseUrl}/${skill}/SKILL.md`;
    const dest = path.join(targetDir, `${skill}.md`);
    console.log(`Downloading ${skill}...`);
    try {
      await downloadFile(url, dest);
      console.log(`Successfully downloaded ${skill}`);
    } catch (err) {
      console.error(`Error downloading ${skill}:`, err.message);
    }
  }
  
  // Create an index file to export them all
  const indexContent = skills.map(skill => {
    const camelCase = skill.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
    return `import ${camelCase} from './${skill}.md?raw';\nexport { ${camelCase} };`;
  }).join('\n');
  
  fs.writeFileSync(path.join(targetDir, 'index.ts'), indexContent);
  console.log('Created index.ts');
}

main();
