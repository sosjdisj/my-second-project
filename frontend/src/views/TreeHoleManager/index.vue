<template>
    <div>
        <Container @reset="handReset(filters)" @search="handSearch" v-show="toggle">
            <ListInput title="用户昵称：" v-model:filters="filters.username" placeholder="输入用户昵称" />
            <ListInput title="树洞内容：" v-model:filters="filters.content" placeholder="输入树洞内容" />
            <ListAselect title="审核状态：" v-model:filters="filters.reviewStatus" :options="options" placeholder="选择审核状态" />
        </Container>

        <ContentBox @refresh="refreshTreeHole">
            <TableOperations :can-delete="hasSelected" :can-view="!tableLoading" :delete-loading="state.loading"
                :showAdd="false" :showEdit="false" :show-delete="hasPermission('treehole:delete')" @delete="start" @edit="" @view="" />
            <ExportButton :loading="exportLoading" @click="openExportModal" />

            <CommonAddModal @update:open="handleModalOpen" :formControls="formControls" :open="modalOpen"
                :editData="editData" />
        </ContentBox>

        <SelectableTable :loading="state.loading" :selectedRowKeys="state.selectedRowKeys"
            @onSelectChange="onSelectChange" :columns="columns" :data="treeHoleData" :pagination="paginationInfo">
            <template #bodyCell="{ column, record }">
                <template v-if="column.dataIndex === 'avatar'">
                    <TableAvatarColumn :src="record.avatar" alt="头像" />
                </template>

                <template v-if="column.dataIndex === 'operation'">
                    <TableActionButtons :record-key="record._id" edit-text="详情"
                        @edit="$router.push({ path: '/treeholeAuditDetail', query: { id: record._id } })"
                        @delete="onDelete" :showEdit="hasPermission('treehole:view')" :showDelete="hasPermission('treehole:delete')" />
                </template>

                <template v-if="column.dataIndex === 'reviewStatus'">
                    <a-tag :color="getAuditStatusColor(record.reviewStatus)">{{
                        record.reviewStatus }}</a-tag>
                </template>
            </template>
        </SelectableTable>

        <ExportModal :visible="modalVisible" :loading="exportLoading" :range="exportRange"
            :checked="checkedFields" :columns="exportableColumns" @update:range="exportRange = $event"
            @update:checked="checkedFields = $event" @export="doExport('树洞管理')" @close="closeExportModal" />
    </div>
</template>

<script lang="ts" setup>
    import { onMounted } from 'vue'
    import Container from '@/components/layout/Container.vue'
    import ListInput from '@/components/ui/ListInput.vue'
    import ListAselect from '@/components/ui/ListAselect.vue'
    import SelectableTable from '@/components/ui/SelectableTable.vue'
    import ContentBox from '@/components/ui/ContentBox.vue'
    import TableOperations from '@/components/ui/TableOperations.vue'
    import TableActionButtons from '@/components/ui/TableActionButtons.vue'
    import CommonAddModal from '@/components/business/CommonAddModal.vue'
    import TableAvatarColumn from '@/components/ui/TableAvatarColumn.vue'
    import ExportModal from '@/components/ui/ExportModal.vue'
    import ExportButton from '@/components/ui/ExportButton.vue'
    import { useTreeHoleManager } from './useTreeHoleManager'

    const {
        treeHoleData, state, hasSelected, hasPermission, toggle, filters, options, columns,
        formControls, modalOpen, editData, tableLoading,
        start, onSelectChange, onDelete, handReset, handSearch, refreshTreeHole,
        loadAndUpdateTreeHoleData, handleModalOpen, getAuditStatusColor, paginationInfo,
        exportLoading, modalVisible, exportRange, checkedFields,
        exportableColumns, openExportModal, closeExportModal, doExport
    } = useTreeHoleManager()

    onMounted(async () => {
        await loadAndUpdateTreeHoleData()
    })
</script>

<style lang="less" scoped>
    .avatar {
        width: 45px;
        height: 45px;
        border-radius: 100%;
        margin: 0 auto;
        overflow: hidden;

        img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
    }
</style>
