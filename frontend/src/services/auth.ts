import { validateUsername, getPasswordErrorMsg } from '@/utils/validators'

export function validateLogin(LoginData: Record<string, any>) {
    let { username, password } = LoginData
    const validators = {
        username: validateUsername,
        password: getPasswordErrorMsg
    }
    const result = {
        username: validators.username(username),
        password: validators.password(password),
    }
    return result
}
