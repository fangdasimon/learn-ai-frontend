import { test, expect } from '@playwright/test'

const BASE = 'http://localhost:5173'
const TEST_EMAIL = 'e2etest@test.com'
const TEST_PASSWORD = 'test1234'

test.describe('桌面端侧边栏导航', () => {
  test.use({ viewport: { width: 1280, height: 720 } })

  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE}/login`)
    await page.waitForLoadState('networkidle')
    await page.getByPlaceholder('your@email.com').fill(TEST_EMAIL)
    await page.getByPlaceholder('输入密码').fill(TEST_PASSWORD)
    await page.getByRole('button', { name: '登录' }).click()
    await page.waitForURL('**/notes', { timeout: 5000 })
  })

  test('笔记列表页侧边栏可见', async ({ page }) => {
    await page.screenshot({ path: 'e2e/flow-notes-list.png', fullPage: true })

    // 桌面侧边栏含有导航链接
    await expect(page.getByRole('link', { name: '笔记' }).first()).toBeVisible()
    await expect(page.getByRole('link', { name: 'AI 对话' }).first()).toBeVisible()
    await expect(page.getByRole('link', { name: '搜索' }).first()).toBeVisible()
  })

  test('新建笔记页侧边栏可见', async ({ page }) => {
    await page.goto(`${BASE}/notes/new`)
    await page.waitForLoadState('networkidle')
    await page.screenshot({ path: 'e2e/flow-new-note.png', fullPage: true })

    await expect(page.getByRole('link', { name: '笔记' }).first()).toBeVisible()
  })

  test('新建笔记 → 返回列表，侧边栏仍可见', async ({ page }) => {
    await page.goto(`${BASE}/notes/new`)
    await page.waitForLoadState('networkidle')

    // 点返回
    await page.locator('button').filter({ has: page.locator('svg.lucide-arrow-left') }).click()
    await page.waitForURL('**/notes')
    await page.screenshot({ path: 'e2e/flow-back-to-list.png', fullPage: true })

    await expect(page.getByRole('link', { name: '笔记' }).first()).toBeVisible()
    await expect(page.getByRole('link', { name: 'AI 对话' }).first()).toBeVisible()
  })
})

test.describe('移动端侧边栏导航', () => {
  test.use({ viewport: { width: 375, height: 667 } })

  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE}/login`)
    await page.waitForLoadState('networkidle')
    await page.getByPlaceholder('your@email.com').fill(TEST_EMAIL)
    await page.getByPlaceholder('输入密码').fill(TEST_PASSWORD)
    await page.getByRole('button', { name: '登录' }).click()
    await page.waitForURL('**/notes', { timeout: 5000 })
  })

  test('移动端有汉堡菜单，侧边栏默认隐藏', async ({ page }) => {
    await page.screenshot({ path: 'e2e/flow-mobile-list.png', fullPage: true })

    // 桌面侧边栏应该隐藏
    const desktopSidebar = page.locator('aside.max-lg\\:hidden')
    await expect(desktopSidebar).toBeHidden()

    // 汉堡菜单可见
    const menuButton = page.locator('header button').first()
    await expect(menuButton).toBeVisible()
  })
})
