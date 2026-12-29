import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'

const srcDir = join(process.cwd(), 'src')
const violations = []

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      walk(full)
    } else if (entry.name.endsWith('.tsx') || entry.name.endsWith('.jsx')) {
      const content = readFileSync(full, 'utf8')
      if (/<select\b/.test(content)) {
        violations.push(full.slice(process.cwd().length + 1))
      }
    }
  }
}

walk(srcDir)

if (violations.length > 0) {
  console.error('Native <select> gate failed. Use ShadcnSelect or DatePicker instead:')
  for (const file of violations) console.error(`- ${file}`)
  process.exit(1)
}

console.log('UI primitive gate passed: 0 native <select> elements in src/.')
