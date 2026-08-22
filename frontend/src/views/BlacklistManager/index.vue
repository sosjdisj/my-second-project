<template>
    <div>
        <Container @reset="handReset(filters)" @search="handSearch" v-show="toggle">
            <ListInput title="用户名：" v-model:filters="filters.username" placeholder="输入拉黑用户名" />
            <ListInput title="拉黑原因：" v-model:filters="filters.reason" placeholder="输入拉黑原因" />
        </Container>

        <ContentBox @refresh="refreshBlacklist">
            <TableOperations :can-delete="hasSelected" :can-edit="!tableLoading" :can-view="!tableLoading"
                :show-edit="hasPermission('blacklist:update')" :show-delete="hasPermission('blacklist:delete')"
                :delete-loading="state.loading" @add="handleModalOpen(true)" @delete="start" @edit="openEditModalAndLoadData"
                @view="handleView" />
            <ExportButton :loading="exportLoading" @click="openExportModal" />

            <ViewModal :title="title" :text="text" :open="open" @update:open="handleOpen" :name="name" />

            <CommonAddModal @update:open="handleModalOpen" @add:data="handleAdd" @update:data="updateForm"
                :formControls="formControls" :open="modalOpen" :editData="editData" />
        </ContentBox>

        <SelectableTable :loading="state.loading" :selectedRowKeys="state.selectedRowKeys"
            @onSelectChange="onSelectChange" :columns="columns" :data="blacklist" :pagination="paginationInfo">

            <template #bodyCell="{ column, record }">
                <template v-if="column.dataIndex === 'operation'">
                    <TableActionButtons :record-key="record._id"
                        @view="handleView(record.blacklistReason, record.username)" @edit="openEditModalAndLoadData(record._id)" @delete="onDelete"
                        :showView="hasPermission('blacklist:view')" :showEdit="hasPermission('blacklist:update')" :showDelete="hasPermission('blacklist:delete')" />
                </template>
            </template>

        </SelectableTable>

        <ExportModal :visible="modalVisible" :loading="exportLoading" :range="exportRange"
            :checked="checkedFields" :columns="exportableColumns" @update:range="exportRange = $event"
            @update:checked="checkedFields = $event" @export="doExport('黑名单管理')" @close="closeExportModal" />
    </div>
</template>

<script lang="ts" setup>
    import Container from '@/components/layout/Container.vue'
    import ListInput from '@/components/ui/ListInput.vue'
    import ContentBox from '@/components/ui/ContentBox.vue'
    import TableOperations from '@/components/ui/TableOperations.vue'
    import ViewModal from '@/components/ui/ViewModal.vue'
    import SelectableTable from '@/components/ui/SelectableTable.vue'
    import CommonAddModal from '@/components/business/CommonAddModal.vue'
    import TableActionButtons from '@/components/ui/TableActionButtons.vue'
    import { useBlacklistManager } from '@/views/BlacklistManager/useBlacklistManager'
    import ExportModal from '@/components/ui/ExportModal.vue'
    import ExportButton from '@/components/ui/ExportButton.vue'
    import { onMounted } from 'vue'

    const { filters, toggle, hasSelected, hasPermission, tableLoading, state,
        title, name, open, text, columns, blacklist, formControls, modalOpen, editData, onDelete,
        handleModalOpen, handleAdd, openEditModalAndLoadData, updateForm,
        start, handReset, handSearch, refreshBlacklist, handleView,
        handleOpen, onSelectChange, getCommentList, paginationInfo,
        exportLoading, modalVisible, exportRange, checkedFields,
        exportableColumns, openExportModal, closeExportModal, doExport } = useBlacklistManager()

    onMounted(async () => {
        await getCommentList()
    })
</script>

<style lang="less" scoped>
    .text-ellipsis {
        display: inline-block;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .avatar {
        width: 40px;
        height: 40px;
        display: inline-block;

        img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            border-radius: 100%;
        }
    }

    .content-span {
        width: 100px;
        .text-ellipsis
    }

    .title-span {
        width: 100px;
        .text-ellipsis
    }
</style>