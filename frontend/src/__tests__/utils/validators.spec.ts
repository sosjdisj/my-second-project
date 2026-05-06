import { describe, it, expect } from 'vitest'
import {
  getPasswordErrorMsg,
  validatePhone,
  validateUsername,
  validateLogin,
  isLoginDataValid,
} from '@/utils/validators'

describe('validators', () => {
  describe('getPasswordErrorMsg', () => {
    it('应该返回 null 当密码有效时', () => {
      const validPassword = 'Test123!@#'
      expect(getPasswordErrorMsg(validPassword)).toBeNull()
    })

    it('应该返回错误信息当密码为空时', () => {
      expect(getPasswordErrorMsg('')).toBe('密码不能为空')
    })

    it('应该返回错误信息当密码长度小于8位时', () => {
      expect(getPasswordErrorMsg('Test1!')).toBe('密码长度不能少于8位')
    })

    it('应该返回错误信息当密码长度超过20位时', () => {
      expect(getPasswordErrorMsg('Test123!@#VeryLongPassword')).toBe('密码长度不能超过20位')
    })

    it('应该返回错误信息当密码不包含字母时', () => {
      expect(getPasswordErrorMsg('12345678!')).toContain('字母')
    })

    it('应该返回错误信息当密码不包含数字时', () => {
      expect(getPasswordErrorMsg('TestTest!')).toContain('数字')
    })

    it('应该返回错误信息当密码不包含特殊符号时', () => {
      expect(getPasswordErrorMsg('Test12345')).toContain('特殊符号')
    })
  })

  describe('validatePhone', () => {
    it('应该返回 null 当手机号有效时', () => {
      expect(validatePhone('13800138000')).toBeNull()
      expect(validatePhone('15912345678')).toBeNull()
    })

    it('应该返回错误信息当手机号为空时', () => {
      expect(validatePhone('')).toBe('手机号不能为空')
    })

    it('应该返回错误信息当手机号包含非数字字符时', () => {
      expect(validatePhone('1380013800a')).toBe('手机号只能包含数字')
    })

    it('应该返回错误信息当手机号长度不正确时', () => {
      expect(validatePhone('1380013800')).toBe('手机号必须为11位数字')
      expect(validatePhone('138001380000')).toBe('手机号必须为11位数字')
    })

    it('应该返回错误信息当手机号格式不正确时', () => {
      expect(validatePhone('12800138000')).toBe('手机号格式不正确，请输入有效的11位手机号')
      expect(validatePhone('11800138000')).toBe('手机号格式不正确，请输入有效的11位手机号')
    })

    it('应该能处理带有空格的手机号', () => {
      expect(validatePhone(' 13800138000 ')).toBeNull()
    })
  })

  describe('validateUsername', () => {
    it('应该返回 null 当用户名有效时', () => {
      expect(validateUsername('testuser')).toBeNull()
      expect(validateUsername('user123')).toBeNull()
    })

    it('应该返回错误信息当用户名为空时', () => {
      expect(validateUsername('')).toBe('用户名不能为空')
    })

    it('应该返回错误信息当用户名包含首尾空格时', () => {
      expect(validateUsername(' testuser')).toBe('用户名不能包含首尾空格')
      expect(validateUsername('testuser ')).toBe('用户名不能包含首尾空格')
    })

    it('应该返回错误信息当用户名全为数字时', () => {
      expect(validateUsername('123456')).toBe('用户名不能全为数字')
    })

    it('应该返回错误信息当用户名长度小于2时', () => {
      expect(validateUsername('a')).toBe('用户名长度应在2-20个字符之间')
    })

    it('应该返回错误信息当用户名长度超过20时', () => {
      expect(validateUsername('a'.repeat(21))).toBe('用户名长度应在2-20个字符之间')
    })
  })

  describe('validateLogin', () => {
    it('应该返回空对象当所有字段都有效时', () => {
      const result = validateLogin({
        username: 'testuser',
        password: 'Test123!',
        phone: '13800138000',
      })
      expect(Object.keys(result)).toHaveLength(0)
    })

    it('应该返回用户名错误当用户名无效时', () => {
      const result = validateLogin({ username: '' })
      expect(result.username).toBe('用户名不能为空')
    })

    it('应该返回密码错误当密码无效时', () => {
      const result = validateLogin({ password: '123' })
      expect(result.password).toContain('8位')
    })

    it('应该返回手机号错误当手机号无效时', () => {
      const result = validateLogin({ phone: '123' })
      expect(result.phone).toBeTruthy()
    })

    it('应该返回多个错误当有多个字段无效时', () => {
      const result = validateLogin({
        username: '',
        password: '123',
        phone: '123',
      })
      expect(Object.keys(result)).toHaveLength(3)
      expect(result.username).toBeDefined()
      expect(result.password).toBeDefined()
      expect(result.phone).toBeDefined()
    })

    it('应该只验证提供的字段', () => {
      const result = validateLogin({ username: 'testuser' })
      expect(Object.keys(result)).toHaveLength(0)
    })
  })

  describe('isLoginDataValid', () => {
    it('应该返回 true 当所有字段都有效时', () => {
      expect(
        isLoginDataValid({
          username: 'testuser',
          password: 'Test123!',
        })
      ).toBe(true)
    })

    it('应该返回 false 当有字段无效时', () => {
      expect(
        isLoginDataValid({
          username: '',
          password: 'Test123!',
        })
      ).toBe(false)
    })

    it('应该返回 true 当没有提供字段时', () => {
      expect(isLoginDataValid({})).toBe(true)
    })
  })
})
