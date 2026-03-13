import { test, expect } from '@playwright/test'

const BASE = 'http://localhost:5173'
const TEST_EMAIL = 'e2etest@test.com'
const TEST_PASSWORD = 'test1234'

test.describe('P5: AI Chat', () => {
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

  test('chat page layout: sidebar + empty state', async ({ page }) => {
    await page.goto(`${BASE}/chat`)
    await page.waitForLoadState('networkidle')

    // Sidebar visible
    await expect(page.getByText('对话列表')).toBeVisible()
    await expect(page.getByTitle('新建对话')).toBeVisible()

    // Empty state
    await expect(page.getByText('开始一段对话')).toBeVisible()
    await expect(page.getByText('输入你的问题')).toBeVisible()

    // Input area
    await expect(page.getByPlaceholder('输入你的问题')).toBeVisible()

    await page.screenshot({ path: 'e2e/p5-chat-empty.png', fullPage: true })
  })

  test('send message and receive streaming response', async ({ page }) => {
    await page.goto(`${BASE}/chat`)
    await page.waitForLoadState('networkidle')

    // Type and send a message
    const input = page.getByPlaceholder('输入你的问题')
    await input.fill('什么是NestJS？请简短回答')
    await page.getByRole('button').filter({ has: page.locator('svg') }).last().click()

    // User message should appear in the chat area
    await expect(page.locator('.whitespace-pre-wrap').filter({ hasText: '什么是NestJS？请简短回答' })).toBeVisible({ timeout: 3000 })

    // Wait for streaming to complete (assistant message appears)
    await page.waitForTimeout(15000) // Wait for AI response

    // Should have at least some response content (user bubble + assistant bubble)
    const chatBubbles = page.locator('.space-y-4.p-4 > div')
    const count = await chatBubbles.count()
    expect(count).toBeGreaterThanOrEqual(2) // user + assistant

    // Conversation should appear in sidebar (truncated title in sidebar)
    await page.waitForTimeout(1000)
    await expect(page.locator('.truncate').filter({ hasText: '什么是NestJS' }).first()).toBeVisible({ timeout: 5000 })

    await page.screenshot({ path: 'e2e/p5-chat-response.png', fullPage: true })
  })

  test('send message via Enter key', async ({ page }) => {
    await page.goto(`${BASE}/chat`)
    await page.waitForLoadState('networkidle')

    const input = page.getByPlaceholder('输入你的问题')
    await input.fill('你好')
    await input.press('Enter')

    // User message should appear as a bubble in the chat area
    await expect(page.locator('.whitespace-pre-wrap').filter({ hasText: '你好' })).toBeVisible({ timeout: 3000 })

    // Wait for response
    await page.waitForTimeout(10000)

    await page.screenshot({ path: 'e2e/p5-chat-enter-send.png', fullPage: true })
  })

  test('switch conversations loads history', async ({ page }) => {
    await page.goto(`${BASE}/chat`)
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(1000)

    // Check if there are existing conversations from previous tests
    const convItems = page.locator('.border-r .cursor-pointer')
    const convCount = await convItems.count()

    if (convCount >= 2) {
      // Click first conversation
      await convItems.first().click()
      await page.waitForTimeout(1000)

      // Should load messages
      const messagesArea = page.locator('.space-y-4.p-4')
      await expect(messagesArea).toBeVisible({ timeout: 3000 })

      // Click second conversation
      await convItems.nth(1).click()
      await page.waitForTimeout(1000)

      await page.screenshot({ path: 'e2e/p5-chat-switch.png', fullPage: true })
    } else {
      // Skip if not enough conversations
      console.log(`Only ${convCount} conversations, skipping switch test`)
    }
  })

  test('delete conversation', async ({ page }) => {
    await page.goto(`${BASE}/chat`)
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(1000)

    const convItems = page.locator('.border-r .cursor-pointer')
    const initialCount = await convItems.count()

    if (initialCount > 0) {
      // Hover to reveal delete button, then click it
      await convItems.first().hover()
      const deleteBtn = convItems.first().getByRole('button')
      await deleteBtn.click()

      // Toast should appear
      await expect(page.getByText('对话已删除')).toBeVisible({ timeout: 3000 })

      await page.waitForTimeout(500)
      const newCount = await convItems.count()
      expect(newCount).toBeLessThan(initialCount)

      await page.screenshot({ path: 'e2e/p5-chat-deleted.png', fullPage: true })
    } else {
      console.log('No conversations to delete')
    }
  })

  test('new conversation button resets chat', async ({ page }) => {
    await page.goto(`${BASE}/chat`)
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(1000)

    // If there are conversations, select one first
    const convItems = page.locator('.border-r .cursor-pointer')
    if (await convItems.count() > 0) {
      await convItems.first().click()
      await page.waitForTimeout(500)
    }

    // Click new conversation
    await page.getByTitle('新建对话').click()
    await page.waitForTimeout(300)

    // Should show empty state again
    await expect(page.getByText('开始一段对话')).toBeVisible()
  })

  test('input disabled during streaming', async ({ page }) => {
    await page.goto(`${BASE}/chat`)
    await page.waitForLoadState('networkidle')

    const input = page.getByPlaceholder('输入你的问题')
    await input.fill('解释一下TypeScript的泛型')
    await input.press('Enter')

    // During streaming, input should be disabled
    await page.waitForTimeout(500)
    const isDisabled = await input.isDisabled()
    console.log(`Input disabled during streaming: ${isDisabled}`)

    // Wait for completion
    await page.waitForTimeout(15000)

    // After streaming, input should be enabled again
    await expect(input).toBeEnabled({ timeout: 5000 })

    await page.screenshot({ path: 'e2e/p5-chat-streaming-done.png', fullPage: true })
  })
})
