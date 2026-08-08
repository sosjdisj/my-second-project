<script setup lang="ts">
  import { computed } from 'vue'
  import { useUIStore } from '@/stores/ui'
  import zhCN from 'ant-design-vue/es/locale/zh_CN';
  import dayjs from 'dayjs';
  import OverlayModel from '@/components/app/OverlayModel.vue'

  dayjs.locale('zh-cn');

  const uiStore = useUIStore()
  const isOverlayModel = computed(() => uiStore.isOverlayModel)
</script>

<template>
  <a-config-provider :locale="zhCN">
    <router-view />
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