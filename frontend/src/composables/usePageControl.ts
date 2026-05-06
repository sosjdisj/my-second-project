import { ref } from 'vue'

export function usePageControl(initialPage = "1") {
    const page = ref<string>(initialPage)
    const isSearchMode = ref<boolean>(false)

    const nextPage = () => {
        const currentPage = Number(page.value) + 1;
        page.value = currentPage.toString()
    }

    const resetSearch = () => {
        page.value = '1'
        isSearchMode.value = false
    }

    return {
        page,
        nextPage,
        isSearchMode,
        resetSearch
    }
}