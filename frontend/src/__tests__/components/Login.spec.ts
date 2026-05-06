import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import Login from '@/components/app/Login.vue'
import { createTestPinia } from '@/__tests__/utils/test-utils'

// 模拟依赖
vi.mock('@/services/apiUtils', () => ({
  post: vi.fn(),
}))

vi.mock('@/utils/crypto', () => ({
  sha256: vi.fn().mockResolvedValue('hashedPassword'),
}))

vi.mock('element-plus', () => ({
  ElMessage: {
    success: vi.fn(),
  },
}))

vi.mock('vue-router', () => ({
  useRouter: () => ({
    replace: vi.fn(),
  }),
}))

import { post } from '@/services/apiUtils'
import { sha256 } from '@/utils/crypto'
import { ElMessage } from 'element-plus'

describe('Login.vue', () => {
  beforeEach(() => {
    createTestPinia()
    vi.clearAllMocks()
  })

  const mountComponent = () => {
    return mount(Login, {
      global: {
        plugins: [createPinia()],
      },
    })
  }

  it('应该正确渲染登录表单', () => {
    const wrapper = mountComponent()

    // 左侧介绍图区域有一个 h2，右侧登录表单也有一个 h2
    const h2Elements = wrapper.findAll('h2')
    const loginH2 = h2Elements.find(h => h.text() === '登录系统')
    expect(loginH2).toBeTruthy()
    expect(wrapper.find('input#username').exists()).toBe(true)
    expect(wrapper.find('input#password').exists()).toBe(true)
    expect(wrapper.find('button[type="submit"]').exists()).toBe(true)
  })

  it('应该显示用户名输入框', () => {
    const wrapper = mountComponent()
    const usernameInput = wrapper.find('input#username')

    expect(usernameInput.exists()).toBe(true)
    expect(usernameInput.attributes('placeholder')).toBe('请输入用户名')
  })

  it('应该显示密码输入框', () => {
    const wrapper = mountComponent()
    const passwordInput = wrapper.find('input#password')

    expect(passwordInput.exists()).toBe(true)
    expect(passwordInput.attributes('type')).toBe('password')
    expect(passwordInput.attributes('placeholder')).toBe('请输入密码')
  })

  it('应该能够输入用户名', async () => {
    const wrapper = mountComponent()
    const usernameInput = wrapper.find('input#username')

    await usernameInput.setValue('testuser')

    expect((wrapper.vm as any).LoginData.username).toBe('testuser')
  })

  it('应该能够输入密码', async () => {
    const wrapper = mountComponent()
    const passwordInput = wrapper.find('input#password')

    await passwordInput.setValue('Test123!')

    expect((wrapper.vm as any).LoginData.password).toBe('Test123!')
  })

  it('应该在提交时验证空用户名', async () => {
    const wrapper = mountComponent()

    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    expect((wrapper.vm as any).errMsg.username).toBe('用户名不能为空')
  })

  it('应该在提交时验证空密码', async () => {
    const wrapper = mountComponent()
    const usernameInput = wrapper.find('input#username')

    await usernameInput.setValue('testuser')
    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    expect((wrapper.vm as any).errMsg.password).toBe('密码不能为空')
  })

  it('应该在提交时验证密码长度', async () => {
    const wrapper = mountComponent()

    await wrapper.find('input#username').setValue('testuser')
    await wrapper.find('input#password').setValue('123')
    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    expect((wrapper.vm as any).errMsg.password).toContain('8位')
  })

  it('应该在验证通过时提交表单', async () => {
    vi.mocked(post).mockResolvedValue({
      success: true,
      data: {
        data: {
          token: 'test-token',
          username: 'testuser',
          avatar: 'https://example.com/avatar.png',
          message: '登录成功',
        },
      },
    })

    const wrapper = mountComponent()

    await wrapper.find('input#username').setValue('testuser')
    await wrapper.find('input#password').setValue('Test123!')
    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    expect(sha256).toHaveBeenCalledWith('Test123!')
    expect(post).toHaveBeenCalledWith(
      {
        username: 'testuser',
        password: 'hashedPassword',
      },
      '/login'
    )
  })

  it('应该在登录成功时显示成功消息', async () => {
    vi.mocked(post).mockResolvedValue({
      success: true,
      data: {
        data: {
          token: 'test-token',
          username: 'testuser',
          avatar: 'https://example.com/avatar.png',
          message: '登录成功',
        },
      },
    })

    const wrapper = mountComponent()

    await wrapper.find('input#username').setValue('testuser')
    await wrapper.find('input#password').setValue('Test123!')
    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    expect(ElMessage.success).toHaveBeenCalledWith('登录成功')
  })

  it('应该在登录成功时存储 token', async () => {
    const localStorageMock = {
      setItem: vi.fn(),
      getItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    }
    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
      writable: true,
    })

    vi.mocked(post).mockResolvedValue({
      success: true,
      data: {
        data: {
          token: 'test-token',
          username: 'testuser',
          avatar: 'https://example.com/avatar.png',
          message: '登录成功',
        },
      },
    })

    const wrapper = mountComponent()

    await wrapper.find('input#username').setValue('testuser')
    await wrapper.find('input#password').setValue('Test123!')
    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    expect(localStorageMock.setItem).toHaveBeenCalledWith('adminToken', 'test-token')
  })

  it('应该在输入无效时不提交表单', async () => {
    const wrapper = mountComponent()

    await wrapper.find('input#username').setValue('')
    await wrapper.find('input#password').setValue('')
    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    expect(post).not.toHaveBeenCalled()
  })

  it('应该清除之前的错误消息', async () => {
    const wrapper = mountComponent()

    // 第一次提交，产生错误
    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    expect((wrapper.vm as any).errMsg.username).toBe('用户名不能为空')

    // 输入有效值再次提交
    await wrapper.find('input#username').setValue('testuser')
    await wrapper.find('input#password').setValue('Test123!')
    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    expect((wrapper.vm as any).errMsg.username).toBe('')
    expect((wrapper.vm as any).errMsg.password).toBe('')
  })
})
