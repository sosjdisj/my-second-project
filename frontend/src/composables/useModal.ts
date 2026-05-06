import { ref } from 'vue'

export function useModal() {
    const modalOpen = ref(false)

    const handleModalOpen = (newValue: boolean) => {
        modalOpen.value = newValue
    }

    /**
     * 打开新增/编辑弹窗并按 id 加载编辑数据（新增时可不传 loadData/getId）
     * @param loadData 根据 id 拉取并设置编辑数据的函数
     * @param getId 获取要编辑的 id（如来自入参或当前选中行）
     */
    const openModalAndLoadData = async (
        loadData: (id: string) => Promise<void>,
        getId: () => string | undefined
    ) => {
        handleModalOpen(true)
        const id = getId()
        if (id) await loadData(id)
    }

    return { modalOpen, handleModalOpen, openModalAndLoadData }
}
