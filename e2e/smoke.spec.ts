import { test, expect } from '@playwright/test'

const BASE = 'http://localhost:5173'

test.describe('登录页', () => {
  test('页面渲染无控制台错误', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })

    await page.goto(`${BASE}/login`)
    await page.waitForLoadState('networkidle')

    // 页面标题可见
    await expect(page.getByText('Smart Note AI')).toBeVisible()
    await expect(page.getByText('登录你的账号')).toBeVisible()

    // 无 JS 错误
    const jsErrors = errors.filter(
      (e) => !e.includes('favicon') && !e.includes('404')
    )
    expect(jsErrors).toEqual([])
  })

  test('输入框可以输入内容', async ({ page }) => {
    await page.goto(`${BASE}/login`)
    await page.waitForLoadState('networkidle')

    const emailInput = page.getByPlaceholder('your@email.com')
    const passwordInput = page.getByPlaceholder('输入密码')

    await expect(emailInput).toBeVisible()
    await expect(passwordInput).toBeVisible()

    // 测试输入
    await emailInput.fill('test@example.com')
    await passwordInput.fill('123456')

    await expect(emailInput).toHaveValue('test@example.com')
    await expect(passwordInput).toHaveValue('123456')
  })

  test('空表单提交显示校验错误', async ({ page }) => {
    await page.goto(`${BASE}/login`)
    await page.waitForLoadState('networkidle')

    await page.getByRole('button', { name: '登录' }).click()

    // Zod 校验错误应出现
    await expect(page.getByText('请输入有效的邮箱地址')).toBeVisible()
    await expect(page.getByText('请输入密码')).toBeVisible()
  })

  test('已登录用户自动跳转到 /notes', async ({ page }) => {
    // 模拟已登录状态
    await page.goto(`${BASE}/login`)
    await page.evaluate(() => {
      localStorage.setItem(
        'auth-storage',
        JSON.stringify({
          state: {
            token: 'fake-token',
            user: { id: 1, email: 'test@test.com', name: 'Test' },
          },
          version: 0,
        })
      )
    })
    await page.goto(`${BASE}/login`)
    await page.waitForURL('**/notes')
    expect(page.url()).toContain('/notes')
  })
})

test.describe('注册页', () => {
  test('页面渲染无控制台错误', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))

    await page.goto(`${BASE}/register`)
    await page.waitForLoadState('networkidle')

    await expect(page.getByText('创建新账号')).toBeVisible()

    const jsErrors = errors.filter(
      (e) => !e.includes('favicon') && !e.includes('404')
    )
    expect(jsErrors).toEqual([])
  })

  test('输入框可以输入内容', async ({ page }) => {
    await page.goto(`${BASE}/register`)
    await page.waitForLoadState('networkidle')

    const nameInput = page.getByPlaceholder('你的名字')
    const emailInput = page.getByPlaceholder('your@email.com')
    const passwordInput = page.getByPlaceholder('至少 6 个字符')

    await expect(nameInput).toBeVisible()
    await expect(emailInput).toBeVisible()
    await expect(passwordInput).toBeVisible()

    await nameInput.fill('测试用户')
    await emailInput.fill('new@example.com')
    await passwordInput.fill('password123')

    await expect(nameInput).toHaveValue('测试用户')
    await expect(emailInput).toHaveValue('new@example.com')
    await expect(passwordInput).toHaveValue('password123')
  })

  test('登录/注册页面互相跳转', async ({ page }) => {
    await page.goto(`${BASE}/login`)
    await page.waitForLoadState('networkidle')

    await page.getByRole('link', { name: '注册' }).click()
    await page.waitForURL('**/register')
    expect(page.url()).toContain('/register')

    await page.getByRole('link', { name: '登录' }).click()
    await page.waitForURL('**/login')
    expect(page.url()).toContain('/login')
  })
})

test.describe('路由守卫', () => {
  test('未登录访问 /notes 重定向到 /login', async ({ page }) => {
    // 清除 localStorage
    await page.goto(`${BASE}/login`)
    await page.evaluate(() => localStorage.clear())

    await page.goto(`${BASE}/notes`)
    await page.waitForURL('**/login')
    expect(page.url()).toContain('/login')
  })
})
