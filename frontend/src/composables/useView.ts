import { ref } from 'vue'

export interface UseViewOptions {
    /** 无参调用 openView 时，用此函数取当前要展示的项，返回 text/name 用于展示 */
    getCurrentItem?: () => { text?: string; name?: string } | undefined
    /** 弹窗标题，如 "查看标签" */
    defaultTitle?: string
}

export function useView(options: UseViewOptions = {}) {
    const { getCurrentItem, defaultTitle = '查看' } = options

    const open = ref<boolean>(false)
    const name = ref<string | undefined>()
    const text = ref<string | undefined>()
    const title = ref<string | undefined>()

    const openView = (message?: string, fieldname?: string) => {
        
        if (message === undefined && fieldname === undefined && getCurrentItem) {
            const item = getCurrentItem()
            text.value = item?.text
            name.value = item?.name
        } else {
            text.value = message
            name.value = fieldname
        }
        title.value = defaultTitle
        open.value = true
    }

    const setOpen = (value: boolean) => {
        open.value = value
    }

    return {
        open,
        name,
        text,
        title,
        openView,
        setOpen
    }
}
