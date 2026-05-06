<template>
    <div class="DataScreen">
        <Container @reset="handReset(filters)" @search="handSearch" v-show="toggle">
            <ListInput title="留言用户名：" v-model:filters="filters.username" placeholder="输入留言用户" />
        </Container>

        <ContentBox @refresh="refreshUserMessage">
            <TableOperations :can-delete="hasSelected" :can-view="!tableLoading" :delete-loading="state.loading"
                :showAdd="false" :showEdit="false" @delete="start" @edit="" @view="handleView()" />

            <ViewModal :title="title" :text="text" :name="name" :open="open" @update:open="handleOpen" />
        </ContentBox>

        <SelectableTable :loading="state.loading" :selectedRowKeys="state.selectedRowKeys"
            @onSelectChange="onSelectChange" :columns="columns" :data="userCommentsData" :pagination="paginationInfo">
            <template #bodyCell="{ column, record }">

                <template v-if="column.dataIndex === 'operation'">
                    <TableActionButtons :record-key="record._id" @view="handleView(record.
                        content
                        , record.username)" @edit="" @delete="onDelete" :showView="true" :showEdit="false" />
                </template>

            </template>
        </SelectableTable>
    </div>
</template>

<script lang="ts" setup>
    import { onMounted } from 'vue';
    import Container from '@/components/layout/Container.vue'
    import ContentBox from '@/components/ui/ContentBox.vue'
    import ListInput from '@/components/ui/ListInput.vue';
    import SelectableTable from '@/components/ui/SelectableTable.vue'
    import TableOperations from '@/components/ui/TableOperations.vue'
    import TableActionButtons from '@/components/ui/TableActionButtons.vue'
    import ViewModal from '@/components/ui/ViewModal.vue'
    import { useUserMessage } from './useUserMessage'

    const { userCommentsData, toggle, text, columns, filters, tableLoading,
        open, title, name, state, hasSelected, start, refreshUserMessage,
        handleView, handReset, handSearch, handleOpen,
        loadAndUpdateUserCommentsData, onDelete, onSelectChange, paginationInfo } = useUserMessage()

    onMounted(async () => {
        await loadAndUpdateUserCommentsData()
    })
</script>

<style lang="less" scoped></style>
