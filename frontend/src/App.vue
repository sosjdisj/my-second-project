<script setup lang="ts">
  import { computed, onMounted } from 'vue'
  import { useRouter, useRoute } from 'vue-router'
  import Login from './components/app/Login.vue';
  import Content from './components/app/Content.vue'
  import { useCounterStore } from '@/stores/counter'
  import zhCN from 'ant-design-vue/es/locale/zh_CN';
  import dayjs from 'dayjs';
  import OverlayModel from '@/components/app/OverlayModel.vue'
  import { get } from '@/services/apiUtils';

  import { ref } from 'vue'
  dayjs.locale('zh-cn');
  const store = useCounterStore()
  const router = useRouter()

  // 添加一个加载状态
  const appReady = ref(true)

  const showLogin = computed(() => {
    // 当app未准备好时不显示任何组件
    if (!appReady.value) return false
    // 当adminToken为空时显示登录组件
    return !store.adminToken
  })
  const isOverlayModel = computed(() => {
    return store.isOverlayModel
  })

  onMounted(async () => {
    const adminToken = localStorage.getItem('adminToken')

    if (adminToken) {
      try {

        const res = await get('/verify')
        if (res.success) {
          const userInfo = res.data.data
          store.adminToken = adminToken
          store.username = userInfo.username
          store.avatar = userInfo.avatar
          router.replace('/home')
        }
      } catch (error) {
        // 拦截器续签失败抛出异常时，也会走到这里
        store.adminToken = null
      }
    }
    // 无论结果如何，最后标记就绪
    appReady.value = true
  })

</script>

<template>
  <a-config-provider :locale="zhCN">
    <div v-if="!appReady" class="app-loading">
      <a-spin />
    </div>
    <Login v-else-if="showLogin" />
    <Content v-else />
    <transition name="modal" appear>
      <OverlayModel v-if="isOverlayModel" />
    </transition>
  </a-config-provider>
</template>

<style lang="less">

  /* 全局样式重置 */
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    // user-select: none;
  }

  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
  }

  .app-loading {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
  }

  .page-enter-active,
  .page-leave-active {
    transition: opacity 0.4s ease;
  }

  .page-enter-from,
  .page-leave-to {
    opacity: 0;
  }

  .modal-enter-active,
  .modal-leave-active {
    transition: all 0.3s ease;
  }

  .modal-enter-from {
    opacity: 0;
    transform: scale(0.8);
  }

  .modal-leave-to {
    opacity: 0;
    transform: scale(0.8);
  }
</style>