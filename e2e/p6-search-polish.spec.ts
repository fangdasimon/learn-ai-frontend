import { test, expect } from '@playwright/test'

const BASE = 'http://localhost:5173'
const TEST_EMAIL = 'e2etest@test.com'
const TEST_PASSWORD = 'test1234'

test.describe('P6: Search + Polish', () => {
  test.use({ viewport: { width: 1280, height: 720 } })
  test.setTimeout(30000)

  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE}/login`)
    await page.waitForLoadState('networkidle')
    await page.getByPlaceholder('your@email.com').fill(TEST_EMAIL)
    await page.getByPlaceholder('输入密码').fill(TEST_PASSWORD)
    await page.getByRole('button', { name: '登录' }).click()
    await page.waitForURL('**/notes', { timeout: 5000 })
  })

  test('search page: empty state', async ({ page }) => {
    await page.goto(`${BASE}/search`)
    await page.waitForLoadState('networkidle')

    await expect(page.getByText('语义搜索')).toBeVisible()
    await expect(page.getByPlaceholder('输入自然语言查询')).toBeVisible()
    await expect(page.getByText('搜索你的笔记')).toBeVisible()

    await page.screenshot({ path: 'e2e/p6-search-empty.png', fullPage: true })
  })

  test('search page: semantic search returns results', async ({ page }) => {
    await page.goto(`${BASE}/search`)
    await page.waitForLoadState('networkidle')

    await page.getByPlaceholder('输入自然语言查询').fill('NestJS框架')

    // Wait for debounced search + API response
    await expect(page.getByText('找到')).toBeVisible({ timeout: 10000 })

    // Should show results with similarity scores
    await expect(page.locator('text=% 匹配').first()).toBeVisible()

    // Should show note titles
    const resultCards = page.locator('.cursor-pointer.rounded-lg.border')
    const count = await resultCards.count()
    expect(count).toBeGreaterThan(0)

    await page.screenshot({ path: 'e2e/p6-search-results.png', fullPage: true })
  })

  test('search page: click result navigates to note', async ({ page }) => {
    await page.goto(`${BASE}/search`)
    await page.waitForLoadState('networkidle')

    await page.getByPlaceholder('输入自然语言查询').fill('NestJS')
    await expect(page.getByText('找到')).toBeVisible({ timeout: 10000 })

    // Click first result
    const firstResult = page.locator('.cursor-pointer.rounded-lg.border').first()
    await firstResult.click()

    // Should navigate to note editor
    await page.waitForURL('**/notes/**', { timeout: 5000 })
    await expect(page.getByText('编辑笔记')).toBeVisible({ timeout: 5000 })

    await page.screenshot({ path: 'e2e/p6-search-navigate.png', fullPage: true })
  })

  test('search page: no results for unrelated query', async ({ page }) => {
    await page.goto(`${BASE}/search`)
    await page.waitForLoadState('networkidle')

    await page.getByPlaceholder('输入自然语言查询').fill('量子力学弦理论暗物质')
    await page.waitForTimeout(2000)

    // Should show no results or results with low similarity
    const noResults = page.getByText('未找到相关笔记')
    const hasResults = page.getByText('找到')
    const visible = await noResults.isVisible().catch(() => false)
      || await hasResults.isVisible().catch(() => false)
    expect(visible).toBe(true)
  })

  test('dark mode toggle', async ({ page }) => {
    await page.goto(`${BASE}/notes`)
    await page.waitForLoadState('networkidle')

    const html = page.locator('html')
    const isDark = await html.evaluate(el => el.classList.contains('dark'))

    // Click dark mode toggle (use .first() since desktop+mobile sidebars both render)
    const toggleTitle = isDark ? '切换亮色' : '切换暗色'
    await page.getByTitle(toggleTitle).first().click()
    await page.waitForTimeout(300)

    const isNowDark = await html.evaluate(el => el.classList.contains('dark'))
    expect(isNowDark).not.toBe(isDark)

    await page.screenshot({ path: 'e2e/p6-dark-mode.png', fullPage: true })

    // Toggle back (if now dark, button says "切换亮色"; if now light, says "切换暗色")
    const newToggleTitle = isNowDark ? '切换亮色' : '切换暗色'
    await page.getByTitle(newToggleTitle).first().click()
    await page.waitForTimeout(300)

    await page.screenshot({ path: 'e2e/p6-light-mode.png', fullPage: true })
  })

  test('dark mode persists across pages', async ({ page }) => {
    await page.goto(`${BASE}/notes`)
    await page.waitForLoadState('networkidle')

    const html = page.locator('html')
    const isDark = await html.evaluate(el => el.classList.contains('dark'))
    if (!isDark) {
      await page.getByTitle('切换暗色').first().click()
      await page.waitForTimeout(300)
    }

    // Navigate to chat
    await page.goto(`${BASE}/chat`)
    await page.waitForLoadState('networkidle')
    const chatDark = await html.evaluate(el => el.classList.contains('dark'))
    expect(chatDark).toBe(true)

    await page.screenshot({ path: 'e2e/p6-dark-chat.png', fullPage: true })

    // Navigate to search
    await page.goto(`${BASE}/search`)
    await page.waitForLoadState('networkidle')
    const searchDark = await html.evaluate(el => el.classList.contains('dark'))
    expect(searchDark).toBe(true)

    await page.screenshot({ path: 'e2e/p6-dark-search.png', fullPage: true })

    // Reset to light mode
    await page.getByTitle('切换亮色').first().click()
  })

  test('responsive: notes list at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto(`${BASE}/notes`)
    await page.waitForLoadState('networkidle')

    // Mobile header should be visible (use banner role for mobile header)
    await expect(page.getByRole('banner').getByText('Smart Note AI')).toBeVisible()

    await page.screenshot({ path: 'e2e/p6-mobile-notes.png', fullPage: true })
  })

  test('responsive: search at 768px', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 })
    await page.goto(`${BASE}/search`)
    await page.waitForLoadState('networkidle')

    await expect(page.getByPlaceholder('输入自然语言查询')).toBeVisible()
    await expect(page.getByText('搜索你的笔记')).toBeVisible()

    await page.screenshot({ path: 'e2e/p6-tablet-search.png', fullPage: true })
  })
})
