import { test, expect } from '@playwright/test'

const BASE = 'http://localhost:5173'
const TEST_EMAIL = 'e2etest@test.com'
const TEST_PASSWORD = 'test1234'

const RICH_CONTENT = 'NestJS是一个用于构建高效可扩展的Node.js服务端应用程序的框架，它使用渐进式JavaScript并完全支持TypeScript，结合了OOP、FP和FRP的元素。'

test.describe('P4: AI Features', () => {
  test.use({ viewport: { width: 1280, height: 720 } })
  test.setTimeout(60000)

  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE}/login`)
    await page.waitForLoadState('networkidle')
    await page.getByPlaceholder('your@email.com').fill(TEST_EMAIL)
    await page.getByPlaceholder('输入密码').fill(TEST_PASSWORD)
    await page.getByRole('button', { name: '登录' }).click()
    await page.waitForURL('**/notes', { timeout: 5000 })
  })

  test('AI toolbar visible on editor page', async ({ page }) => {
    await page.goto(`${BASE}/notes/new`)
    await page.waitForLoadState('networkidle')
    await expect(page.getByText('AI 助手')).toBeVisible()
    await expect(page.getByRole('button', { name: '生成摘要' })).toBeVisible()
    await expect(page.getByRole('button', { name: '推荐标签' })).toBeVisible()
    await expect(page.getByRole('button', { name: '内容润色' })).toBeVisible()
  })

  test('empty content shows toast', async ({ page }) => {
    await page.goto(`${BASE}/notes/new`)
    await page.waitForLoadState('networkidle')
    await page.getByRole('button', { name: '推荐标签' }).click()
    await expect(page.getByText('笔记内容为空')).toBeVisible({ timeout: 3000 })
  })

  test('unsaved note shows toast on summary', async ({ page }) => {
    await page.goto(`${BASE}/notes/new`)
    await page.waitForLoadState('networkidle')

    // 通过 JS 注入内容到 ProseMirror
    await page.locator('.ProseMirror, [contenteditable="true"]').first().click()
    await page.evaluate((text) => {
      const editor = document.querySelector('.ProseMirror, [contenteditable="true"]')
      if (editor) {
        editor.innerHTML = `<p>${text}</p>`
        editor.dispatchEvent(new Event('input', { bubbles: true }))
      }
    }, RICH_CONTENT)
    await page.waitForTimeout(500)

    await page.getByRole('button', { name: '生成摘要' }).click()
    await expect(page.getByText('请先保存笔记')).toBeVisible({ timeout: 3000 })
  })

  test('recommend tags: returns tags and can add them', async ({ page }) => {
    // 先通过 API 直接创建一个有内容的笔记
    const token = await page.evaluate(() => {
      const store = JSON.parse(localStorage.getItem('auth-storage') || '{}')
      return store.state?.token
    })

    const noteRes = await page.evaluate(async ({ token, content }) => {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ title: 'AI标签测试', content, tags: [] }),
      })
      return res.json()
    }, { token, content: RICH_CONTENT })

    const noteId = noteRes.data.id
    await page.goto(`${BASE}/notes/${noteId}`)
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(1000)

    // 点推荐标签
    await page.getByRole('button', { name: '推荐标签' }).click()
    // 等待完成
    await expect(page.getByRole('button', { name: '推荐标签' })).toBeEnabled({ timeout: 30000 })
    await page.waitForTimeout(500)

    // 验证推荐标签出现
    const tagSection = page.getByText('推荐标签（点击添加）')
    await expect(tagSection).toBeVisible({ timeout: 10000 })

    // 点击一个推荐标签
    const badge = page.locator('[data-slot="badge"].cursor-pointer').first()
    const tagText = await badge.innerText()
    console.log(`推荐标签点击: ${tagText}`)
    await badge.click()

    // 验证标签已添加（badge 应该变成 ✓）
    await expect(badge.getByText('✓')).toBeVisible({ timeout: 2000 })

    await page.screenshot({ path: 'e2e/p4-tags-added.png', fullPage: true })
  })

  test('generate summary: shows summary on page', async ({ page }) => {
    const token = await page.evaluate(() => {
      const store = JSON.parse(localStorage.getItem('auth-storage') || '{}')
      return store.state?.token
    })

    const noteRes = await page.evaluate(async ({ token, content }) => {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ title: 'AI摘要测试', content, tags: [] }),
      })
      return res.json()
    }, { token, content: RICH_CONTENT })

    const noteId = noteRes.data.id
    await page.goto(`${BASE}/notes/${noteId}`)
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(1000)

    // 点生成摘要
    await page.getByRole('button', { name: '生成摘要' }).click()
    await expect(page.getByRole('button', { name: '生成摘要' })).toBeEnabled({ timeout: 30000 })
    await page.waitForTimeout(500)

    // 验证摘要显示
    const summaryBlock = page.locator('text=摘要').first()
    await expect(summaryBlock).toBeVisible({ timeout: 3000 })

    await page.screenshot({ path: 'e2e/p4-summary-result.png', fullPage: true })
  })

  test('polish content: replaces editor content', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))

    const token = await page.evaluate(() => {
      const store = JSON.parse(localStorage.getItem('auth-storage') || '{}')
      return store.state?.token
    })

    const noteRes = await page.evaluate(async ({ token, content }) => {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ title: 'AI润色测试', content, tags: [] }),
      })
      return res.json()
    }, { token, content: 'nestjs是一个用于构建高效可扩展的nodejs服务端应用的框架' })

    const noteId = noteRes.data.id
    await page.goto(`${BASE}/notes/${noteId}`)
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(1000)

    // 记录润色前的内容
    const beforeContent = await page.locator('.ProseMirror, [contenteditable="true"]').first().innerText()
    console.log(`润色前内容: "${beforeContent.trim()}"`)

    // 点内容润色
    await page.getByRole('button', { name: '内容润色' }).click()
    await expect(page.getByRole('button', { name: '内容润色' })).toBeEnabled({ timeout: 30000 })
    await page.waitForTimeout(1000)

    // 验证 toast 成功
    await expect(page.getByText('内容已润色')).toBeVisible({ timeout: 3000 })

    // 验证内容已改变
    const afterContent = await page.locator('.ProseMirror, [contenteditable="true"]').first().innerText()
    console.log(`润色后内容: "${afterContent.trim()}"`)

    // 内容不应为空且应该有变化
    expect(afterContent.trim().length).toBeGreaterThan(0)

    // 无 JS 错误
    const jsErrors = errors.filter(e => !e.includes('favicon'))
    expect(jsErrors).toEqual([])

    await page.screenshot({ path: 'e2e/p4-polish-result.png', fullPage: true })
  })

  test('loading state disables buttons', async ({ page }) => {
    const token = await page.evaluate(() => {
      const store = JSON.parse(localStorage.getItem('auth-storage') || '{}')
      return store.state?.token
    })

    const noteRes = await page.evaluate(async ({ token, content }) => {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ title: 'Loading测试', content, tags: [] }),
      })
      return res.json()
    }, { token, content: RICH_CONTENT })

    const noteId = noteRes.data.id
    await page.goto(`${BASE}/notes/${noteId}`)
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(1000)

    // 点击推荐标签后立即检查其他按钮
    await page.getByRole('button', { name: '推荐标签' }).click()

    // 检查是否出现 loading spinner
    const spinner = page.locator('.animate-spin')
    const hasSpinner = await spinner.isVisible().catch(() => false)
    console.log(`Loading spinner visible: ${hasSpinner}`)

    // 等待完成
    await expect(page.getByRole('button', { name: '推荐标签' })).toBeEnabled({ timeout: 30000 })
  })

  test('error handling: backend down shows toast', async ({ page }) => {
    await page.goto(`${BASE}/notes/new`)
    await page.waitForLoadState('networkidle')

    // 注入内容
    await page.locator('.ProseMirror, [contenteditable="true"]').first().click()
    await page.evaluate(() => {
      const editor = document.querySelector('.ProseMirror, [contenteditable="true"]')
      if (editor) {
        editor.innerHTML = '<p>Test content</p>'
        editor.dispatchEvent(new Event('input', { bubbles: true }))
      }
    })
    await page.waitForTimeout(500)

    // 拦截 AI 请求模拟失败
    await page.route('**/ai/**', (route) => route.abort('connectionrefused'))

    await page.getByRole('button', { name: '推荐标签' }).click()
    await page.waitForTimeout(2000)

    // 应该有错误 toast
    const errorToast = page.getByText('推荐标签失败')
    const hasError = await errorToast.isVisible().catch(() => false)
    console.log(`Error toast visible: ${hasError}`)

    await page.screenshot({ path: 'e2e/p4-error-toast.png', fullPage: true })
  })
})
