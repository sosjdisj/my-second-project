import { Delete } from '@/services/apiUtils'

//删除所选所有内容函数
export async function deleteSelectedAll(path: string, selectedRowKeys: string[]) {
    const newData = await Delete(path, selectedRowKeys)
    if (!newData.success) {
        return;
    }
    return newData.message
}

//表格里单独删除函数
export async function remove(path: string, id: string) {
    const deleteIds = []
    deleteIds.push(id)
    const newData = await deleteSelectedAll(path, deleteIds)

    if (!newData) return;

    return newData
}
