// 密码验证规则配置
const PASSWORD_CONFIG = {
    minLength: 8,
    maxLength: 20,
    // 正则：必须包含字母、数字、特殊符号各至少一个
    pattern: /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,20}$/,
    // 特殊符号列表（用于错误提示）
    specialChars: '!@#$%^&*'
}

// 手机号验证规则配置
const PHONE_CONFIG = {
    // 中国手机号正则（11位数字，以1开头，第二位是3-9）
    pattern: /^1[3-9]\d{9}$/,
    length: 11
}

/**
 * 获取密码错误信息
 */
export function getPasswordErrorMsg(password: string): string | null {
    if (!password) {
        return '密码不能为空'
    }

    if (password.length < PASSWORD_CONFIG.minLength) {
        return `密码长度不能少于${PASSWORD_CONFIG.minLength}位`
    }

    if (password.length > PASSWORD_CONFIG.maxLength) {
        return `密码长度不能超过${PASSWORD_CONFIG.maxLength}位`
    }

    if (!PASSWORD_CONFIG.pattern.test(password)) {
        return `密码必须同时包含字母、数字和特殊符号（${PASSWORD_CONFIG.specialChars}）`
    }

    return null
}

/**
 * 验证邮箱格式
 */
// function validateEmail(email: string): string | null {
//     if (!email) {
//         return '邮箱不能为空'
//     }

//     const emailReg = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
//     if (!emailReg.test(email)) {
//         return '邮箱格式不正确，示例：user@example.com'
//     }

//     return null
// }

/**
 * 验证手机号格式
 * @param phone 手机号
 */
export function validatePhone(phone: string): string | null {
    if (!phone) {
        return '手机号不能为空'
    }

    // 去除空格
    const trimmedPhone = phone.trim()

    // 检查是否为纯数字
    if (!/^\d+$/.test(trimmedPhone)) {
        return '手机号只能包含数字'
    }

    // 检查长度
    if (trimmedPhone.length !== PHONE_CONFIG.length) {
        return `手机号必须为${PHONE_CONFIG.length}位数字`
    }

    // 检查格式
    if (!PHONE_CONFIG.pattern.test(trimmedPhone)) {
        return '手机号格式不正确，请输入有效的11位手机号'
    }

    return null
}

/**
 * 验证用户名
 */
export function validateUsername(username: string): string | null {
    if (!username) {
        return '用户名不能为空'
    }

    if (username.trim() !== username) {
        return '用户名不能包含首尾空格'
    }

    if (/^\d+$/.test(username)) {
        return '用户名不能全为数字'
    }

    if (username.length < 2 || username.length > 20) {
        return '用户名长度应在2-20个字符之间'
    }

    return null
}

/**
 * 统一验证函数（登录/注册）
 * @param LoginData 登录/注册数据
 * @returns 验证结果对象，值为true表示通过，否则返回错误信息
 */
export function validateLogin(LoginData: {
    username?: string
    password?: string
    phone?: string
}) {
    const { username, password, phone } = LoginData

    const result: Record<string, string | true> = {}

    // 用户名验证
    if (username !== undefined) {
        const error = validateUsername(username)
        if (error) result.username = error
    }

    // 密码验证
    if (password !== undefined) {
        const error = getPasswordErrorMsg(password)
        if (error) result.password = error
    }

    // 手机号验证
    if (phone !== undefined) {
        const error = validatePhone(phone)
        if (error) result.phone = error
    }

    return result
}

/**
 * 检查登录数据是否全部验证通过
 * @param loginData 登录/注册数据
 * @returns true表示全部通过，false表示有错误
 */
export function isLoginDataValid(loginData: {
    username?: string
    password?: string
    phone?: string
}): boolean {
    const result = validateLogin(loginData)
    return Object.keys(result).length === 0
}
