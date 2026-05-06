import { vi } from 'vitest'
import { config } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

// 模拟 localStorage
export function mockLocalStorage() {
  const localStorageMock = {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
    clear: vi.fn(),
  }
  Object.defineProperty(window, 'localStorage', {
    value: localStorageMock,
    writable: true,
  })
  return localStorageMock
}

// 创建测试用的 Pinia 实例
export function createTestPinia() {
  const pinia = createPinia()
  setActivePinia(pinia)
  return pinia
}

// 模拟 Vue Router
export function mockVueRouter() {
  const push = vi.fn()
  const replace = vi.fn()
  const go = vi.fn()
  const back = vi.fn()

  return {
    push,
    replace,
    go,
    back,
    currentRoute: { value: { path: '/' } },
  }
}

// 等待指定时间
export function wait(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

// 等待下一个 tick
export function nextTick() {
  return new Promise(resolve => setTimeout(resolve, 0))
}

// 设置全局测试配置
export function setupTestConfig() {
  config.global.stubs = {
    'router-link': true,
    'router-view': true,
  }
}
