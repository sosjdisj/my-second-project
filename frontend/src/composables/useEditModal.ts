import { ref } from "vue";

export function useEditModal() {
    const editData = ref<Record<string, any>>({})

    const fetchAndSetEditData = async (
        fetchEditData: (id: string, path: string) => Promise<any>,
        id: string,
        path: string,
        dataKey: string,
        transform?: (rawData: any) => any
    ) => {
        const result = await fetchEditData(id, path)

        if (result) {
            const raw = result[dataKey];
            // 如果传入了 transform 逻辑，则执行转换，否则直接赋值
            editData.value = transform ? transform(raw) : raw;
        }
    }

    return {
        editData,
        fetchAndSetEditData
    }
}