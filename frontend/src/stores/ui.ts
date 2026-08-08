import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useUIStore = defineStore('ui', () => {
  const toggle = ref<boolean>(true)
  const isOverlayModel = ref<boolean>(false) // 文章列表图片预览模态框
  const isTreeholeModel = ref<boolean>(false) // 树洞评论内容展示模态框
  const clickedImage = ref<string>('') // 模态框显示的图片

  return {
    toggle,
    isOverlayModel,
    isTreeholeModel,
    clickedImage
  }
})