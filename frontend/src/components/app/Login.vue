<template>
  <div class="app-background">
    <div class="login-page">
      <!-- 左侧介绍图区域 -->
      <div class="login-illustration">
        <div class="illustration-content">
          <h2>高效便捷的后台管理系统</h2>
          <p>专业的企业级管理解决方案，助力业务快速发展</p>
        </div>
      </div>

      <!-- 右侧登录表单区域 -->
      <div class="login-container">
        <div class="login-form">
          <h2>登录系统</h2>
          <form @submit.prevent="handleSubmit">
            <div class="form-group">
              <label for="username">用户名</label>
              <input type="text" id="username" placeholder="请输入用户名" class="form-input"
                :class="{ 'error': errMsg.username !== '' }" v-model="LoginData.username">
              <transition name="error-fade">
                <span class="error-message">{{ errMsg.username }}</span>
              </transition>
            </div>

            <div class="form-group">
              <label for="password">密码</label>
              <input type="password" id="password" placeholder="请输入密码" class="form-input"
                :class="{ 'error': errMsg.password !== '' }" autocomplete="current-password"
                v-model="LoginData.password">
              <transition name="error-fade">
                <span class="error-message">{{ errMsg.password }}</span>
              </transition>
            </div>

            <button type="submit" class="login-button">登录</button>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { ref } from 'vue'
  import { post } from '@/services/apiUtils'
import { ElMessage } from 'element-plus'
import { useCounterStore } from '@/stores/counter'
import { useRouter } from 'vue-router'
import { validateLogin } from '@/utils/validators'
import { sha256 } from '@/utils/crypto'

  const LoginData = ref({
    username: '',
    password: ''
  })
  // 将errMsg改为ref响应式对象，确保Vue能跟踪其变化
  const errMsg = ref<Record<string, string>>({
    username: '',
    password: ''
  })
  const store = useCounterStore()
  // const submitForm = Toaxios.submitForm
  const router = useRouter()
  // 定义防抖定时器变量，放在外部使其成为共享变量
  let errorTimeout: number | undefined = undefined;

  const handleSubmit = async () => {
    // 先清空之前的错误消息
    errMsg.value = { username: '', password: '' }

    // 调用 validation.ts 的 validateLogin，只返回有错误的字段
    const errorObj = validateLogin(LoginData.value)

    // 处理错误字段
    Object.keys(errorObj).forEach(item => {
      const error = errorObj[item]
      if (typeof error === 'string') {
        errMsg.value[item] = error
      }

      // 防抖逻辑：先清除之前的定时器，再设置新的定时器
      if (errorTimeout) {
        clearTimeout(errorTimeout);
      }
      errorTimeout = setTimeout(() => {
        // 清除所有错误消息
        Object.keys(errMsg.value).forEach(key => {
          errMsg.value[key] = '';
        });
      }, 3000);
    })

    // 判断是否通过验证（errorObj 为空对象表示没有错误）
    const isValidationPassed = Object.keys(errorObj).length === 0
    if (!isValidationPassed) return

    // 对密码进行 SHA256 加密
    const encryptedPassword = await sha256(LoginData.value.password)
    const result = await post({
      username: LoginData.value.username,
      password: encryptedPassword
    }, '/login')
    if (result.success) {
      const userInfo = result.data.data
      store.adminToken = userInfo.token
      store.username = userInfo.username
      store.avatar = userInfo.avatar
      ElMessage.success(userInfo.message)
      localStorage.setItem('adminToken', userInfo.token)
    }
    router.replace('/home')
  }

</script>

<style lang="less" scoped>

  // 应用背景
  .app-background {
    width: 100vw;
    height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 20px;
    box-sizing: border-box;

    // 响应式设计
    @media (max-width: 768px) {
      padding: 10px;
    }
  }

  // 登录页面容器 - 左右结构布局
  .login-page {
    display: flex;
    width: 100%;
    max-width: 1000px;
    height: 80vh;
    max-height: 600px;
    border-radius: 12px;
    overflow: hidden;
    background-color: #ffffff;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    transition: transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out;

    &:hover {
      transform: translateY(-5px);
      box-shadow: 0 25px 80px rgba(0, 0, 0, 0.4);
    }

    // 响应式设计
    @media (max-width: 768px) {
      flex-direction: column;
      height: auto;
      max-height: none;
    }
  }

  // 左侧介绍图区域
  .login-illustration {
    flex: 1;
    background-color: #3b82f6;
    // background-image: url('https://placeholder.pics/svg/600x800/3b82f6/ffffff/后台管理系统介绍');
    background-size: cover;
    background-position: center;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
    min-height: 0;

    // 左侧内容遮罩
    .illustration-content {
      text-align: center;
      color: #ffffff;
      z-index: 1;
      max-width: 80%;

      h2 {
        font-size: 28px;
        font-weight: 700;
        margin-bottom: 16px;
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

        @media (max-width: 768px) {
          font-size: 24px;
        }
      }

      p {
        font-size: 16px;
        line-height: 1.6;
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

        @media (max-width: 768px) {
          font-size: 16px;
        }
      }
    }

    @media (max-width: 768px) {
      height: 200px;
      width: 100%;
    }
  }

  // 右侧登录容器
  .login-container {
    flex: 1;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 40px;
    background-color: #f9fafb;
    min-height: 0;

    // 登录表单
    .login-form {
      width: 100%;
      max-width: 360px;
      padding: 28px;
      background-color: #ffffff;
      border-radius: 8px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);

      h2 {
        margin: 0 0 24px 0;
        text-align: center;
        color: #1f2937;
        font-size: 22px;
        font-weight: 600;
      }

      .form-group {
        margin-bottom: 20px;
        position: relative;

        label {
          display: block;
          margin-bottom: 6px;
          color: #4b5563;
          font-size: 14px;
          font-weight: 500;
        }

        .form-input {
          width: 100%;
          padding: 12px 16px;
          font-size: 14px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          outline: none;
          transition: border-color 0.2s ease-in-out, box-shadow 0.2s ease-in-out;
          box-sizing: border-box;

          &:focus {
            border-color: #3b82f6;
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
          }

          &::placeholder {
            color: #9ca3af;
          }

          // 错误状态样式
          &.error {
            border-color: #ef4444;
            box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
          }

          // 恢复原色的动画效果
          &.error-recovery {
            transition: border-color 0.3s ease-in-out, box-shadow 0.3s ease-in-out;
            animation: recovery 2s forwards;
          }
        }

        .error-message {
          display: block;
          min-height: 18px;
          font-size: 12px;
          color: #ef4444;
          margin-top: 4px;
        }

        /* 错误消息过渡动画 - 适配v-show */
        .error-fade-enter-active,
        .error-fade-leave-active {
          transition: opacity 0.3s ease;
        }

        .error-fade-enter-from,
        .error-fade-leave-to {
          opacity: 0;
        }

        /* 确保v-show模式下元素始终占据固定高度 */
        .error-message {
          transition: opacity 0.3s ease;
        }
      }

      .login-button {
        width: 100%;
        padding: 12px;
        margin-top: 8px;
        background-color: #3b82f6;
        color: white;
        border: none;
        border-radius: 6px;
        font-size: 16px;
        font-weight: 500;
        cursor: pointer;
        transition: background-color 0.2s ease-in-out, transform 0.1s ease-in-out;

        &:hover {
          background-color: #2563eb;
        }

        &:active {
          transform: translateY(1px);
        }
      }

      @media (max-width: 768px) {
        max-width: 100%;
        padding: 24px;
      }
    }

    @media (max-width: 768px) {
      width: 100%;
      padding: 20px;
    }
  }

  // 动画效果
  @keyframes shake {

    0%,
    100% {
      transform: translateX(0);
    }

    10%,
    30%,
    50%,
    70%,
    90% {
      transform: translateX(-5px);
    }

    20%,
    40%,
    60%,
    80% {
      transform: translateX(5px);
    }
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(-5px);
    }

    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes recovery {
    0% {
      border-color: #ef4444;
      box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
    }

    100% {
      border-color: #d1d5db;
      box-shadow: none;
    }
  }
</style>