// «Структура организации»: роли отделов. Узел организации → вкладка «Роли отделов» (справочник osRole, есть «ИТР»);
// узел отдела → вкладка «Роли».   node tests/e2e/roles.mjs [<base>] [<папка снимков>]
// Страница кэшируется с адресом хоста запроса: после прогона по http://modx.pl очистить кэш сайта (dev.vk-24.ru — тот же дев)
import fs from 'fs'
import path from 'path'
import { pathToFileURL, fileURLToPath } from 'url'
const extras = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const env = Object.fromEntries(fs.readFileSync(path.join(extras, '.claude/ai_user.env'), 'utf8').split(/\r?\n/).filter(l => /=/.test(l)).map(l => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim()] }))
const { chromium } = await import(pathToFileURL(path.join(extras, 'GtsApiTests/node_modules/playwright/index.mjs')).href)
const base = process.argv[2] || 'http://modx.pl'
const shots = process.argv[3] || ''
let fail = 0
const check = (ok, msg) => { console.log((ok ? 'OK   ' : 'FAIL ') + msg); if (!ok) fail++ }
const browser = await chromium.launch()
const page = await (await browser.newContext({ viewport: { width: 1600, height: 900 } })).newPage()
await page.goto(base + '/manager/')
await page.fill('input[name="username"]', env.AI_USERNAME); await page.fill('input[name="password"]', env.AI_PASSWORD)
await page.locator('button[type="submit"], input[type="submit"]').first().click()
await page.waitForSelector('input[name="username"]', { state: 'detached', timeout: 20000 })
await page.goto(base + '/struktura-organizaczii.html', { waitUntil: 'load', timeout: 60000 })
await page.waitForTimeout(5000)
// первый узел дерева — организация
const org = page.locator('.sl-vue-tree-next-node-item').first()
await org.click(); await page.waitForTimeout(2500)
const tab = page.getByText('Роли отделов', { exact: true }).first()
check(await tab.count() > 0, 'у организации вкладка «Роли отделов»')
if (await tab.count()) {
  await tab.click(); await page.waitForTimeout(2500)
  check(await page.getByText('ИТР', { exact: true }).locator('visible=true').count() > 0, 'в справочнике есть «ИТР»')
  check(await page.locator('button:has(.pi-plus)').locator('visible=true').count() > 0, 'кнопка «создать» есть')
  if (shots) await page.screenshot({ path: path.join(shots, 'roles.png') })
}
await browser.close()
console.log(fail ? `FAIL: ${fail}` : 'всё OK')
process.exit(fail ? 1 : 0)
